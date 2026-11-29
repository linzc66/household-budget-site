[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/linzc66/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/linzc66/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# HomeLedger — Household Budget

A household budget site that runs offline in a web browser, on a desktop
and on a phone, from its own static files. Built for the make.fun bounty
[Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — November at a glance: income, spending, money left over,
  a donut of where the money went, bills coming up, and savings-goal progress.
- **Transactions** — every dollar in and out, searchable and filterable by
  category. Add a transaction or delete one; the totals update everywhere.
- **Budgets** — a monthly limit per category with a progress bar, an
  on-track / almost-there / over-budget pill, and an editable limit.
- **Savings goals** — emergency fund, summer trip, new car, with progress
  bars and one-tap contributions.
- **Reports** — six months of income against spending on a bar chart, a
  category comparison, and plain-language takeaways.

All figures are invented demo data for a fictional household in November
2026. Changes are kept in the browser's local storage; the Budgets page has
a Reset button that brings the demo month back.

## Run it locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library.

## Files

- `app/index.html` — page shell and navigation
- `app/style.css` — the whole design
- `app/data.js` — the demo household's November data
- `app/app.js` — routing, pages, and editing (add / delete / budgets / goals)
- `app/charts.js` — canvas donut, bar and comparison charts
- `main.ts` — the hand-in program
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged
