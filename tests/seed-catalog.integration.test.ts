import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import { v7 as uuid } from "uuid";
import type { Database } from "@/server/db";
import * as schema from "@/server/db/schema";
import { sampleData, sampleEvents } from "@/lib/sample-shop";
import { sampleContentProducts } from "@/lib/sample-shop/content";
import { sampleContent } from "@/lib/sample-shop/content-items";
import type { ProductView } from "@/lib/commerce";
import type { StorefrontView } from "@/lib/storefront";

const context = vi.hoisted(() => ({ db: null as Database | null }));
vi.mock("@/server/db", () => ({ getDb: async () => context.db! }));
vi.mock("@/server/config", async () => ({
  config: {
    SHOP_NAME: (await import("@/lib/shop-info")).shopInfo.company,
    SHOP_SHIPPING_FEE: "3000",
    SHOP_FREE_SHIPPING_THRESHOLD: "70000",
    COMWIT_STORAGE_PUBLIC_BASE_URL: "https://assets.invalid",
  },
}));
vi.mock("@/server/auth", () => ({ currentCustomer: async () => null }));
vi.mock("@/lib/utils", () => ({ createAction: (fn: unknown) => fn }));
vi.mock("@/server/commerce", async () => ({
  ...(await import("@/server/commerce/presenters")),
  ...(await import("@/server/commerce/content")),
  commerceAction: (work: () => unknown) => work(),
}));
import { samplePhotos, seedCatalog } from "../scripts/seed/catalog";
import {
  catalogRepository,
  couponRepository,
  eventRepository,
  faqRepository,
  noticeRepository,
  storefrontRepository,
} from "@/server/repository";
import { presentProduct } from "@/server/commerce/presenters";
import { find } from "@/services/app/api/storefront/actions/find";
import { find as findEvent } from "@/services/app/api/events/actions/find";

let dir: string;
let client: Client;
beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "shop-seed-test-"));
  client = createClient({ url: `file:${join(dir, "db.sqlite")}` });
  context.db = drizzle(client, { schema }) as unknown as Database;
  await migrate(context.db, { migrationsFolder: "./migrations" });
});
afterEach(() => {
  client.close();
  rmSync(dir, { recursive: true, force: true });
});

/** 업로드를 마친 상태: media_assets 가 ready 여야 저장 검증을 통과한다. */
async function uploaded() {
  const urls = Object.entries(samplePhotos());
  const photos = Object.fromEntries(
    urls.map(([url, file]) => {
      expect(existsSync(file), file).toBe(true);
      const key = "products" + url.replace("/sample", "");
      return [
        url,
        { url: "https://assets.invalid/" + key, width: 1120, height: 1400 },
      ];
    }),
  );
  const now = new Date();
  await context.db!.insert(schema.mediaAssets).values(
    Object.values(photos).map((image) => ({
      id: uuid(),
      storageKey: image.url.replace("https://assets.invalid/", ""),
      status: "ready" as const,
      image: JSON.stringify(image),
      ownerId: "sample-seed",
      createdAt: now,
      updatedAt: now,
    })),
  );
  return photos;
}
const content = sampleContent();
const contentCount =
  content.coupons.length +
  content.events.length +
  content.articles.length +
  content.notices.length +
  content.faqs.length;
/** 저장소로 옮기면 주소와 크기가 바뀌므로 파일 이름만 비교한다. */
const file = (url: string | undefined) => url?.split("/").at(-1);
/** 손님이 보는 내용. id 는 DB 가 새로 매긴다. */
const shown = (product: ProductView) => ({
  slug: product.slug,
  name: product.name,
  description: product.description,
  price: product.priceLabel,
  images: product.images.map((image) => file(image.url)),
  skus: product.skus
    .map(({ code, optionLabel, price, available }) =>
      [code, optionLabel, price, available].join("|"),
    )
    .sort(),
});
const shownHome = (home: StorefrontView) => ({
  name: home.name,
  categories: home.categories.map(({ slug, name }) => [slug, name]),
  banners: home.banners.map((banner) => ({
    ...banner,
    image: file(banner.image.url),
  })),
  sections: home.sections.map((section) =>
    section.type === "products"
      ? [
          section.title,
          section.layout,
          section.text,
          section.href,
          file(section.image?.url),
          file(section.mobileImage?.url),
          section.products.map((product) => product.slug),
        ]
      : section.type === "events"
        ? [
            section.title,
            section.products.map((product) => product.slug),
            section.events.map(({ slug, phase, image }) => [
              slug,
              phase,
              file(image.url),
            ]),
          ]
        : section.type === "articles"
          ? section.articles.map(({ slug, image }) => [slug, file(image.url)])
          : section.type,
  ),
  announcements: home.announcements,
  menus: home.menus,
  notices: home.notices.map((notice) => notice.title),
  faqs: home.faqs.map((faq) => faq.question),
});
async function publicProducts() {
  const page = await catalogRepository.findAll(
    { search: "", status: "" },
    { page: 1, limit: 100 },
    true,
  );
  return page.items.map(presentProduct);
}

