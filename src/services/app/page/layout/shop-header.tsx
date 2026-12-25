"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";
import { useMobile } from "@comwit/ui";
import { Wordmark } from "@/lib/components/brand-mark";
import { Button } from "@/lib/components/ui/button";
import { shopInfo } from "@/lib/shop-info";
import type { StorefrontView } from "@/lib/storefront";
import { sampleShop } from "@/lib/shop-mode";
import { AnnouncementBar } from "@/services/app/_components/announcement-bar";
import { HomeInfo } from "@/services/app/_components/home-info";
import { SearchForm } from "@/services/app/_components/search-form";
import { useHydrated } from "@/services/app/_components/use-hydrated";
import { useShopperId } from "@/services/app/_components/use-shopper-id";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";
import { useUser } from "@/services/app/state/user";

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <LateHeader /> : null;
}
/** 첫 HTML 에 없고 화면 폭을 안 다음에 나오므로 기다리지 않고 그린다. */
function LateHeader() {
  return <Header home={useCatalog((s) => s.home.load()).data} />;
}

/** 곁들임은 전체 상품과 상세의 "함께 담는 것"에서만 보인다. */
const HIDDEN_MENU = "side";

/** 넓은 화면은 한 줄 메뉴, 휴대폰은 로고 줄과 글자 탭. 모양은 CSS 가 나눠 첫 HTML 부터 맞는다. */
export function ShopHeader() {
  return (
    <Suspense fallback={<div className="shop-header shop-header-bones" />}>
      <HomeInfo>{(home) => <Header home={home} />}</HomeInfo>
    </Suspense>
  );
}

function Header({ home }: { home: StorefrontView | null }) {
  const pathname = usePathname();
  const [searching, setSearching] = useState(false);
  const categories =
    home?.categories?.filter((category) => category.slug !== HIDDEN_MENU) ?? [];
  const menus = home?.menus;
  const menu = (
    <>
      {categories.map((category) => (
        <Link key={category.id} href={"/products?category=" + category.id}>
          {category.name}
        </Link>
      ))}
      {menus?.events && <Link href="/events">기획전</Link>}
      {menus?.articles && <Link href="/magazine">굽는 법</Link>}
      {!menus?.events && !menus?.articles && (
        <Link href="/products">전체 상품</Link>
      )}
    </>
  );
  return (
    <header className="shop-header">
      <AnnouncementBar items={home?.announcements ?? []} />
      <div className="shop-header-row">
        <Link href="/" className="shop-logo">
          <Wordmark name={home?.name ?? shopInfo.company} />
        </Link>
        <nav aria-label="쇼핑 메뉴" className="shop-menu">
          {menu}
        </nav>
        <div className="shop-tools">
          <Link href="/inquiry" data-wide>
            대량 주문
          </Link>
          <Button
            variant="plain"
            size="none"
            type="button"
            aria-expanded={searching}
            onClick={() => setSearching(!searching)}
          >
            {searching ? "닫기" : "검색"}
          </Button>
          <AccountLink />
          <CartLink />
        </div>
      </div>
      {searching && (
        <div className="shop-header-search">
          <SearchForm autoFocus onDone={() => setSearching(false)} />
        </div>
      )}
      {pathname === "/" && (
        <nav aria-label="상품 갈래" className="shop-tabs" data-home>
          <Link href="/" aria-current="page">
            오늘
          </Link>
          <Link href="/products?view=price">100g 가격</Link>
          {menu}
        </nav>
      )}
    </header>
  );
}

function AccountLink() {
  const me = useUser((s) => s.me.data);
  return (
    <Link href="/account" data-wide>
      {sampleShop ? "주문 내역" : me ? "마이" : "로그인"}
    </Link>
  );
}

function CartLink() {
  const shopperId = useShopperId();
  const cart = useCart((s) => (shopperId ? s.cart.load(shopperId) : s.cart));
  // 장바구니는 이 브라우저에만 있을 수 있어 서버가 그린 첫 화면과 맞춘 다음에 센다.
  const hydrated = useHydrated();
  const count = hydrated ? (cart?.data?.items.length ?? 0) : 0;
  return (
    <Link href="/cart" aria-label={count ? `장바구니 ${count}개` : "장바구니"}>
      장바구니
      {count > 0 && <b>{count}</b>}
    </Link>
  );
}
