"use client";
import { SAMPLE_SHOPPER } from "@/lib/sample-shop";
import { sampleShop } from "@/lib/shop-mode";
import { useUser } from "@/services/app/state/user";

/** 장바구니 주인. 견본 상점은 로그인 없이 담고, 실제 상점은 로그인한 회원만 담는다. */
export function useShopperId(): string | null {
  const me = useUser((s) => s.me.data);
  return me?.id ?? (sampleShop ? SAMPLE_SHOPPER : null);
}
