import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  sampleCart,
  sampleCatalog,
  sampleData,
  sampleInquiries,
  sampleInquiry,
  sampleOrders,
} from "@/lib/sample-shop";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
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
  for (const section of home.collections)
    expect(section.products.length).toBeGreaterThan(0);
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
  const [{ id, name }] = sampleData.products;
  expect(await find([...name.replaceAll(" ", "")].join(" "))).toContain(id);
  expect(await find("원산지")).toEqual([]);
});

it("keeps the cart and orders in the browser and frees shipping from 70,000 won", async () => {
  const [sku] = sampleData.products[0].skus;
  const paid = Math.ceil(70000 / sku.price);
  for (const quantity of [1, paid]) {
    await sampleCart.setQuantity(sku.id, quantity);
    const subtotal = sku.price * quantity;
    const shippingFee = subtotal < 70000 ? 3000 : 0;
    expect(await sampleCart.find()).toMatchObject({
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      items: [{ productId: sampleData.products[0].id, quantity }],
    });
  }
  await expect(
    sampleCart.setQuantity(sku.id, sku.available + 1),
  ).rejects.toThrow(`${sku.available}개`);
  const cart = await sampleCart.find();
  expect(cart.shippingFee).toBe(0);
  sampleOrders.create(cart);
  expect((await sampleCart.find()).items).toEqual([]);
  expect(sampleOrders.findAll()).toMatchObject([
    { items: [{ quantity: paid }] },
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

it("shows the origin of every product and never invents a trace number", () => {
  for (const { id, description } of sampleData.products) {
    const facts = Object.fromEntries(
      splitDescription(description).facts.map((fact) => [
        fact.name,
        fact.value,
      ]),
    );
    expect(facts["원산지"], id).toBeTruthy();
    // 견본 번호는 0으로만 쓰고 견본이라고 적는다. 실제 번호를 받으면 그대로 쓴다.
    for (const name of ["도축일", "이력번호"])
      if (/^[0\s.-]+/.test(facts[name] ?? "") && !/[1-9]/.test(facts[name]))
        expect(facts[name], id).toContain("(견본)");
  }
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

it("shows the same setup message in the admin guide, README and AGENTS", () => {
  for (const file of ["README.md", "AGENTS.md"]) {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    const text = readFileSync(file, "utf8").replaceAll(/^ *> ?/gm, "");
    expect(text, file).toContain(SETUP_PROMPT);
  }
  // 작업 화면의 입력칸에 그대로 들어간다. 채울 빈칸이 줄마다 하나씩 있어야 한다.
  expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000);
  const blanks = SETUP_PROMPT.split("\n").filter((line) => line.endsWith(":"));
  expect(blanks.length).toBeGreaterThanOrEqual(5);
  expect(blanks.length).toBeLessThanOrEqual(8);
});