it("moves every product, option, stock and home section into the database", async () => {
  const photos = await uploaded();
  expect(await seedCatalog(photos)).toEqual({
    added: sampleData.products.length,
    homeKept: false,
    contentAdded: contentCount,
  });
  expect((await publicProducts()).map(shown)).toEqual(
    sampleData.products.map(shown),
  );
  expect(shownHome(await find())).toEqual(shownHome(sampleData.home));
});

it("keeps the owner's edits, stock and home when it runs again", async () => {
  const photos = await uploaded();
  await seedCatalog(photos);
  const { slug } = sampleData.products[0];
  const edited = async () =>
    (await publicProducts()).find((product) => product.slug === slug)!;
  const before = await edited();
  await catalogRepository.save(
    {
      ...before,
      name: "우리 가게 채끝",
      skus: before.skus.map(({ id, code, options, price, active }) => ({
        id,
        code,
        options,
        price,
        active,
      })),
    },
    "owner",
  );
  const sold = before.skus.find((sku) => sku.onHand > 0)!;
  await catalogRepository.adjustStock(
    { skuId: sold.id, quantity: -3, reason: "실사", requestKey: "owner-count" },
    "owner",
  );
  const home = JSON.parse((await storefrontRepository.find())!);
  await storefrontRepository.save({ ...home, announcements: [] });

  expect(await seedCatalog(photos)).toEqual({
    added: 0,
    homeKept: true,
    contentAdded: 0,
  });
  const after = await edited();
  expect(after.name).toBe("우리 가게 채끝");
  expect(after.skus.find((sku) => sku.id === sold.id)?.onHand).toBe(
    sold.onHand - 3,
  );
  expect((await find()).announcements).toEqual([]);
});

it("fills only what is missing after an interrupted run", async () => {
  const photos = await uploaded();
  const { name, slug } = sampleData.categories[0];
  await catalogRepository.saveCategory({ name, slug }, "sample-seed");
  const save = vi.spyOn(storefrontRepository, "save");
  save.mockRejectedValueOnce(new Error("offline"));
  await expect(seedCatalog(photos)).rejects.toThrow("offline");
  expect(await seedCatalog(photos)).toEqual({
    added: 0,
    homeKept: false,
    contentAdded: contentCount,
  });
  expect((await publicProducts()).map(shown)).toEqual(
    sampleData.products.map(shown),
  );
});

it("moves events with their products, photos and coupon, and never brings back what the owner changed", async () => {
  const all = { search: "", status: "" };
  const page = { page: 1, limit: 100 };
  // 견본 본문이 가리키는 상품은 모두 견본에 있다.
  const slugs = sampleData.products.map((product) => product.slug);
  expect(
    sampleContentProducts().filter((slug) => !slugs.includes(slug)),
  ).toEqual([]);

  const photos = await uploaded();
  await seedCatalog(photos);
  const names = (event: Awaited<ReturnType<typeof findEvent>>) =>
    event!.body.map((block) =>
      block.type === "products"
        ? block.products.map((product) => product.slug)
        : block.type,
    );
  for (const { slug } of content.events) {
    const moved = await findEvent(slug);
    const sample = await sampleEvents.find(slug);
    expect(names(moved)).toEqual(names(sample));
    expect(moved!.phase).toBe(sample!.phase);
    expect(moved!.coupon?.name).toBe(sample!.coupon?.name);
  }

  const [event] = (await eventRepository.findAll(all, page)).items;
  await eventRepository.remove(event.id, "owner");
  const [notice] = (await noticeRepository.findAll(all, page)).items;
  await noticeRepository.save(
    {
      id: notice.id,
      title: "주인이 고친 공지",
      content: "",
      pinned: false,
      status: "draft",
      publishedAt: null,
    },
    "owner",
  );
  expect((await seedCatalog(photos)).contentAdded).toBe(0);
  expect((await eventRepository.findAll(all, page)).total).toBe(
    content.events.length - 1,
  );
  expect((await noticeRepository.findAll(all, page)).total).toBe(
    content.notices.length,
  );
  expect((await faqRepository.findAll(all, page)).total).toBe(
    content.faqs.length,
  );
  expect((await couponRepository.findAll(all, page)).total).toBe(
    content.coupons.length,
  );
});
