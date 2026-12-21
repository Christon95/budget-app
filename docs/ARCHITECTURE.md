# Architecture

- **One static page** (`index.html`): HTML, CSS and vanilla JavaScript, no build step.
- **State**: a single object `S` (accounts, transactions, budgets, goals, bills, card statements, settings), saved to `localStorage` after each change.
- **Money**: integer Rappen (CHF cents) everywhere, formatted with `Intl` (`de-CH`).
- **Transactions**: types `exp`, `inc`, `tr` (transfer), `ref` (refund), `adj` (correction). Only `exp`, `ref` and `inc` enter income and expense reports. A transfer stores the source in `acc` and the target in `to`.
- **Periods**: booking period runs from day `S.pd` (19) to the same day of the next month; all reports and budgets use it.
- **Credit cards**: a checkout moves the open balance from the card to a system account "Offene Kreditkartenrechnungen" (net worth unchanged) and creates a statement entry. Paying books a transfer from the main account.
- **Forecast**: opening value = available funds without savings accounts; monthly delta from income, fixed bills and a trimmed 6-period average of variable spending; scenarios scale these inputs.
- **Receipts**: image (resized to 1600 px) or PDF; stored in IndexedDB on the device.
- **Offline**: `sw.js` caches the shell (cache first, network refresh). Data never needs the network.
- **Security**: user text is HTML-escaped when rendered; no third-party scripts (only Google Fonts CSS, optional).
