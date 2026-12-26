---
name: open-shop
description: Turn the sample shop into the owner's own shop. Fits the name, logo text, colors, copy, products, prices, contact details, tab titles and share image to the business, connects database and storage, copies the products, photos, stock and home sections into them, prepares the admin and switches the site to live data. Use when the user sends the setup message with their business details, asks to fit the site to their shop, connect a database or storage, edit products in the admin, start selling, take real orders or logins, or asks why the admin is empty or an order was not received.
---

# Open the shop

The tables, migrations and admin already exist; only the database and storage are
not connected. What visitors see now is a sample from `src/lib/sample-shop`, and
their cart and orders stay in their own browser. This skill makes that sample the
owner's shop, then moves it into the database so the owner edits it in the admin.

Run it from start to finish.

- The setup message with business details, or "우리 가게에 맞게 바꿔 줘": fit the shop first
  (steps 1 to 3), then connect.
- "DB 연동해줘" or "스토리지 연동해줘" alone: start at step 4 with the sample as it is.
  Copying needs both resources, so say in one sentence that you will connect both.

## Check what is already done

Run only the missing steps. Never print environment values.

| Step | Done when |
| --- | --- |
| Database, storage | `list_cloud_resources` shows both `ready`, and `.env` has `DATABASE_URL` and `COMWIT_STORAGE_PUBLIC_BASE_URL` |
| Tables and sample | `pnpm seed:catalog` succeeds with 0 new products (safe to rerun) |
| Live | `list_envs` has `NEXT_PUBLIC_SHOP_MODE=live` and the last deployment is newer |

## Steps

1. **Check what was given.** Read the message, any attached files and
   `src/lib/shop-info.ts`. Note what is filled in, what is blank and what still says
   관악축산 or a placeholder. If the shop is already live, change it in the admin
   instead of the sample files and skip to what is missing.
2. **Ask for the blanks once.** One message with everything you still need: the blank
   lines, legal details for the footer (대표, 사업자등록번호, 통신판매업 번호, 축산물판매업
   신고번호), grade and origin for each cut, the thicknesses they cut, the order
   cutoff time and closed days, gift wrapping, a logo and
   photos if they have any, and the admin login ID and password (step 9). Do not ask again
   for what was given. If the owner says to decide or leaves something open,
   keep the sample there and list it at the end. Keep working on what is already known.
3. **Fit the shop to the business.** Change every place in the table below, then open the
   home, `/products`, one product, `/inquiry`, the cart and the order sheet at 1440px and 390px.
   `grep -rn "관악축산" src public docs/brand` must find nothing.
4. **Say what will happen.** A database and a public photo storage will be created, the
   shop copied in, and the site switched to the real shop at the end. The setup message or
   a request to connect is the approval for the remaining steps, migration included: go
   on without asking again. When you are the one suggesting it, wait for a yes.
5. **Connect.** Follow `docs/shop-resources.md`: `setup_database`, then
   `setup_storage` with `"public": true`, and run every returned `nextSteps`. Keep
   the existing schema and storage client; do not install a generic scaffold.
6. **Create the tables.** Summarize `migrations/`, then run `pnpm drizzle-kit migrate`.
   If the database already holds other tables, stop and ask.
7. **Copy the shop.** Run `pnpm seed:catalog`. It uploads the photos and registers the
   categories, products with their thickness and weight options, prices and stock, home
   sections, events, coupons, cooking stories, notices and FAQ. If it stops, fix the cause and run it again: it continues where it stopped,
   and it never overwrites a product the owner edited or a saved home.
8. **Settings.** Put these in the local `.env` and in `upsert_envs`:
   `NEXT_PUBLIC_SHOP_MODE=live`, `APP_URL` and `SITE_URL` (the deployed address in
   `upsert_envs`, see Deploy step 1 in `AGENTS.md`; the local one in `.env`, without
   `SITE_URL`), `SHOP_NAME`, and
   different long random values for `APP_AUTH_SECRET` and `ADMIN_AUTH_SECRET` if
   missing. Keep existing secrets, since changing them signs everyone out. Set the admin
   path with `pnpm admin:path` and register `NEXT_PUBLIC_ADMIN_BASE_PATH` too.
9. **Admin account.** The owner chooses the login ID and password. Follow
   `src/services/admin/.ai.md`; never invent or show them.
10. **Check, then publish.** Locally compare the home, one product and the admin product
   list with what you checked in step 3 (or the sample). Run `pnpm run validate` and
   `pnpm test`, commit, push, publish and open the live site.

## What to change for the business

Use only what the owner gave. Never invent years in business, reviews, awards,
certifications, origins or allergens; leave out what is unknown and list it at the end.

