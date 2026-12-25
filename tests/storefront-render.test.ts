import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { emptyMenus, type StorefrontView } from "@/lib/storefront";
const state = vi.hoisted(() => ({
  home: null as StorefrontView | null,
}));
vi.mock("@/services/app/state/catalog", () => ({
  useCatalog: (select: (state: unknown) => unknown) =>
    select({
      home: {
        load: () => ({ data: state.home }),
        suspend: () => ({ data: state.home }),
      },
    }),
}));
vi.mock("@/services/app/_components/use-add-to-cart", () => ({
  useAddToCart: () => ({ busy: false, add: async () => true }),
}));
import { HomeContent } from "@/services/app/page/home/content";
import { sampleData } from "@/lib/sample-shop";

const render = () => renderToStaticMarkup(createElement(HomeContent));

it("opens with the 100g price board and products that can be added at once", () => {
  state.home = sampleData.home;
  const html = render();
  const first = html.slice(0, html.indexOf("이번 주 기획전"));
  expect(first).toContain("오늘의 100g 가격");
  expect(first).toMatch(/data-selected="true"[^>]*><span>채끝<\/span>/);
  expect(first).toContain("/products?category=beef&amp;cut=%EC%B1%84%EB%81%9D");
  expect(first).toContain("한우 채끝 스테이크 300g");
  expect(first).toContain(">담기<");
  // 진행 중인 기획전, 굽는 법, 공지, 자주 묻는 것이 관리자가 정한 순서로 이어진다.
  const order = ["두꺼운 고기 주간", "설 선물<", "채끝은 왜", "연휴 배송 일정"];
  const at = order.map((word) => html.indexOf(word));
  expect(at.every((index) => index > 0)).toBe(true);
  expect(at).toEqual([...at].sort((a, b) => a - b));
});

it("shows only registered content: no events, tips, notices or menus of its own", () => {
  state.home = {
    ...sampleData.home,
    sections: [],
    notices: [],
    faqs: [],
    announcements: [],
    menus: emptyMenus,
  };
  const empty = render();
  for (const word of [
    "기획전",
    "굽는 법",
    "/account/coupons",
    "/notices",
    "/faq",
    "100g 가격</h2>",
  ])
    expect(empty).not.toContain(word);
});
