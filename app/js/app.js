// App boot + hash router + event wiring for Maple House.
// State lives in localStorage (key in store.js); every change saves and
// re-renders the current page. No network requests, no libraries.
import { CATEGORIES } from './data.js';
import { monthName, shiftMonth } from './format.js';
import {
  loadState, saveState, freshState, addTransaction, updateTransaction,
  deleteTransaction, setBudgetLimit, toggleBillPaid, contributeGoal, addGoal,
} from './store.js';
import { viewDashboard, viewTransactions, viewBudgets, viewBills, viewGoals, viewReports } from './views.js';
import { openTransactionDialog, openGoalDialog, openNewGoalDialog } from './forms.js';

const storage = window.localStorage;
let state = loadState(storage);
const filters = { q: '', category: '', type: '' };

const viewEl = document.getElementById('view');
const monthLabel = document.getElementById('month-label');
const dlg = document.getElementById('modal');

const ROUTES = {
  '/': { render: viewDashboard, nav: 'Dashboard' },
  '/transactions': { render: (s) => viewTransactions(s, filters), nav: 'Transactions' },
  '/budgets': { render: viewBudgets, nav: 'Budgets' },
  '/bills': { render: viewBills, nav: 'Bills' },
  '/goals': { render: viewGoals, nav: 'Goals' },
  '/reports': { render: viewReports, nav: 'Reports' },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '') || '/';
  return ROUTES[hash] ? hash : '/';
}

function render() {
  const route = currentRoute();
  monthLabel.textContent = monthName(state.month);
  viewEl.innerHTML = ROUTES[route].render(state);
  document.querySelectorAll('.nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#' + route);
  });
  wirePage();
  window.scrollTo(0, 0);
}

function saveAndRender() {
  saveState(state, storage);
  render();
}

// Page-specific wiring, re-attached after every render.
function wirePage() {
  const q = document.getElementById('f-q');
  if (q) {
    q.addEventListener('input', () => { filters.q = q.value; render(); restoreFocus('f-q'); });
  }
  const fc = document.getElementById('f-cat');
  if (fc) fc.addEventListener('change', () => { filters.category = fc.value; render(); });
  const ft = document.getElementById('f-type');
  if (ft) ft.addEventListener('change', () => { filters.type = ft.value; render(); });
  document.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const v = Number(input.value);
      if (Number.isFinite(v) && v >= 0) {
        setBudgetLimit(state, input.dataset.budget, v);
        saveAndRender();
      }
    });
  });
  document.querySelectorAll('[data-bill]').forEach((box) => {
    box.addEventListener('change', () => {
      toggleBillPaid(state, state.month, box.dataset.bill);
      saveAndRender();
    });
  });
}

function restoreFocus(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.focus();
  const v = el.value;
  el.setSelectionRange(v.length, v.length);
}

// Global click handling for data-action buttons (event delegation, so it
// survives re-renders).
document.addEventListener('click', (ev) => {
  const closer = ev.target.closest('[data-close]');
  if (closer) { dlg.close(); return; }
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'add-tx') openTransactionDialog(dlg, null);
  if (action === 'edit-tx') {
    const row = state.transactions.find((t) => t.id === el.dataset.id);
    if (row) openTransactionDialog(dlg, row);
  }
  if (action === 'delete-tx') {
    const row = state.transactions.find((t) => t.id === el.dataset.id);
    if (row && window.confirm(`Delete “${row.payee} — $${row.amount}”? This cannot be undone.`)) {
      deleteTransaction(state, row.id);
      saveAndRender();
    }
  }
  if (action === 'add-money') {
    const goal = state.goals.find((g) => g.id === el.dataset.id);
    if (goal) openGoalDialog(dlg, goal);
  }
  if (action === 'add-goal') openNewGoalDialog(dlg);
});

// Form submits inside the dialog (delegated: the forms are rebuilt each open).
dlg.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const form = ev.target;
  const data = new FormData(form);
  if (form.id === 'tx-form') {
    const patch = {
      type: data.get('type'),
      category: data.get('category'),
      payee: String(data.get('payee')).trim(),
      note: String(data.get('note') ?? '').trim(),
      date: data.get('date'),
      amount: Number(data.get('amount')),
    };
    if (!patch.payee || !Number.isFinite(patch.amount) || patch.amount <= 0 || !patch.date) return;
    if (form.dataset.id) updateTransaction(state, form.dataset.id, patch);
    else addTransaction(state, patch);
  }
  if (form.id === 'goal-form') {
    const amount = Number(data.get('amount'));
    if (Number.isFinite(amount) && amount > 0) contributeGoal(state, form.dataset.id, amount);
  }
  if (form.id === 'new-goal-form') {
    const name = String(data.get('name')).trim();
    const target = Number(data.get('target'));
    if (name && Number.isFinite(target) && target > 0) {
      addGoal(state, { name, target, deadline: data.get('deadline') || '2027-06-01' });
    }
  }
  dlg.close();
  saveAndRender();
});

// Month switcher + footer tools.
document.getElementById('month-prev').addEventListener('click', () => {
  state.month = shiftMonth(state.month, -1);
  saveAndRender();
});
document.getElementById('month-next').addEventListener('click', () => {
  state.month = shiftMonth(state.month, 1);
  saveAndRender();
});
document.getElementById('export-btn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `maple-house-budget-${state.month}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
});
document.getElementById('import-btn').addEventListener('click', () => {
  document.getElementById('import-file').click();
});
document.getElementById('import-file').addEventListener('change', (ev) => {
  const file = ev.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      if (parsed && Array.isArray(parsed.transactions)) {
        state = { ...freshState(), ...parsed };
        saveAndRender();
        window.alert('Budget data imported.');
      } else {
        window.alert('That file does not look like Maple House budget data.');
      }
    } catch {
      window.alert('Could not read that file.');
    }
  };
  reader.readAsText(file);
  ev.target.value = '';
});
document.getElementById('reset-btn').addEventListener('click', () => {
  if (window.confirm('Reset everything back to the Maple House demo data? Your changes will be lost.')) {
    state = freshState();
    saveAndRender();
  }
});

window.addEventListener('hashchange', render);
render();
