"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { sampleOrders } from "@/lib/sample-shop";
import { Button } from "@/lib/components/ui/button";

const subscribe = () => () => {};

/** 견본 상점의 내 계정. 이 브라우저에 남은 견본 주문만 보여 준다. */
export function SampleAccount() {
  // 서버와 첫 화면을 맞춘 다음 브라우저에 저장된 주문을 읽는다.
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const orders = ready ? sampleOrders.findAll() : [];
  if (!orders.length)
    return (
      <div className="shop-empty">
        <p>주문 내역이 없습니다.</p>
        <Button asChild size="lg">
          <Link href="/products">상품 둘러보기</Link>
        </Button>
      </div>
    );
  return (
    <ul className="shop-cart-list">
      {orders.map((order) => (
        <li key={order.id}>
          <div>
            <p className="text-muted-foreground">
              체험 주문 · {order.orderedLabel}
            </p>
            <h2 className="text-[17px] font-medium">
              {order.items
                .map((item) =>
                  [item.name, item.optionLabel, `${item.quantity}개`]
                    .filter(Boolean)
                    .join(" · "),
                )
                .join(", ")}
            </h2>
          </div>
          <strong>{order.totalLabel}</strong>
        </li>
      ))}
    </ul>
  );
}
