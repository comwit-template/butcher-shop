import { afterEach, expect, it, vi } from "vitest";
import { PWA_CONFIG } from "@/lib/pwa/config";
import { sampleData } from "@/lib/sample-shop";
import { shopInfo } from "@/lib/shop-info";
import { config } from "@/server/config";

afterEach(() => vi.unstubAllEnvs());

it("uses one shop name on every screen until SHOP_NAME overrides it", () => {
  vi.stubEnv("SHOP_NAME", "");
  expect([PWA_CONFIG.name, sampleData.home.name, config.SHOP_NAME]).toEqual(
    Array(3).fill(shopInfo.company),
  );
  vi.stubEnv("SHOP_NAME", "우리 정육점");
  expect(config.SHOP_NAME).toBe("우리 정육점");
});
