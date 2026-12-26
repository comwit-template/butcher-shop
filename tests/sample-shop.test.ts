import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { formatMoney } from "@/lib/commerce";
import { blockImages } from "@/lib/content";
import { sampleContentProducts } from "@/lib/sample-shop/content";
import { sampleContent } from "@/lib/sample-shop/content-items";
import {
  sampleCart,
  sampleCatalog,
  sampleCoupons,
  sampleEvents,
  sampleData,
  sampleInquiries,
  sampleInquiry,
  sampleOrders,
} from "@/lib/sample-shop";
import { SETUP_PROMPT } from "@/lib/setup-prompt";
import { cookingScenes, photo } from "@/lib/sample-shop/photos";
import { packing, shopInfo } from "@/lib/shop-info";
import { applyFilters, cutTabs } from "@/lib/product-filter";
import {
  badgeOf,
  boardName,
  grillTime,
  namedWithWeight,
  optionRows,
  pickSku,
  pricePer100g,
  readProduct,
  splitDescription,
} from "@/lib/product-text";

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

const productSections = () =>
  sampleData.home.sections.flatMap((section) =>
    section.type === "products" ? section : [],
  );

it("links every section, content page and category to something that exists", async () => {
  const { products, categories } = sampleData;
  const content = sampleContent();
  for (const section of productSections())
    expect(section.products.length, section.title).toBeGreaterThan(0);
  for (const category of categories) {
    const page = await sampleCatalog.findAll(
      { search: "", status: "", categoryId: category.id },
      { page: 1, limit: 20 },
    );
    expect(page.total).toBeGreaterThan(0);
  }
  const known = [
    "/notices",
    "/inquiry",
    ...content.events.map((event) => "/events/" + event.slug),
  ];
  for (const { href } of [...productSections(), ...content.announcements])
    if (href) expect(known).toContain(href);
  const ids = products.map((product) => product.id);
  expect(sampleContentProducts().filter((id) => !ids.includes(id))).toEqual([]);
  expect(new Set(ids).size).toBe(products.length);
});

it("keeps three events open and one ended on any day", async () => {
  const { items } = await sampleEvents.findAll({ page: 1, limit: 20 });
  expect(items.map((event) => event.phase)).toEqual([
    "open",
    "open",
    "open",
    "ended",
  ]);
  const { menus, announcements } = sampleData.home;
  expect(Object.values(menus)).toEqual([true, true, true, true, true]);
  expect(announcements).toHaveLength(2);
});

it("discounts only grill cuts and stops at the maximum", async () => {
  await sampleCoupons.claim({ couponId: "GRILL10" });
  await sampleCart.setQuantity("soup-3", 2);
  // 국거리만으로는 최소 금액을 채워도 쓸 수 없다.
  expect((await sampleCoupons.choices()).at(0)?.reason).toBeTruthy();
  await sampleCart.setQuantity("striploin-2-20", 1);
  const [choice] = await sampleCoupons.choices();
  expect(choice).toMatchObject({ discount: 10000, reason: null });
  const cart = await sampleCart.find();
  const order = sampleOrders.create(cart, choice);
  expect(order.totalLabel).toBe(formatMoney(cart.total - 10000));
  expect((await sampleCoupons.mine())[0].usable).toBe(false);
});

it("has a file for every photo on the shop", () => {
  const { events, articles } = sampleContent();
  const photos = [
    ...sampleData.products.flatMap((p) => p.images),
    ...productSections().flatMap((s) => [s.image, s.mobileImage]),
    ...events.flatMap((e) => [e.image, e.mobileImage, ...blockImages(e.body)]),
    ...articles.flatMap((a) => [a.image, ...blockImages(a.body)]),
    ...packing.map((step) => photo(step.photo)),
    ...["t-10", "t-20", "t-30", "shop-front"].map(photo),
    ...(["beef", "pork"] as const).flatMap((animal) =>
      Object.values(cookingScenes(animal)!),
    ),
  ];
  for (const image of photos)
    if (image) expect(existsSync("public" + image.url), image.url).toBe(true);
});

it("shows the same 100g price on the board, the card and the detail", () => {
  const [board] = productSections();
  expect(
    Object.fromEntries(
      board.products.map((p) => [boardName(p.name), pricePer100g(p.skus[0])]),
    ),
  ).toEqual({
    꽃등심: "18,900원",
    안심: "22,900원",
    채끝: "17,500원",
    안창살: "23,800원",
    차돌박이: "9,500원",
    "양지 국거리": "6,600원",
    "앞다리 불고기": "6,300원",
    "한돈 삼겹살": "3,700원",
    "한돈 목살": "3,500원",
    "한돈 항정살": "5,900원",
    "한돈 등갈비": "3,200원",
    "양고기 프렌치랙": "8,900원",
  });
  // 포장이 커지거나 두께가 달라져도 100g 값은 같다.
  for (const product of sampleData.products)
    expect(new Set(product.skus.map(pricePer100g)).size, product.id).toBe(1);
});

