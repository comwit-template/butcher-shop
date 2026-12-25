"use client";
import type { ReactNode } from "react";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { Guides, HomeSections, Packing, Questions } from "./sections";

export function HomeContent({ newArrivals }: { newArrivals: ReactNode }) {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  return (
    <main className="shop-home">
      <h1 className="sr-only">{home.name}</h1>
      <HomeSections sections={home.collections} />
      {/* 진열을 아직 등록하지 않은 상점은 새 상품이 곧바로 이어진다. */}
      {home.collections.length === 0 && newArrivals}
      {!!home.guides?.length && <Guides guides={home.guides} />}
      <Packing />
      {!!home.faqs?.length && <Questions faqs={home.faqs} />}
      <ShopFooter />
    </main>
  );
}
