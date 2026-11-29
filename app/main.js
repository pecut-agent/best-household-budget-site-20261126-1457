// Router + control wiring. Hash routes keep every page reachable by link
// with no server and no build step.
import { state, money, monthName, prevMonthKey, nextMonthKey, nextId } from "./data.js";
import * as V from "./views.js";

const app = document.getElementById("app");
const monthLabel = document.getElementById("monthLabel");

function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

function setMonth(m) {
  state.month = m;
  monthLabel.textContent = monthName(m);
  render();
}
document.getElementById("prevMonth").addEventListener("click", () => setMonth(prevMonthKey(state.month)));
document.getElementById("nextMonth").addEventListener("click", () => setMonth(nextMonthKey(state.month)));

function wireLedger() {
  const filter = { q: "", cat: "", type: "" };
  let editing = null;
  const draw = () => {
    const { html, inc, out } = V.txRows(filter);
    document.getElementById("txTable").innerHTML = html;
    document.getElementById("txTotals").innerHTML = `Showing income <b>${money(inc)}</b> and spending <b>${money(out)}</b> — net <b>${money(inc - out)}</b>.`;
    app.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => {
      const i = state.transactions.findIndex((t) => t.id === Number(b.dataset.del));
      const gone = state.transactions.splice(i, 1)[0];
      toast(`Deleted “${gone.label}”`); draw();
    }));
    app.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
      const t = state.transactions.find((x) => x.id === Number(b.dataset.edit));
      editing = t.id;
      document.getElementById("fDate").value = t.date;
      document.getElementById("fLabel").value = t.label;
      document.getElementById("fCat").value = t.category;
      document.getElementById("fAmt").value = t.amount;
      document.getElementById("formTitle").textContent = "Edit transaction";
      document.getElementById("fSubmit").textContent = "Save changes";
      document.getElementById("fCancel").hidden = false;
      document.getElementById("fLabel").focus();
    }));
  };
  draw();
  document.getElementById("q").addEventListener("input", (e) => { filter.q = e.target.value; draw(); });
  document.getElementById("fcat").addEventListener("change", (e) => { filter.cat = e.target.value; draw(); });
  document.getElementById("ftype").addEventListener("change", (e) => { filter.type = e.target.value; draw(); });
  const resetForm = () => {
    editing = null;
    document.getElementById("txForm").reset();
    document.getElementById("fDate").value = state.month + "-15";
    document.getElementById("formTitle").textContent = "Add a transaction";
    document.getElementById("fSubmit").textContent = "Add entry";
    document.getElementById("fCancel").hidden = true;
  };
  document.getElementById("fCancel").addEventListener("click", resetForm);
  document.getElementById("txForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const entry = {
      date: document.getElementById("fDate").value,
      label: document.getElementById("fLabel").value.trim(),
      category: document.getElementById("fCat").value,
      amount: Number(document.getElementById("fAmt").value),
    };
    if (!entry.date || !entry.label || !entry.amount) { toast("Fill date, description and a non-zero amount."); return; }
    if (editing) {
      Object.assign(state.transactions.find((t) => t.id === editing), entry);
      toast("Entry updated.");
    } else {
      state.transactions.push({ id: nextId(), ...entry });
      toast(`Added “${entry.label}” (${money(entry.amount)}).`);
    }
    resetForm(); draw();
  });
}

function wireBudgets() {
  document.getElementById("splitBox").innerHTML = V.splitHtml();
  app.querySelectorAll("[data-savebudget]").forEach((b) => b.addEventListener("click", () => {
    const id = b.dataset.savebudget;
    const input = app.querySelector(`[data-budget="${id}"]`);
    const v = Number(input.value);
    if (!(v >= 0)) { toast("Budget must be zero or more."); return; }
    state.budgets[id] = v;
    toast("Budget saved."); render();
  }));
}

