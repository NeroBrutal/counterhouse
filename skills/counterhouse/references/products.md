# Product clean-up

Find products with something missing or wrong, and fix the ones a person agrees to.

| Tool                            | Use                                                                               | Runs    |
| ------------------------------- | --------------------------------------------------------------------------------- | ------- |
| `get_store`                     | The store's `languages` and currency                                              | reads   |
| `get_products`                  | `{"query": {"status": "active", "limit": 100}}`; also `draft` and `archived`      | reads   |
| `get_products_by_id`            | One product with its options and variants: SKU, barcode, own price, picture       | reads   |
| `get_breakdowns`                | Best sellers: `{"query": {"id": "sales.products", "period": "90d", "limit": 50}}` | reads   |
| `get_reports_by_id`             | `{"id": "sales.sales", "query": {"period": "12m", "group": "product"}}`           | reads   |
| `get_media`                     | Pictures already in the library, which a product could use                        | reads   |
| `patch_products_by_id`          | Change a product (needs `products.edit`)                                          | at once |
| `patch_products_by_id_variants` | Change variants: SKU, barcode, price, picture, whether each is sold               | at once |

## 1. Check the products on sale

Read every `active` product, to the last page. The list already has the name, text, price and picture, so most checks
need no more calls:

| Check                    | It is a problem when                                                      |
| ------------------------ | ------------------------------------------------------------------------- |
| Name                     | `title` has no value for one of the store's `languages`                   |
| Text                     | `description` has no value for one of the store's `languages`             |
| Picture                  | `pictureUrl` is null                                                      |
| Price                    | 0, or far from similar products. This one can cost money: put it first    |
| The same product twice   | Two active products with the same name, or a `slug` ending in `-2`        |
| Test or unfinished names | "test", "copy", "untitled", all capitals, or the wrong language in a name |

Read single products only to check variants, the best sellers first: the list does not say which products have any. A
missing SKU, barcode or variant picture matters only if the store uses them: if most products have none, mention it
once, not for each product.

For a product priced 0, find out whether it was ordered: use the report `sales.sales` grouped by `product`, which counts
`items`. Best sellers are ranked by money, so they do not show it. For a product that is there twice, suggest keeping
the one with sales, a picture and the fuller text.

A few `draft` products that look finished may be waiting to go on sale. List them separately, as a question.

## 2. Report

1. How many products are on sale, and how many have something to fix.
2. **Fix first**: wrong prices, then gaps on the best sellers.
3. A table for the rest, one row for each product, with what is missing.
4. What you can write for them (names, texts, translations), and what only they can give (pictures, prices, facts).

## 3. Write what is missing

- Use only facts in the product's own texts. Never invent a size, material, origin, certificate or health claim. If the
  facts are not there, ask.
- Translate the meaning, in the tone of the store's other products. Say that a person who reads the language should
  check it.
- Pictures cannot be uploaded with these tools. A person uploads them in the dashboard. One already in the library can
  be set with its id, as `pictureId`.

## 4. Change, after a yes

Changes to a product on sale go live on the store's website. Show the old and new values for each product, and wait for
a yes.

**`title` and `description` are replaced whole.** Send every language, the ones you are not changing too. Sending only
`{"title": {"ar": "…"}}` deletes the English name:

```json
{ "id": "…", "body": { "title": { "en": "Glass vase", "ar": "مزهرية زجاجية" } } }
```

Read the product just before you change it, send only the fields that change, and check the answer. For many products,
do one first and let the person look at it. Suggest prices, but change one only when the person gives the exact amount.
To take a product off sale, set `status` to `archived`, never delete.
