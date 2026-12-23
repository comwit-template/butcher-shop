import { model, query } from "@comwit/state";
import { cart as liveCart } from "@/services/app/api/cart";
import { sampleCart } from "@/lib/sample-shop";
import { sampleShop } from "@/lib/shop-mode";
import type { CartView } from "@/lib/commerce";
import type { CartState } from "./types";
const api = sampleShop ? sampleCart : liveCart;
export const cart = model<CartState>({
  cart: query<CartView | null, string>({
    initialData: null,
    queryFn: () => api.find(),
  }),
  isSaving: false,
  error: null,
});
