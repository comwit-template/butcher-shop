"use client";
import { shopInfo } from "@/lib/shop-info";

export function ShopFooter() {
  return (
    <footer className="shop-footer">
      <div className="shop-wrap">
        <p>
          {shopInfo.company} · 대표 {shopInfo.owner}
          <br />
          사업자등록번호 {shopInfo.businessNumber} · 통신판매업{" "}
          {shopInfo.mailOrderNumber}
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
