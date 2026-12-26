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
import { Quantity } from "./quantity";
import { useAddToCart } from "./use-add-to-cart";
import { useShopperId } from "./use-shopper-id";

/** 두께와 중량, 수량을 고르고 담는다. 상세와 글 속 상품의 창이 함께 쓴다. */
export function PurchaseOptions({
  product,
  onDone,
}: {
  product: ProductView;
  /** 담은 뒤. 창을 닫을 때 쓴다. */
  onDone?: () => void;
}) {
  const router = useRouter();
  const shopperId = useShopperId();
  const cart = useAddToCart();
  const error = useCart((s) => s.error);
  const [skuId, setSkuId] = useState(() => product.skus.find(sellable)?.id);
  const [quantity, setQuantity] = useState(1);
  const sku = product.skus.find((item) => item.id === skuId);
  const per100g = pricePer100g(sku);
  const max = sku ? Math.min(99, sku.available) : 1;
  const ready = !!sku && sellable(sku) && !cart.busy && quantity <= max;
  async function submit(order: boolean) {
    if (!sku || !ready || !(await cart.add(sku.id, quantity, !order))) return;
    onDone?.();
    if (order) router.push("/cart");
  }
  return (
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
            {per100g && <small>100g당 {per100g}</small>}
            <strong aria-live="polite">
              합계 {formatMoney(sku.price * quantity)}
            </strong>
          </p>
        )}
      </div>
      {error && <Alert tone="destructive">{error}</Alert>}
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
              담고 장바구니 보기
            </Button>
            <Button disabled={!ready} onClick={() => void submit(false)}>
              장바구니에 담기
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
}
