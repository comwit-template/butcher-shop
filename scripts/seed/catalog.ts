import "server-only";
import type { ImageAsset } from "../../src/lib/image";
import { sampleData } from "../../src/lib/sample-shop";
import { sampleContent } from "../../src/lib/sample-shop/content-items";
import { homeSection } from "../../src/lib/storefront";
import {
  catalogRepository,
  storefrontRepository,
} from "../../src/server/repository";
import { contentImages, seedContent } from "./content";

export const SEED_OWNER = "sample-seed";
const EVERYTHING = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 100 },
};

/** 견본 상점이 쓰는 사진 파일. 키는 `/sample/ribeye.webp` 같은 화면 주소다. */
export function samplePhotos(): Record<string, string> {
  const { products, home } = sampleData;
  const urls = [
    ...products.flatMap((product) => product.images),
    ...home.sections.flatMap((section) =>
      section.type === "products"
        ? [section.image, section.mobileImage].filter(
            (image) => image !== undefined,
          )
        : [],
    ),
    ...contentImages(),
  ].map((image) => image.url);
  return Object.fromEntries(urls.map((url) => [url, "public" + url]));
}

/**
 * 견본 상품·카테고리·홈과 기획전·쿠폰·굽는 법·공지를 DB 로 옮긴다. 중간에 멈춰도 다시 실행하면 없는 것만 채운다.
 * 이미 관리자가 고친 상품과 저장한 홈 진열은 덮지 않는다.
 */
export async function seedCatalog(photos: Record<string, ImageAsset>) {
  const { categories, products, home } = sampleData;
  const categoryIds = new Map(
    (await catalogRepository.findCategories()).map((c) => [c.slug, c.id]),
  );
  for (const { slug, name } of categories)
    if (!categoryIds.has(slug))
      categoryIds.set(
        slug,
        await catalogRepository.saveCategory({ slug, name }, SEED_OWNER),
      );

  const saved = await catalogRepository.findAll(
    EVERYTHING.filter,
    EVERYTHING.pageable,
  );
  const productIds = new Map(saved.items.map((p) => [p.slug, p.id]));
  let added = 0;
  // 목록은 최근 등록순이므로 뒤에서부터 넣어 견본과 같은 순서로 보이게 한다.
  for (const product of products.toReversed()) {
    if (!productIds.has(product.slug)) {
      const id = await catalogRepository.save(
        {
          name: product.name,
          slug: product.slug,
          description: product.description,
          categoryId: categoryIds.get(product.categoryId ?? "") ?? null,
          status: "active",
          images: product.images.map((image) => photos[image.url]),
          skus: product.skus.map(({ code, options, price }) => ({
            code,
            options,
            price,
            active: true,
          })),
        },
        SEED_OWNER,
      );
      productIds.set(product.slug, id);
      added += 1;
    }
    const { skus } = await catalogRepository.findById(
      productIds.get(product.slug)!,
    );
    for (const sku of skus) {
      const sample = product.skus.find((item) => item.code === sku.code);
      if (sample)
        await catalogRepository.adjustStock(
          {
            skuId: sku.id,
            quantity: sample.onHand,
            reason: "견본 재고",
            requestKey: `sample-${sku.id}`,
          },
          SEED_OWNER,
        );
    }
  }

  const homeKept = Boolean(await storefrontRepository.find());
  if (!homeKept)
    await storefrontRepository.save({
      banners: [],
      announcements: sampleContent().announcements,
      sections: [
        ...home.sections.map((section) =>
          section.type === "products"
            ? homeSection("products", {
                title: section.title,
                source: section.source,
                layout: section.layout,
                text: section.text,
                href: section.href,
                ...(section.image ? { image: photos[section.image.url] } : {}),
                ...(section.mobileImage
                  ? { mobileImage: photos[section.mobileImage.url] }
                  : {}),
                productIds: section.products.flatMap(
                  (p) => productIds.get(p.slug) ?? [],
                ),
                limit: 24,
              })
            : homeSection(section.type, {
                title: "title" in section ? section.title : "",
              }),
        ),
        // 산 손님의 리뷰를 대표로 걸면 그때부터 나온다.
        homeSection("reviews"),
      ],
    });
  const contentAdded = await seedContent(photos, productIds, SEED_OWNER);
  return { added, homeKept, contentAdded };
}
