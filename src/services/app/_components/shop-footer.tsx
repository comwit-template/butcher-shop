"use client";
import Link from "next/link";
import { Button } from "@/lib/components/ui/button";
import { shopInfo } from "@/lib/shop-info";

export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <div className="shop-wrap shop-bulk">
        <p>식당이나 단체에서 쓰실 고기는 양에 맞춰 견적을 드려요.</p>
        <Button asChild variant="outline">
          <Link href="/inquiry">대량 주문 문의</Link>
        </Button>
      </div>
      <div className="shop-wrap">
        <p>
          {shopInfo.company} · 대표 {shopInfo.owner}
          <br />
          사업자등록번호 {shopInfo.businessNumber} · 통신판매업{" "}
          {shopInfo.mailOrderNumber}
          <br />
          축산물판매업 신고번호 {shopInfo.livestockSalesNumber}
          <br />
          {shopInfo.address} · {shopInfo.email}
        </p>
        <p>
          고객센터
          <br />
          <strong>{shopInfo.phone}</strong>
          <br />
          {shopInfo.hours}
        </p>
      </div>
    </footer>
  );
}
