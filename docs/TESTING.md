# Testing

`npm test` runs `tests/smoke.mjs` (no dependencies). It loads the app script into a stubbed DOM with demo data and checks:

- every screen renders (home, transactions, accounts, budgets, goals, more, forecast, account detail)
- transfers do not change income, expenses or net worth
- the 19th-to-19th period boundaries
- credit card statement dates including the weekend rule
- card checkout zeroes the card and keeps net worth
- scenario order (conservative <= expected <= optimistic)
- alerts, manifest, icons, service worker registration, responsive CSS

Manual checklist before a release: install on iPhone, Android, Mac and Windows; test offline mode (airplane mode) with adding a booking and a receipt; test layouts at 320, 375, 768, 1024 and 1440 px; export and re-import a backup.
