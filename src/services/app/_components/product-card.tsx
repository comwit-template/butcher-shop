"use client";

import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import type { ProductView } from "@/lib/commerce";
import { pricePer100g } from "@/lib/product-text";
import { Button } from "@/lib/components/ui/button";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { toast } from "@/lib/components/ui/toast";
import { useCart } from "@/services/app/state/cart";
import { useShopperId } from "./use-shopper-id";

/**
 * 상품 카드(목록·홈 공용). 정식 상세 주소로 가는 평범한 `<Link>` 다. 상세는 detail 모델의 `seed` 가 list 캐시에서
 * 이 항목을 찾아 바로 그린다(state.ai.md → Detail seed). 담기 버튼은 첫 옵션 하나를 바로 담는다.
 */
export function ProductCard({ product }: { product: ProductView }) {
  const image = product.images[0];
  const sku = product.skus.find((item) => item.active && item.available > 0);
  const per100g = pricePer100g(product.skus[0]);
  return (
    <article className="shop-card">
      <Link href={`/products/${product.id}`} className="block">
        <div className="shop-card-photo">
          {image ? (
            <img
              src={image.thumb ?? image.url}
              width={image.width}
              height={image.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : null}
        </div>
        <h3 className="mt-3.5 text-[17px] font-medium">
          {product.name}
          {product.skus[0]?.optionLabel ? (
            <span className="text-muted-foreground">
              {" "}
              {product.skus[0].optionLabel}
            </span>
          ) : null}
        </h3>
        <p className="mt-1 text-[19px] font-bold">
          {sku ? product.skus[0].priceLabel : "품절"}
        </p>
        {per100g && (
          <p className="text-[14px] text-muted-foreground">100g {per100g}</p>
        )}
      </Link>
      {sku && <QuickAdd name={product.name} skuId={sku.id} />}
    </article>
  );
}

function QuickAdd({ name, skuId }: { name: string; skuId: string }) {
  const router = useRouter();
  const shopperId = useShopperId();
  const cart = useCart((s) => ({ busy: s.isSaving, actions: s.actions }));
  return (
    <div className="shop-card-add">
      <Button
        variant="plain"
        size="none"
        type="button"
        aria-label={name + " 장바구니에 담기"}
        disabled={cart.busy}
        onClick={async () => {
          if (!shopperId) return router.push("/login");
          if (await cart.actions.add(skuId, 1))
            toast.success("장바구니에 담았어요", {
              action: { label: "보기", onClick: () => router.push("/cart") },
            });
          else toast.error("담지 못했어요. 다시 시도해 주세요.");
        }}
      >
        <ShoppingCart size={20} />
      </Button>
    </div>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-square w-full rounded-card" />
      <Skeleton className="mt-3.5 h-6 w-3/4" />
      <Skeleton className="mt-1 h-7 w-24" />
      <Skeleton className="mt-1 h-5 w-20" />
    </div>
  );
}
