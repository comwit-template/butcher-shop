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
      <Suspense fallback={<p role="status">주문 정보를 확인하고 있습니다.</p>}>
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
    return <p role="status">주문 정보를 확인하고 있습니다.</p>;
  return (
    <>
      <h1 className="shop-page-title">
        {paid ? "결제를 확인했습니다" : "결제를 확인해 주세요"}
      </h1>
      {paid && order ? (
        <>
          <p>
            {order.items[0].name}
            {order.items.length > 1 && ` 외 ${order.items.length - 1}개`} ·{" "}
            {order.totalLabel}
          </p>
          <p>상품 발송 후 주문 내역에서 송장 번호를 확인할 수 있습니다.</p>
        </>
      ) : (
        <p>
          {params.get("payment") === "failed"
            ? "결제를 마치지 못했습니다. 장바구니에서 다시 시도해 주세요."
            : "주문 내역에서 결제 상태를 확인해 주세요."}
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
