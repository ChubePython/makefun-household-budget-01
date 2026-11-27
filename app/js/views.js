// Page renderers — each returns an HTML string for one hash route.
// Pure rendering: reads state, never writes it. All money math lives in
// store.js; all charts in charts.js. Forms live in forms.js.
import { CATEGORIES } from './data.js';
import { money, monthName, monthShort, dayLabel, escapeHtml, clampPct } from './format.js';
import { monthTotals, categoryTotals, budgetStatus, totalBudget, goalProgress, billStatus, monthTransactions, reportHistory, insights } from './store.js';
import { donut, budgetBars, monthBars, savingsLine } from './charts.js';

export function catById(id) {
  return CATEGORIES.find((c) => c.id === id) ?? { id, name: id, color: '#94a3b8' };
}

function catChip(id) {
  const c = catById(id);
  return `<span class="cat-chip"><span class="dot" style="background:${c.color}"></span>${escapeHtml(c.name)}</span>`;
}

function txRow(t) {
  const sign = t.type === 'income' ? '+' : '−';
  const cls = t.type === 'income' ? 'pos' : 'neg';
  return `<tr>
    <td>${dayLabel(t.date)}</td>
    <td><span class="payee">${escapeHtml(t.payee)}</span>${t.note ? `<br><span class="note">${escapeHtml(t.note)}</span>` : ''}</td>
    <td>${catChip(t.category)}</td>
    <td class="num ${cls}">${sign}${money(t.amount)}</td>
    <td class="hide-phone"><span class="row-actions">
      <button class="icon-btn" data-action="edit-tx" data-id="${t.id}">Edit</button>
      <button class="icon-btn" data-action="delete-tx" data-id="${t.id}">Delete</button>
    </span></td>
  </tr>`;
}

function statCard(label, value, sub, tone) {
  return `<div class="stat${tone ? ' ' + tone : ''}"><div class="label">${label}</div><div class="value">${value}</div><div class="sub">${sub}</div></div>`;
}

function head(title, blurb, actions = '') {
  return `<div class="page-head"><div><h1>${title}</h1><p>${blurb}</p></div><div>${actions}</div></div>`;
}

