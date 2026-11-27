// Household state and all money math — pure logic, no DOM.
// The store keeps one plain object; the app persists it to localStorage and
// re-renders after every change. Every function here is unit-tested in
// tests/store.test.mjs (run with plain node, no browser needed).
import { BUDGETS, BILLS, CATEGORIES, GOALS, HISTORY, TRANSACTIONS, HOUSEHOLD } from './data.js';

export const STORAGE_KEY = 'maple-house-budget-v1';

export function freshState() {
  return {
    household: { ...HOUSEHOLD },
    transactions: structuredClone(TRANSACTIONS),
    budgets: structuredClone(BUDGETS),
    bills: structuredClone(BILLS),
    goals: structuredClone(GOALS),
    history: structuredClone(HISTORY),
    paidBills: { '2026-11': ['bill-rent', 'bill-electric', 'bill-water', 'bill-internet', 'bill-car', 'bill-stream'] },
    month: HOUSEHOLD.month,
  };
}

export function loadState(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    return { ...freshState(), ...parsed };
  } catch {
    return freshState();
  }
}

export function saveState(state, storage) {
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function monthTransactions(state, ym) {
  return state.transactions.filter((t) => t.date.startsWith(ym)).sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function monthTotals(state, ym) {
  let income = 0;
  let spending = 0;
  for (const t of state.transactions) {
    if (!t.date.startsWith(ym)) continue;
    if (t.type === 'income') income += t.amount;
    else spending += t.amount;
  }
  return { income, spending, left: income - spending, rate: income > 0 ? (spending / income) * 100 : 0 };
}

export function categoryTotals(state, ym) {
  const out = new Map();
  for (const t of state.transactions) {
    if (t.type !== 'expense' || !t.date.startsWith(ym)) continue;
    out.set(t.category, (out.get(t.category) ?? 0) + t.amount);
  }
  return out;
}

export function budgetStatus(state, ym) {
  const spent = categoryTotals(state, ym);
  return state.budgets.map((b) => {
    const used = spent.get(b.category) ?? 0;
    return { ...b, used, left: b.limit - used, pct: b.limit > 0 ? (used / b.limit) * 100 : 0, over: used > b.limit };
  });
}

export function totalBudget(state, ym) {
  const rows = budgetStatus(state, ym);
  const limit = rows.reduce((s, r) => s + r.limit, 0);
  const used = rows.reduce((s, r) => s + r.used, 0);
  return { limit, used, left: limit - used, pct: limit > 0 ? (used / limit) * 100 : 0 };
}

export function goalProgress(goal) {
  const pct = goal.target > 0 ? (goal.saved / goal.target) * 100 : 0;
  return { ...goal, pct, left: Math.max(0, goal.target - goal.saved), done: goal.saved >= goal.target };
}

export function billStatus(state, ym) {
  const paid = new Set(state.paidBills[ym] ?? []);
  return state.bills.map((b) => ({ ...b, paid: paid.has(b.id) }));
}

export function upcomingBills(state, ym, todayDay) {
  return billStatus(state, ym)
    .filter((b) => !b.paid && b.dueDay >= todayDay)
    .sort((a, b) => a.dueDay - b.dueDay);
}

export function addTransaction(state, tx) {
  const id = `u${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`;
  const row = { id, ...tx, amount: Math.round(Math.abs(tx.amount) * 100) / 100 };
  state.transactions.push(row);
  return row;
}

export function updateTransaction(state, id, patch) {
  const row = state.transactions.find((t) => t.id === id);
  if (!row) return null;
  Object.assign(row, patch);
  if (patch.amount !== undefined) row.amount = Math.round(Math.abs(patch.amount) * 100) / 100;
  return row;
}

export function deleteTransaction(state, id) {
  const i = state.transactions.findIndex((t) => t.id === id);
  if (i === -1) return false;
  state.transactions.splice(i, 1);
  return true;
}

export function setBudgetLimit(state, category, limit) {
  const row = state.budgets.find((b) => b.category === category);
  if (!row) return false;
  row.limit = Math.max(0, Math.round(limit));
  return true;
}

export function toggleBillPaid(state, ym, billId) {
  const list = new Set(state.paidBills[ym] ?? []);
  if (list.has(billId)) list.delete(billId);
  else list.add(billId);
  state.paidBills[ym] = [...list];
  return list.has(billId);
}

export function contributeGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return null;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  return goal;
}

export function addGoal(state, goal) {
  const id = `g${Date.now().toString(36)}`;
  const row = { id, saved: 0, color: '#4a7fa5', ...goal };
  state.goals.push(row);
  return row;
}

// Month history for the Reports page: live November comes from the ledger,
// earlier months from the stored history rows.
export function reportHistory(state) {
  const live = monthTotals(state, state.month);
  return state.history.map((h) => (h.month === state.month ? { ...h, spending: live.spending } : h));
}

// Plain-language insights for the Reports page, computed from real figures.
export function insights(state, ym) {
  const out = [];
  const { income, spending } = monthTotals(state, ym);
  const spent = categoryTotals(state, ym);
  const rows = budgetStatus(state, ym);
  if (income > 0) {
    out.push({
      kind: spending < income ? 'good' : 'warn',
      text: `You kept ${moneyShort(income - spending)} of ${moneyShort(income)} income this month — a ${Math.round(((income - spending) / income) * 100)}% savings rate.`,
    });
  }
  let top = null;
  for (const [cat, amt] of spent) if (!top || amt > top[1]) top = [cat, amt];
  if (top) {
    const cat = state.budgets.find((b) => b.category === top[0]);
    out.push({ kind: 'info', text: `Biggest bucket: ${cat ? catName(state, top[0]) : top[0]} at ${moneyShort(top[1])} — ${Math.round((top[1] / Math.max(1, spending)) * 100)}% of all spending.` });
  }
  const over = rows.filter((r) => r.over);
  if (over.length) {
    out.push({ kind: 'warn', text: `${over.map((r) => `${catName(state, r.category)} (+${moneyShort(r.used - r.limit)})`).join(', ')} went over budget. Trim one of them next month to stay on plan.` });
  } else {
    const tight = rows.filter((r) => r.pct >= 85).map((r) => catName(state, r.category));
    if (tight.length) out.push({ kind: 'info', text: `${tight.join(', ')} ${tight.length > 1 ? 'are' : 'is'} close to the limit (85%+ used) — watch them before month-end.` });
    else out.push({ kind: 'good', text: 'Every budget is inside its limit. Nothing is over — a rare, good month.' });
  }
  const unpaid = billStatus(state, ym).filter((b) => !b.paid);
  if (unpaid.length) out.push({ kind: 'warn', text: `${unpaid.length} bill${unpaid.length > 1 ? 's' : ''} still unpaid this month (${unpaid.map((b) => b.name).join(', ')}).` });
  else out.push({ kind: 'good', text: 'All bills are paid for this month.' });
  return out;
}

function moneyShort(n) {
  return `$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
}

function catName(state, id) {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}
