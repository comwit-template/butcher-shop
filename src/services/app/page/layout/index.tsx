import { connection } from "next/server";
import { sampleShop } from "@/lib/shop-mode";
import { user } from "@/services/app/api/user";
import { AppLayoutClient } from "./client";

/**
 * Await basic user data below the parent App Router Suspense(fallback=null).
 * Read the installed shop authentication session through getMe.
 * Load separate member/business tables lazily through separate queries, without awaiting them here.
 */
export async function AppLayout({ children }: { children: React.ReactNode }) {
  // 견본에는 세션이 없어 화면이 빌드 때 굳는데, 그러면 본문이 빠진 HTML 이 나간다. 늘 요청 때 그린다.
  if (sampleShop) await connection();
  // 견본 상점은 DB 없이 열리므로 로그인 정보를 묻지 않는다.
  const initialUser = sampleShop ? null : await user.getMe();
  return (
    <AppLayoutClient initialUser={initialUser}>{children}</AppLayoutClient>
  );
}
