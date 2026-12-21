# Budget Tracker

A personal-finance app for Switzerland, with a German (`de-CH`) interface and CHF amounts. It is a responsive, installable Progressive Web App (PWA): it runs in a browser, can be added to a phone or desktop home screen, and keeps working offline after its first load.

**Open the app:** <https://christon95.github.io/budget-app/>

## First use

The first launch contains fictional demo accounts and transactions so you can explore the screens. They are not your bank data. Edit or archive the sample accounts and remove sample bookings before entering real information. **Demo-Daten zurücksetzen** restores the sample dataset; it does not create an empty account, and it replaces current app data.

1. In **Mehr → Konten verwalten**, create or edit accounts, enter each opening balance, and choose a main account. Set each account's group to **Zahlungskonto**, **Sparkonto** or **Weitere**, or keep **Automatisch** (everyday accounts, cash and cards are payment accounts; savings and reserves are savings accounts). Accounts are alphabetically sorted by default. Choose **Individuell** to enable **Reihenfolge ändern**; drag accounts by the grip to any position, or use the arrow buttons, then save the custom order. Account types such as investments, pension, property, credit cards and debt remain separate from this display group.
2. In an account's editor, enable **Im Home-Header anzeigen** for extra balances alongside the main account. The Home screen separates payment, savings and other accounts. Empty accounts with zero balance can be deleted; accounts with bookings or statements must be archived instead.
3. Tap **+** to add a booking. Choose expense, income or transfer; enter the amount, category, account and date. The amount can be typed with a physical keyboard or entered with the on-screen keypad. A transfer moves money between accounts without counting as income or spending.
4. Add category limits in **Budgets** and targets in **Ziele** if you want to track spending or savings progress. Categories are alphabetically sorted; a category can be deleted only when no booking uses it.
5. Review the Home screen for available funds, account balances, recent bookings, upcoming payments, alerts, budget progress and forecasts. Estimates are not financial advice.

## Features

- **Home:** available funds, total net worth, current-period income and spending, savings rate, main and selected account balances in the header, visible payment/savings/other account groups, recent bookings, upcoming payments, alerts, budgets and forecasts.
- **Buchungen (bookings):** add, search, filter, edit, duplicate and delete transactions. Type amounts on desktop or use the on-screen keypad. The app suggests recent descriptions and remembers categories for descriptions used before. Receipts can be attached as photos or PDFs.
- **Konten (accounts):** view balances grouped into payment accounts, savings accounts and other account types; manage opening balances, account types, display groups, alphabetic or custom order, Home-header accounts, a main account and category-specific account choices. Empty zero-balance accounts can be deleted; accounts with bookings or card statements can be archived. Minimal line icons identify common account and transaction categories. **Saldo abgleichen** records a correction to match a bank balance without treating it as income or expense.
- **Kategorien:** manage alphabetically sorted expense and income categories. A category in use by a booking cannot be deleted; removing an unused category also clears its budget and account, bill and rule references.
- **Budgets:** set spending limits by category for the current booking period. See usage, a projection and alerts at configurable thresholds.
- **Ziele (goals):** set a savings target, amount saved, target date and planned monthly contribution. Contributions to a goal are tracked manually; they do not create account transfers.
- **Credit cards and recurring payments:** configure each card's statement date. The default is the 14th (with an optional Friday-before rule); AMEX accounts default to the 26th. A statement checkout moves the balance to upcoming bills. Recurring payments are suggested from past bookings and can be managed in **Mehr**.
- **Forecasts and reports:** compare conservative, expected and optimistic scenarios for up to five years; review income, expenses and net-worth trends for recent periods. Forecasts are estimates and do not model every real-world event.
- **Notifications and display:** in-app alerts for budgets, bills, cards and low projected balances; optional browser notifications while the app is open; light/dark display; configurable booking-period start (default: the 19th); and an optional convenience PIN.

The booking period starts on the 19th by default and can be changed in **Mehr**. Transfers are excluded from income and expense totals. The app supports CHF only; it does not connect to banks or send background push notifications when closed.

