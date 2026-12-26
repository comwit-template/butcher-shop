"use client";
import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { cutsOf } from "@/lib/product-filter";
import { boardName, pricePer100g } from "@/lib/product-text";

/** 부위 목록 주소. 부위를 적지 않은 상품은 상품으로 바로 간다. */
export function cutHref(product: ProductView) {
  const [cut] = cutsOf(product);
  if (!cut || !product.categoryId) return `/products/${product.id}`;
  return `/products?${new URLSearchParams({ category: product.categoryId, cut })}`;
}

/** 벽에 거는 가격표. 값은 상품과 같은 곳(product-text.ts)에서 계산한다. */
export function PriceBoard({
  title,
  products,
  selectedId,
  onPick,
}: {
  title: string;
  products: ProductView[];
  selectedId?: string;
  /** 부위에 올리거나 자판으로 옮겨 갔을 때. */
  onPick?: (id: string) => void;
}) {
  return (
    <section className="shop-board" aria-label={title}>
      <h2>{title}</h2>
      <ul>
        {products.map((product) => (
          <li key={product.id}>
            <Link
              href={cutHref(product)}
              data-selected={product.id === selectedId || undefined}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") onPick?.(product.id);
              }}
              onFocus={() => onPick?.(product.id)}
            >
              <span>{boardName(product.name)}</span>
              <b>{pricePer100g(product.skus[0]) ?? product.priceLabel}</b>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
