import {
  articleCard,
  blockProductIds,
  eventCard,
  noticeCard,
} from "@/lib/content";
import {
  openAnnouncements,
  sectionsOf,
  type SectionView,
  type StorefrontSection,
} from "@/lib/storefront";
import type { StorefrontAPI } from "@/services/app/api/storefront";
import {
  openCoupons,
  productMap,
  visibleArticles,
  visibleEvents,
  visibleNotices,
} from "../content";
import type { MockData } from "../data";
import { mockApi } from "../runtime";

const banners = (db: MockData) =>
  db.storefront.banners.filter((banner) => banner.enabled);
function sectionView(db: MockData, section: StorefrontSection): SectionView[] {
  const { type, title, source, productIds, limit } = section;
  if (type === "banners") return banners(db).length ? [{ type }] : [];
  if (type === "categories") return db.categories.length ? [{ type }] : [];
  if (type === "products") {
    const active = productMap(db);
    const products = (
      source === "manual"
        ? productIds.flatMap((id) => active.get(id) ?? [])
        : source === "new"
          ? [...active.values()]
          : []
    ).slice(0, limit);
    const { layout, image, mobileImage, text, href } = section;
    return products.length
      ? [
          {
            type,
            title,
            source,
            layout,
            image,
            mobileImage,
            text,
            href,
            products,
          },
        ]
      : [];
  }
  if (type === "events") {
    const events = visibleEvents(db)
      .map(eventCard)
      .filter((event) => event.phase === "open")
      .slice(0, 3);
    const active = productMap(db);
    const first = visibleEvents(db).find(
      (event) => event.slug === events[0]?.slug,
    );
    const products = blockProductIds(first?.body ?? [])
      .flatMap((id) => active.get(id) ?? [])
      .slice(0, 3);
    return events.length ? [{ type, title, events, products }] : [];
  }
  if (type === "articles") {
    const articles = visibleArticles(db).map(articleCard).slice(0, 4);
    return articles.length ? [{ type, title, articles }] : [];
  }
  const reviews = db.content.reviews.filter(
    (review) => review.featured && review.status === "visible",
  );
  return reviews.length ? [{ type, title, reviews }] : [];
}
export const storefront = {
  find: mockApi<StorefrontAPI["find"]>((db) => ({
    name: db.settings.name,
    banners: banners(db),
    categories: db.categories,
    sections: sectionsOf(db.storefront)
      .filter((section) => section.enabled)
      .flatMap((section) => sectionView(db, section)),
    announcements: openAnnouncements(db.storefront.announcements),
    notices: visibleNotices(db).map(noticeCard).slice(0, 3),
    faqs: db.content.faqs
      .slice(0, 3)
      .map(({ id, question, answer }) => ({ id, question, answer })),
    shipping: {
      fee: db.settings.shippingFee,
      freeFrom: db.settings.freeShippingThreshold,
    },
    menus: {
      events: visibleEvents(db).length > 0,
      articles: visibleArticles(db).length > 0,
      notices: visibleNotices(db).length > 0,
      faqs: db.content.faqs.length > 0,
      coupons: openCoupons(db).length > 0,
    },
  })),
} satisfies StorefrontAPI;
