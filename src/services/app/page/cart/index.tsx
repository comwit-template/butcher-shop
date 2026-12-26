"use client";
import Link from "next/link";
import { X } from "lucide-react";
import { useCart } from "@/services/app/state/cart";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { formatMoney } from "@/lib/commerce";
import { Quantity } from "@/services/app/_components/quantity";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useHydrated } from "@/services/app/_components/use-hydrated";
import { useShopperId } from "@/services/app/_components/use-shopper-id";
import { CartSummary } from "./summary";

export default function Cart() {
  const shopperId = useShopperId();
  return (
    <AppScreen>
      <main className="shop-section shop-section-page">
        <h1 className="shop-page-title">장바구니</h1>
        {shopperId ? (
          <CartItems shopperId={shopperId} />
        ) : (
          <Button asChild>
            <Link href="/login">로그인하고 장바구니 보기</Link>
          </Button>
        )}
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
function CartItems({ shopperId }: { shopperId: string }) {
  const state = useCart((s) => ({
    cart: s.cart.load(shopperId),
    error: s.error,
    busy: s.isSaving,
    actions: s.actions,
  }));
  const hydrated = useHydrated();
  const cart = hydrated ? state.cart.data : null;
  if (hydrated && state.cart.isError)
    return (
      <Alert tone="destructive">
        장바구니를 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!cart) return <p role="status">장바구니를 불러오는 중…</p>;
  if (cart.items.length === 0)
    return (
      <div className="shop-empty">
        <p>장바구니가 비어 있습니다.</p>
        <Button asChild size="lg">
          <Link href="/products">상품 둘러보기</Link>
        </Button>
      </div>
    );
  return (
    <div className="shop-basket">
      <div>
        {state.error && <Alert tone="destructive">{state.error}</Alert>}
        <ul className="shop-cart-list">
          {cart.items.map((item) => (
            <li key={item.skuId}>
              {item.image && (
                <Link href={"/products/" + item.productId}>
                  <img
                    src={item.image.thumb ?? item.image.url}
                    width={item.image.width}
                    height={item.image.height}
                    alt=""
                  />
                </Link>
              )}
              <div>
                <h2 className="text-[17px] font-medium">{item.name}</h2>
                <p className="text-muted-foreground">{item.optionLabel}</p>
                <strong className="text-[17px]">
                  {formatMoney(item.unitPrice * item.quantity)}
                </strong>
                {!item.purchasable && (
                  <p className="text-destructive">품절 또는 구매 불가</p>
                )}
              </div>
              <Quantity
                label={`${item.name} 수량`}
                value={item.quantity}
                max={Math.min(99, item.available)}
                disabled={state.busy}
                onChange={(quantity) =>
                  void state.actions.setQuantity(item.skuId, quantity)
                }
              />
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${item.name} 삭제`}
                disabled={state.busy}
                onClick={() => void state.actions.setQuantity(item.skuId, 0)}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      </div>
      <CartSummary cart={cart}>
        {state.busy || cart.items.some((item) => !item.purchasable) ? (
          <Button disabled>주문서 보기</Button>
        ) : (
          <Button asChild>
            <Link href="/checkout">주문서 보기</Link>
          </Button>
        )}
      </CartSummary>
    </div>
  );
}
