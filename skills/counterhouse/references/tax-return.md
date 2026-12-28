# Tax return

Check a store's VAT or GST return and hand a person figures they can file. Counterhouse works the return out from posted
invoices and bills. Your work is to find what it cannot know: what is missing, what looks wrong, and what a person has
to decide.

- **Nothing here files with the tax authority.** A person files on the authority's own website. Never say a return was
  submitted.
- **You are not the tax adviser.** Whether a sale is zero-rated, or tax can be recovered, is for the business and its
  accountant. Never use a rate from memory, or a filing date the tools did not give.

| Tool                                                        | Use                                                                                                                   | Runs    |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ------- |
| `get_invoicing_tax_registration`                            | The country's scheme, tax number, period and first day                                                                | reads   |
| `get_tax_returns`                                           | Every period, latest first, with its state and net                                                                    | reads   |
| `get_tax_returns_by_starts_on`                              | One return: boxes, adjustments, blockers                                                                              | reads   |
| `get_tax_returns_by_starts_on_documents`                    | The documents behind one box: `{"query": {"box": "9"}}`                                                               | reads   |
| `get_invoicing_invoices`, `get_invoicing_bills`             | Lists, latest date first: `{"query": {"state": "draft"}}`                                                             | reads   |
| `get_invoicing_invoices_by_id`, `get_invoicing_bills_by_id` | One document with its lines and each line's tax                                                                       | reads   |
| `get_invoicing_taxes`                                       | The store's tax rates and the kind of each                                                                            | reads   |
| `get_reports_by_id_records`                                 | The period's orders: `{"id": "sales.sales", "query": {"period": "custom", "from": "2026-10-01", "to": "2026-10-31"}}` | reads   |
| `get_accounting_entries`                                    | Journal entries, latest date first: `{"query": {"status": "posted"}}`                                                 | reads   |
| `get_invoicing_customer_advances`                           | Money customers paid ahead, newest first                                                                              | reads   |
| `get_accounting_accounts`                                   | Accounts, when marking a return with adjustments as filed                                                             | reads   |
| `post_tax_returns_by_starts_on_adjustments`                 | Add an adjustment (needs `tax.file`)                                                                                  | at once |
| `delete_tax_returns_by_starts_on_adjustments_by_id`         | Remove an adjustment (needs `tax.file`)                                                                               | at once |
| `post_tax_returns_by_starts_on_file`                        | Mark filed, after a person has filed it (needs `tax.file`)                                                            | waits   |

A period is named by its first day: `{"startsOn": "2026-10-01"}`.

If the change tools are missing, the key's role does not have `tax.file`: a person can add adjustments under **Tax
returns** in the dashboard. If there are no tax tools at all, the Tax app is off or the role lacks `tax.view`: say so
and stop. `TAX_NOT_REGISTERED` means the store must first save its registration under **Invoicing → Tax rates**.

## 1. Choose the period

Read the registration, then the periods. If the person named none, take the **earliest** period with the state `due`:
returns are filed in order. Say which one you chose. If a later one is `due` as well, and its `dueOn` is close or past,
check it too, more briefly. If the person named a later period while an earlier one is `due`, check the one they named,
and say that the earlier one comes first. `open` means the period is still running, so its figures will change. `filed`
means its figures are kept as they were filed.

## 2. Read the return

Read it, then read [tax-boxes.md](tax-boxes.md) for its `scheme` only. It says which boxes the documents cannot fill and
how each country's adjustments work.

## 3. Look for problems

Do all of these before giving a figure as ready:

1. **Blockers.** Report each one in `blockers`. They stop the return being marked filed in the store, not a person
   filing it with the authority. That matters when the due date is close.
2. **Drafts.** List draft invoices and draft bills and keep those dated in the period, paging until the dates are before
   it. A draft is not in the return. Ask whether each should be posted, or belongs to another period.
3. **Lines with no tax rate.** When `unplaced` is above 0, no box lists them. Page through the invoices and the bills of
   the period and read each one until you find lines whose `kind` is null. They were usually posted before the
   registration was saved. If every line has a kind, the cause is a tax part the return does not know: name the rates
   used in the period (`get_invoicing_taxes`) that are not the usual ones. **Do not suggest cancelling the document to
   clear this**: a cancelled document still counts in the return, and cancelling it in the same period makes the number
   go up. Counterhouse has no way yet to give a posted line a rate, so say plainly that the return cannot be marked
   filed in the store until this is solved, and that the accountant must decide how that sale or purchase is reported.
4. **Boxes the documents cannot fill**, such as imports. Ask about each one that could apply. An empty box is a
   question, not a zero.
5. **What the return cannot see.** It is worked out from invoices and bills only. Name what you find in the period, and
   ask how each is reported; the figures may be wrong without it:
   - **Online orders** (`get_reports_by_id_records`). The tools do not say whether their prices include tax: ask, and do
     not work the tax out yourself.
   - **Costs written straight into the journal**: entries of the kind `manual` (`get_accounting_entries` has no filter
     for the kind or the date, so page through them).
   - **Money paid in advance** (`get_invoicing_customer_advances`), which may be taxed before the invoice.
   - **A regular bill that is missing**, such as rent that was there the period before.
6. **What looks odd.** Compare with the period before, or say that this is the first one. Open the documents of any box
   that is large, new, empty or very different. Look for the same supplier and amount twice, a cancelled document, tax
   charged to a customer abroad (`party.country`), and a supplier abroad with no reverse charge. Offer these as
   questions. A posted document cannot be edited; how to correct one is for the accountant.

On a store with many documents, say how many you read. Never imply you checked all of them when you did not.

## 4. Report

Boxes have their names in English and Arabic (`label.en`, `label.ar`). Use this order:

1. **Ready, or not ready**, in one sentence, with the period, and the date in `dueOn` when there is one. If that date
   has passed, say it is late, and do not guess at penalties. When `dueOn` is null, tell them to check the date with the
   authority. Name any other period that is `due` too.
2. **What is due.** `net` above 0 is owed; below 0 is to be refunded or carried forward. For India, read the note on
   `net` in [tax-boxes.md](tax-boxes.md) first.
3. **What needs a decision**, most important first, each with its document number, date and amount.
4. **The boxes**, as a table in the form's order. Leave out empty ones and say so, but name the empty ones you asked
   about in step 3.
5. **What you did not check.**

For the Excel file, which only a person can download, point to **Tax returns** in the dashboard.

## 5. Adjust, only when asked

An adjustment needs a `box`, a `column` from that row's `adjustable` list, an `amount` in the smallest unit (below 0
takes off) and a `note` saying why. The note stays with the return, so write it for an accountant.

```json
{
  "startsOn": "2026-10-01",
  "body": { "box": "1b", "column": "adjustment", "amount": -5000, "note": "Bad debt relief on INV/2026/0007" }
}
```

After the yes, add it, and show the new `net` beside the old one.

## 6. Mark filed, only after a person has filed

Marking filed posts a journal entry and locks tax through the period's last day. Do it only when the person says they
have **already filed** with the authority and asks you to record it. `blockers` must be empty.

1. Ask for the authority's reference.
2. When `adjustmentsNet` is not 0, ask which account the adjustments go against, and pass its id as `accountId`.
3. Show the period, `net` and reference, and wait for a yes.
4. Call `post_tax_returns_by_starts_on_file`. It waits for approval: say it is done only when `get_approval` says
   `done`.

If the books are already locked through the period's last day, this is refused, and a lock cannot be moved back. Say so,
and that the accountant must decide how to record it.
