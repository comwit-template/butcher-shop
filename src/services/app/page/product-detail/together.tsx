"use client";
import { useCatalog } from "@/services/app/state/catalog";
import { ProductCard } from "@/services/app/_components/product-card";

/** 곁들임 상품. 상세를 막지 않도록 따로 불러온다. 곁들임이 없는 가게는 같은 갈래의 상품을 받는다. */
export function Together({
  productId,
  categoryId,
}: {
  productId: string;
  categoryId: string;
}) {
  const list = useCatalog((s) =>
    s.list.load({
      filter: { search: "", status: "", categoryId },
      pageable: { page: 1, limit: 4 },
    }),
  ).data;
  const products = list.items.filter((item) => item.id !== productId);
  if (!products.length) return null;
  return (
    <section className="shop-section">
      <div className="shop-section-head">
        <h2>함께 담는 것</h2>
      </div>
      <ul className="shop-together">
        {products.slice(0, 3).map((product) => (
          <li key={product.id}>
            <ProductCard product={product} line />
          </li>
        ))}
      </ul>
    </section>
  );
}
