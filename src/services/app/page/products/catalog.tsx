"use client";

import Link from "next/link";
import { Suspense } from "react";
import { EmptyState } from "@/lib/components/ui/empty-state";
import { cutsOf } from "@/lib/product-filter";
import type { StorefrontView } from "@/lib/storefront";
import { storefrontText as text } from "@/lib/ui-text";
import { HomeInfo } from "@/services/app/_components/home-info";
import { PriceBoard } from "@/services/app/_components/price-board";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductList } from "./product-list";
import { ProductListSkeleton } from "./skeleton";

export function Catalog({ params }: { params: URLSearchParams }) {
  return <HomeInfo>{(home) => <Frame params={params} home={home} />}</HomeInfo>;
}

function Frame({
  params,
  home,
}: {
  params: URLSearchParams;
  home: StorefrontView | null;
}) {
  const categories = useCatalog((s) => s.categories.suspend());
  const [board] = (home?.sections ?? []).flatMap((section) =>
    section.type === "products" && section.layout === "board" ? section : [],
  );
  const categoryId = params.get("category");
  const selected = categories.data.find((c) => c.id === categoryId);
  const search = params.get("search") ?? "";
  const cut = params.get("cut");
  const onlyPrice = params.get("view") === "price" && !!board;

  function hrefFor(category: string) {
    const next = new URLSearchParams();
    if (category) next.set("category", category);
    if (search) next.set("search", search);
    return next.size ? "/products?" + next.toString() : "/products";
  }

  if (categories.isError) return <p role="alert">{categories.error}</p>;

  return (
    <div className="shop-list-frame" data-board={board ? "" : undefined}>
      {board && (
        <div className="shop-list-board" data-only={onlyPrice || undefined}>
          <PriceBoard
            title={board.title}
            products={board.products}
            selectedId={
              board.products.find(
                (product) =>
                  !!cut &&
                  product.categoryId === categoryId &&
                  cutsOf(product).includes(cut),
              )?.id
            }
          />
        </div>
      )}
      <div className="shop-list-body">
        {categories.data.length > 0 && (
          <nav className="shop-tabs shop-filters" aria-label={text.categories}>
            <Link
              href={hrefFor("")}
              aria-current={!categoryId && !onlyPrice ? "page" : undefined}
            >
              {text.allCategories}
            </Link>
            {board && (
              <Link
                href="/products?view=price"
                data-narrow
                aria-current={onlyPrice ? "page" : undefined}
              >
                100g 가격
              </Link>
            )}
            {categories.data.map((c) => (
              <Link
                key={c.id}
                href={hrefFor(c.id)}
                aria-current={categoryId === c.id ? "page" : undefined}
              >
                {c.name}
              </Link>
            ))}
          </nav>
        )}
        <h1 className="shop-list-title" data-only={onlyPrice || undefined}>
          {search
            ? `'${search}' 검색 결과`
            : (selected?.name ?? text.allProducts)}
        </h1>
        {categoryId && !selected ? (
          <EmptyState title={text.empty} />
        ) : (
          <div data-only={onlyPrice || undefined} className="shop-list-result">
            <Suspense
              key={`${categoryId}|${search}|${params.get("page")}`}
              fallback={<ProductListSkeleton />}
            >
              <ProductList params={params} home={home} />
            </Suspense>
          </div>
        )}
      </div>
    </div>
  );
}
