"use client";

import { formatMoney } from "@/lib/commerce";
import { pricePer100g, readProduct, sellable } from "@/lib/product-text";
import type { StorefrontView } from "@/lib/storefront";
import { shopInfo } from "@/lib/shop-info";
import { keepPreviousKey } from "@/lib/state";
import { useCatalog } from "@/services/app/state/catalog";
import { useMobile } from "@comwit/ui";
import { HomeInfo } from "@/services/app/_components/home-info";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { Purchase } from "./purchase";
import { Reviews } from "./reviews";
import { Gallery } from "./gallery";
import { ProductNotes, ProductStory } from "./story";
import { Together } from "./together";
import { ProductNotFound } from "./not-found";

export { ProductDetailSkeleton } from "./skeleton";
export { ProductNotFound } from "./not-found";

// 진입 셋이 같은 `.suspend(id)` 한 줄을 탄다(state.ai.md → Detail seed).
//   - 직접 진입·새로고침·공유·봇: suspend → 같은 요청에서 SSR(SEO), 결과는 클라 캐시로 스트리밍.
//   - 목록에서 소프트 내비: detail 모델의 `seed` 가 list 캐시의 항목을 찾아 바로 그린다(`isPartial: true`, 스켈레톤 없음).
//     커밋 뒤 백그라운드로 전체 상세를 다시 받아 최신 재고로 올라간다.
//   - 목록 캐시가 없는 소프트 내비(장바구니 → 상품): 클라에서 기다리는 동안 스켈레톤.
// 상세에만 있는 데이터(관련 상품·리뷰 등)는 별도 query 를 자식 컴포넌트의 자기 Suspense 경계 안에서 `.suspend()` 한다
// (섹션 뼈대 fallback) — 상세 본문 선택자에는 detail 만 `.suspend()` 한다.
export default function ProductDetail({
  productId,
}: {
  productId: string | undefined;
}) {
  // 배송비와 곁들임 갈래. 머리글이 이미 부르는 값이라 새로 기다리는 일은 드물다.
  return (
    <HomeInfo>
      {(home) => <Detail productId={productId} home={home} />}
    </HomeInfo>
  );
}

function Detail({
  productId,
  home,
}: {
  productId: string | undefined;
  home: StorefrontView | null;
}) {
  const { isMobile } = useMobile();
  const catalog = useCatalog((state) => ({
    // 뒤로 가는 동안 라우터에서 ID가 사라져도 이 화면의 마지막 조회를 유지한다.
    detail: state.detail.suspend(productId ?? keepPreviousKey),
    actions: state.actions,
  }));
  const product = catalog.detail.data;
  if (productId == null && !product && !catalog.detail.isSuccess) return null;

  // 없는 상품은 queryFn 이 null 을 돌려준다(목록 캐시에 남은 삭제 상품도 재조회가 null). 오류는 not-found 가 아니다:
  // seed 위에서 재조회가 실패하면 `isError` 와 함께 목록 항목이 그대로 남는다.
  if (!product) return <ProductNotFound />;

  // 이 템플릿의 목록 항목은 곧 상세(같은 presentProduct)라 `isPartial` 동안에도 모든 필드가 있다.
  // 상세에만 있는 필드를 더하면 `catalog.detail.isPartial ? <SectionBones /> : <Section data={product.x} />` 로 가른다.
  const info = readProduct(product);
  const base = product.skus.find(sellable) ?? product.skus[0];
  const per100g = pricePer100g(base);
  const origin = info.fact("원산지");
  const purchase = (
    <Purchase key={product.id} product={product} mobile={isMobile} />
  );
  return (
    <>
      <main
        aria-busy={catalog.detail.isPartial}
        className="shop-detail"
        data-mobile={isMobile || undefined}
      >
        <div className="shop-detail-top">
          <Gallery key={product.id} product={product} />
          <section className="shop-product-info">
            {origin && (
              <p className="shop-origin">
                {[origin, info.fact("등급")].filter(Boolean).join(" · ")}
              </p>
            )}
            <h1>{product.name}</h1>
            <p className="shop-price">
              {base?.priceLabel ?? product.priceLabel}
              <small>
                {[
                  base?.options.find((o) => o.name === "중량")?.value,
                  per100g && `100g당 ${per100g}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </small>
            </p>
            {info.text && <p className="shop-description">{info.text}</p>}
            {!isMobile && purchase}
            <Dispatch shipping={home?.shipping} />
          </section>
        </div>
        <ProductStory product={product} info={info} />
        {product.categoryId && (
          <Together
            productId={product.id}
            categoryId={
              home?.categories?.find((category) => category.slug === "side")
                ?.id ?? product.categoryId
            }
          />
        )}
        <Reviews key={"reviews" + product.id} productId={product.id} />
        <ProductNotes product={product} info={info} shipping={home?.shipping} />
        {isMobile && purchase}
      </main>
      {!isMobile && <ShopFooter />}
    </>
  );
}

/** 언제 떠나고 배송비가 얼마인지. */
function Dispatch({
  shipping,
}: {
  shipping: StorefrontView["shipping"] | undefined;
}) {
  return (
    <div className="shop-dispatch">
      <p>{shopInfo.dispatch}</p>
      {shipping && (
        <p>
          배송비 {formatMoney(shipping.fee)}, {formatMoney(shipping.freeFrom)}
          부터 무료
        </p>
      )}
    </div>
  );
}
