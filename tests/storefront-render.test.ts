import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { StorefrontView } from "@/lib/storefront";
const state = vi.hoisted(() => ({
  home: {
    name: "Shop",
    banners: [],
    collections: [],
    categories: [],
  } as StorefrontView,
}));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) =>
    select({ home: { suspend: () => ({ data: state.home }) } }),
}));
vi.mock("@/services/app/_components/use-add-to-cart", () => ({
  useAddToCart: () => ({ busy: false, add: async () => true }),
}));
import { HomeContent } from "@/services/app/page/home/content";
import { sampleData } from "@/lib/sample-shop";

const render = () =>
  renderToStaticMarkup(
    createElement(HomeContent, {
      newArrivals: createElement(
        "section",
        { "data-testid": "products" },
        "Products",
      ),
    }),
  );

it("opens with the 100g price board and products that can be added at once", () => {
  state.home = sampleData.home;
  const html = render();
  const first = html.slice(0, html.indexOf("이번 주 기획전"));
  expect(first).toContain("오늘의 100g 가격");
  expect(first).toMatch(/data-selected="true"[^>]*><span>채끝<\/span>/);
  expect(first).toContain("/products?category=beef&amp;cut=%EC%B1%84%EB%81%9D");
  expect(first).toContain("한우 채끝 스테이크 300g");
  expect(first).toContain(">담기<");
  expect(html).not.toContain('data-testid="products"');
});

it("shows only registered content: no guides, questions or sections of its own", () => {
  state.home = { name: "Shop", banners: [], collections: [], categories: [] };
  const empty = render();
  expect(empty).toContain('data-testid="products"');
  for (const word of ["굽는 법", "자주 묻는 것", "100g 가격</h2>"])
    expect(empty).not.toContain(word);
});
