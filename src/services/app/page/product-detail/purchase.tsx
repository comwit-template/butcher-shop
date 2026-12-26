"use client";
import { useState } from "react";
import type { ProductView } from "@/lib/commerce";
import { sellable } from "@/lib/product-text";
import { Button } from "@/lib/components/ui/button";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { PurchaseOptions } from "@/services/app/_components/purchase-options";

/** 넓은 화면은 그 자리에서, 휴대폰은 아래 막대를 눌러 연 창에서 고른다. */
export function Purchase({
  product,
  mobile,
}: {
  product: ProductView;
  mobile: boolean;
}) {
  const [open, setOpen] = useState(false);
  if (!mobile) return <PurchaseOptions product={product} />;
  const sku = product.skus.find(sellable);
  return (
    <>
      <div className="shop-buy-bar">
        <p>
          <strong>{sku?.priceLabel ?? "품절"}</strong>
          {sku && <small>{sku.optionLabel}</small>}
        </p>
        <Button disabled={!sku} onClick={() => setOpen(true)}>
          {sku ? "옵션 선택" : "품절"}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent aria-describedby={undefined}>
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="shop-sheet">
            <PurchaseOptions product={product} onDone={() => setOpen(false)} />
          </div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  );
}
