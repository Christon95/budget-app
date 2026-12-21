# Comparison with popular budgeting apps

Based on commonly known behaviour of apps such as YNAB, Monarch, Copilot, Finanzfluss Copilot, Revolut and MoneyControl. Feature sets change, so treat this as a guide, not a spec sheet.

| Daily-use feature | Typical in leading apps | Budget Tracker |
|---|---|---|
| Fast manual entry, recent items, smart defaults | Yes | Yes: keypad, recent chips, remembers category and account per description, suggestions list |
| Safe-to-spend / daily allowance | YNAB, Copilot | Yes: "Heute frei" on Home |
| Budgets with progress, alerts, rollover | Yes | Budgets and alerts yes. Rollover not yet |
| Custom booking period (e.g. salary cycle) | YNAB-style, rare elsewhere | Yes: 19th to 19th, configurable |
| Credit card statement handling | Partial in most apps | Yes: checkout on statement date, bill under upcoming payments, undo |
| Recurring and subscription detection | Yes | Yes, with explanation |
| Forecast and scenarios | Monarch (basic), few others | Yes: three scenarios up to 5 years |
| Net worth trend | Yes | Yes (sparkline, 12-period report) |
| Reconcile account to bank balance | YNAB | Yes: "Saldo abgleichen" books a correction, not income or expense |
| Undo after delete or change | Common | Yes |
| Duplicate a booking | Common | Yes |
| Receipts | Some | Yes |
| App lock | Yes | Yes: optional PIN |
| Bank sync (open banking) | Yes | No. Swiss banks lack a free universal API. CSV import is the realistic path |
| Split transactions | Yes | Not yet |
| Tags and merchants | Yes | Not yet |
| Rules for auto-categorising | Yes | Learns from the last booking with the same description. No rule editor yet |
| Multi-currency | Yes | CHF only |
| Shared budgets and multiple users | Monarch, YNAB | No (personal use) |
| Widgets, Apple Watch | Some | No |

## Priorities for the next release
1. CSV import with column mapping and duplicate detection
2. Split transactions and tags
3. Rule editor for categories
4. Budget rollover
5. Multi-currency with stored exchange rate
