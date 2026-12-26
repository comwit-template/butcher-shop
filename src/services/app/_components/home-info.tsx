"use client";
import type { ReactNode } from "react";
import { Recover } from "@/lib/components/recover";
import type { StorefrontView } from "@/lib/storefront";
import { useCatalog } from "@/services/app/state/catalog";

type Draw = (home: StorefrontView | null) => ReactNode;

/** 메뉴, 배송비처럼 홈 정보를 곁들이는 곳에 쓴다. 홈 정보를 받지 못하면 `null` 로 그려 화면이 멈추지 않는다. */
export function HomeInfo({ children }: { children: Draw }) {
  return (
    <Recover fallback={children(null)}>
      <Loaded>{children}</Loaded>
    </Recover>
  );
}
function Loaded({ children }: { children: Draw }) {
  return children(useCatalog((s) => s.home.suspend()).data);
}
