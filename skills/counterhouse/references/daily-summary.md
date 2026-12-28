# Daily summary

Say how a day went and what needs doing today, short enough to read on a phone. This page only reads.

| Tool                        | Use                                                               | Runs  |
| --------------------------- | ----------------------------------------------------------------- | ----- |
| `get_figures`               | Sales, orders, average, new customers, and how things stand now   | reads |
| `get_breakdowns`            | Best sellers of the day: `{"query": {"id": "sales.products", …}}` | reads |
| `get_reports_by_id`         | `sales.sales` by `day`, for the days before                       | reads |
| `get_reports_by_id_records` | The orders behind a number                                        | reads |
| `get_orders`                | `{"query": {"status": "new", "limit": 100}}`; also `cancelled`    | reads |
| `get_orders_by_id`          | One order with its products and customer                          | reads |

## 1. Choose the day

"Yesterday" is a day on the **store's** clock, not yours: the figures answer with `timeZone`. If the person named no
day, take yesterday, which is complete. If they ask about today, say "so far".

## 2. Read

```json
{ "query": { "period": "custom", "from": "2026-12-27", "to": "2026-12-27" } }
```

- Leaving out `ids` gives every figure the key may see. The ones with `"kind": "period"` are about that day. The ones
  with `"kind": "now"`, such as orders waiting, bank lines to match and overdue invoices, are about **this moment**,
  whatever day you asked for. Never report them as yesterday's.
- `earlier` is the day before. Days of the week differ, so compare with the same weekday a week earlier too. Ask for the
  8 days that end on the day you report:
  `{"id": "sales.sales", "query": {"period": "custom", "from": "2026-12-20", "to": "2026-12-27", "group": "day"}}`.
- Cancelled orders are left out of sales. To count them, list `cancelled` orders and keep those with `placedAt` on the
  day. `placedAt` is in UTC: turn it into the store's time first.
- `null` means there is nothing to work out, such as an average with no orders. It is not 0.

## 3. Look for what matters

- **Orders waiting to be confirmed**, the oldest first, with how long they have waited.
- **One order that makes the day.** If a single order is most of the sales, say so.
- **Cancelled orders**, when there are more than usual or a big one.
- **How things stand now**: the amount overdue, the number of bank lines to match, and cash in bank if it is below 0.
  One line in all, with an offer to go through them.

With only a few orders a day, a change of 100% means little. Give the numbers, not the percentage.

## 4. Report

At most about ten lines:

1. **The day in one sentence**: sales and orders, against the day before and the same weekday last week.
2. **What sold best**, up to three.
3. **Anything unusual**, with its reason if the orders show it. Do not guess at reasons they do not show.
4. **To do today**, most urgent first.

If there were no orders, say so in one line, and go on to what needs doing. If the person wants this every morning, tell
them the dashboard has routines for it, if the Assistant app is on.
