# Testing

`npm ci` installs the pinned TypeScript and esbuild development tools. `npm run typecheck` checks the source modules; `npm test` bundles the app in memory and runs `tests/smoke.mjs` against a stubbed DOM with demo data. `npm run build` produces the deployable static site under `dist/`. The checks cover:

- every screen renders (home, transactions, accounts, budgets, goals, more, forecast, account detail)
- transfers do not change income, expenses or net worth
- the 19th-to-19th period boundaries
- credit card statement dates including the weekend rule
- card checkout zeroes the card and keeps net worth
- scenario order (conservative <= expected <= optimistic)
- fuzz test: 400 random bookings keep balances, period assignment and forecasts consistent
- markup checks: balanced tags, unique ids, every used CSS class has a style rule
- edge cases: empty app, old backups, zero budgets, bills on day 29 to 31, injected HTML
- account groups: automatic defaults, user overrides, separated Home/account views, selected Home-header accounts, alphabetic defaults and drag-and-drop manual order, safe account/category deletion, desktop keyboard amount entry and SVG icons
- MoneyControl CSV import: quoted fields, date/amount parsing, missing-value defaults, account/category creation, duplicate-safe merge and replace
- alerts, manifest, icons, service worker registration, responsive CSS

Manual checklist before a release: install on iPhone, Android, Mac and Windows; test offline mode (airplane mode) with adding a booking and a receipt; test layouts at 320, 375, 768, 1024 and 1440 px; export and re-import a backup.