function wireBills() {
  app.querySelectorAll("[data-pay]").forEach((b) => b.addEventListener("click", () => {
    const bill = state.bills.find((x) => x.id === Number(b.dataset.pay));
    bill.paid = true;
    state.transactions.push({ id: nextId(), date: bill.due, label: bill.name + " (bill paid)", category: bill.category, amount: -bill.amount });
    toast(`Paid ${bill.name} — added to the ${bill.due.slice(0, 7)} ledger.`); render();
  }));
  app.querySelectorAll("[data-unpay]").forEach((b) => b.addEventListener("click", () => {
    state.bills.find((x) => x.id === Number(b.dataset.unpay)).paid = false;
    toast("Marked unpaid (ledger entry kept — delete it there if needed)."); render();
  }));
  app.querySelectorAll("[data-delbill]").forEach((b) => b.addEventListener("click", () => {
    const i = state.bills.findIndex((x) => x.id === Number(b.dataset.delbill));
    toast(`Deleted bill “${state.bills.splice(i, 1)[0].name}”.`); render();
  }));
  document.getElementById("billForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const bill = { id: nextId(), name: document.getElementById("bName").value.trim(), amount: Number(document.getElementById("bAmt").value), due: document.getElementById("bDue").value, category: document.getElementById("bCat").value, paid: false, autopay: false };
    if (!bill.name || !(bill.amount > 0) || !bill.due) { toast("Fill name, a positive amount and a due date."); return; }
    state.bills.push(bill); toast(`Bill “${bill.name}” added.`); render();
  });
}

function wireGoals() {
  app.querySelectorAll("[data-goaladd]").forEach((b) => b.addEventListener("click", () => {
    const g = state.goals.find((x) => x.id === Number(b.dataset.goaladd));
    const v = Number(app.querySelector(`[data-goalinput="${g.id}"]`).value);
    if (!(v > 0)) { toast("Enter a positive contribution."); return; }
    g.saved = Math.min(g.saved + v, g.target * 2);
    toast(`Added ${money(v)} to “${g.name}”.`); render();
  }));
  document.getElementById("goalForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const g = { id: nextId(), name: document.getElementById("gName").value.trim(), target: Number(document.getElementById("gTarget").value), monthly: Number(document.getElementById("gMonthly").value), saved: Number(document.getElementById("gSaved").value) || 0, note: "New goal — add a contribution to get moving." };
    if (!g.name || !(g.target > 0) || !(g.monthly > 0)) { toast("Fill name, target and monthly saving."); return; }
    state.goals.push(g); toast(`Goal “${g.name}” created.`); render();
  });
}

function wireGuides() {
  const go = document.getElementById("cGo");
  if (!go) return;
  go.addEventListener("click", () => {
    const target = Number(document.getElementById("cTarget").value), monthly = Number(document.getElementById("cMonthly").value), start = Number(document.getElementById("cStart").value) || 0;
    const out = document.getElementById("cOut");
    if (!(target > 0) || !(monthly > 0)) { out.textContent = "Enter a goal above $0 and a monthly saving above $0."; return; }
    if (start >= target) { out.textContent = `You already have ${money(start)} — the ${money(target)} goal is reached.`; return; }
    const months = Math.ceil((target - start) / monthly);
    const done = new Date(2026, 10 + months, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    out.innerHTML = `Saving <b>${money(monthly)}</b> a month from ${money(start)}, you reach <b>${money(target)}</b> in <b>${months} months</b> — by <b>${done}</b>. Saving ${money(monthly + 25)} instead finishes in ${Math.ceil((target - start) / (monthly + 25))} months.`;
  });
}

function render() {
  const hash = location.hash || "#/";
  const [, page, arg] = hash.split("/");
  document.querySelectorAll("[data-nav]").forEach((a) => a.classList.toggle("on", a.dataset.nav === (page || "dashboard")));
  monthLabel.textContent = monthName(state.month);
  if (page === "ledger") { app.innerHTML = V.ledger(); wireLedger(); }
  else if (page === "budgets") { app.innerHTML = V.budgets(); wireBudgets(); }
  else if (page === "bills") { app.innerHTML = V.bills(); wireBills(); }
  else if (page === "goals") { app.innerHTML = V.goals(); wireGoals(); }
  else if (page === "report") { app.innerHTML = V.report(); }
  else if (page === "guides" && arg) { app.innerHTML = V.guide(arg); }
  else if (page === "guides") { app.innerHTML = V.guides(); wireGuides(); }
  else { app.innerHTML = V.dashboard(); }
  window.scrollTo(0, 0);
}
window.addEventListener("hashchange", render);
render();
