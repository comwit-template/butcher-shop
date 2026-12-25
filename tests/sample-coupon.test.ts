import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ claimed: [] as { id: string }[] }));
vi.mock("@/lib/shop-mode", () => ({ sampleShop: true }));
vi.mock("@/services/app/state/coupons", () => ({
  useCoupons: (select: (state: unknown) => unknown) =>
    select({ mine: { load: () => ({ data: state.claimed }) } }),
}));
import { CouponTicket } from "@/services/app/_components/coupon-ticket";

it("shows a sample coupon kept in this browser as claimed after a reload", () => {
  // 서버는 이 브라우저에 있는 쿠폰을 몰라서 받기 전으로 그려 보낸다.
  const coupon = {
    id: "THICK10",
    name: "두꺼운 고기 구이 쿠폰",
    benefitLabel: "10%",
    conditionLabel: "",
    periodLabel: "",
    claimable: true,
    stateLabel: "쿠폰 받기",
  };
  const ticket = () =>
    renderToStaticMarkup(createElement(CouponTicket, { coupon }));
  expect(ticket()).toContain("쿠폰 받기");
  state.claimed = [{ id: "THICK10" }];
  expect(ticket()).toContain("받았어요");
  expect(ticket()).toContain('disabled=""');
});
