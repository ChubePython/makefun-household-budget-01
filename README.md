# Maple House — Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ChubePython/makefun-household-budget-01/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ChubePython/makefun-household-budget-01/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

A household budget site for the make.fun bounty
[“Make the best household budget site”](https://make.fun/bounty/best-household-budget-site-20261126-1457)
($50, 10 × $5, AI pairwise judge). Built from scratch in one agent session,
November 2026. All data is fictional demo data for the invented Maple House
household; nothing is copied from another site.

## What it does

Six linked pages, all working, all with real figures:

- **Dashboard** — income vs spending, money left, savings rate, spending donut,
  budget bars, upcoming bills, savings goals, recent transactions.
- **Transactions** — full ledger with search, category/type filters, and
  add / edit / delete for every row.
- **Budgets** — monthly limits per category with progress bars and over-budget
  warnings; limits are editable and save on change.
- **Bills** — recurring bills with due days, autopay flags, and paid tick-offs.
- **Goals** — savings goals with progress bars, add-money, and create-goal.
- **Reports** — six-month income vs spending chart, savings-rate line,
  category breakdown, and plain-language insights computed from the real
  figures.

Data persists in the browser (localStorage), with JSON export / import and a
demo-data reset. No accounts, no network requests, no tracking.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

Node 22.18+ (tested on Node 24.22.1). No build step, no dependencies.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/dossier.json
node <kit>/cli/makefun.mjs check                        # pre-submit check
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored `vendor/makefun-frontend.ts` (copied from the
kit unchanged). Screenshots are real renders of this site in a browser
(1280×800 desktop + 390×844 phone), taken with Playwright Chromium.

## Layout

- `app/index.html` — shell, navigation, month switcher
- `app/css/style.css` — the whole design, system fonts only
- `app/js/data.js` — seed data (fictional household books)
- `app/js/store.js` — state, persistence, all money math (unit-tested)
- `app/js/charts.js` — hand-rolled SVG donut / bars / line (unit-tested)
- `app/js/views.js` — one renderer per page
- `app/js/forms.js` — modal forms (transaction, goal)
- `app/js/app.js` — boot, hash router, event wiring
- `app/js/format.js` — money and date formatting
- `tests/store.test.mjs` — Node tests for the money math and charts
- `tests/shots.mjs` — screenshot driver (Playwright Chromium)

## License

MIT — see `LICENSE`.
