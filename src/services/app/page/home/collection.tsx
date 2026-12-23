"use client";
import Link from "next/link";
import { pricePer100g } from "@/lib/product-text";
import type { StorefrontView } from "@/lib/storefront";
import { ProductCard } from "@/services/app/_components/product-card";

type Section = StorefrontView["collections"][number];

/** 홈 진열 하나. 모양은 관리자 홈 진열에서 고른다. */
export function Collection({
  section,
  flip,
}: {
  section: Section;
  /** 사진 진열이 이어질 때 사진 자리를 좌우로 바꾼다. */
  flip: boolean;
}) {
  if (section.layout === "board") return <PriceBoard section={section} />;
  const grid = (
    <ul className="shop-product-grid">
      {section.products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
  return (
    <section className="shop-section">
      <h2 className="shop-section-title">{section.title}</h2>
      {section.layout === "photo" && section.image ? (
        <div className="shop-photo-split" data-flip={flip || undefined}>
          <img
            src={section.image.url}
            width={section.image.width}
            height={section.image.height}
            alt=""
            loading="lazy"
          />
          {grid}
        </div>
      ) : (
        grid
      )}
    </section>
  );
}

function PriceBoard({ section }: { section: Section }) {
  return (
    <section className="shop-board">
      <div className="shop-wrap">
        <h2>{section.title}</h2>
        <ul>
          {section.products.map((product) => (
            <li key={product.id}>
              <Link href={`/products/${product.id}`}>
                {product.name}
                <i aria-hidden />
                {pricePer100g(product.skus[0]) ?? product.priceLabel}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
