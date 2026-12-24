"use client";
import Link from "next/link";
import { Search, ShoppingCart, UserRound } from "lucide-react";
import { useMobile } from "@comwit/ui";
import { shopInfo } from "@/lib/shop-info";
import { SearchForm } from "@/services/app/_components/search-form";
import { useShopperId } from "@/services/app/_components/use-shopper-id";
import { useCart } from "@/services/app/state/cart";
import { useCatalog } from "@/services/app/state/catalog";

// Non-tab desktop routes have no mobile back bar. Keep their navigation in the group.
export function DesktopShopNavigation() {
  const { isMobile, detected } = useMobile();
  return detected && !isMobile ? <StoreNavigation showMenu /> : null;
}

export function ShopHeader() {
  const { isMobile } = useMobile();
  return <StoreNavigation showMenu={!isMobile} />;
}

function StoreNavigation({ showMenu }: { showMenu: boolean }) {
  const home = useCatalog((s) => s.home.load()).data;
  return (
    <header className="shop-header">
      <div className="shop-wrap shop-header-row">
        <Link href="/" className="shop-wordmark">
          {home?.name ?? shopInfo.company}
        </Link>
        {showMenu && <SearchForm />}
        <div className="shop-tools">
          {showMenu ? (
            <Link href="/account" aria-label="내 계정">
              <UserRound />
            </Link>
          ) : (
            <Link href="/products" aria-label="상품 검색">
              <Search />
            </Link>
          )}
          <CartLink />
        </div>
      </div>
      {showMenu && (
        <nav aria-label="쇼핑 메뉴" className="shop-wrap shop-menu">
          <Link href="/products">전체 상품</Link>
          {home?.categories?.map((category) => (
            <Link key={category.id} href={"/products?category=" + category.id}>
              {category.name}
            </Link>
          ))}
          <Link href="/inquiry">대량 주문 문의</Link>
        </nav>
      )}
    </header>
  );
}

function CartLink() {
  const shopperId = useShopperId();
  const cart = useCart((s) => (shopperId ? s.cart.load(shopperId) : s.cart));
  const count = cart?.data?.items.length ?? 0;
  return (
    <Link href="/cart" aria-label={count ? `장바구니 ${count}개` : "장바구니"}>
      <ShoppingCart />
      {count > 0 && <b>{count}</b>}
    </Link>
  );
}