| What | Where |
| --- | --- |
| Name and logo text, one-line intro, contact, address, opening hours, business numbers | `src/lib/shop-info.ts` (`company` is the name). Header, footer, app name and tab titles follow it. |
| Tab titles and search descriptions | `title` in `src/app/layout.tsx`, `metadata` in `src/app/(app)/(detail)/inquiry/page.tsx` |
| Categories, products, prices, thickness, weights | `groups` and `items` in `src/lib/sample-shop/items.ts`. `price` is for the smallest pack of `grams`; the 100g price is worked out from it. `thickness` lists the cuts in cm, the first one is preselected, and each needs its line in `cooking`. Replace the sample products; do not mix them with real ones. |
| Grade, origin, trace number | `items` holds grade and origin; `facts()` in `src/lib/sample-shop/index.ts` writes the product information lines. Slaughterhouse, slaughter date, trace number and expiry stay "포장 라벨에 표시" unless the owner wants real values on the page. Write the marbling score next to 1++. |
| Home sections | `collections` in `items.ts`: the price board, the big product, rows and gifts, in order. They point at product ids, so change them with the products. |
| Events, coupons, notice bar, cooking stories, notices, FAQ | `src/lib/sample-shop/content-items.ts`. Keep only what the owner will really run; delete the rest. Never show a price before discount that was not charged. |
| "평일 오후 2시 전에 주문하면 그날 보내요", packing, storage, exchange rules | `dispatch`, `packing`, `storageGuide`, `deliveryGuide` in `src/lib/shop-info.ts`. Write only what the owner really does: ask for the cutoff time and closed days. |
| Delivery fee and free delivery | `SHIPPING_FEE` and `FREE_SHIPPING_FROM` in `src/lib/sample-shop/bag.ts`, and `SHOP_SHIPPING_FEE` and `SHOP_FREE_SHIPPING_THRESHOLD` in `.env` and `upsert_envs`. The cart test in `tests/sample-shop.test.ts` states the same numbers. |
| Bulk order inquiry | `/inquiry` and its words in `src/services/app/page/inquiry/index.tsx`. Without bulk orders, remove the link in `src/services/app/_components/shop-footer.tsx`. |
| Words such as 고기, 식당, 정육 | `grep -rn "고기\|한우\|한돈\|식당\|축산" src/services src/app src/lib/ui-text.ts` |
| Colors | The `:root` block in `src/app/globals.css`, `themeColor` in `src/lib/pwa/config.ts`. Keep text contrast at 4.5:1 or more. |
| Logo | `src/lib/components/brand-mark.tsx` holds the drawn sample name. When `company` changes, the new name shows as bold text; put the owner's logo SVG there if they have one. |
| Photos | `public/sample/{product id}.webp`, square; scene photos and their sizes are listed in `src/lib/sample-shop/photos.ts`. Use the owner's photos. Without photos, keep the sample ones that still fit and give the owner the list of what to replace. |
| Favicon, app icon | `pnpm brand:icons <square picture>` |
| Share image | Edit `docs/brand/og.html`, open it at 1200×630 and save the screenshot as `public/og.png` |

## If something fails

| Problem | Do |
| --- | --- |
| `seed:catalog` stops | Check that both resources are `ready` and the migration ran, then run it again. It continues where it stopped and skips uploaded photos. |
| Photos point to an old storage | Remove `.agents/state/seed-photos.json` and run it again before any product is registered. |
| The shop is empty after switching | Step 7 did not finish. Take `NEXT_PUBLIC_SHOP_MODE` out, publish, finish step 7, then switch again. |
| The home or a product did not change on a rerun | Intended: saved homes and existing products are never overwritten. Edit them in the admin. |

## Tell the user

- What still uses the sample: photos, texts and details the owner did not give.
- The live shop looks like the one just checked. Give the full admin address and say where things are:
  상품과 SKU for products, photos, options and prices; 재고 for stock; 홈 화면 for the
  notice bar and home sections; 기획전, 쿠폰, 굽는 법, 리뷰, 공지와 자주 묻는 것 for the rest; 대량 주문 문의 for inquiries from restaurants and groups.
- Grade, origin, cooking times and the label notes are "이름: 값" lines in the product
  description. The copied grades and origins are examples and must be checked before selling.
- The copied products and stock are examples. Name what must be replaced before
  selling: products, prices, grades, origins, stock, events, coupons and business details. The photos are AI-made.
- Orders open only after payment is set up. Until then checkout shows that payment
  is being prepared. Continue with "Payment continuation" in `AGENTS.md` when asked.

## Do not

- Do not switch to live before step 7 succeeds: an empty database shows an empty shop.
- Do not edit `src/lib/sample-shop` to change a live shop. Change it in the admin.
- Do not delete `src/lib/sample-shop` or `public/sample`. The cooking, packing
  and storage photos still use them, and stories and tests read them.
