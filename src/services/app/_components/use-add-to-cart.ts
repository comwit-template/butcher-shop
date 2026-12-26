"use client";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/components/ui/toast";
import { useCart } from "@/services/app/state/cart";
import { useShopperId } from "./use-shopper-id";

/** 담고 알려 준다. 실제 상점에서 로그인하지 않았으면 로그인으로 보낸다. 담았으면 true. */
export function useAddToCart() {
  const router = useRouter();
  const shopperId = useShopperId();
  const cart = useCart((s) => ({ busy: s.isSaving, actions: s.actions }));
  return {
    busy: cart.busy,
    async add(skuId: string, quantity = 1, tell = true) {
      if (!shopperId) {
        router.push("/login");
        return false;
      }
      if (!(await cart.actions.add(skuId, quantity))) {
        toast.error("담지 못했어요. 남은 수량을 확인해 주세요.");
        return false;
      }
      if (tell)
        toast.success("장바구니에 담았어요", {
          action: { label: "보기", onClick: () => router.push("/cart") },
        });
      return true;
    },
  };
}
