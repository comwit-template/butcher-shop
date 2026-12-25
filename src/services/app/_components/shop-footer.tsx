"use client";
import { Fragment } from "react";
import Link from "next/link";
import { Wordmark } from "@/lib/components/brand-mark";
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
          <Link href="/account">주문 내역</Link>
          <Link href="/inquiry">식당·단체 대량 주문</Link>
        </nav>
        <dl>
          {details.map(([name, value]) => (
            <Fragment key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </Fragment>
          ))}
        </dl>
      </div>
    </footer>
  );
}
