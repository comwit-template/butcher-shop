"use client";

import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import {
  badgeOf,
  grillTime,
  namedWithWeight,
  pricePer100g,
  sellable,
} from "@/lib/product-text";
import { Button } from "@/lib/components/ui/button";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { ChooseAndAdd } from "./choose-and-add";
import { useAddToCart } from "./use-add-to-cart";

/**
 * 상품 카드(목록·홈 공용). 정식 상세 주소로 가는 평범한 `<Link>` 다. 상세는 detail 모델의 `seed` 가 list 캐시에서
 * 이 항목을 찾아 바로 그린다(state.ai.md → Detail seed). 담기 단추는 첫 옵션 하나를 바로 담는다.
 */
export function ProductCard({
  product,
  time = false,
  line = false,
  choose = false,
}: {
  product: ProductView;
  /** 굽는 시간을 함께 적는다. */
  time?: boolean;
  /** 사진을 왼쪽에 작게 두고 글을 옆에 적는다. */
  line?: boolean;
  /** 바로 담지 않고 두께와 중량을 고르는 창을 연다. */
  choose?: boolean;
}) {
  const image = product.images[0];
  const sku = product.skus.find(sellable);
  const per100g = pricePer100g(product.skus[0]);
  const grill = time ? grillTime(product) : null;
  return (
    <article className="shop-card" data-line={line || undefined}>
      <Link href={`/products/${product.id}`}>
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
        <div className="shop-card-text">
          <h3>{namedWithWeight(product)}</h3>
          <p className="shop-card-price">
            {sku ? product.skus[0].priceLabel : "품절"}
          </p>
          <p className="shop-card-note">
            {[badgeOf(product), per100g && `100g ${per100g}`]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {grill && <p className="shop-card-note">{grill}</p>}
        </div>
      </Link>
      {sku && (
        <div className="shop-card-add">
          {choose ? (
            <ChooseAndAdd product={product} />
          ) : (
            <QuickAdd name={product.name} skuId={sku.id} />
          )}
        </div>
      )}
    </article>
  );
}

function QuickAdd({ name, skuId }: { name: string; skuId: string }) {
  const cart = useAddToCart();
  return (
    <Button
      variant="plain"
      size="none"
      type="button"
      aria-label={name + " 장바구니에 담기"}
      disabled={cart.busy}
      onClick={() => void cart.add(skuId)}
    >
      담기
    </Button>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-square w-full" />
      <Skeleton className="mt-2.5 h-5 w-3/4" />
      <Skeleton className="mt-1 h-6 w-24" />
      <Skeleton className="mt-1 h-4 w-28" />
    </div>
  );
}
