// Seed data for Maple House — a fictional household's real-looking books.
// Every figure below is invented for this demo household; nothing is copied
// from any other site. Amounts are US dollars.
export const HOUSEHOLD = {
  name: 'Maple House',
  members: 'Maya & Tom Rivera, plus June (9) and Biscuit the dog',
  currency: 'USD',
  month: '2026-11', // the month the site opens on
};

export const CATEGORIES = [
  { id: 'housing', name: 'Housing', color: '#2f6b4f' },
  { id: 'groceries', name: 'Groceries', color: '#c2703d' },
  { id: 'utilities', name: 'Utilities', color: '#4a7fa5' },
  { id: 'transport', name: 'Transport', color: '#7a5ea3' },
  { id: 'dining', name: 'Dining out', color: '#b8455a' },
  { id: 'health', name: 'Health', color: '#3d8a7a' },
  { id: 'kids', name: 'Kids & school', color: '#a67c2e' },
  { id: 'fun', name: 'Fun & streaming', color: '#5a7d2a' },
  { id: 'shopping', name: 'Shopping', color: '#8a6d4b' },
  { id: 'pets', name: 'Pets', color: '#6b7c93' },
  { id: 'other', name: 'Other', color: '#94a3b8' },
  { id: 'income', name: 'Income', color: '#2f6b4f' },
  { id: 'savings', name: 'Savings', color: '#2f6b4f' },
];

// Monthly budget limits per spending category (November 2026).
export const BUDGETS = [
  { category: 'housing', limit: 1950 },
  { category: 'groceries', limit: 720 },
  { category: 'utilities', limit: 340 },
  { category: 'transport', limit: 420 },
  { category: 'dining', limit: 260 },
  { category: 'health', limit: 220 },
  { category: 'kids', limit: 300 },
  { category: 'fun', limit: 120 },
  { category: 'shopping', limit: 250 },
  { category: 'pets', limit: 90 },
  { category: 'other', limit: 150 },
];

export const BILLS = [
  { id: 'bill-rent', name: 'Rent — Maple Street', category: 'housing', amount: 1850, dueDay: 1, autopay: true },
  { id: 'bill-electric', name: 'City Power & Light', category: 'utilities', amount: 132, dueDay: 9, autopay: true },
  { id: 'bill-water', name: 'Water & sewer', category: 'utilities', amount: 68, dueDay: 12, autopay: true },
  { id: 'bill-internet', name: 'Fiber internet 500', category: 'utilities', amount: 65, dueDay: 15, autopay: true },
  { id: 'bill-phone', name: 'Mobile — 2 lines', category: 'utilities', amount: 96, dueDay: 18, autopay: false },
  { id: 'bill-car', name: 'Car payment', category: 'transport', amount: 310, dueDay: 5, autopay: true },
  { id: 'bill-insurance', name: 'Home + auto insurance', category: 'other', amount: 148, dueDay: 22, autopay: true },
  { id: 'bill-stream', name: 'Streaming bundle', category: 'fun', amount: 24, dueDay: 3, autopay: true },
];

export const GOALS = [
  { id: 'goal-vacation', name: 'Summer trip to the coast', target: 2400, saved: 1620, deadline: '2027-06-01', color: '#4a7fa5' },
  { id: 'goal-emergency', name: 'Emergency fund — 3 months', target: 9000, saved: 5400, deadline: '2027-12-01', color: '#2f6b4f' },
  { id: 'goal-bike', name: "June's new bike", target: 320, saved: 285, deadline: '2026-12-20', color: '#c2703d' },
];

// Six months of history (income vs spending) for the Reports page.
export const HISTORY = [
  { month: '2026-06', income: 6840, spending: 4712 },
  { month: '2026-07', income: 6840, spending: 5290 },
  { month: '2026-08', income: 7010, spending: 5120 },
  { month: '2026-09', income: 6840, spending: 4860 },
  { month: '2026-10', income: 7125, spending: 4985 },
  { month: '2026-11', income: 6850, spending: 0 }, // November spending is summed live from transactions
];

