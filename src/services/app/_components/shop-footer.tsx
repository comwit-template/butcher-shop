"use client";
import { Fragment, Suspense } from "react";
import Link from "next/link";
import { Wordmark } from "@/lib/components/brand-mark";
import type { StorefrontView } from "@/lib/storefront";
import { HomeInfo } from "@/services/app/_components/home-info";
import { shopInfo } from "@/lib/shop-info";

const contacts = [shopInfo.hours, shopInfo.phone, shopInfo.email].filter(
  Boolean,
);
const details = [
  ["대표", shopInfo.owner],
  ["주소", shopInfo.address],
  ["사업자등록번호", shopInfo.businessNumber],
  ["통신판매업", shopInfo.mailOrderNumber],
  ["축산물판매업", shopInfo.livestockSalesNumber],
].filter(([, value]) => value);

/** 내용이 있을 때만 나온다. */
const links = [
  ["coupons", "쿠폰", "/account/coupons"],
  ["notices", "공지", "/notices"],
  ["faqs", "자주 묻는 것", "/faq"],
] as const;

export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <div>
        <div className="shop-footer-brand">
          <Wordmark name={shopInfo.company} />
          {contacts.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <nav aria-label="가게 안내">
          <Link href="/products">전체 상품</Link>
          <Link href="/products?view=price">오늘의 100g 가격</Link>
          <Link href="/inquiry">식당·단체 대량 주문</Link>
          <Suspense fallback={null}>
            <HomeInfo>
              {(home) => <ContentLinks menus={home?.menus} />}
            </HomeInfo>
          </Suspense>
        </nav>
        {details.length > 0 && (
          <dl>
            {details.map(([name, value]) => (
              <Fragment key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </Fragment>
            ))}
          </dl>
        )}
      </div>
    </footer>
  );
}

function ContentLinks({ menus }: { menus?: StorefrontView["menus"] }) {
  return links.map(
    ([key, name, href]) =>
      menus?.[key] && (
        <Link key={key} href={href}>
          {name}
        </Link>
      ),
  );
}
