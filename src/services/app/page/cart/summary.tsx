"use client";
import type { ReactNode } from "react";
import { formatMoney, type CartView } from "@/lib/commerce";

/** 상품 금액·배송비·합계. 장바구니와 견본 주문서가 함께 쓴다. */
export function CartSummary({
  cart,
  discount = 0,
  children,
}: {
  cart: CartView;
  /** 쿠폰 할인. 장바구니에는 없고 주문서에서 고른다. */
  discount?: number;
  children: ReactNode;
}) {
  return (
    <aside className="shop-summary" aria-label="결제 금액">
      <p className="shop-line">
        상품 금액 <span>{formatMoney(cart.subtotal)}</span>
      </p>
      {discount > 0 && (
        <p className="shop-line">
          쿠폰 할인 <span>-{formatMoney(discount)}</span>
        </p>
      )}
      <p className="shop-line">
        배송비{" "}
        <span>{cart.shippingFee ? formatMoney(cart.shippingFee) : "무료"}</span>
      </p>
      <p className="shop-line shop-total">
        합계 <strong>{formatMoney(cart.total - discount)}</strong>
      </p>
      {children}
    </aside>
  );
}
