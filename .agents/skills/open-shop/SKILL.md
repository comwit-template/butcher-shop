---
name: open-shop
description: Turn the sample shop into a real one the owner can edit. Connects database and storage, copies the sample products, photos, stock and home sections into them, prepares the admin and switches the site to live data. Use when the user asks to connect a database or storage, edit products in the admin, start selling, take real orders or logins, or asks why the admin is empty or an order was not received.
---

# Open the shop

The template shows a finished shop without a database: products come from
`src/lib/sample-shop`, and the cart and orders stay in the visitor's browser.
This skill moves that same shop into the project's database, so nothing on screen
changes and the owner can edit everything in the admin.

Before the user asks, do not push it. When they ask to change several products,
or to receive a real order, say in one sentence that connecting the database lets
them edit it themselves, and offer to do it.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready` and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:catalog` succeeds and reports 0 new products (safe to rerun) |
| Live | `NEXT_PUBLIC_SHOP_MODE=live` is in `list_envs` and the last deployment is newer |

## Steps

1. **Ask once.** Say what will be created (a database and a public storage for
   photos), that the sample products will be copied in as examples, and that the
   site switches to the real shop at the end. One yes covers steps 2 to 5 for this
   project. Do not ask again at each step.
2. **Connect.** Follow `docs/shop-resources.md`: `setup_database` and
   `setup_storage` with `"public": true`, then run every returned `nextSteps`.
   Keep the existing schema and storage client. Do not install a generic scaffold.
3. **Create the tables.** Summarize the files in `migrations/`, then run
   `pnpm drizzle-kit migrate`. If tables with other data already exist, stop and
   ask.
4. **Copy the shop.** Run `pnpm seed:catalog`. If it stops, fix the cause and run it
   again: it continues where it stopped, and it never overwrites a product the owner
   edited or a saved home.
5. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SHOP_MODE=live`, `APP_URL` (the deployed address in `upsert_envs`,
   the local one in `.env`), `SHOP_NAME`, and different long random values for
   `APP_AUTH_SECRET` and `ADMIN_AUTH_SECRET` if they are missing. Keep existing
   secrets, since changing them signs everyone out. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too.
6. **Admin account.** The owner chooses the login ID and password. Follow
   `src/services/admin/.ai.md` and never invent or show them.
7. **Shop details.** Ask for the real business details in `src/lib/shop-info.ts`.
   Until they are given, keep the placeholders and say they are still placeholders.
8. **Check, then publish.** Locally confirm the home, a product and the admin
   product list show the same products. Run `pnpm run validate`, commit, push,
   publish and open the live site.

## Tell the user

- The shop looks the same, and products, photos, stock, banners and home sections
  are now edited in the admin. Give the full admin address.
- The copied products and stock are examples. Name what must be replaced before
  selling: products, prices, origins, stock and business details.
- Orders open only after payment is set up. Until then checkout shows that payment
  is being prepared. Continue with "Payment continuation" in `AGENTS.md` when asked.

## Do not

- Do not switch to live before step 4 succeeds: an empty database shows an empty shop.
- Do not edit `src/lib/sample-shop` to change a live shop. Change it in the admin.
- Do not delete `src/lib/sample-shop` or `public/sample`. Category photos on the
  home still use them, and stories and tests read them.
