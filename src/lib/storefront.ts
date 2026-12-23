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
/** 상품 진열 모양: 격자, 큰 사진과 함께, 100g 가격표. */
export const collectionLayouts = ["grid", "photo", "board"] as const;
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
        /** layout 이 photo 일 때 상품 옆에 놓는 큰 사진. */
        image: imageSchema.optional(),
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
    products: ProductView[];
  }[];
  categories: CategoryView[];
};
export const emptyStorefront = (): StorefrontInput => ({
  banners: [],
  collections: [],
});