// ---------------- Dashboard ----------------
export function viewDashboard(state) {
  const ym = state.month;
  const t = monthTotals(state, ym);
  const spent = categoryTotals(state, ym);
  const rows = [...spent.entries()]
    .map(([id, value]) => ({ ...catById(id), value, pct: Math.round((value / Math.max(1, t.spending)) * 100) }))
    .sort((a, b) => b.value - a.value);
  const budgets = budgetStatus(state, ym);
  const topBudgets = [...budgets]
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 5)
    // budgetStatus rows carry only the category id + limit; budgetBars
    // needs the display name and color, resolved here (was: "undefined").
    .map((r) => ({ ...r, name: catById(r.category).name, color: catById(r.category).color }));
  const total = totalBudget(state, ym);
  const bills = billStatus(state, ym).filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const recent = monthTransactions(state, ym).slice(0, 8);
  const goals = state.goals.map(goalProgress);
  const rate = t.income > 0 ? Math.round(((t.income - t.spending) / t.income) * 100) : 0;

  const billList = bills.length
    ? bills.slice(0, 4).map((b) => `<div class="bill-row"><div class="grow"><div class="name">${escapeHtml(b.name)}</div><div class="meta">Due day ${b.dueDay} · ${escapeHtml(catById(b.category).name)}</div></div><span class="amt">${money(b.amount)}</span><span class="pill ${b.dueDay < 27 ? 'over' : 'due'}">${b.dueDay < 27 ? 'Overdue' : 'Due'}</span></div>`).join('')
    : `<p class="hint">All bills are paid for ${monthName(ym)}.</p>`;

  return `${head(`Good evening, Maple House`, `Here is ${monthName(ym)} at a glance — what came in, what went out, and what is left for the rest of the month.`, `<button class="btn" data-action="add-tx">+ Add transaction</button>`)}
  <div class="stats">
    ${statCard('Income', money(t.income), '2 salaries + market stall', 'good')}
    ${statCard('Spent', money(t.spending), `${monthTransactions(state, ym).length} transactions`, '')}
    ${statCard('Left to spend', money(t.left), t.left >= 0 ? 'Inside the plan' : 'Over income — slow down', t.left >= 0 ? 'good' : 'warn')}
    ${statCard('Saved this month', rate + '%', `${money(t.left)} of income kept`, 'good')}
  </div>
  <div class="grid grid-main">
    <div class="card">
      <div class="card-head"><h2>Where the money went</h2><a class="link-more" href="#/reports">Full report →</a></div>
      <div class="donut-wrap">
        ${donut(rows)}
        <ul class="legend">${rows.slice(0, 7).map((r) => `<li><span class="dot" style="background:${r.color}"></span>${escapeHtml(r.name)}<span class="amt">${money(r.value)}</span><span class="pct">${r.pct}%</span></li>`).join('')}</ul>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Budgets</h2><a class="link-more" href="#/budgets">All budgets →</a></div>
      <p class="hint" style="margin-top:-6px">${money(total.used)} of ${money(total.limit)} planned · ${Math.round(total.pct)}% used</p>
      ${budgetBars(topBudgets)}
    </div>
  </div>
  <div class="grid grid-2" style="margin-top:16px">
    <div class="card">
      <div class="card-head"><h2>Upcoming bills</h2><a class="link-more" href="#/bills">All bills →</a></div>
      ${billList}
    </div>
    <div class="card">
      <div class="card-head"><h2>Savings goals</h2><a class="link-more" href="#/goals">All goals →</a></div>
      ${goals.map((g) => `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:8px"><strong>${escapeHtml(g.name)}</strong><span>${money(g.saved)} of ${money(g.target)}</span></div><div class="goal-bar"><div class="goal-fill" style="width:${clampPct(g.pct).toFixed(1)}%;background:${g.color}"></div></div><div class="muted" style="font-size:13px">${Math.round(g.pct)}% there · ${money(g.left)} to go</div></div>`).join('')}
    </div>
  </div>
  <div class="card" style="margin-top:16px">
    <div class="card-head"><h2>Recent transactions</h2><a class="link-more" href="#/transactions">See all →</a></div>
    <table><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th><th class="hide-phone"></th></tr></thead>
    <tbody>${recent.map(txRow).join('')}</tbody></table>
  </div>`;
}

// ---------------- Transactions ----------------
export function viewTransactions(state, filters) {
  const ym = state.month;
  let rows = monthTransactions(state, ym);
  const q = (filters.q ?? '').trim().toLowerCase();
  if (q) rows = rows.filter((t) => (t.payee + ' ' + (t.note ?? '')).toLowerCase().includes(q));
  if (filters.category) rows = rows.filter((t) => t.category === filters.category);
  if (filters.type) rows = rows.filter((t) => t.type === filters.type);
  const t = monthTotals(state, ym);
  const catOptions = CATEGORIES.filter((c) => c.id !== 'income' && c.id !== 'savings')
    .map((c) => `<option value="${c.id}"${filters.category === c.id ? ' selected' : ''}>${escapeHtml(c.name)}</option>`).join('');

  return `${head('Transactions', `${rows.length} shown for ${monthName(ym)} · ${money(t.income)} in, ${money(t.spending)} out. Every row can be edited or deleted.`, `<button class="btn" data-action="add-tx">+ Add transaction</button>`)}
  <div class="card">
    <div class="toolbar">
      <input type="search" id="f-q" placeholder="Search payee or note…" value="${escapeHtml(filters.q ?? '')}" aria-label="Search transactions">
      <select id="f-cat" aria-label="Filter by category"><option value="">All categories</option>${catOptions}</select>
      <select id="f-type" aria-label="Filter by type">
        <option value="">Income + spending</option>
        <option value="income"${filters.type === 'income' ? ' selected' : ''}>Income only</option>
        <option value="expense"${filters.type === 'expense' ? ' selected' : ''}>Spending only</option>
      </select>
    </div>
    ${rows.length ? `<table><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class="num">Amount</th><th class="hide-phone"></th></tr></thead><tbody>${rows.map(txRow).join('')}</tbody></table>` : `<p class="empty">No transactions match these filters. Try clearing the search.</p>`}
  </div>`;
}

// ---------------- Budgets ----------------
export function viewBudgets(state) {
  const ym = state.month;
  const rows = budgetStatus(state, ym);
  const total = totalBudget(state, ym);
  const over = rows.filter((r) => r.over);
  return `${head('Monthly budgets', `Limits for ${monthName(ym)}. Change any limit — the totals and the dashboard update at once.`, '')}
  <div class="stats" style="grid-template-columns:repeat(3,1fr)">
    ${statCard('Planned', money(total.limit), 'Across ' + rows.length + ' categories', '')}
    ${statCard('Spent so far', money(total.used), Math.round(total.pct) + '% of plan', total.left < 0 ? 'warn' : '')}
    ${statCard(total.left >= 0 ? 'Still in the plan' : 'Over plan', money(Math.abs(total.left)), over.length ? over.length + ' categor' + (over.length > 1 ? 'ies' : 'y') + ' over' : 'Every category inside its limit', total.left >= 0 ? 'good' : 'warn')}
  </div>
  <div class="card">
    ${over.length ? `<p style="background:var(--red-soft);border-radius:10px;padding:10px 14px"><strong>Over budget:</strong> ${over.map((r) => `${escapeHtml(catById(r.category).name)} by ${money(r.used - r.limit)}`).join(', ')}. Move money from a quiet category or raise the limit if the month really needs it.</p>` : `<p style="background:var(--green-soft);border-radius:10px;padding:10px 14px"><strong>On track:</strong> no category is over its limit this month.</p>`}
    ${rows.map((r) => `<div class="bill-row"><div class="grow"><div class="name">${escapeHtml(catById(r.category).name)}</div><div class="bbar-track" style="max-width:420px"><div class="bbar-fill" style="width:${clampPct(r.pct).toFixed(1)}%;background:${r.over ? '#b8455a' : catById(r.category).color}"></div></div><div class="bbar-sub">${money(r.used)} of ${money(r.limit)} · ${Math.round(r.pct)}% used${r.over ? ` · over by ${money(r.used - r.limit)}` : ` · ${money(r.limit - r.used)} left`}</div></div><label style="display:flex;gap:6px;align-items:center;font-size:13px;color:var(--muted)">Limit $<input type="number" min="0" step="10" value="${r.limit}" data-budget="${r.category}" style="width:88px;padding:6px 8px;border:1.5px solid var(--line);border-radius:8px" aria-label="Monthly limit for ${escapeHtml(catById(r.category).name)}"></label></div>`).join('')}
    <p class="hint" style="margin-top:14px">Limits save automatically when you change a number.</p>
  </div>`;
}

// ---------------- Bills ----------------
export function viewBills(state) {
  const ym = state.month;
  const rows = billStatus(state, ym);
  const total = rows.reduce((s, b) => s + b.amount, 0);
  const paidTotal = rows.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaid = rows.filter((b) => !b.paid);
  return `${head('Bills & recurring payments', `${rows.length} recurring bills · ${money(total)} a month · ${money(paidTotal)} already paid for ${monthName(ym)}. Tick a bill when it clears.`, '')}
  <div class="stats" style="grid-template-columns:repeat(3,1fr)">
    ${statCard('Monthly bills', money(total), rows.length + ' recurring payments', '')}
    ${statCard('Paid', money(paidTotal), rows.filter((b) => b.paid).length + ' of ' + rows.length + ' paid', 'good')}
    ${statCard('Still to pay', money(total - paidTotal), unpaid.length + ' bill' + (unpaid.length === 1 ? '' : 's') + ' left', unpaid.length ? '' : 'good')}
  </div>
  <div class="card">
    ${rows.sort((a, b) => a.dueDay - b.dueDay).map((b) => `<div class="bill-row">
      <input type="checkbox" data-bill="${b.id}" ${b.paid ? 'checked' : ''} aria-label="Mark ${escapeHtml(b.name)} paid" style="width:19px;height:19px;accent-color:#2f6b4f">
      <div class="grow"><div class="name">${escapeHtml(b.name)}</div><div class="meta">${escapeHtml(catById(b.category).name)} · due day ${b.dueDay} · ${b.autopay ? 'autopay on' : 'pay by hand'}</div></div>
      <span class="amt">${money(b.amount)}</span>
      <span class="pill ${b.paid ? 'paid' : 'due'}">${b.paid ? 'Paid' : 'Due day ' + b.dueDay}</span>
    </div>`).join('')}
    <p class="hint" style="margin-top:14px">Autopay bills clear themselves on their due day in real life — here you tick them off so the month's picture stays honest.</p>
  </div>`;
}

// ---------------- Goals ----------------
export function viewGoals(state) {
  const goals = state.goals.map(goalProgress);
  const saved = goals.reduce((s, g) => s + g.saved, 0);
  const target = goals.reduce((s, g) => s + g.target, 0);
  return `${head('Savings goals', `${money(saved)} saved toward ${money(target)} of goals. Add money whenever there is some to spare — small, regular amounts win.`, `<button class="btn" data-action="add-goal">+ New goal</button>`)}
  <div class="grid grid-3">
    ${goals.map((g) => `<div class="card goal-card">
      <h2>${escapeHtml(g.name)}</h2>
      <div class="big">${money(g.saved)} <span class="muted" style="font-size:15px">of ${money(g.target)}</span></div>
      <div class="goal-bar"><div class="goal-fill" style="width:${clampPct(g.pct).toFixed(1)}%;background:${g.color}"></div></div>
      <p class="muted">${Math.round(g.pct)}% there · ${g.done ? 'Goal reached — well done!' : money(g.left) + ' to go · due ' + g.deadline}</p>
      <button class="btn secondary small" data-action="add-money" data-id="${g.id}">+ Add money</button>
    </div>`).join('')}
  </div>
  <div class="card" style="margin-top:16px">
    <h2>How the goals are going</h2>
    <p>The emergency fund is the priority: three months of costs is ${money(9000)}, and the house is ${Math.round((5400 / 9000) * 100)}% there. The coast trip is on track for June, and June's bike is one small top-up from done. Money added here is counted as savings, not spending — it never shows up in the monthly spending total.</p>
  </div>`;
}

// ---------------- Reports ----------------
export function viewReports(state) {
  const ym = state.month;
  const hist = reportHistory(state);
  const bars = monthBars(hist.map((h) => ({ label: monthShort(h.month).slice(0, 3), income: h.income, spending: h.spending })));
  const rates = hist.map((h) => ({ label: monthShort(h.month).slice(0, 3), rate: h.income > 0 ? ((h.income - h.spending) / h.income) * 100 : 0 }));
  const spent = categoryTotals(state, ym);
  const rows = [...spent.entries()]
    .map(([id, value]) => ({ ...catById(id), value }))
    .sort((a, b) => b.value - a.value);
  const t = monthTotals(state, ym);
  const list = insights(state, ym);
  return `${head('Reports & insights', `Six months of ${state.household.name} in numbers — trends, the savings rate, and what to do about ${monthName(ym)}.`, '')}
  <div class="grid grid-2">
    <div class="card">
      <div class="card-head"><h2>Income vs spending</h2><span class="hint">Last 6 months</span></div>
      ${bars}
      <div class="legend-inline"><span><i style="background:#2f6b4f"></i>Income</span><span><i style="background:#c2703d"></i>Spending</span></div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Savings rate</h2><span class="hint">% of income kept</span></div>
      ${savingsLine(rates)}
      <p class="hint">This month: <strong>${Math.round(((t.income - t.spending) / Math.max(1, t.income)) * 100)}%</strong> kept (${money(t.left)} of ${money(t.income)}). The house rule is 20% — anything above it is a good month.</p>
    </div>
  </div>
  <div class="grid grid-main" style="margin-top:16px">
    <div class="card">
      <div class="card-head"><h2>Where ${monthName(ym)} went</h2><span class="hint">${money(t.spending)} total</span></div>
      <table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Share</th></tr></thead>
      <tbody>${rows.map((r) => `<tr><td>${catChip(r.id)}</td><td class="num">${money(r.value)}</td><td class="num">${Math.round((r.value / Math.max(1, t.spending)) * 100)}%</td></tr>`).join('')}</tbody></table>
    </div>
    <div class="card">
      <h2>What the numbers say</h2>
      ${list.map((i) => `<div class="insight ${i.kind}"><span class="mark">${i.kind === 'good' ? '✓' : i.kind === 'warn' ? '!' : 'i'}</span><span>${escapeHtml(i.text)}</span></div>`).join('')}
    </div>
  </div>`;
}
