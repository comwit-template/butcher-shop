"use client";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductCard } from "@/services/app/_components/product-card";

/** 같은 카테고리의 다른 상품. 상세를 막지 않도록 따로 불러온다. */
export function RelatedProducts({
  productId,
  categoryId,
}: {
  productId: string;
  categoryId: string;
}) {
  const list = useCatalog((s) =>
    s.list.load({
      filter: { search: "", status: "", categoryId },
      pageable: { page: 1, limit: 5 },
    }),
  ).data;
  const products = list.items.filter((item) => item.id !== productId);
  if (!products.length) return null;
  return (
    <section className="shop-section">
      <h2 className="shop-section-title">함께 보는 상품</h2>
      <ul className="shop-product-grid">
        {products.slice(0, 4).map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
