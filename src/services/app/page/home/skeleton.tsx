"use client";

import { ProductCardBones } from "@/services/app/_components/product-card";

/** 홈 새 상품 섹션의 Suspense fallback. NewArrivals 와 같은 격자·카드 크기. 순수 UI. */
export function NewArrivalsSkeleton() {
  return (
    <ul aria-busy="true" className="shop-wrap shop-product-grid mt-16">
      {Array.from({ length: 8 }, (_, index) => (
        <li key={index}>
          <ProductCardBones />
        </li>
      ))}
    </ul>
  );
}
