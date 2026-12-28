# Boxes by country

Read only the part for the return's `scheme`. This says how Counterhouse fills each form, not what the law is. The
authorities' documents behind it are listed in
[the Counterhouse tax guide](https://github.com/NeroBrutal/counterhouse/blob/main/docs/tax.md).

## `ae_vat`: UAE, VAT 201

| Boxes     | Filled from                                                                        |
| --------- | ---------------------------------------------------------------------------------- |
| `1a`–`1g` | Standard-rated sales, all in the box of the emirate where the store is established |
| `2`       | Tourist refunds. The FTA fills it: copy its figures in as adjustments              |
| `3`, `10` | Reverse-charge bills, in both boxes: owed in `3`, recovered in `10`                |
| `4`, `5`  | Zero-rated and exempt sales, amount only                                           |
| `6`       | Imported goods. The FTA fills it from customs: copy its figures in as adjustments  |
| `7`       | Corrections to box 6, only as adjustments                                          |
| `9`       | Standard-rated bills                                                               |
| `8`, `11` | Totals                                                                             |
| `12`–`14` | Tax due, tax recoverable, and tax payable (`14`, the same as `net`)                |

- Ask whether the store imported goods or sold under the tourist refund scheme in the period.
- Boxes `2`, `3`, `6`, `7` and `10` have no `adjustment` column: change `amount` and `vat`, as two adjustments.
- In boxes `1a`–`1g` and `9`, the `adjustment` column is an amount of VAT, not of sales.
- Box `6` only adds to the tax due. Whether the store recovers that VAT, and in which box, is a question for the
  accountant. Do not leave it out silently.

## `sa_vat`: Saudi Arabia, ZATCA VAT return

| Fields        | Filled from                                                                          |
| ------------- | ------------------------------------------------------------------------------------ |
| `1`           | Standard-rated sales                                                                 |
| `2`           | Sales where the government bears the VAT, only as adjustments                        |
| `3`, `4`      | Zero-rated sales: `4` (exports) when the customer's country is not Saudi Arabia      |
| `5`           | Exempt sales                                                                         |
| `7`           | Standard-rated bills                                                                 |
| `8`           | Imports with VAT paid at customs, only as adjustments, from the customs declarations |
| `9`           | Reverse-charge bills. The VAT counts as due and as deductible                        |
| `10`, `11`    | Zero-rated and exempt bills                                                          |
| `6`, `12`     | Totals                                                                               |
| `corrections` | Corrections from earlier periods, only as adjustments, in the `vat` column           |
| `due`, `net`  | VAT for the period, before and after the corrections                                 |

- Ask whether the store imported goods, or made sales where the government bears the VAT.
- In fields `1` to `11`, adjust only the `adjustment` column, with the value **before VAT**. Counterhouse works out the
  VAT on it at 15%, in fields `1`, `2`, `7`, `8` and `9`. Never add the VAT yourself.
- A zero-rated sale to a customer with no country goes to `3`. If it was an export, the customer's country is missing.
- ZATCA limits what may go in `corrections`; above the limit it wants an amended return. Ask the person to check.

## `in_gst`: India, GSTR-3B

| Tables                      | Filled from                                                                  |
| --------------------------- | ---------------------------------------------------------------------------- |
| `3.1(a)`                    | Taxed sales                                                                  |
| `3.1(b)`                    | Zero-rated sales to customers abroad                                         |
| `3.1(c)`                    | Nil-rated and exempt sales                                                   |
| `3.1(d)`                    | Reverse-charge bills, owed                                                   |
| `3.1(e)`                    | Non-GST sales                                                                |
| `3.1.1(i)`, `3.1.1(ii)`     | Sales under section 9(5), only as adjustments                                |
| `3.2:<state code>`          | Taxed sales to unregistered customers in another state, a row for each state |
| `4(A)(1)`                   | Credit on imported goods, only as adjustments, from the bills of entry       |
| `4(A)(2)`, `4(A)(3)`        | Credit on reverse-charge bills: suppliers abroad, and in India               |
| `4(A)(4)`                   | Credit from an input service distributor, only as adjustments                |
| `4(A)(5)`                   | Credit on all other taxed bills                                              |
| `4(B)(1)`, `4(B)(2)`        | Credit reversed, only as adjustments                                         |
| `4(D)(1)`, `4(D)(2)`        | Credit reclaimed, and not eligible, only as adjustments                      |
| `5(1)`, `5(2)`              | Exempt, nil-rated and non-GST bills, between states and within               |
| `4(C)`, `out`, `itc`, `net` | Totals                                                                       |

- **`net` is not the amount to pay.** It adds integrated, central, state tax and cess together, before the GST portal
  sets credit off between them. One can be owed while another has credit left over. Show the `net` row tax by tax, and
  say that the portal works out the payment.
- All credit on taxed bills goes to `4(A)(5)`. Ask whether any of it must be reversed or is not eligible. Enter a
  reversal in `4(B)` as an amount **above 0**: Counterhouse takes it off.
- `3.2` depends on the customer having no GSTIN, and on the place of supply. Check both where a row looks wrong.
- The GSTR-1 tables are in the Excel file only, which a person downloads.
