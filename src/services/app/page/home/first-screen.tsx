"use client";
import Link from "next/link";
import { useState } from "react";
import type { ProductView } from "@/lib/commerce";
import {
  grillTime,
  namedWithWeight,
  optionRows,
  pickSku,
  pricePer100g,
  sellable,
} from "@/lib/product-text";
import { Button } from "@/lib/components/ui/button";
import type { StorefrontView } from "@/lib/storefront";
import { PriceBoard } from "@/services/app/_components/price-board";
import { ProductCard } from "@/services/app/_components/product-card";
import { Scene } from "@/services/app/_components/scene";
import { useAddToCart } from "@/services/app/_components/use-add-to-cart";

type Section = Extract<
  StorefrontView["sections"][number],
  { type: "products" }
>;

/** 가격표와 오늘 써는 고기. 가격표의 부위에 올리면 큰 자리의 고기가 그 부위로 바뀐다. */
export function FirstScreen({
  board,
  today,
}: {
  board?: Section;
  today: Section;
}) {
  const [main, ...others] = today.products;
  const [pickedId, setPickedId] = useState(main.id);
  const picked =
    board?.products.find((product) => product.id === pickedId) ?? main;
  return (
    <div className="shop-first" data-board={board ? "" : undefined}>
      {board && (
        <PriceBoard
          title={board.title}
          products={board.products}
          selectedId={picked.id}
          onPick={setPickedId}
        />
      )}
      <section className="shop-today" aria-label={today.title}>
        <Today
          key={picked.id}
          product={picked}
          image={picked.id === main.id ? today.image : undefined}
          mobile={picked.id === main.id ? today.mobileImage : undefined}
        />
        {others.slice(0, 4).map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </section>
    </div>
  );
}

function Today({
  product,
  image = product.images[0],
  mobile,
}: {
  product: ProductView;
  image?: Section["image"];
  mobile?: Section["mobileImage"];
}) {
  const [sku, setSku] = useState(
    () => product.skus.find(sellable) ?? product.skus[0],
  );
  const cart = useAddToCart();
  const per100g = pricePer100g(sku);
  const time = grillTime(product, sku);
  // 두께가 있으면 두께를, 없으면 중량을 고른다.
  const row = optionRows(product.skus)[0];
  const chosen = sku?.options.find((o) => o.name === row?.name)?.value;
  return (
    <article className="shop-today-main">
      <Link href={`/products/${product.id}`} tabIndex={-1} aria-hidden>
        {image && <Scene image={image} mobile={mobile} eager />}
      </Link>
      <div>
        <div>
          <h3>
            <Link href={`/products/${product.id}`}>
              {namedWithWeight(product, sku)}
            </Link>
          </h3>
          <p>
            <strong>{sku?.priceLabel}</strong> {per100g && `100g당 ${per100g}`}
          </p>
          {time && row?.name === "두께" && (
            <p className="shop-today-time">
              {chosen} 굽기 · {time}
            </p>
          )}
        </div>
        <div className="shop-today-buy">
          {row && row.values.length > 1 && (
            <div role="group" aria-label={row.name}>
              {row.values.slice(0, 3).map((value) => (
                <Button
                  key={value}
                  variant="plain"
                  size="none"
                  type="button"
                  className="shop-choice"
                  aria-pressed={value === chosen}
                  onClick={() =>
                    setSku((old) => pickSku(product.skus, old, row.name, value))
                  }
                >
                  {value}
                </Button>
              ))}
            </div>
          )}
          <Button
            disabled={!sku || !sellable(sku) || cart.busy}
            onClick={() => sku && void cart.add(sku.id)}
          >
            {sku && sellable(sku) ? "담기" : "품절"}
          </Button>
        </div>
      </div>
    </article>
  );
}
