import { shopInfo } from "@/lib/shop-info";

// Shared by manifest, metadata and install banner.
export const PWA_CONFIG = {
  name: shopInfo.company,
  shortName: shopInfo.company,
  description: shopInfo.description,
  startUrl: "/",
  backgroundColor: "#ffffff",
  themeColor: "#ffffff",
} as const;
