---
name: open-shop
description: Turn the sample shop into a real one the owner can edit. Connects database and storage, copies the sample products, photos, stock and home sections into them, prepares the admin and switches the site to live data. Use when the user asks to connect a database or storage, edit products in the admin, start selling, take real orders or logins, or asks why the admin is empty or an order was not received.
---

# Open the shop

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-shop`, and
their cart, orders and bulk order inquiries stay in their own browser. This skill moves the same shop
into the database, so the screens stay as they are and the owner edits them.

Run it from start to finish. "DB 연동해줘" or "스토리지 연동해줘" alone also means all of it:
copying the sample needs both, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready` and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:catalog` succeeds and reports 0 new products (safe to rerun) |
| Live | `NEXT_PUBLIC_SHOP_MODE=live` is in `list_envs` and the last deployment is newer |

## Steps

1. **Say what will happen.** A database and a public photo storage will be created, the
   sample shop copied in, and the site switched to the real shop at the end. When the
   user asked for the connection, that request is the approval for steps 2 to 8,
   migration included: start without asking again. When you are the one suggesting it,
   wait for a yes. Ask for the admin login (step 6) and shop details (step 7) in one
   message now, and keep working while they answer.
2. **Connect.** Follow `docs/shop-resources.md`: `setup_database` and
   `setup_storage` with `"public": true`, then run every returned `nextSteps`.
   Keep the existing schema and storage client. Do not install a generic scaffold.
3. **Create the tables.** Summarize the files in `migrations/`, then run
   `pnpm drizzle-kit migrate`. If tables with other data already exist, stop and
   ask.
4. **Copy the shop.** Run `pnpm seed:catalog`. It uploads 31 photos and registers 24
   products in 6 categories with their weight options, prices and stock, 4 banners and
   5 home sections. If it stops, fix the cause and run it again: it continues where it
   stopped, and it never overwrites a product the owner edited or a saved home.
5. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SHOP_MODE=live`, `APP_URL` and `SITE_URL` (the deployed address in
   `upsert_envs`; the local one in `.env`, without `SITE_URL`), `SHOP_NAME`, and different long random values for
   `APP_AUTH_SECRET` and `ADMIN_AUTH_SECRET` if they are missing. Keep existing
   secrets, since changing them signs everyone out. Set the admin path with
   `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too.
6. **Admin account.** The owner chooses the login ID and password. Follow
   `src/services/admin/.ai.md` and never invent or show them.
7. **Shop details.** Ask for the real business details in `src/lib/shop-info.ts`,
   including the livestock sales registration number (축산물판매업 신고번호).
   Until they are given, keep the placeholders and say they are still placeholders.
8. **Check, then publish.** Locally confirm the home, a product and the admin
   product list show the same products. Run `pnpm run validate`, commit, push,
   publish and open the live site.

## Tell the user

- The shop looks the same. Give the full admin address and say where things are:
  상품과 SKU for products, photos, options and prices; 재고 for stock; 연결 설정 for
  banners and home sections; 대량 주문 문의 for inquiries from restaurants and groups.
- Grade, slaughter date and trace number are "이름: 값" lines in the product description.
  The copied ones end with "(견본)" and must be replaced or removed before selling.
- The copied products and stock are examples. Name what must be replaced before
  selling: products, prices, origins, stock and business details. The photos are AI-made.
- Orders open only after payment is set up. Until then checkout shows that payment
  is being prepared. Continue with "Payment continuation" in `AGENTS.md` when asked.

## Do not

- Do not switch to live before step 4 succeeds: an empty database shows an empty shop.
- Do not edit `src/lib/sample-shop` to change a live shop. Change it in the admin.
- Do not delete `src/lib/sample-shop` or `public/sample`. Category photos on the
  home still use them, and stories and tests read them.
