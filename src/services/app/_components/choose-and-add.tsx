"use client";
import { useState } from "react";
import { useMobile } from "@comwit/ui";
import type { ProductView } from "@/lib/commerce";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { Button } from "@/lib/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/lib/components/ui/dialog";
import { sellable } from "@/lib/product-text";
import { PurchaseOptions } from "./purchase-options";

/** 보던 글을 떠나지 않고 두께와 중량을 골라 담는 창. */
export function ChooseAndAdd({ product }: { product: ProductView }) {
  const { isMobile } = useMobile();
  const [open, setOpen] = useState(false);
  const onSale = product.skus.some(sellable);
  const options = (
    <PurchaseOptions product={product} onDone={() => setOpen(false)} />
  );
  return (
    <>
      <Button
        variant="plain"
        size="none"
        type="button"
        aria-label={`${product.name} 골라 담기`}
        disabled={!onSale}
        onClick={() => setOpen(true)}
      >
        {onSale ? "담기" : "품절"}
      </Button>
      {isMobile ? (
        <BottomSheet open={open} onOpenChange={setOpen}>
          <BottomSheetContent aria-describedby={undefined}>
            <BottomSheetHeader>
              <BottomSheetTitle>{product.name}</BottomSheetTitle>
            </BottomSheetHeader>
            <div className="shop-sheet">{options}</div>
          </BottomSheetContent>
        </BottomSheet>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>{product.name}</DialogTitle>
            <div className="shop-sheet shop-dialog">{options}</div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
