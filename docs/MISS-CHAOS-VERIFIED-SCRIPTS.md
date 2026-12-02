# Verified scripting in Miss Chaos

In signed-in **Osiris** chat, send `verified scripts` to list the current
templates. Ask for one by name, with optional parameters:

- `verified script: js-dedupe {"key":"sku"}`: preserve the first record and order.
- `verified script: js-group-count {"key":"category"}`: count distinct scalar keys.
- `verified script: js-left-join {"key":"sku"}`: join two tables without dropping unmatched left rows.
- `verified script: python-csv-to-jsonl`: convert a CSV text stream into JSON lines.
- `verified script: python-csv-total {"column":"amount"}`: total exact cents.
- `verified script: python-jsonl-check {"key":"id"}`: get invalid line numbers.

Copy the function from the reply and call it with your own array or text.
To download the same source, type
`independent: build verified script: js-left-join {"key":"sku"}`. The link uses
the existing signed-in Forge downloads and expires after seven days. Downloads
are private to the account that created them. Expired files can be regenerated
with the same command. Browsing or previewing templates does not save a file.

No project is modified. These commands render tested, authored templates. They
don't send prompts to a hosted model, use your private data as input, or execute
the function. General questions still take the usual chat path.

The code is tested from the actual chat reply text with Node and Python. To
add new commands, define a named template, keep client input out of executable
positions, and add representative execution tests and failure cases before
adding it to the catalog. Keep this check separate from [model answer scoring](MISS-CHAOS-SCRIPT-CHECK.md).
