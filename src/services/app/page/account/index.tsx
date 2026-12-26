"use client";
import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { sampleShop } from "@/lib/shop-mode";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { SampleAccount } from "./sample-account";
import type { StorefrontView } from "@/lib/storefront";
import { HomeInfo } from "@/services/app/_components/home-info";
import { useUser } from "@/services/app/state/user";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Button } from "@/lib/components/ui/button";
export default function Account() {
  const user = useUser((s) => ({
    me: s.me.data,
    busy: s.isLoading,
    actions: s.actions,
  }));
  return (
    <AppScreen>
      <main className="shop-section shop-section-page">
        <h1 className="shop-page-title">{sampleShop ? "주문 내역" : "마이"}</h1>
        {sampleShop ? (
          <SampleAccount />
        ) : user.me ? (
          <div className="space-y-6">
            <p>{user.me.name}</p>
            <Button asChild>
              <Link href="/account/orders">주문 내역</Link>
            </Button>
            <Button
              variant="outline"
              disabled={user.busy}
              onClick={() => void user.actions.signOut()}
            >
              로그아웃
            </Button>
          </div>
        ) : (
          <div className="flex gap-3">
            <Button asChild>
              <Link href="/login">로그인</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/signup">회원가입</Link>
            </Button>
          </div>
        )}
        <Suspense fallback={null}>
          <HomeInfo>{(home) => <ContentLinks menus={home?.menus} />}</HomeInfo>
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

/** 내용이 있을 때만 나온다. */
const links = [
  ["coupons", "쿠폰", "/account/coupons"],
  ["events", "기획전", "/events"],
  ["articles", "굽는 법", "/magazine"],
  ["notices", "공지", "/notices"],
  ["faqs", "자주 묻는 것", "/faq"],
] as const;

function ContentLinks({ menus }: { menus?: StorefrontView["menus"] }) {
  return (
    <nav aria-label="가게 소식" className="shop-lines-list mt-16">
      {links.map(
        ([key, name, href]) =>
          menus?.[key] && (
            <Link key={key} className="shop-row-link" href={href}>
              {name}
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          ),
      )}
      <Link className="shop-row-link" href="/inquiry">
        식당·단체 대량 주문
        <ChevronRight size={18} aria-hidden="true" />
      </Link>
    </nav>
  );
}
