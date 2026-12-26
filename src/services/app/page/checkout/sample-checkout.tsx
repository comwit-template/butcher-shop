"use client";
import Link from "next/link";
import { useState } from "react";
import { SAMPLE_SHOPPER, sampleOrders } from "@/lib/sample-shop";
import type { SampleOrder } from "@/lib/sample-shop";
import { Button } from "@/lib/components/ui/button";
import { Wordmark } from "@/lib/components/brand-mark";
import { formatMoney } from "@/lib/commerce";
import { shopInfo } from "@/lib/shop-info";
import { useHydrated } from "@/services/app/_components/use-hydrated";
import { useCart } from "@/services/app/state/cart";
import { useCoupons } from "@/services/app/state/coupons";
import { CartSummary } from "../cart/summary";
import { CouponPicker, useChosenCoupon } from "./coupon-picker";

/** 견본 상점의 주문서. 결제와 배송 없이 주문 흐름만 보여 준다. */
export function SampleCheckout() {
  const { cart, actions } = useCart((s) => ({
    cart: s.cart.load(SAMPLE_SHOPPER).data,
    actions: s.actions,
  }));
  const coupons = useCoupons((s) => s.actions);
  const hydrated = useHydrated();
  const [couponId, setCouponId] = useState<string | null>(null);
  const coupon = useChosenCoupon(cart?.items ?? [], couponId);
  const discount = coupon?.discount ?? 0;
  const [order, setOrder] = useState<SampleOrder | null>(null);
  // 이 화면은 떠난 뒤에도 남아 있으므로, 새로 담으면 다시 주문서를 보여 준다.
  if (order && !cart?.items.length)
    return (
      <main className="shop-section shop-empty">
        <Wordmark name={shopInfo.company} />
        <h1 className="shop-page-title">주문 체험을 마쳤습니다</h1>
        <p>
          {order.items[0].name} {order.items[0].quantity}개
          {order.items.length > 1 ? ` 외 ${order.items.length - 1}종` : ""} ·{" "}
          {order.totalLabel}
        </p>
        <p>
          주문 내역은 이 브라우저에만 남습니다. 실제 주문 접수나 결제, 배송은
          없습니다.
        </p>
        <Button asChild size="lg">
          <Link href="/account">주문 내역 보기</Link>
        </Button>
      </main>
    );
  if (!hydrated || !cart)
    return (
      <p role="status" className="shop-section">
        주문서를 준비하고 있습니다.
      </p>
    );
  if (!cart.items.length)
    return (
      <main className="shop-section shop-empty">
        <p>장바구니가 비어 있습니다.</p>
        <Button asChild size="lg">
          <Link href="/products">상품 둘러보기</Link>
        </Button>
      </main>
    );
  return (
    <main className="shop-section">
      <h1 className="shop-page-title">주문서</h1>
      <div className="shop-basket">
        <ul className="shop-cart-list">
          {cart.items.map((item) => (
            <li key={item.skuId}>
              <div>
                <h2 className="text-[17px] font-medium">{item.name}</h2>
                <p className="text-muted-foreground">
                  {item.optionLabel}, {item.quantity}개
                </p>
              </div>
              <strong>{formatMoney(item.unitPrice * item.quantity)}</strong>
            </li>
          ))}
        </ul>
        <CartSummary cart={cart} discount={discount}>
          <CouponPicker
            items={cart.items}
            selected={coupon?.id ?? null}
            onChange={(next) => setCouponId(next?.id ?? null)}
          />
          <p className="text-soft-foreground">
            주문 내역은 이 브라우저에만 남습니다. 실제 주문 접수나 결제, 배송은
            없습니다.
          </p>
          <Button
            onClick={() => {
              setOrder(sampleOrders.create(cart, coupon));
              setCouponId(null);
              void actions.refresh();
              void coupons.refresh();
            }}
          >
            {formatMoney(cart.total - discount)} 주문 체험하기
          </Button>
        </CartSummary>
      </div>
    </main>
  );
}
