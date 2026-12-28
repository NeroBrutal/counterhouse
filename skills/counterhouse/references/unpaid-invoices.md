# Unpaid invoices and reminders

Find who owes the store money and for how long, and draft reminders a person can send. Counterhouse does not send
reminders or invoices by email: a person does.

| Tool                                    | Use                                                                         | Runs  |
| --------------------------------------- | --------------------------------------------------------------------------- | ----- |
| `get_invoicing_invoices`                | `{"query": {"kind": "invoice", "state": "overdue", "limit": 100}}`          | reads |
| `get_invoicing_invoices_by_id`          | One invoice: lines, payments, and the customer's email and phone            | reads |
| `get_invoicing_customer_advances`       | Money paid ahead and not used: `{"query": {"state": "open"}}`               | reads |
| `get_figures`                           | `{"query": {"ids": "invoicing.overdue,invoicing.owed-to-you"}}`             | reads |
| `get_banking_accounts`                  | Bank accounts, with lines still to match (Banking app)                      | reads |
| `get_banking_accounts_by_id_lines`      | Bank lines not matched yet, which may be the payment you are about to chase | reads |
| `get_accounting_books`                  | `today`, on the store's clock                                               | reads |
| `post_invoicing_invoices_by_id_credits` | Take an advance or credit note off an invoice (needs `invoicing.sales`)     | waits |

## 1. Read

1. For "who owes me money", read every invoice with the state `open`, to the last page. It has the late ones, whose
   `state` is `overdue`, and the ones not due yet. If the person asked only about late ones, use `overdue`.
2. On each, `open` is what is still owed; `total` is not, once part is paid. An overdue invoice with a payment still
   says `overdue`, not `partly_paid`.
3. Check your sum of the overdue ones against the figure `invoicing.overdue`. If they differ, you missed a page. The
   figure `invoicing.owed-to-you` is lower than the open invoices when there are advances or credit notes not used: it
   takes them off.

## 2. Look before you chase

A reminder for a paid invoice embarrasses the store. For each customer with something overdue:

1. **Money already in the bank.** Look through the bank lines not matched yet for money in with the customer's name, an
   invoice number, or the same amount. A line's `suggestions` name the invoices it may have paid. If one fits, the
   answer is to match it ([bank-matching.md](bank-matching.md)), not to remind.
2. **Money the store already holds.** An open advance (`left` above 0), or a credit note not used:
   `{"query": {"kind": "credit_note", "state": "open"}}`. Take it off what you say they owe, and offer to use it.
3. **Drafts.** `{"query": {"kind": "invoice", "state": "draft"}}`. An old draft was never sent as an invoice: nothing is
   owed on it, however overdue it looks. List it separately and ask whether to post it.

If you cannot see the bank lines, or the newest statement is old (`statementDate`), say that recent payments may be
missing.

## 3. Report

1. **The total overdue**, from how many customers, and how much of it you expect is already paid or covered.
2. **A table**, one row for each customer with something late, the most urgent first: invoices, what is owed, days late
   (from `dueDate` to `today`), and what to do. Sort by how late and how much, and say which you used. Then what is owed
   but not due yet, in a line or two.
3. **What to sort out first**: payments to match, advances to use, drafts to post, customers with no email or phone.

## 4. Draft reminders

One message for each customer, covering all their late invoices, only for those left after step 2. Read one of their
invoices for the email and phone. Write in the language the person asks for, or the one you are speaking.

- Give each invoice's number, date, due date and what is left to pay, and the total. Mention what they already paid.
- When an advance covers part of it, ask for the rest only, and say that the reminder is to be sent after the advance is
  used on the invoice.
- Match the tone to how late it is: a friendly note in the first weeks, firmer after. Never threaten, add interest or
  fees, or promise a discount, unless the person tells you to.
- Do not make up bank details or a payment link. Leave a clear gap, such as "[your bank details]".
- The invoice's PDF is for people to download: from the invoice's page in the dashboard.

Say plainly that these are drafts and nothing was sent.

## 5. Use an advance, only when asked

After a yes to the customer, the invoice and the amount, call `post_invoicing_invoices_by_id_credits` with the invoice's
`id` and `{"body": {"advanceId": "…", "amount": 12000}}`, or `creditId` for a credit note. The amount can be at most
what is left of the advance and what is owed on the invoice.
