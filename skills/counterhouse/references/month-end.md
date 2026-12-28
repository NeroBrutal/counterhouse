# Month-end check

Find what is unfinished or looks wrong in a month before a person closes it. This is a check, not an audit, and it does
not replace the accountant.

| Tool                                      | Use                                                                 | Runs  |
| ----------------------------------------- | ------------------------------------------------------------------- | ----- |
| `get_accounting_books`                    | `today`, `lockedThrough`, `taxLockedThrough` and the financial year | reads |
| `get_accounting_entries`                  | Draft entries: `{"query": {"status": "draft", "limit": 100}}`       | reads |
| `get_accounting_entries_by_id`            | One entry with its lines                                            | reads |
| `get_invoicing_invoices`                  | Draft invoices: `{"query": {"state": "draft", "limit": 100}}`       | reads |
| `get_invoicing_bills`                     | Draft bills, the same way                                           | reads |
| `get_banking_accounts`                    | Lines to match, and how far the statements go                       | reads |
| `get_banking_accounts_by_id_lines`        | The lines to match                                                  | reads |
| `get_banking_accounts_by_id_ledger_lines` | Payments in the books that are not on a statement                   | reads |
| `get_reports_by_id`                       | The trial balance and the reports below                             | reads |
| `get_reports_by_id_records`               | What is behind a row (its `key`), or the whole report without one   | reads |
| `get_tax_returns`                         | Whether the period's return is filed (Tax app)                      | reads |
| `post_accounting_books_lock`              | Lock the books through a day (needs `accounting.close`)             | waits |

## 1. Choose the month

If the person named none, take the first month after `lockedThrough` that has ended, or the last month that ended when
nothing is locked yet. Say which one you chose. Never check a month that is still running as if it were finished.

## 2. Look for what is unfinished

1. **Drafts** dated in the month or before it: entries, invoices and bills. A draft counts for nothing in the books.
   Open draft entries: the accounts may be wrong too.
2. **Bank lines to match** dated in the month or before it. To work through them, use
   [bank-matching.md](bank-matching.md).
3. **Statements that stop early.** If an account's `statementDate` is before the month's last day, ask whether a later
   statement exists. There may simply have been no movement.
4. **Payments in the books that are not on a statement**, dated in the month. Leave out those a bank line's suggestion
   uses: they are on the statement, only not matched yet.
5. **Tax.** Whether the return for a period ending in the month is filed. This decides when to lock: see step 5.

## 3. Look for what is odd

Ask for the trial balance of the month, and separately of the month before it:

```json
{
  "id": "accounting.trial-balance",
  "query": { "period": "custom", "from": "2026-11-01", "to": "2026-11-30", "group": "account", "compare": "none" }
}
```

**Do not use the `earlier` values with `custom` dates to compare months.** They cover the same number of days just
before, so November is set beside 2 to 31 October, and rent paid on 1 October goes missing.

`debit` and `credit` are the month's movement. A balance is debits less credits, so income and what the store owes are
normally below 0. Look for:

- **A regular cost that is missing**, such as rent, salaries or a subscription that was there the month before.
- **A cost or income far from the month before.** Open its records before you mention it, and say what is behind it.
- **A balance on the wrong side**: bank or cash below 0, receivables below 0, payables above 0. When the books and the
  bank differ, see "The balances" in [bank-matching.md](bank-matching.md): a missing opening balance is a common cause.
- **The same supplier and amount twice**: use the report `invoicing.billed`, grouped by `supplier`, and its records.
- **Money in "Other expenses" or "Other income"** that has a better account.

**Orders are not in the books.** Counterhouse does not post online orders to accounting. List the month's orders with
`get_reports_by_id_records`, the report `sales.sales` and the month's dates. If there are any, ask how those sales are
recorded; without an entry or invoices for them, the month's income is too low.

## 4. Report

1. **Ready to close, or not**, in one sentence, with the month.
2. **To finish**, most important first: each with its number or description, date, amount, and what to do.
3. **To explain**: the odd ones, as questions. A big change is not a mistake until someone says so.
4. **The month in short**: income, costs and the difference, with the month before beside them. Say that it leaves out
   whatever is still unfinished, and online orders if they are not recorded.
5. **What you did not check**, such as stock counts and whether documents are missing altogether.

## 5. Lock, only when asked

Locking means nothing dated on or before that day can be posted or reversed. **It cannot be moved back**, by anyone.

1. Only a month that has ended, and only once the person has seen the report.
2. **Record the tax return first.** Marking a return filed posts an entry on the period's last day, which a lock on or
   after that day refuses for good. If a return for a period up to the lock day is not `filed`, say so and advise
   waiting.
3. Drafts left in the month can then only be posted with a later date. Name them.
4. Show the day and what it means, and wait for a yes. Then `{"body": {"through": "2026-11-30"}}`.

Closing a **financial year** is for the accountant, in the dashboard under **Periods and closing**. Do not do it from
here.
