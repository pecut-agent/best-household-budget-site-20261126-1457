// Page views. Each returns HTML for #app; main.js wires the controls after render.
import { state, CATEGORIES, catName, catColor, monthTx, incomeOf, spendOf, catSpend, money, monthName, prevMonthKey } from "./data.js";
import { donut, bars, line, compareBars } from "./charts.js";
import { GUIDES } from "./guides.js";

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

function budgetBar(spent, budget) {
  const p = pct(spent, budget);
  const cls = p > 100 ? "over" : p >= 85 ? "warn" : "";
  return `<div class="bar"><i class="${cls}" style="width:${Math.min(p, 100)}%"></i></div>`;
}

export function dashboard() {
  const m = state.month, inc = incomeOf(m), spend = spendOf(m), left = inc - spend;
  const prev = prevMonthKey(m), prevSpend = spendOf(prev);
  const cats = CATEGORIES.filter((c) => c.id !== "income").map((c) => ({ id: c.id, value: catSpend(m, c.id) })).filter((c) => c.value > 0).sort((a, b) => b.value - a.value);
  const weeks = [1, 2, 3, 4, 5].map((w) => ({ label: "Week " + w, value: monthTx(m).filter((t) => t.amount < 0 && Math.ceil(Number(t.date.slice(8)) / 7) === w).reduce((s, t) => s - t.amount, 0) })).filter((w) => w.value > 0);
  const dueSoon = state.bills.filter((b) => !b.paid).sort((a, b) => a.due.localeCompare(b.due)).slice(0, 4);
  const recent = [...monthTx(m)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const saved = catSpend(m, "savings");
  return `
  <section class="hero">
    <div class="card"><h1>${monthName(m)} at a glance</h1>
      <p>The Okafor household — two salaries, one child, renting on Maple Street. ${left >= 0 ? `You are <b>${money(left)}</b> ahead this month.` : `You are <b>${money(-left)}</b> over this month — see the <a href="#/report" style="color:#ffe9a8">report</a> for where it went.`}</p>
      <div class="kpis" style="margin-top:12px"><span>Income<b>${money(inc)}</b></span><span>Spent<b>${money(spend)}</b></span><span>Saved<b>${money(saved)}</b></span><span>Savings rate<b>${pct(saved, inc)}%</b></span></div>
    </div>
    <div class="card"><h2>Coming up</h2>
      ${dueSoon.map((b) => `<div class="rowline"><span>${esc(b.name)}<br><span class="mut">due ${b.due}${b.autopay ? " · autopay" : ""}</span></span><b>${money(b.amount)}</b></div>`).join("")}
      <p style="margin:10px 0 0"><a href="#/bills">Open the bills calendar →</a></p>
    </div>
  </section>
  <section class="grid">
    <div class="card stat"><b>${money(inc)}</b><span>Total income</span></div>
    <div class="card stat"><b>${money(spend)}</b><span>Total spent · <span class="${spend <= prevSpend ? "up" : "down"}">${prevSpend ? (spend <= prevSpend ? "▼ " + money(prevSpend - spend) + " less" : "▲ " + money(spend - prevSpend) + " more") + " than " + monthName(prev) : ""}</span></span></div>
    <div class="card stat"><b class="${left >= 0 ? "up" : "down"}">${money(left)}</b><span>Left this month</span></div>
    <div class="card stat"><b>${state.goals.length} goals</b><span>${money(state.goals.reduce((s, g) => s + g.saved, 0))} saved of ${money(state.goals.reduce((s, g) => s + g.target, 0))} · <a href="#/goals">view goals</a></span></div>
  </section>
  <section class="cols">
    <div class="card"><h2>Where the money went</h2>
      <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center">${donut(cats)}
      <div style="flex:1;min-width:200px">${cats.slice(0, 6).map((c) => `<div class="rowline"><span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${catColor(c.id)}"></i> ${catName(c.id)}</span><span>${money(c.value)} <span class="mut">(${pct(c.value, spend)}%)</span></span></div>`).join("")}</div></div>
      <p class="mut">Full category detail with budgets on the <a href="#/budgets">budgets page</a>.</p>
    </div>
    <div class="card"><h2>Spending by week</h2>${bars(weeks)}
      <h2 style="margin-top:14px">Latest activity</h2>
      ${recent.map((t) => `<div class="rowline"><span>${esc(t.label)}<br><span class="mut">${t.date} · ${catName(t.category)}</span></span><span class="${t.amount >= 0 ? "pos" : "neg"}">${money(t.amount)}</span></div>`).join("")}
      <p style="margin:10px 0 0"><a href="#/ledger">Open the full ledger →</a></p>
    </div>
  </section>
  <section class="card"><h2>Budget health</h2>
    <div class="cols3">${Object.keys(state.budgets).slice(0, 6).map((id) => { const s = catSpend(m, id), b = state.budgets[id]; return `<div><div class="rowline" style="border:none;padding:2px 0"><span>${catName(id)}</span><span>${money(s)} <span class="mut">of ${money(b)}</span></span></div>${budgetBar(s, b)}<span class="mut">${pct(s, b)}% used${s > b ? " — over by " + money(s - b) : ""}</span></div>`; }).join("")}</div>
    <p style="margin:10px 0 0"><a href="#/budgets">Adjust budgets →</a> · <a href="#/guides/fifty-thirty-twenty">Read the 50/30/20 guide</a></p>
  </section>`;
}

export function ledger() {
  return `
  <h1 style="font-family:Verdana,sans-serif;font-size:24px;margin:0 0 6px">Ledger — ${monthName(state.month)}</h1>
  <p class="mut">Every income and expense for the month. Add, edit or delete entries — totals, budgets and the report update instantly.</p>
  <section class="card" style="margin-bottom:14px"><h2 id="formTitle">Add a transaction</h2>
    <form id="txForm" class="formgrid">
      <div><label for="fDate">Date</label><input id="fDate" type="date" required value="${state.month}-15"></div>
      <div><label for="fLabel">Description</label><input id="fLabel" required placeholder="e.g. Weekly shop — FreshMart"></div>
      <div><label for="fCat">Category</label><select id="fCat">${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
      <div><label for="fAmt">Amount $ (negative = spending)</label><input id="fAmt" type="number" step="0.01" required placeholder="-42.50"></div>
      <button class="btn" type="submit" id="fSubmit">Add entry</button>
      <button class="btn ghost" type="button" id="fCancel" hidden>Cancel edit</button>
    </form>
  </section>
  <div class="toolbar">
    <div class="grow"><label for="q">Search descriptions</label><input id="q" placeholder="Search…"></div>
    <div class="w160"><label for="fcat">Category</label><select id="fcat"><option value="">All categories</option>${CATEGORIES.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
    <div class="w160"><label for="ftype">Type</label><select id="ftype"><option value="">All</option><option value="in">Income only</option><option value="out">Spending only</option></select></div>
  </div>
  <section class="card"><div id="txTable"></div><p id="txTotals" style="margin:12px 0 0"></p></section>`;
}

export function txRows(filter) {
  const rows = monthTx(state.month)
    .filter((t) => !filter.cat || t.category === filter.cat)
    .filter((t) => filter.type !== "in" || t.amount > 0)
    .filter((t) => filter.type !== "out" || t.amount < 0)
    .filter((t) => !filter.q || t.label.toLowerCase().includes(filter.q.toLowerCase()))
    .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  if (!rows.length) return { html: `<p class="mut">No entries match. Try clearing the search, or add one above.</p>`, inc: 0, out: 0 };
  const html = `<table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th style="text-align:right">Amount</th><th></th></tr></thead><tbody>${rows.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.label)}</td><td><span class="tag">${catName(t.category)}</span></td><td style="text-align:right" class="${t.amount >= 0 ? "pos" : "neg"}">${money(t.amount)}</td><td style="white-space:nowrap;text-align:right"><button class="btn ghost small" data-edit="${t.id}">Edit</button> <button class="btn danger small" data-del="${t.id}">Delete</button></td></tr>`).join("")}</tbody></table>`;
  return { html, inc: rows.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0), out: rows.filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0) };
}