## CSV import, export and backups

To import the semicolon-separated CSV exported by MoneyControl, open **Mehr → Daten → MoneyControl-CSV importieren** and choose the `.csv` file. The app reads it locally in your browser, validates all rows before changing data, then shows a summary. The supported export has CHF amounts and the MoneyControl transaction types **Ausgaben**, **Einnahmen** and **Umbuchung**.

Choose one of the two import modes:

- **Zusammenführen:** keep current data, add the CSV transactions, create missing accounts/categories, and skip exact transactions already present. You can safely re-import the same export without adding it again.
- **Vorhandene Daten ersetzen:** replace the app's saved financial data and forecast settings with the import. Use this when moving from another app; export a JSON backup first if you need the current data.

The CSV does not contain account types or opening balances. Newly created accounts therefore start as **Konto** with CHF 0.00. After import, go to **Mehr → Konten verwalten** to set account types, display groups and the main account, then use **Saldo abgleichen** to match each account to its current bank balance. Rows without an account are assigned to **Nicht zugeordnet (MoneyControl)**; expenses without a category are assigned to **Sonstiges**. The importer rejects unsupported currencies, invalid rows and incomplete transfers instead of partially importing the file.

The existing **Buchungen als CSV exportieren** action exports transactions only (not accounts, budgets, goals or receipts). Its fields are separated by semicolons, use Swiss-style dates and decimal commas, and include a UTF-8 BOM for spreadsheet compatibility.

JSON backups are another way to move data between copies of this app:

1. On the source device, open **Mehr → Daten → JSON-Backup exportieren** and save `budget-backup.json`.
2. Transfer that file securely to the destination device.
3. Open the app there, choose **Mehr → Daten → Backup wiederherstellen**, and select the JSON file.
4. Confirm the replacement. **Restoring replaces the destination app data**, so export a backup of that device first if it has anything you need to keep.

The JSON backup does not include the receipt files themselves. **Backup wiederherstellen** accepts app-generated JSON backups; use the separate MoneyControl importer for the supported CSV format.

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

Requirements: Node.js 20+ and npm. Install the pinned development tools, then start the local built site:

```bash
npm ci
npm test
npm start
```

`npm start` builds the TypeScript app into `dist/` and serves it at <http://localhost:8080>. Do not open `index.html` using `file://`; service workers require a web server.

## Build, test and publish

The GitHub Actions workflow in `.github/workflows/static.yml` installs the locked npm tools, type-checks and tests the application, builds the static site, and deploys `dist/` to GitHub Pages for `main`. Pull requests run the same checks and build. In repository **Settings → Pages**, select **GitHub Actions** as the source.

`npm run typecheck`, `npm test` and `npm run build` can be run separately. To publish a downloadable ZIP release, update the version in `package.json`, bump the cache `VERSION` in `sw.js`, and push a matching `vX.Y.Z` tag. The release workflow runs the checks and attaches the built site files to a GitHub Release. `package.json` is used for scripts, build tools and versioning; the project is not published as an npm package.

## Architecture notes

For independent users who want a private, offline app on their own devices, the current static PWA is a good fit: it is small, responsive, easy to host and needs no account server. Replacing vanilla JavaScript with a front-end framework would not by itself add cross-device sync or multi-user accounts.

The UI is a static `index.html` shell. TypeScript modules under `src/` hold the application, account-ordering and category logic, CSV import parsing, and styles. esbuild bundles those modules into `dist/assets/`; TypeScript checks the extracted domain and import modules before tests and deployment. The legacy DOM-heavy UI entry is marked for incremental type migration, while new isolated logic is type-checked. The `domain` and `import` modules are deliberately independent of the page UI where practical, so they can be unit-tested and extended without editing the application shell. The larger architectural change would be needed only if users should sign in, share budgets or sync data across devices: that requires a backend, authentication, access controls, a database and a plan for offline edits and sync conflicts. The current standalone app does not provide those capabilities.
