"use client";
import Link from "next/link";
import type { ReactNode } from "react";
import { sampleCategoryImage } from "@/lib/sample-shop";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { BannerRail } from "./banner-rail";
import { Collection } from "./collection";

export function HomeContent({ newArrivals }: { newArrivals: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  return (
    <main>
      {home.banners.length > 0 && <BannerRail banners={home.banners} />}
      {home.categories.length > 0 && (
        <nav aria-label="상품 카테고리" className="shop-wrap shop-categories">
          {home.categories.map((category) => {
            const image = sampleCategoryImage(category.slug);
            return (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
              >
                {image && <img src={image} width={900} height={900} alt="" />}
                {category.name}
              </Link>
            );
          })}
        </nav>
      )}
      {home.collections.map((section, index) => (
        <Collection
          key={section.title + index}
          section={section}
          flip={index % 2 === 1}
        />
      ))}
      {/* 진열을 아직 등록하지 않은 상점은 새 상품이 곧바로 이어진다. */}
      {home.collections.length === 0 && newArrivals}
      <ShopFooter />
    </main>
  );
}