export function budgets() {
  const m = state.month;
  const rows = Object.keys(state.budgets).map((id) => ({ id, spent: catSpend(m, id), budget: state.budgets[id] }));
  const totalB = rows.reduce((s, r) => s + r.budget, 0), totalS = rows.reduce((s, r) => s + r.spent, 0);
  return `
  <h1 style="font-family:Verdana,sans-serif;font-size:24px;margin:0 0 6px">Category budgets — ${monthName(m)}</h1>
  <p class="mut">Budgets total <b>${money(totalB)}</b> against ${money(incomeOf(m))} of income. Change any budget and press Save — the dashboard and report follow.</p>
  <section class="card"><table><thead><tr><th>Category</th><th>Spent</th><th>Progress</th><th>Budget $</th><th></th></tr></thead><tbody>
  ${rows.map((r) => `<tr><td><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:${catColor(r.id)}"></i> ${catName(r.id)}</td><td>${money(r.spent)}</td><td style="min-width:160px">${budgetBar(r.spent, r.budget)}<span class="mut">${pct(r.spent, r.budget)}%${r.spent > r.budget ? " · over by " + money(r.spent - r.budget) : " · " + money(r.budget - r.spent) + " left"}</span></td><td><input type="number" min="0" step="1" value="${r.budget}" data-budget="${r.id}" style="width:110px" aria-label="Budget for ${catName(r.id)}"></td><td><button class="btn small" data-savebudget="${r.id}">Save</button></td></tr>`).join("")}
  </tbody></table>
  <p style="margin:12px 0 0">Total spent in budgeted categories: <b>${money(totalS)}</b> of ${money(totalB)} (${pct(totalS, totalB)}%). ${rows.filter((r) => r.spent > r.budget).length ? `<span class="neg">${rows.filter((r) => r.spent > r.budget).map((r) => catName(r.id)).join(", ")} over budget.</span>` : `<span class="pos">Every category is within budget.</span>`}</p></section>
  <section class="card" style="margin-top:14px"><h2>Needs, wants, savings check</h2><div id="splitBox"></div>
  <p class="mut">Rule of thumb: needs ≈ 50%, wants ≈ 30%, savings ≈ 20% of take-home pay. <a href="#/guides/fifty-thirty-twenty">How to adapt it when rent is high →</a></p></section>`;
}

export function splitHtml() {
  const m = state.month, inc = incomeOf(m) || 1;
  const needs = ["housing", "groceries", "utilities", "transport", "health", "kids"].reduce((s, c) => s + catSpend(m, c), 0);
  const wants = ["dining", "fun"].reduce((s, c) => s + catSpend(m, c), 0);
  const sav = catSpend(m, "savings");
  const row = (name, v, target) => `<div class="rowline"><span>${name} <span class="mut">(target ≈ ${target}%)</span></span><span><b>${money(v)}</b> · ${pct(v, inc)}% of income</span></div>`;
  return row("Needs", needs, 50) + row("Wants", wants, 30) + row("Savings", sav, 20);
}

export function bills() {
  const sorted = [...state.bills].sort((a, b) => a.due.localeCompare(b.due));
  const unpaid = sorted.filter((b) => !b.paid);
  return `
  <h1 style="font-family:Verdana,sans-serif;font-size:24px;margin:0 0 6px">Bills calendar</h1>
  <p class="mut">${unpaid.length} bills still to pay, totalling <b>${money(unpaid.reduce((s, b) => s + b.amount, 0))}</b>. Marking a bill paid adds it to the ledger for its due month.</p>
  <section class="card" style="margin-bottom:14px"><h2>Add a bill</h2>
    <form id="billForm" class="formgrid">
      <div><label for="bName">Name</label><input id="bName" required placeholder="e.g. Council tax"></div>
      <div><label for="bAmt">Amount $</label><input id="bAmt" type="number" step="0.01" min="0" required></div>
      <div><label for="bDue">Due date</label><input id="bDue" type="date" required value="2026-12-10"></div>
      <div><label for="bCat">Category</label><select id="bCat">${CATEGORIES.filter((c) => c.id !== "income").map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select></div>
      <button class="btn" type="submit">Add bill</button>
    </form></section>
  <section class="card"><table><thead><tr><th>Bill</th><th>Due</th><th style="text-align:right">Amount</th><th>Status</th><th></th></tr></thead><tbody>
  ${sorted.map((b) => { const overdue = !b.paid && b.due < "2026-11-29"; return `<tr><td>${esc(b.name)}<br><span class="mut">${catName(b.category)}${b.autopay ? " · autopay" : ""}</span></td><td>${b.due}</td><td style="text-align:right"><b>${money(b.amount)}</b></td><td><span class="tag ${b.paid ? "paid" : overdue ? "overdue" : "due"}">${b.paid ? "Paid" : overdue ? "Overdue" : "Due"}</span></td><td style="text-align:right">${b.paid ? `<button class="btn ghost small" data-unpay="${b.id}">Undo</button>` : `<button class="btn small" data-pay="${b.id}">Mark paid</button>`} <button class="btn danger small" data-delbill="${b.id}">Delete</button></td></tr>`; }).join("")}
  </tbody></table>
  <p style="margin:12px 0 0" class="mut">Tip: cluster due dates just after payday. <a href="#/guides/bills-calendar">Read the bills calendar guide →</a></p></section>`;
}

export function goals() {
  return `
  <h1 style="font-family:Verdana,sans-serif;font-size:24px;margin:0 0 6px">Savings goals</h1>
  <p class="mut">Add a contribution to any goal — progress bars and finish dates update immediately.</p>
  <section class="cols3">${state.goals.map((g) => { const p = pct(g.saved, g.target); const monthsLeft = g.saved >= g.target ? 0 : Math.ceil((g.target - g.saved) / Math.max(g.monthly, 1)); const done = new Date(2026, 10 + monthsLeft, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" }); return `<div class="card"><h3>${esc(g.name)}</h3><b style="font-size:20px">${money(g.saved)}</b> <span class="mut">of ${money(g.target)} · ${p}%</span>${budgetBar(g.saved, g.target)}<p class="mut">${esc(g.note)}</p><p class="mut">Saving ${money(g.monthly)}/month → done by <b>${g.saved >= g.target ? "now — goal reached!" : done}</b></p><div style="display:flex;gap:8px"><input type="number" min="1" step="1" value="50" data-goalinput="${g.id}" aria-label="Contribution for ${esc(g.name)}" style="width:100px"><button class="btn small" data-goaladd="${g.id}">Add $</button></div></div>`; }).join("")}</section>
  <section class="card" style="margin-top:14px"><h2>Start a new goal</h2>
    <form id="goalForm" class="formgrid">
      <div><label for="gName">Goal name</label><input id="gName" required placeholder="e.g. New sofa"></div>
      <div><label for="gTarget">Target $</label><input id="gTarget" type="number" min="1" required></div>
      <div><label for="gMonthly">Monthly saving $</label><input id="gMonthly" type="number" min="1" required></div>
      <div><label for="gSaved">Already saved $</label><input id="gSaved" type="number" min="0" value="0"></div>
      <button class="btn" type="submit">Add goal</button>
    </form>
    <p class="mut" style="margin:10px 0 0">Emergency fund first, then everything else. <a href="#/guides/emergency-fund">Why the order matters →</a></p></section>`;
}

export function report() {
  const m = state.month, prev = prevMonthKey(m);
  const inc = incomeOf(m), spend = spendOf(m), left = inc - spend;
  const cats = CATEGORIES.filter((c) => c.id !== "income").map((c) => ({ label: c.name, now: catSpend(m, c.id), before: catSpend(prev, c.id) })).filter((r) => r.now || r.before);
  let bal = 0; const pts = [...monthTx(m)].sort((a, b) => a.date.localeCompare(b.date)).map((t) => { bal += t.amount; return { label: t.date.slice(8), value: bal }; });
  const biggest = [...monthTx(m)].filter((t) => t.amount < 0).sort((a, b) => a.amount - b.amount).slice(0, 5);
  const over = Object.keys(state.budgets).filter((id) => catSpend(m, id) > state.budgets[id]);
  return `
  <h1 style="font-family:Verdana,sans-serif;font-size:24px;margin:0 0 6px">Monthly report — ${monthName(m)}</h1>
  <section class="grid">
    <div class="card stat"><b>${money(inc)}</b><span>Income (${monthTx(m).filter((t) => t.amount > 0).length} payments)</span></div>
    <div class="card stat"><b>${money(spend)}</b><span>Spending (${monthTx(m).filter((t) => t.amount < 0).length} purchases)</span></div>
    <div class="card stat"><b class="${left >= 0 ? "up" : "down"}">${money(left)}</b><span>${left >= 0 ? "Surplus" : "Shortfall"} for the month</span></div>
    <div class="card stat"><b>${pct(catSpend(m, "savings"), inc)}%</b><span>Savings rate (target 20%)</span></div>
  </section>
  <section class="cols">
    <div class="card"><h2>Running balance through the month</h2>${line(pts)}<p class="mut">Each dot is the balance after that day's entries. The month ends at <b>${money(left)}</b>.</p></div>
    <div class="card"><h2>Five largest expenses</h2>${biggest.map((t) => `<div class="rowline"><span>${esc(t.label)}<br><span class="mut">${t.date} · ${catName(t.category)}</span></span><span class="neg">${money(t.amount)}</span></div>`).join("")}
    <h2 style="margin-top:14px">Verdict</h2><p>${over.length ? `Over budget in: <b>${over.map(catName).join(", ")}</b>. Trimming the largest of these by 10% next month frees about ${money(Math.max(...over.map((id) => catSpend(m, id))) * 0.1)}.` : `Every category stayed within budget. Consider raising the savings transfer by $25 next month — at that pace the emergency fund finishes a month earlier.`}</p></div>
  </section>
  <section class="card"><h2>Category comparison — ${monthName(m)} vs ${monthName(prev)}</h2>
  <p class="mut">Dark bar: this month. Pale bar: last month.</p>${compareBars(cats)}</section>`;
}

export function guides() {
  return `
  <h1 style="font-family:Verdana,sans-serif;font-size:24px;margin:0 0 6px">Household money guides</h1>
  <p class="mut">Short, specific guides with checklists you can finish in one sitting.</p>
  <section class="cols3">${GUIDES.map((g) => `<div class="card guide-card"><a href="#/guides/${g.id}"><span class="tag">${g.tag}</span> <span class="mut">${g.mins} min read</span><h3 style="margin-top:8px">${g.title}</h3><p>${g.summary}</p><span>Read the guide →</span></a></div>`).join("")}</section>
  <section class="card" style="margin-top:14px"><h2>Quick calculator: how long to save it?</h2>
    <div class="formgrid">
      <div><label for="cTarget">Goal amount $</label><input id="cTarget" type="number" value="1800"></div>
      <div><label for="cMonthly">Save per month $</label><input id="cMonthly" type="number" value="120"></div>
      <div><label for="cStart">Already saved $</label><input id="cStart" type="number" value="640"></div>
      <button class="btn" id="cGo" type="button">Calculate</button>
    </div><div class="calc-out" id="cOut">Press Calculate to see your finish date.</div></section>`;
}

export function guide(id) {
  const g = GUIDES.find((x) => x.id === id);
  if (!g) return `<div class="card"><h2>Guide not found</h2><p>That guide does not exist. <a href="#/guides">Browse all guides →</a></p></div>`;
  return `<article class="article"><p><a href="#/guides">← All guides</a></p>
  <span class="tag">${g.tag}</span> <span class="mut">${g.mins} min read</span>
  <h1>${g.title}</h1><p><b>${g.summary}</b></p>
  ${g.body.map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join("")}
  <div class="callout"><h3>Checklist</h3><ul>${g.checklist.map((c) => `<li>${c}</li>`).join("")}</ul></div>
  <p>Put it into practice: <a href="#/budgets">adjust your budgets</a>, <a href="#/goals">add to a savings goal</a>, or <a href="#/ledger">review this month's ledger</a>.</p></article>`;
}