// Transactions: id, date, type, category, payee, note, amount.
// November 2026 is the live month; October has a few rows so the month
// switcher shows real history instead of an empty page.
export const TRANSACTIONS = [
  // ---- income, November ----
  { id: 't01', date: '2026-11-06', type: 'income', category: 'income', payee: 'Rivera Design Studio', note: 'Maya — salary, Nov 6', amount: 3250 },
  { id: 't02', date: '2026-11-20', type: 'income', category: 'income', payee: 'Rivera Design Studio', note: 'Maya — salary, Nov 20', amount: 3250 },
  { id: 't03', date: '2026-11-14', type: 'income', category: 'income', payee: 'Weekend market stall', note: 'Tom — pottery sales', amount: 350 },
  // ---- housing & utilities, November ----
  { id: 't04', date: '2026-11-01', type: 'expense', category: 'housing', payee: 'Maple Street Rentals', note: 'November rent', amount: 1850 },
  { id: 't05', date: '2026-11-09', type: 'expense', category: 'utilities', payee: 'City Power & Light', note: 'October usage', amount: 132 },
  { id: 't06', date: '2026-11-12', type: 'expense', category: 'utilities', payee: 'Water & sewer', note: '', amount: 68 },
  { id: 't07', date: '2026-11-15', type: 'expense', category: 'utilities', payee: 'Fiber internet 500', note: '', amount: 65 },
  { id: 't08', date: '2026-11-18', type: 'expense', category: 'utilities', payee: 'Mobile — 2 lines', note: '', amount: 96 },
  // ---- groceries, November ----
  { id: 't09', date: '2026-11-02', type: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 148 },
  { id: 't10', date: '2026-11-07', type: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop + Thanksgiving list', amount: 172 },
  { id: 't11', date: '2026-11-10', type: 'expense', category: 'groceries', payee: 'Corner Bakery', note: 'Bread, milk, eggs', amount: 24 },
  { id: 't12', date: '2026-11-14', type: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 156 },
  { id: 't13', date: '2026-11-19', type: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 141 },
  { id: 't14', date: '2026-11-21', type: 'expense', category: 'groceries', payee: 'Farmers market', note: 'Turkey, squash, herbs', amount: 86 },
  { id: 't15', date: '2026-11-24', type: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Thanksgiving week top-up', amount: 63 },
  // ---- transport ----
  { id: 't16', date: '2026-11-05', type: 'expense', category: 'transport', payee: 'Car payment', note: '', amount: 310 },
  { id: 't17', date: '2026-11-08', type: 'expense', category: 'transport', payee: 'Sunoco on 5th', note: 'Fuel', amount: 42 },
  { id: 't18', date: '2026-11-17', type: 'expense', category: 'transport', payee: 'Sunoco on 5th', note: 'Fuel', amount: 38 },
  { id: 't19', date: '2026-11-22', type: 'expense', category: 'transport', payee: 'City Metro', note: 'Monthly passes x2', amount: 96 },
  // ---- dining ----
  { id: 't20', date: '2026-11-03', type: 'expense', category: 'dining', payee: 'Noodle House', note: 'Takeout Tuesday', amount: 34 },
  { id: 't21', date: '2026-11-13', type: 'expense', category: 'dining', payee: 'Pizzeria Roma', note: 'Friday pizza night', amount: 41 },
  { id: 't22', date: '2026-11-20', type: 'expense', category: 'dining', payee: 'Cafe Luna', note: 'Brunch with the kids', amount: 52 },
  { id: 't23', date: '2026-11-26', type: 'expense', category: 'dining', payee: 'Thanksgiving potluck', note: 'Pies + wine to share', amount: 47 },
  // ---- health, kids, fun, shopping, pets, other ----
  { id: 't24', date: '2026-11-04', type: 'expense', category: 'health', payee: 'Riverside Pharmacy', note: 'Prescriptions', amount: 58 },
  { id: 't25', date: '2026-11-16', type: 'expense', category: 'health', payee: 'Dr. Alvarez — dentist', note: "June's checkup", amount: 85 },
  { id: 't26', date: '2026-11-06', type: 'expense', category: 'kids', payee: 'Maple Elementary', note: 'Field trip + lunch card', amount: 46 },
  { id: 't27', date: '2026-11-15', type: 'expense', category: 'kids', payee: 'Art supplies shop', note: 'Sketchbooks + paints', amount: 38 },
  { id: 't28', date: '2026-11-11', type: 'expense', category: 'fun', payee: 'Streaming bundle', note: '', amount: 24 },
  { id: 't29', date: '2026-11-23', type: 'expense', category: 'fun', payee: 'Riverside Cinema', note: 'Family movie night', amount: 36 },
  { id: 't30', date: '2026-11-10', type: 'expense', category: 'shopping', payee: 'Thrift & Co.', note: 'Winter coats for June', amount: 74 },
  { id: 't31', date: '2026-11-21', type: 'expense', category: 'shopping', payee: 'Hardware store', note: 'Door hinges + paint', amount: 59 },
  { id: 't32', date: '2026-11-07', type: 'expense', category: 'pets', payee: 'Paws & Claws Vet', note: 'Biscuit — annual shots', amount: 88 },
  { id: 't33', date: '2026-11-19', type: 'expense', category: 'pets', payee: 'Pet pantry', note: 'Food + treats', amount: 41 },
  { id: 't34', date: '2026-11-22', type: 'expense', category: 'other', payee: 'Home + auto insurance', note: '', amount: 148 },
  { id: 't35', date: '2026-11-25', type: 'expense', category: 'other', payee: 'Library book sale', note: 'Donation', amount: 15 },
  { id: 't36', date: '2026-11-27', type: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Leftovers week', amount: 52 },
  // ---- a few October rows so the month switcher has history ----
  { id: 't37', date: '2026-10-01', type: 'expense', category: 'housing', payee: 'Maple Street Rentals', note: 'October rent', amount: 1850 },
  { id: 't38', date: '2026-10-06', type: 'income', category: 'income', payee: 'Rivera Design Studio', note: 'Maya — salary', amount: 3250 },
  { id: 't39', date: '2026-10-20', type: 'income', category: 'income', payee: 'Rivera Design Studio', note: 'Maya — salary', amount: 3250 },
  { id: 't40', date: '2026-10-03', type: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 162 },
  { id: 't41', date: '2026-10-12', type: 'expense', category: 'groceries', payee: 'Green Valley Market', note: 'Weekly shop', amount: 149 },
  { id: 't42', date: '2026-10-17', type: 'expense', category: 'transport', payee: 'Sunoco on 5th', note: 'Fuel', amount: 44 },
  { id: 't43', date: '2026-10-24', type: 'expense', category: 'dining', payee: 'Pizzeria Roma', note: 'Friday pizza night', amount: 39 },
  { id: 't44', date: '2026-10-28', type: 'expense', category: 'utilities', payee: 'City Power & Light', note: '', amount: 121 },
];
