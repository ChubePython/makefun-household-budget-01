// Modal forms — add/edit transaction, add money to a goal, new goal.
// One job: collect input, validate it, hand a clean object back to the app.
// The dialog element lives in index.html; this module fills and opens it.
import { CATEGORIES } from './data.js';
import { escapeHtml } from './format.js';

function txOptions(selected) {
  return CATEGORIES.filter((c) => c.id !== 'savings')
    .map((c) => `<option value="${c.id}"${c.id === selected ? ' selected' : ''}>${escapeHtml(c.name)}</option>`)
    .join('');
}

export function openTransactionDialog(dlg, existing) {
  const t = existing ?? { date: '2026-11-27', type: 'expense', category: 'groceries', payee: '', note: '', amount: '' };
  dlg.innerHTML = `<h2>${existing ? 'Edit transaction' : 'Add a transaction'}</h2>
  <form method="dialog" id="tx-form" data-id="${existing ? existing.id : ''}">
    <div class="field-row">
      <div class="field"><label for="tx-type">Type</label>
        <select id="tx-type" name="type">
          <option value="expense"${t.type === 'expense' ? ' selected' : ''}>Spending</option>
          <option value="income"${t.type === 'income' ? ' selected' : ''}>Income</option>
        </select></div>
      <div class="field"><label for="tx-amount">Amount ($)</label>
        <input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" required value="${t.amount}" placeholder="0.00"></div>
    </div>
    <div class="field"><label for="tx-payee">Payee</label>
      <input id="tx-payee" name="payee" required maxlength="80" value="${escapeHtml(t.payee)}" placeholder="e.g. Green Valley Market"></div>
    <div class="field-row">
      <div class="field"><label for="tx-category">Category</label><select id="tx-category" name="category">${txOptions(t.category)}</select></div>
      <div class="field"><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" required value="${t.date}"></div>
    </div>
    <div class="field"><label for="tx-note">Note (optional)</label>
      <input id="tx-note" name="note" maxlength="120" value="${escapeHtml(t.note ?? '')}" placeholder="What was this for?"></div>
    <div class="dialog-actions">
      <button type="button" class="btn secondary" data-close>Cancel</button>
      <button type="submit" class="btn">${existing ? 'Save changes' : 'Add transaction'}</button>
    </div>
  </form>`;
  dlg.showModal();
}

export function openGoalDialog(dlg, goal) {
  dlg.innerHTML = `<h2>Add money to “${escapeHtml(goal.name)}”</h2>
  <form method="dialog" id="goal-form" data-id="${goal.id}">
    <p class="hint">Saved so far: <strong>$${goal.saved.toLocaleString('en-US')}</strong> of $${goal.target.toLocaleString('en-US')}.</p>
    <div class="field"><label for="goal-amount">Amount to add ($)</label>
      <input id="goal-amount" name="amount" type="number" min="1" step="1" required placeholder="50"></div>
    <div class="dialog-actions">
      <button type="button" class="btn secondary" data-close>Cancel</button>
      <button type="submit" class="btn">Add money</button>
    </div>
  </form>`;
  dlg.showModal();
}

export function openNewGoalDialog(dlg) {
  dlg.innerHTML = `<h2>Start a new savings goal</h2>
  <form method="dialog" id="new-goal-form">
    <div class="field"><label for="ng-name">Goal name</label>
      <input id="ng-name" name="name" required maxlength="60" placeholder="e.g. New washing machine"></div>
    <div class="field-row">
      <div class="field"><label for="ng-target">Target ($)</label>
        <input id="ng-target" name="target" type="number" min="1" step="1" required placeholder="500"></div>
      <div class="field"><label for="ng-deadline">Target date</label>
        <input id="ng-deadline" name="deadline" type="date" value="2027-06-01"></div>
    </div>
    <div class="dialog-actions">
      <button type="button" class="btn secondary" data-close>Cancel</button>
      <button type="submit" class="btn">Create goal</button>
    </div>
  </form>`;
  dlg.showModal();
}
