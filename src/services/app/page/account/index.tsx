"use client";
import Link from "next/link";
import { sampleShop } from "@/lib/shop-mode";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { SampleAccount } from "./sample-account";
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
        <h1 className="shop-page-title">
          {sampleShop ? "주문 내역" : "내 계정"}
        </h1>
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
      </main>
      <ShopFooter />
    </AppScreen>
  );
}
