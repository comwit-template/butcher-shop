"use client";
import Link from "next/link";
import { Suspense } from "react";
import { Recover } from "@/lib/components/recover";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { HomeContent } from "./content";
export default function Home() {
  return (
    <AppScreen>
      <Recover fallback={<HomeFailed />}>
        <Suspense
          fallback={
            <div className="shop-loading" role="status">
              상품을 불러오는 중…
            </div>
          }
        >
          <HomeContent />
        </Suspense>
      </Recover>
    </AppScreen>
  );
}

/** 홈을 받지 못했을 때. 머리글과 탭은 그대로 두고 상품으로 갈 수 있게 한다. */
function HomeFailed() {
  return (
    <>
      <main className="shop-section shop-empty" role="alert">
        <p>홈을 불러오지 못했어요.</p>
        <div className="flex gap-2">
          <Button onClick={() => window.location.reload()}>다시 시도</Button>
          <Button asChild variant="outline">
            <Link href="/products">전체 상품</Link>
          </Button>
        </div>
      </main>
      <ShopFooter />
    </>
  );
}
