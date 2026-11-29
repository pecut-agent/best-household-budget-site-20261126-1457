// Seeded sample household: the Okafor family, two earners, one child, renting.
// All money in dollars. Dates are ISO days; months are "2026-10" style keys.
export const CATEGORIES = [
  { id: "housing", name: "Housing", color: "#2b5ea7" },
  { id: "groceries", name: "Groceries", color: "#1e7a4f" },
  { id: "utilities", name: "Utilities", color: "#14707a" },
  { id: "transport", name: "Transport", color: "#c47b12" },
  { id: "health", name: "Health", color: "#b3402e" },
  { id: "kids", name: "Kids & school", color: "#7a4a8c" },
  { id: "dining", name: "Eating out", color: "#d2691e" },
  { id: "fun", name: "Fun & subscriptions", color: "#8c6d1f" },
  { id: "savings", name: "Savings", color: "#35a06b" },
  { id: "income", name: "Income", color: "#143527" },
];
export const catName = (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || id;
export const catColor = (id) => (CATEGORIES.find((c) => c.id === id) || {}).color || "#888";

let seq = 100;
const T = (date, label, category, amount) => ({ id: ++seq, date, label, category, amount });

export const state = {
  month: "2026-11",
  transactions: [
    // November 2026
    T("2026-11-01", "Rent — Maple St flat", "housing", -1450),
    T("2026-11-01", "Amara salary (clinic)", "income", 2640),
    T("2026-11-03", "Weekly shop — FreshMart", "groceries", -132.4),
    T("2026-11-04", "Electricity bill", "utilities", -86.2),
    T("2026-11-05", "Bus passes x2", "transport", -98),
    T("2026-11-06", "Pharmacy — inhaler refill", "health", -24.5),
    T("2026-11-07", "School lunch account top-up", "kids", -60),
    T("2026-11-08", "Dinner — noodle bar (family)", "dining", -54.8),
    T("2026-11-10", "Weekly shop — FreshMart", "groceries", -118.75),
    T("2026-11-11", "Water bill", "utilities", -41.3),
    T("2026-11-12", "Streaming bundle", "fun", -19.99),
    T("2026-11-13", "Fuel — car share top-up", "transport", -45),
    T("2026-11-14", "Winter boots for Zara", "kids", -52),
    T("2026-11-15", "Chidi salary (warehouse lead)", "income", 2180),
    T("2026-11-16", "Internet bill", "utilities", -49.99),
    T("2026-11-17", "Weekly shop — market + FreshMart", "groceries", -141.2),
    T("2026-11-18", "Dentist check-up (Amara)", "health", -70),
    T("2026-11-19", "Coffee & pastries (weekend)", "dining", -23.6),
    T("2026-11-20", "Transfer to emergency fund", "savings", -300),
    T("2026-11-21", "Birthday gift — cousin", "fun", -35),
    T("2026-11-22", "Weekly shop — FreshMart", "groceries", -109.6),
    T("2026-11-24", "Phone bills x2", "utilities", -58),
    T("2026-11-25", "School trip fee", "kids", -28),
    T("2026-11-26", "Freelance design (Amara, side job)", "income", 240),
    T("2026-11-27", "Takeaway pizza night", "dining", -38.5),
    T("2026-11-28", "Household supplies", "groceries", -36.8),
    // October 2026 (comparison month)
    T("2026-10-01", "Rent — Maple St flat", "housing", -1450),
    T("2026-10-01", "Amara salary (clinic)", "income", 2640),
    T("2026-10-04", "Weekly shop — FreshMart", "groceries", -127.9),
    T("2026-10-06", "Electricity bill", "utilities", -79.4),
    T("2026-10-07", "Bus passes x2", "transport", -98),
    T("2026-10-09", "Weekly shop — FreshMart", "groceries", -133.1),
    T("2026-10-11", "Water bill", "utilities", -39.8),
    T("2026-10-13", "GP visit co-pay", "health", -30),
    T("2026-10-15", "Chidi salary (warehouse lead)", "income", 2180),
    T("2026-10-16", "Internet bill", "utilities", -49.99),
    T("2026-10-17", "Weekly shop — FreshMart", "groceries", -121.45),
    T("2026-10-18", "Cinema tickets", "fun", -32),
    T("2026-10-20", "Transfer to emergency fund", "savings", -250),
    T("2026-10-21", "School uniform top-up", "kids", -44),
    T("2026-10-23", "Restaurant — anniversary", "dining", -86),
    T("2026-10-24", "Phone bills x2", "utilities", -58),
    T("2026-10-25", "Weekly shop — FreshMart", "groceries", -115.3),
    T("2026-10-27", "Fuel — car share top-up", "transport", -52),
    T("2026-10-29", "Streaming bundle", "fun", -19.99),
  ],
  budgets: { housing: 1450, groceries: 550, utilities: 260, transport: 180, health: 120, kids: 150, dining: 140, fun: 90, savings: 300 },
  bills: [
    { id: 1, name: "Rent — Maple St flat", amount: 1450, due: "2026-12-01", category: "housing", paid: false, autopay: true },
    { id: 2, name: "Electricity", amount: 86.2, due: "2026-12-04", category: "utilities", paid: false, autopay: true },
    { id: 3, name: "Water", amount: 41.3, due: "2026-12-11", category: "utilities", paid: false, autopay: false },
    { id: 4, name: "Internet", amount: 49.99, due: "2026-12-16", category: "utilities", paid: false, autopay: true },
    { id: 5, name: "Phone bills x2", amount: 58, due: "2026-12-24", category: "utilities", paid: false, autopay: true },
    { id: 6, name: "Renter's insurance", amount: 22.5, due: "2026-11-30", category: "housing", paid: false, autopay: false },
    { id: 7, name: "Bus passes renewal", amount: 98, due: "2026-12-05", category: "transport", paid: false, autopay: false },
    { id: 8, name: "School lunch account", amount: 60, due: "2026-12-07", category: "kids", paid: false, autopay: false },
  ],
  goals: [
    { id: 1, name: "Emergency fund (3 months of essentials)", target: 7200, saved: 4150, monthly: 300, note: "Covers rent, utilities, groceries and transport if income stops." },
    { id: 2, name: "Family trip — coast, summer 2027", target: 1800, saved: 640, monthly: 120, note: "Train, 4 nights self-catering, food and one big day out." },
    { id: 3, name: "Replace the washing machine", target: 650, saved: 410, monthly: 60, note: "Current machine is 9 years old; saving before it breaks beats credit." },
    { id: 4, name: "Zara's first laptop (school, 2027)", target: 500, saved: 125, monthly: 40, note: "Refurbished model is fine; saving $40 a month gets there by spring." },
  ],
};

export const monthTx = (m) => state.transactions.filter((t) => t.date.startsWith(m));
export const incomeOf = (m) => monthTx(m).filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
export const spendOf = (m) => monthTx(m).filter((t) => t.amount < 0).reduce((s, t) => s - t.amount, 0);
export const catSpend = (m, cat) => monthTx(m).filter((t) => t.category === cat && t.amount < 0).reduce((s, t) => s - t.amount, 0);
export const money = (n) => (n < 0 ? "−$" : "$") + Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const monthName = (m) => new Date(m + "-02T00:00:00").toLocaleDateString("en-US", { month: "long", year: "numeric" });
export const prevMonthKey = (m) => { const [y, mo] = m.split("-").map(Number); const d = new Date(y, mo - 2, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
export const nextMonthKey = (m) => { const [y, mo] = m.split("-").map(Number); const d = new Date(y, mo, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
export const nextId = () => ++seq;
