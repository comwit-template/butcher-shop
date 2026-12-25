"use client";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useCatalog } from "@/services/app/state/catalog";
import { Help, HomeSections, Packing } from "./sections";

export function HomeContent() {
  const home = useCatalog((s) => s.home.suspend()).data;
  if (!home) return null;
  return (
    <main className="shop-home">
      <h1 className="sr-only">{home.name}</h1>
      <HomeSections home={home} />
      <Packing />
      <Help notices={home.notices} faqs={home.faqs} />
      <ShopFooter />
    </main>
  );
}
