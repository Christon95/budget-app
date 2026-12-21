# Feature status

| Area | Status | Notes |
|---|---|---|
| Accounts, account groups, sorting, detail page | Done | Create, edit, archive; safe deletion for empty zero-balance accounts; payment/savings/other display groups; alphabetic default and optional drag-and-drop custom order (arrow controls also available); main and selected Home-header accounts; categories steer the account list in quick-add; minimal SVG icons |
| Transactions, quick-add, date, edit, delete | Done | On-screen keypad and keyboard-editable amount field, 3 taps typical |
| Transfers | Done | Neutral for income, expenses and net worth. CHF only |
| Categories | Done | Alphabetically sorted defaults and custom expense/income categories; deletion blocked while bookings use the category and clears related settings |
| Budgets | Done | Add, change, remove; thresholds 50/75/90/100 configurable |
| Savings goals | Done | Create, edit, contributions are manual (not linked to transfers) |
| Recurring payments | Done | Detection from last 6 months with explanation, manual marking |
| Credit card checkout | Done | Statement day per card, Friday rule, open bills, undo |
| Booking period 19th to 19th | Done | Day configurable |
| Forecast and scenarios | Done | Three scenarios, 3 to 60 months, editable assumptions |
| Reconcile, duplicate, undo | Done | Saldo abgleichen, Duplizieren, Rückgängig after delete |
| App lock | Done | Optional PIN (client-side convenience lock) |
| Reports | Partial | 12-period income, expenses, balance, net worth. No merchant or year-over-year reports |
| Receipts | Done | Photo or PDF per transaction. Stored per device (IndexedDB) or in Claude assets |
| Notifications | Partial | In-app centre plus browser notifications while the app is open |
| PWA, offline | Done | Manifest, service worker, offline shell, local data |
| Backup and restore | Done | JSON export and import; receipt files are not included |
| CSV export | Done | Exports transactions only |
| Multi-currency, exchange rates | Open | CHF only |
| CSV import in the app | Done for MoneyControl | Imports CHF transactions, creates missing accounts/categories, previews merge or replace, and skips exact duplicates when merging |
| Background push, e-mail reminders | Open | Needs a server |
| Authentication, multi-user | Not in standalone version | No sign-in or shared accounts |
| Cloud sync between devices | Not in standalone version | Data is per browser/device; use JSON backups to move it manually |
