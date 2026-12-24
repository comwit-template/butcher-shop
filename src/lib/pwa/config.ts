import { shopInfo } from "@/lib/shop-info";

// Shared by manifest, metadata and install banner.
export const PWA_CONFIG = {
  name: shopInfo.company,
  shortName: shopInfo.company,
  description:
    "한우와 한돈을 직접 썰어 파는 축산물 업체. 부위와 등급, 100g 가격을 보고 고르세요.",
  startUrl: "/",
  backgroundColor: "#ffffff",
  themeColor: "#ffffff",
} as const;
