import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleInquiries,
  sampleInquiry,
  sampleOrders,
} from "@/lib/sample-shop";
import { pricePer100g, splitDescription } from "@/lib/product-text";

beforeEach(() => {
  const saved = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => saved.get(key) ?? null,
    setItem: (key: string, value: string) => void saved.set(key, value),
    removeItem: (key: string) => void saved.delete(key),
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
});
afterEach(() => vi.unstubAllGlobals());

it("links every banner, section and category to products that exist", async () => {
  const { products, categories, home } = sampleData;
  expect(home.collections).toHaveLength(5);
  for (const section of home.collections)
    expect(section.products.length).toBeGreaterThanOrEqual(4);
  const filter = { search: "", status: "" };
  for (const category of categories) {
    const page = await sampleCatalog.findAll(
      { ...filter, categoryId: category.id },
      { page: 1, limit: 20 },
    );
    expect(page.total).toBeGreaterThan(0);
  }
  for (const banner of home.banners)
    expect(categories.map((c) => "/products?category=" + c.id)).toContain(
      banner.href,
    );
  expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
});

it("searches names, categories and uses but not the origin line", async () => {
  const find = async (search: string) =>
    (
      await sampleCatalog.findAll(
        { search, status: "" },
        { page: 1, limit: 50 },
      )
    ).items.map((item) => item.id);
  expect(await find("꽃 등심")).toEqual(["ribeye"]);
  expect(await find("도시락")).toEqual(["patties"]);
  expect(await find("국내산")).toEqual([]);
});

it("keeps the cart and orders in the browser and frees shipping from 70,000 won", async () => {
  await sampleCart.setQuantity("pork-belly-1", 2);
  expect(await sampleCart.find()).toMatchObject({
    subtotal: 37000,
    shippingFee: 3000,
    total: 40000,
    items: [{ productId: "pork-belly", quantity: 2 }],
  });
  await sampleCart.setQuantity("ribeye-1", 1);
  const cart = await sampleCart.find();
  expect(cart).toMatchObject({ subtotal: 93700, shippingFee: 0 });
  await expect(sampleCart.setQuantity("ribeye-1", 21)).rejects.toThrow("20개");
  sampleOrders.create(cart);
  expect((await sampleCart.find()).items).toEqual([]);
  expect(sampleOrders.findAll()).toMatchObject([
    { totalLabel: "93,700원", items: [{ quantity: 1 }, { quantity: 2 }] },
  ]);
});

it("splits facts out of a description and prices 100g from the option weight", () => {
  expect(
    splitDescription(
      "두툼해요. 시간: 3분이면 됩니다.\n\n원산지: 국내산\n보관: 냉장",
    ),
  ).toEqual({
    text: "두툼해요. 시간: 3분이면 됩니다.",
    facts: [
      { name: "원산지", value: "국내산" },
      { name: "보관", value: "냉장" },
    ],
  });
  const sku = sampleData.products[0].skus[0];
  const label = (optionLabel: string, price: number) =>
    pricePer100g({ ...sku, optionLabel, price });
  expect(label("300g", 56700)).toBe("18,900원");
  expect(label("1.6kg · 2팩", 98000)).toBe("6,125원");
  expect(label("블랙 · M", 29000)).toBeNull();
});

it("shows grade and trace lines only as obvious samples", () => {
  const facts = (id: string) =>
    Object.fromEntries(
      splitDescription(
        sampleData.products.find((product) => product.id === id)!.description,
      ).facts.map((fact) => [fact.name, fact.value]),
    );
  expect(facts("striploin")).toEqual({
    부위: "채끝",
    등급: "1++등급 (견본)",
    원산지: "국내산 한우",
    도축일: "0000.00.00 (견본)",
    이력번호: "0000-0000-0000 (견본)",
    보관: "냉장",
    쓰임: "구이, 스테이크",
  });
  for (const { id, categoryId } of sampleData.products)
    expect("이력번호" in facts(id), id).toBe(
      ["beef", "pork"].includes(categoryId ?? "") || id === "gift",
    );
});

it("keeps a bulk order inquiry in the browser only", async () => {
  const input = {
    organization: "예시식당",
    name: "홍길동",
    phone: "00000000000",
    items: "삼겹살 20kg",
    schedule: "",
  };
  await sampleInquiry.create(input);
  expect(sampleInquiries.findAll()).toEqual([input]);
});
