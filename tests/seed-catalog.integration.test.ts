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
import { sampleData } from "@/lib/sample-shop";

const context = vi.hoisted(() => ({ db: null as Database | null }));
vi.mock("@/server/db", () => ({ getDb: async () => context.db! }));
vi.mock("@/server/config", () => ({
  config: {
    SHOP_NAME: "견본 상점",
    COMWIT_STORAGE_PUBLIC_BASE_URL: "https://assets.invalid",
  },
}));
vi.mock("@/lib/utils", () => ({ createAction: (fn: unknown) => fn }));
vi.mock("@/server/commerce", async () => ({
  ...(await import("@/server/commerce/presenters")),
  commerceAction: (work: () => unknown) => work(),
}));
import { samplePhotos, seedCatalog } from "../scripts/seed/catalog";
import { catalogRepository } from "@/server/repository";
import { presentProduct } from "@/server/commerce/presenters";
import { find } from "@/services/app/api/storefront/actions/find";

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
  const photos: Record<string, { url: string; width: number; height: number }> =
    {};
  for (const [url, file] of Object.entries(samplePhotos())) {
    expect(existsSync(file), file).toBe(true);
    const storageKey = "products" + url.replace("/sample", "");
    photos[url] = {
      url: "https://assets.invalid/" + storageKey,
      width: 900,
      height: 900,
    };
    await context.db!.insert(schema.mediaAssets).values({
      id: uuid(),
      storageKey,
      status: "ready",
      image: JSON.stringify(photos[url]),
      ownerId: "sample-seed",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }
  return photos;
}

it("moves the whole sample shop into the database with the same home, order and stock", async () => {
  const photos = await uploaded();
  expect(await seedCatalog(photos)).toEqual({
    added: sampleData.products.length,
    homeKept: false,
  });
  const home = await find();
  const names = (view: Pick<typeof home, "collections">) =>
    view.collections.map((section) => [
      section.title,
      section.layout,
      section.products.map((p) => [p.name, p.skus[0].priceLabel]),
    ]);
  expect(names(home)).toEqual(names(sampleData.home));
  expect(home.categories.map((c) => c.name)).toEqual(
    sampleData.categories.map((c) => c.name),
  );
  expect(home.banners.map((b) => b.title)).toEqual(
    sampleData.home.banners.map((b) => b.title),
  );
  // 배너의 카테고리 주소는 DB 가 새로 매긴 id 로 바뀐다.
  const [, slug] = sampleData.home.banners[0].href.split("category=");
  const linked = home.categories.find((c) => c.slug === slug)!;
  expect(home.banners[0].href).toBe("/products?category=" + linked.id);
  const page = await catalogRepository.findAll(
    { search: "", status: "" },
    { page: 1, limit: 100 },
    true,
  );
  const products = page.items.map(presentProduct);
  expect(products.map((p) => p.slug)).toEqual(
    sampleData.products.map((p) => p.slug),
  );
  expect(
    products.flatMap((p) => p.skus).every((sku) => sku.available === 20),
  ).toBe(true);
});

it("keeps the owner's edits and stock when it runs again", async () => {
  const photos = await uploaded();
  await seedCatalog(photos);
  const list = () =>
    catalogRepository.findAll(
      { search: sampleData.products[0].name, status: "" },
      { page: 1, limit: 1 },
    );
  const [first] = (await list()).items;
  await catalogRepository.save(
    {
      ...presentProduct(first),
      name: `우리집 ${first.name}`,
      skus: first.skus.map((sku) => ({
        id: sku.id,
        code: sku.code,
        options: JSON.parse(sku.options),
        price: sku.price,
        active: true,
      })),
    },
    "owner",
  );
  expect(await seedCatalog(photos)).toEqual({ added: 0, homeKept: true });
  const [edited] = (await list()).items;
  expect(edited.name).toBe(`우리집 ${first.name}`);
  expect(edited.skus.map((sku) => sku.onHand)).toEqual(
    first.skus.map((sku) => sku.onHand),
  );
});
