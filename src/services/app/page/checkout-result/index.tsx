"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { entityId } from "@/lib/commerce";
import { Wordmark } from "@/lib/components/brand-mark";
import { Button } from "@/lib/components/ui/button";
import { shopInfo } from "@/lib/shop-info";
import { useOrders } from "@/services/app/state/orders";

export default function CheckoutResult() {
  return (
    <main className="shop-section shop-empty">
      <Wordmark name={shopInfo.company} />
      <Suspense fallback={<p role="status">주문을 확인하고 있어요.</p>}>
        <Result />
      </Suspense>
    </main>
  );
}

/** 결제했는지는 주소의 값이 아니라 서버의 주문에서 확인한다. */
function Result() {
  const params = useSearchParams();
  const orderId = entityId.safeParse(params.get("order")).data;
  const detail = useOrders((s) =>
    orderId ? s.detail.load(orderId) : s.detail,
  );
  const order = orderId ? detail.data : null;
  const paid = order?.paymentStatus === "paid";
  if (orderId && !order && !detail.isError)
    return <p role="status">주문을 확인하고 있어요.</p>;
  return (
    <>
      <h1 className="shop-page-title">
        {paid ? "주문을 받았어요" : "결제를 확인해 주세요"}
      </h1>
      {paid && order ? (
        <>
          <p>
            {order.items[0].name}
            {order.items.length > 1 && ` 외 ${order.items.length - 1}개`} ·{" "}
            {order.totalLabel}
          </p>
          <p>썰어서 보내면 주문 내역에 송장 번호가 나와요.</p>
        </>
      ) : (
        <p>
          {params.get("payment") === "failed"
            ? "결제를 마치지 못했어요. 장바구니는 그대로 있어요."
            : "주문 내역에서 결제 상태를 볼 수 있어요."}
        </p>
      )}
      <Button asChild size="lg">
        <Link href={orderId ? "/account/orders/" + orderId : "/account/orders"}>
          주문 내역 보기
        </Link>
      </Button>
    </>
  );
}
