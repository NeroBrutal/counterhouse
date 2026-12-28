# Bank matching

Go through the bank lines not matched yet, say what each one probably is, and get the clear ones confirmed. Counterhouse
already suggests matches. Your work is to check them, and to explain the lines that have none.

| Tool                                      | Use                                                                   | Runs    |
| ----------------------------------------- | --------------------------------------------------------------------- | ------- |
| `get_banking_accounts`                    | Accounts, with `toMatch`, the books' balance and the bank's           | reads   |
| `get_banking_accounts_by_id_lines`        | Lines to match, oldest first, each with up to three `suggestions`     | reads   |
| `get_banking_accounts_by_id_ledger_lines` | Payments in the books that are not on a statement yet                 | reads   |
| `get_banking_rules`                       | The store's rules, such as "DEWA goes to Utilities"                   | reads   |
| `get_invoicing_invoices`                  | Search by customer, number or reference: `{"query": {"search": "…"}}` | reads   |
| `get_invoicing_bills`                     | The same for suppliers                                                | reads   |
| `get_accounting_accounts`                 | Accounts and their ids, for charges, rent and transfers               | reads   |
| `post_banking_lines_match`                | Match up to 100 lines in one request (needs `banking.match`)          | waits   |
| `post_banking_lines_by_id_match`          | Match one line                                                        | waits   |
| `post_banking_lines_by_id_unmatch`        | Take a match back, and what it recorded                               | waits   |
| `post_banking_rules`                      | Add a rule for lines that come every month                            | at once |

An `amount` above 0 is money in; below 0 is money out. Matching a line to an invoice or bill **records the payment**, so
it also needs `invoicing.sales` or `invoicing.purchases`.

## 1. Read

List the accounts, then every line to match on each one that is not archived, to the last page. Say how many lines there
are and up to which day the statements go (`statementDate`).

## 2. Check each suggestion

`sure` means that one line looks right on its own. It does not look at the other lines, so check these yourself:

- **Two lines, one invoice or bill.** Compare the ids in `items` across all lines. When two lines point at the same
  document, or the same payment in the books, only one can be right. The other may be a payment made twice, or for
  another document. Ask; put neither forward as clear until you know.
- **Several documents fit.** Two open invoices of the same amount: the description does not say which. Ask.
- **A payment already in the books.** A suggestion of the kind `ledger` posts nothing new. If someone recorded a payment
  by hand, choose that one, or it is recorded twice.
- **A rule** posts to an account a person chose earlier. Check that the account makes sense for this line, and is not
  the bank account itself.

## 3. Explain the lines with no suggestion

Search the invoices and bills by name, number or reference. **`search` does not look at amounts**: to find one by its
amount, list those with the state `open` and compare what is `open` on each. Ledger lines show the newest 100, and take
an amount: `{"id": "…", "query": {"amount": -105000}}`. Then say what the line looks like, and what would settle it: a
missing bill, a private purchase, a transfer between the store's own accounts, money from a customer before their
invoice. When you do not know, say so. A guess posted to "Other expenses" is worse than an open line.

## 4. Report

1. How many lines, how many are clear, and how many need an answer.
2. **Clear**: a table with the date, amount, description, and what it will be matched to.
3. **Needs an answer**: each line with one question.
4. **In the books, not on a statement**: ledger lines on or before the statement's last day that no suggestion uses.
   That money may never have reached the bank.
5. **The balances.** Work out what would be left between `bookBalance` and `statementBalance` once every line is
   matched. If the same gap was there before the first line (its `balance` less its `amount`), the account's opening
   balance was probably never entered in the books. Tell the person, for their accountant to settle.

## 5. Match, after a yes

Send only the lines the person agreed to, with each line's chosen `items` copied from its suggestion:

```json
{ "body": { "lines": [{ "lineId": "…", "items": [{ "kind": "document", "documentId": "…", "amount": 126000 }] }] } }
```

`items` must add up to the line exactly. The kinds are:

| Kind       | Fields                                    | What it records                                                 |
| ---------- | ----------------------------------------- | --------------------------------------------------------------- |
| `ledger`   | `lineId`: the line in the books           | Nothing new                                                     |
| `document` | `documentId`, `amount` (above 0)          | A payment on the invoice or bill                                |
| `advance`  | `side`, `partyId`, `amount` (above 0)     | Money ahead: `sales` from a customer, `purchases` to a supplier |
| `account`  | `accountId`, `amount` (with sign), `memo` | An entry to that account, such as bank charges                  |

Once approved, read `answer`: `matched` is how many worked, and `failed` lists each line that did not, with why. Report
both.

## 6. Offer a rule

When the same kind of line comes every month, such as a bank fee, offer a rule: the words, the direction (`in`, `out` or
`both`) and the account. It is added at once, so wait for a yes. A rule only suggests; each match is still confirmed.
