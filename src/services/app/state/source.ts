import { articles as liveArticles } from "@/services/app/api/articles";
import { catalog as liveCatalog } from "@/services/app/api/catalog";
import { coupons as liveCoupons } from "@/services/app/api/coupons";
import { events as liveEvents } from "@/services/app/api/events";
import { notices as liveNotices } from "@/services/app/api/notices";
import { reviews as liveReviews } from "@/services/app/api/reviews";
import { storefront as liveStorefront } from "@/services/app/api/storefront";
import {
  sampleArticles,
  sampleCatalog,
  sampleCoupons,
  sampleEvents,
  sampleNotices,
  sampleReviews,
  sampleStorefront,
} from "@/lib/sample-shop";
import { sampleShop } from "@/lib/shop-mode";

/**
 * 견본과 실제가 갈리는 자리. model 과 action 은 여기서 API 를 가져온다.
 * `api/{domain}/index.ts` 는 빌드가 통째로 바꿔 쓰므로 그 안에 조건을 넣지 않는다.
 */
export const articles = sampleShop ? sampleArticles : liveArticles;
export const catalog = sampleShop ? sampleCatalog : liveCatalog;
export const coupons = sampleShop ? sampleCoupons : liveCoupons;
export const events = sampleShop ? sampleEvents : liveEvents;
export const notices = sampleShop ? sampleNotices : liveNotices;
export const reviews = sampleShop ? sampleReviews : liveReviews;
export const storefront = sampleShop ? sampleStorefront : liveStorefront;
