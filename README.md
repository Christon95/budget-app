# Budget Tracker

A personal-finance app for Switzerland, with a German (`de-CH`) interface and CHF amounts. It is a responsive, installable Progressive Web App (PWA): it runs in a browser, can be added to a phone or desktop home screen, and keeps working offline after its first load.

**Open the app:** <https://christon95.github.io/budget-app/>

## First use

The first launch contains fictional demo accounts and transactions so you can explore the screens. They are not your bank data. Edit or archive the sample accounts and remove sample bookings before entering real information. **Demo-Daten zurücksetzen** restores the sample dataset; it does not create an empty account, and it replaces current app data.

1. In **Mehr → Konten verwalten**, create or edit accounts, enter each opening balance, and choose a main account. Account types include everyday accounts, cash, savings, investments, pension, property, credit cards and debt.
2. Tap **+** to add a booking. Choose expense, income or transfer; enter the amount, category, account and date. A transfer moves money between accounts without counting as income or spending.
3. Add category limits in **Budgets** and targets in **Ziele** if you want to track spending or savings progress.
4. Review the Home screen for available funds, upcoming payments, alerts, budget progress and forecasts. Estimates are not financial advice.

## Features

- **Home:** available funds, total net worth, current-period income and spending, savings rate, category breakdown, upcoming payments, budgets, recent bookings and a forecast.
- **Buchungen (bookings):** add, search, filter, edit, duplicate and delete transactions. The app suggests recent descriptions and remembers categories for descriptions used before. Receipts can be attached as photos or PDFs.
- **Konten (accounts):** view balances and account activity; manage opening balances, account types, a main account and category-specific account choices. **Saldo abgleichen** records a correction to match a bank balance without treating it as income or expense.
- **Budgets:** set spending limits by category for the current booking period. See usage, a projection and alerts at configurable thresholds.
- **Ziele (goals):** set a savings target, amount saved, target date and planned monthly contribution. Contributions to a goal are tracked manually; they do not create account transfers.
- **Credit cards and recurring payments:** configure each card's statement date. The default is the 14th (with an optional Friday-before rule); AMEX accounts default to the 26th. A statement checkout moves the balance to upcoming bills. Recurring payments are suggested from past bookings and can be managed in **Mehr**.
- **Forecasts and reports:** compare conservative, expected and optimistic scenarios for up to five years; review income, expenses and net-worth trends for recent periods. Forecasts are estimates and do not model every real-world event.
- **Notifications and display:** in-app alerts for budgets, bills, cards and low projected balances; optional browser notifications while the app is open; light/dark display; configurable booking-period start (default: the 19th); and an optional convenience PIN.

The booking period starts on the 19th by default and can be changed in **Mehr**. Transfers are excluded from income and expense totals. The app supports CHF only; it does not connect to banks or send background push notifications when closed.

## CSV export, CSV import and backups

**CSV import is not implemented.** The app can export transactions to CSV, but it cannot import a bank's CSV file. The CSV export is under **Mehr → Daten → Buchungen als CSV exportieren**. It contains bookings only (not accounts, budgets, goals or receipts); fields are separated by semicolons, use Swiss-style dates and decimal commas, and include a UTF-8 BOM for spreadsheet compatibility.

To move data between copies of this app, use its JSON backup instead:

1. On the source device, open **Mehr → Daten → JSON-Backup exportieren** and save `budget-backup.json`.
2. Transfer that file securely to the destination device.
3. Open the app there, choose **Mehr → Daten → Backup wiederherstellen**, and select the JSON file.
4. Confirm the replacement. **Restoring replaces the destination app data**, so export a backup of that device first if it has anything you need to keep.

The JSON backup does not include the receipt files themselves. A bank CSV cannot be selected in **Backup wiederherstellen**; a proper importer with column mapping, preview and duplicate detection would need to be added before bank statements can be imported safely.

## Devices, users and privacy

The public Pages version has no sign-in or general-purpose cloud sync. Financial data is stored in that browser profile on that device (browser storage and IndexedDB for receipt files). Different people can open the same public URL and keep separate data in their own browser profiles, but using another device or browser does **not** automatically sync data. Use JSON backups to move data manually.

The optional PIN is a convenience lock, not encryption. Protect the device itself and keep backups somewhere private. The app has no application backend; it does load the Inter font from Google Fonts while online. A compatible hosted environment may provide its own storage integration, but that is not provided by the standalone GitHub Pages deployment.

## Install and use offline

Open the HTTPS app URL, then install it from the browser:

- **iPhone/iPad:** Safari → Share → Add to Home Screen.
- **Android:** Chrome → menu → Install app.
- **Desktop:** use the install control in Chrome or Edge; Safari on macOS also offers Add to Dock.

The service worker caches the app shell. Bookings and receipts remain in browser storage; they are not stored in the service-worker cache. Clearing browser/site data can erase them, so export backups regularly. A secure HTTPS origin (such as GitHub Pages) is required for installation and service-worker features.

## Run locally

Requirements: Node.js 18+ for tests and Python 3 to serve the page. There are no npm dependencies or compilation step.

```bash
npm test
npm start
```

Then open <http://localhost:8080>. Do not open `index.html` using `file://`; service workers require a web server.

## Build, test and publish

The GitHub Actions workflow in `.github/workflows/static.yml` runs the tests on pull requests and on pushes to `main`. It assembles the static site files, then deploys the built site to GitHub Pages for `main`. In repository **Settings → Pages**, select **GitHub Actions** as the source.

This is a static app, so its build step stages the HTML, manifest, service worker and icons; there is no bundler or server to compile. To publish a downloadable ZIP release, update the version in `package.json`, bump the cache `VERSION` in `sw.js`, and push a matching `vX.Y.Z` tag. The release workflow runs the tests and attaches the app files to a GitHub Release. `package.json` is used for scripts and versioning; the project is not published as an npm package.

## Architecture notes

For independent users who want a private, offline app on their own devices, the current static PWA is a good fit: it is small, responsive, easy to host and needs no account server. Replacing vanilla JavaScript with a front-end framework would not by itself add cross-device sync or multi-user accounts.

The current implementation keeps most of its UI, styles and application logic in one `index.html`. That is still deployable, but splitting it into modules (and optionally adopting TypeScript with a lightweight bundler) would make future feature work and testing easier. The larger architectural change would be needed only if users should sign in, share budgets or sync data across devices: that requires a backend, authentication, access controls, a database and a plan for offline edits and sync conflicts. The current standalone app does not provide those capabilities.
