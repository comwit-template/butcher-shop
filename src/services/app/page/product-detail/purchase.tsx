"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatMoney, type ProductView } from "@/lib/commerce";
import { useCart } from "@/services/app/state/cart";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { toast } from "@/lib/components/ui/toast";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { Quantity } from "@/services/app/_components/quantity";
import { useShopperId } from "@/services/app/_components/use-shopper-id";

export function Purchase({
  product,
  mobile,
}: {
  product: ProductView;
  mobile: boolean;
}) {
  const router = useRouter();
  const shopperId = useShopperId();
  const [open, setOpen] = useState(false);
  const [skuId, setSkuId] = useState(
    () => product.skus.find((item) => item.active && item.available > 0)?.id,
  );
  const [quantity, setQuantity] = useState(1);
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const sku = product.skus.find((item) => item.id === skuId);
  const max = sku ? Math.min(99, sku.available) : 1;
  const ready = !!sku?.active && !cart.busy && quantity <= max;
  async function submit(buy: boolean) {
    if (!sku || !ready) return;
    if (!(await cart.actions.add(sku.id, quantity))) return;
    setOpen(false);
    if (buy) router.push("/cart");
    else
      toast.success("장바구니에 담았어요", {
        action: { label: "보기", onClick: () => router.push("/cart") },
      });
  }
  const options = (
    <div className="shop-options">
      <fieldset disabled={cart.busy}>
        <legend>상품 옵션</legend>
        {product.skus.map((item) => {
          const soldOut = !item.active || item.available < 1;
          return (
            <Button
              variant="plain"
              size="none"
              type="button"
              key={item.id}
              className="shop-option"
              aria-pressed={skuId === item.id}
              disabled={soldOut}
              onClick={() => {
                setSkuId(item.id);
                setQuantity(1);
              }}
            >
              <span>{item.optionLabel || item.code}</span>
              <span>{soldOut ? "품절" : item.priceLabel}</span>
            </Button>
          );
        })}
      </fieldset>
      <div className="shop-line">
        <Quantity
          label="수량"
          value={quantity}
          max={max}
          disabled={!sku || cart.busy}
          onChange={setQuantity}
        />
        {sku && (
          <strong className="text-[22px]">
            {formatMoney(sku.price * quantity)}
          </strong>
        )}
      </div>
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      <div className="shop-purchase-actions">
        {shopperId ? (
          <>
            <Button
              variant="outline"
              disabled={!ready}
              onClick={() => void submit(false)}
            >
              장바구니
            </Button>
            <Button disabled={!ready} onClick={() => void submit(true)}>
              구매하기
            </Button>
          </>
        ) : (
          <Button asChild>
            <Link href="/login">로그인하고 구매하기</Link>
          </Button>
        )}
      </div>
    </div>
  );
  if (!mobile) return options;
  return (
    <>
      <div className="shop-buy-bar">
        <Button disabled={!skuId} onClick={() => setOpen(true)}>
          {skuId ? "옵션 선택" : "품절"}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="min-h-0 overflow-y-auto px-5 pb-6">{options}</div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  );
}