it("picks thickness and weight separately and keeps the other choice", () => {
  const { skus } = sampleData.products.find((p) => p.id === "pork-belly")!;
  expect(optionRows(skus)).toEqual([
    { name: "두께", values: ["1cm", "1.5cm", "2.5cm"] },
    { name: "중량", values: ["500g", "1kg"] },
  ]);
  const thick = pickSku(skus, skus[0], "두께", "2.5cm");
  const large = pickSku(skus, thick, "중량", "1kg");
  expect(large.optionLabel).toBe("1kg · 2.5cm");
  expect(large.price).toBe(37000);
});

it("matches the name, grade and grilling time to the selected cut", () => {
  const cut = sampleData.products.find((p) => p.id === "striploin")!;
  const thick = pickSku(cut.skus, cut.skus[0], "두께", "3cm");
  const large = pickSku(cut.skus, thick, "중량", "600g");
  expect(namedWithWeight(cut, large)).toBe("한우 채끝 스테이크 600g");
  expect(grillTime(cut, large)).toBe("앞 3분, 뒤 2분 30초");
  expect(badgeOf(cut)).toBe("1++(7 이상)");
});
it("keeps both pork belly packs and shipping in a trial order", async () => {
  const cut = sampleData.products.find((p) => p.id === "pork-belly")!;
  const thick = pickSku(cut.skus, cut.skus[0], "두께", "2.5cm");
  await sampleCart.setQuantity(thick.id, 2);
  const cart = await sampleCart.find();
  expect(cart).toMatchObject({
    subtotal: 37000,
    shippingFee: 3000,
    total: 40000,
  });
  sampleOrders.create(cart);
  expect(sampleOrders.findAll()[0]).toMatchObject({
    totalLabel: "40,000원",
    items: [{ optionLabel: "500g · 2.5cm", quantity: 2 }],
  });
});
it("reads the cooking steps of each thickness from the description", () => {
  const { cooking, story } = readProduct(
    sampleData.products.find((p) => p.id === "striploin")!,
  );
  expect(story).toContain("허리");
  expect(cooking.map((guide) => guide.thickness)).toEqual(["2cm", "3cm"]);
  expect(cooking[0].steps).toEqual([
    { label: "불 세기", value: "센 불" },
    { label: "앞면", value: "2분" },
    { label: "뒤집어서", value: "1분 30초" },
    { label: "마무리", value: "접시에서 5분" },
  ]);
  // 고를 수 있는 두께마다 굽는 법이 있다.
  for (const product of sampleData.products) {
    const row = optionRows(product.skus).find((r) => r.name === "두께");
    if (row)
      expect(
        readProduct(product)
          .cooking.map((guide) => guide.thickness)
          .toSorted(),
        product.id,
      ).toEqual(row.values.toSorted());
  }
});

it("filters by cut, use, thickness, weight and price and sorts by the 100g price", () => {
  const { products } = sampleData;
  const find = (query: string) =>
    applyFilters(products, new URLSearchParams(query)).map((p) => p.id);
  expect(find("cut=특수부위")).toEqual(["skirt", "brisket"]);
  expect(find("cut=채끝&use=스테이크")).toEqual(["striploin"]);
  expect(find("thickness=2.5cm")).toEqual(["pork-belly", "pork-neck"]);
  expect(find("price=2만 원까지&use=구이")).toEqual([
    "pork-belly",
    "pork-neck",
    "pork-jowl",
    "lamb-skewer",
  ]);
  expect(find("cut=없는부위")).toEqual([]);
  expect(find("sort=low")[0]).toBe("vegetables");
  expect(find("sort=per100g")[0]).toBe("gomtang");
  expect(cutTabs(products.filter((p) => p.categoryId === "beef"))).toEqual([
    "등심",
    "안심",
    "채끝",
    "특수부위",
    "양지·앞다리",
  ]);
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
  for (const product of sampleData.products) {
    const { fact, table } = readProduct(product);
    expect(fact("원산지"), product.id).toBeTruthy();
    for (const name of ["도축장", "도축일", "이력(묶음)번호", "소비기한"])
      if (fact(name)) expect(fact(name), product.id).toBe("포장 라벨에 표시");
    // 1++ 는 근내지방도를 함께 적는다.
    if (fact("등급").includes("1++"))
      expect(fact("등급"), product.id).toContain("근내지방도");
    expect(table.length).toBeGreaterThan(4);
  }
});

it("never shows a placeholder mark to a visitor", () => {
  const seen = JSON.stringify(
    [sampleData.products, sampleData.home, sampleContent(), shopInfo],
    (_, value) => (typeof value === "number" ? undefined : value),
  );
  expect(seen).not.toMatch(/견본|0000|HACCP|무항생제|1위|최고/);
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
  expect(blanks.length).toBeLessThanOrEqual(11);
});
