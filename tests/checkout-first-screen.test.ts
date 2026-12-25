import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

const cached = {
  data: {
    items: [
      {
        skuId: "sku",
        name: "한우 채끝 스테이크 300g",
        optionLabel: "2cm",
        quantity: 1,
        unitPrice: 52500,
      },
    ],
    subtotal: 52500,
    shippingFee: 3000,
  },
};
vi.mock("@/services/app/state/user", () => ({
  useUser: () => ({ id: "member", name: "손님" }),
}));
vi.mock("@/services/app/state/cart", () => ({
  useCart: (select: (state: unknown) => unknown) =>
    select({ isSaving: false, cart: { load: () => cached } }),
}));
vi.mock("@/services/app/state/checkout", () => ({
  useCheckout: () => ({ actions: {}, widget: {}, pending: false, error: null }),
}));
vi.mock("@/services/app/page/checkout/coupon-picker", () => ({
  CouponPicker: () => null,
  useChosenCoupon: () => null,
}));
import { CheckoutSection } from "@/services/app/page/checkout/checkout-section";

it("starts from the server's loading screen even when the header already loaded the cart", () => {
  const html = renderToStaticMarkup(createElement(CheckoutSection));
  expect(html).toContain("장바구니를 불러오는 중입니다.");
  expect(html).not.toContain("한우 채끝");
});
