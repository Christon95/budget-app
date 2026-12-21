# Budget Tracker

Personal finance web app for Switzerland (CHF, German UI, booking period 19th to 19th).
A single static page, offline-first and installable as a PWA. No backend, no login, no tracking.
Your data stays on your device (browser storage). Export and restore through JSON backups.

## Features
- Accounts (checking, savings, reserves, credit cards, pension 3a, investments), custom account categories, sortable home list, account detail pages
- Transactions with quick-add keypad, categories, transfers (never counted as income or expense), refunds, receipts (photo or PDF)
- Budgets per category with alert thresholds, savings goals, recurring payment detection with suggestions
- Credit card statements: check out the open card balance on the statement date (14th with Friday rule, 26th for AMEX), the bill appears under upcoming payments
- Forecasts with three scenarios (conservative, expected, optimistic), 12-period reports, net worth by period
- In-app alert centre and optional device notifications
- Responsive from 320 px phones to desktop, light and dark mode

Details and open gaps: [docs/FEATURES.md](docs/FEATURES.md)

## Run locally
```bash
npm start          # serves http://localhost:8080 (needs python3)
npm test           # smoke and logic tests (Node 18+)
```
Open `index.html` through a web server, not via `file://`, so the service worker can register.

## Deploy on GitHub Pages
1. Create a repository, then push this folder to `main`.
2. In the repository, open Settings, Pages, and set the source to **GitHub Actions**.
3. The workflow `.github/workflows/static.yml` publishes the site. Open the URL it prints (HTTPS is required for install and offline use).

## Download a release
Versioned ZIPs containing the app files are attached to [GitHub Releases](https://github.com/Christon95/budget-app/releases). To publish a new one, update the version in `package.json`, push a matching `vX.Y.Z` tag, and the release workflow runs the tests and creates the ZIP. Extract the ZIP and serve its contents over HTTP (for example, with `python3 -m http.server 8080`); open `http://localhost:8080` so the service worker can register.

## Install as an app
- iPhone and iPad (Safari): Share, then Add to Home Screen
- Android (Chrome): menu, Install app
- Mac and Windows (Chrome or Edge): install icon in the address bar. Safari on Mac: File, Add to Dock

After the first load the app works offline. Changes are stored on the device immediately.

## Move your data
In the Claude version of the app: Mehr, Daten, **JSON-Backup exportieren**. In this version: Mehr, Daten, **Backup wiederherstellen**. Receipts are stored per device and are not part of the JSON backup.

## Privacy
No data leaves the device. Never commit backups or CSV exports (they are in `.gitignore`).
The first start shows demo data. **Demo-Daten zurücksetzen** replaces everything, so export a backup first.

## Notifications
Device notifications use the browser Notification API with the service worker. They appear when the app is opened or running. True background push (app closed) needs a server with Web Push keys and is not included.
