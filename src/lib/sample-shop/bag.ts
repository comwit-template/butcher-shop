import type { CartView, ProductView } from "@/lib/commerce";
import { read } from "./browser";

/** 견본의 장바구니. 이 브라우저에 `{ skuId: 수량 }` 으로 남긴다. */
export const CART_KEY = "sample-shop-cart";
export const SHIPPING_FEE = 3000;
export const FREE_SHIPPING_FROM = 70000;
export const shippingFor = (subtotal: number) =>
  subtotal > 0 && subtotal < FREE_SHIPPING_FROM ? SHIPPING_FEE : 0;

export function linesOf(products: Iterable<ProductView>): CartView["items"] {
  const quantities = read<Record<string, number>>(CART_KEY, {});
  return [...products].flatMap((product) =>
    product.skus
      .filter((sku) => quantities[sku.id] > 0)
      .map((sku) => ({
        skuId: sku.id,
        productId: product.id,
        image: product.images[0] ?? null,
        name: product.name,
        optionLabel: sku.optionLabel,
        quantity: quantities[sku.id],
        available: sku.available,
        unitPrice: sku.price,
        priceLabel: sku.priceLabel,
        purchasable: sku.available >= quantities[sku.id],
      })),
  );
}
