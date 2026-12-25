import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import {
  imageSchema,
  entityId,
  type ProductView,
  type CategoryView,
} from "@/lib/commerce";
// Keep links inside this shop; reject protocol-relative and script URLs.
export const storefrontHref = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) => /^\/(?!\/)/.test(value) && !/[\\\u0000-\u0020]/.test(value),
    "쇼핑몰 내부 주소를 입력해주세요.",
  );
/**
 * 홈 구역의 모양. board 는 100g 가격표, today 는 큰 상품 하나와 네 상품(가격표 바로 뒤에 두면 나란히 놓인다),
 * photo 는 큰 사진과 상품, row 는 다섯 칸 한 줄, thickness 는 두께별 굽는 시간, grid 는 상품만.
 */
export const collectionLayouts = [
  "grid",
  "row",
  "photo",
  "board",
  "today",
  "thickness",
] as const;
export type CollectionLayout = (typeof collectionLayouts)[number];
export const storefrontSchema = z.object({
  banners: z
    .array(
      z.object({
        image: imageSchema,
        alt: z.string().trim().min(1).max(160),
        href: storefrontHref,
        enabled: z.boolean(),
        /** 사진 위에 얹는 문구. 비우면 사진만 나온다(글자가 들어간 사진). */
        title: z.string().trim().max(60).optional(),
        /** 사진 배경색. 문구 색과 휴대폰 화면의 바탕을 여기에 맞춘다. */
        color: z
          .string()
          .regex(/^#[0-9a-f]{6}$/i)
          .optional(),
      }),
    )
    .max(12)
    .default([]),
  collections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(80),
        productIds: z.array(entityId).max(24),
        layout: z.enum(collectionLayouts).optional(),
        /** photo 와 today 에서 상품 옆에 놓는 큰 사진. */
        image: imageSchema.optional(),
        /** 휴대폰에서 대신 보여 줄 사진. 비우면 큰 사진을 함께 쓴다. */
        mobileImage: imageSchema.optional(),
        /** photo 의 사진 아래 글. 첫 줄은 굵게 나온다. */
        text: z.string().trim().max(160).optional(),
        /** photo 의 사진을 누르면 가는 곳. */
        href: storefrontHref.optional(),
      }),
    )
    .max(8)
    .default([]),
});
export type StorefrontInput = z.infer<typeof storefrontSchema>;
export type StorefrontView = {
  name: string;
  banners: StorefrontInput["banners"];
  collections: {
    title: string;
    layout?: CollectionLayout;
    image?: ImageAsset;
    mobileImage?: ImageAsset;
    text?: string;
    href?: string;
    products: ProductView[];
  }[];
  categories: CategoryView[];
  /** 배송비와 무료배송 기준. */
  shipping?: { fee: number; freeFrom: number };
  /** 맨 위 한 줄 안내. */
  announcements?: { text: string; href: string }[];
  /** 굽는 법과 자주 묻는 것. 등록한 내용이 없으면 구역이 나오지 않는다. */
  guides?: {
    title: string;
    summary: string;
    image: ImageAsset;
    href: string;
  }[];
  faqs?: { question: string; answer: string }[];
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  collections: [],
});
