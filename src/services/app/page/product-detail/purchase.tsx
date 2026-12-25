"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatMoney, type ProductView } from "@/lib/commerce";
import {
  optionRows,
  pickSku,
  pricePer100g,
  sellable,
} from "@/lib/product-text";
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
  const [skuId, setSkuId] = useState(() => product.skus.find(sellable)?.id);
  const [quantity, setQuantity] = useState(1);
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const sku = product.skus.find((item) => item.id === skuId);
  const per100g = pricePer100g(sku);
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
      {optionRows(product.skus).map((row) => (
        <fieldset
          key={row.name}
          className="shop-choices"
          disabled={cart.busy || !sku}
        >
          <legend>{row.name}</legend>
          {row.values.map((value) => {
            const next = pickSku(product.skus, sku, row.name, value);
            const chosen = !!sku?.options.some(
              (o) => o.name === row.name && o.value === value,
            );
            return (
              <Button
                variant="plain"
                size="none"
                type="button"
                key={value}
                className="shop-choice"
                aria-pressed={chosen}
                disabled={!next || !sellable(next)}
                onClick={() => {
                  setSkuId(next.id);
                  setQuantity(1);
                }}
              >
                {value}
              </Button>
            );
          })}
        </fieldset>
      ))}
      <div className="shop-line shop-buy-total">
        <Quantity
          label="수량"
          value={quantity}
          max={max}
          disabled={!sku || cart.busy}
          onChange={setQuantity}
        />
        {sku && (
          <p>
            {per100g && <small>100g {per100g}</small>}
            <strong>{formatMoney(sku.price * quantity)}</strong>
          </p>
        )}
      </div>
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      <div className="shop-purchase-actions">
        {!sku ? (
          <Button disabled>품절</Button>
        ) : shopperId ? (
          <>
            <Button
              variant="outline"
              disabled={!ready}
              onClick={() => void submit(true)}
            >
              바로 주문
            </Button>
            <Button disabled={!ready} onClick={() => void submit(false)}>
              담기
            </Button>
          </>
        ) : (
          <Button asChild>
            <Link href="/login">로그인하고 담기</Link>
          </Button>
        )}
      </div>
    </div>
  );
  if (!mobile) return options;
  return (
    <>
      <div className="shop-buy-bar">
        <p>
          <strong>{sku?.priceLabel ?? "품절"}</strong>
          {sku && <small>{sku.optionLabel}</small>}
        </p>
        <Button disabled={!sku} onClick={() => setOpen(true)}>
          {sku ? "담기" : "품절"}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="shop-sheet">{options}</div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  );
}
