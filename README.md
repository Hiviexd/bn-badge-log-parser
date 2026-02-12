# bn-badge-log-parser

parses a log of BN/NAT/nomination badge updates and spits out a markdown table. each row is a badge (with the right image + tooltip) and a comma-separated list of users; if we can resolve them via the osu! api, usernames become profile links.

## setup

```bash
bun install
```

put your badge log lines in `input.txt` (one "Updated X badge value for user Y: A → B" per line). then:

```bash
bun start
```

output goes to `output.md`.

**optional: profile links**

to turn usernames into links we need to look up osu! user ids. copy `.env.example` to `.env` and fill in your [osu! oauth app](https://osu.ppy.sh/home/account/edit#oauth) client id and secret. ids are cached in `cache.json` so we only hit the api for new names.

without credentials it still works, you just get plain names instead of links.
