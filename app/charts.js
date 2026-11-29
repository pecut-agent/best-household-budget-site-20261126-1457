// Hand-drawn SVG charts (no libraries): donut of category spend, weekly bars,
// and a running-balance line. Each returns an SVG string sized by viewBox.
import { catColor, catName, money } from "./data.js";

export function donut(parts) {
  // parts: [{id, value}] — draws a ring with a centre total.
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  const R = 70, C = 2 * Math.PI * R;
  let off = 0, segs = "";
  for (const p of parts) {
    const len = (p.value / total) * C;
    segs += `<circle cx="90" cy="90" r="${R}" fill="none" stroke="${catColor(p.id)}" stroke-width="26" stroke-dasharray="${Math.max(len - 2, 0)} ${C}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)"><title>${catName(p.id)}: ${money(p.value)}</title></circle>`;
    off += len;
  }
  return `<svg viewBox="0 0 180 180" width="180" height="180" role="img" aria-label="Spending by category">${segs}<text x="90" y="86" text-anchor="middle" font-size="15" font-weight="bold" fill="#1d2a24">${money(total)}</text><text x="90" y="104" text-anchor="middle" font-size="10" fill="#5b6b62">spent this month</text></svg>`;
}

export function bars(rows, color = "#1e7a4f") {
  // rows: [{label, value}]
  const max = Math.max(...rows.map((r) => r.value), 1);
  const w = 460, h = 190, base = 160, bw = Math.min(64, (w - 40) / rows.length - 14);
  let out = `<line x1="10" y1="${base}" x2="${w - 10}" y2="${base}" stroke="#cfc6ad"/>`;
  rows.forEach((r, i) => {
    const bh = Math.round((r.value / max) * 120);
    const x = 24 + i * ((w - 40) / rows.length);
    out += `<rect x="${x}" y="${base - bh}" width="${bw}" height="${bh}" rx="5" fill="${color}"><title>${r.label}: ${money(r.value)}</title></rect><text x="${x + bw / 2}" y="${base - bh - 5}" text-anchor="middle" font-size="10.5" fill="#1d2a24">${money(r.value).replace(".00", "")}</text><text x="${x + bw / 2}" y="${base + 15}" text-anchor="middle" font-size="10.5" fill="#5b6b62">${r.label}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Weekly spending bars">${out}</svg>`;
}

export function line(points) {
  // points: [{label, value}] running balance across the month.
  const w = 460, h = 190, pad = 34;
  const vals = points.map((p) => p.value);
  const min = Math.min(...vals, 0), max = Math.max(...vals, 1);
  const X = (i) => pad + (i * (w - pad - 12)) / Math.max(points.length - 1, 1);
  const Y = (v) => 16 + (1 - (v - min) / (max - min || 1)) * (h - 52);
  const path = points.map((p, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(p.value).toFixed(1)}`).join(" ");
  const zeroY = Y(0);
  let dots = "";
  points.forEach((p, i) => { if (i % Math.ceil(points.length / 6) === 0 || i === points.length - 1) dots += `<circle cx="${X(i)}" cy="${Y(p.value)}" r="3" fill="#2b5ea7"><title>${p.label}: ${money(p.value)}</title></circle><text x="${X(i)}" y="${h - 6}" text-anchor="middle" font-size="9.5" fill="#5b6b62">${p.label}</text>`; });
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" aria-label="Running balance through the month"><line x1="${pad}" y1="${zeroY}" x2="${w - 10}" y2="${zeroY}" stroke="#cfc6ad" stroke-dasharray="4 3"/><path d="${path}" fill="none" stroke="#2b5ea7" stroke-width="2.5"/>${dots}<text x="${pad}" y="12" font-size="10.5" fill="#5b6b62">peak ${money(max)}</text></svg>`;
}

export function compareBars(rows) {
  // rows: [{label, now, before}] two bars per category.
  const max = Math.max(...rows.flatMap((r) => [r.now, r.before]), 1);
  let out = "";
  for (const r of rows) {
    out += `<div class="rowline"><span style="flex:0 0 130px">${r.label}</span><span style="flex:1"><span class="bar" style="margin:2px 0"><i style="width:${(r.now / max) * 100}%"></i></span><span class="bar" style="margin:2px 0"><i style="width:${(r.before / max) * 100}%;background:#c9bfa4"></i></span></span><span style="flex:0 0 150px;text-align:right">${money(r.now)} <span class="mut">vs ${money(r.before)}</span></span></div>`;
  }
  return out;
}
