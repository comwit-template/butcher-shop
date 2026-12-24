import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import localFont from "next/font/local";
import "@fontsource/black-han-sans/400.css";
import "@fontsource/do-hyeon/400.css";
import "./globals.css";
// Client Component SSR의 `.suspend()` queryFn이 Server Function을 같은 요청 scope로 실행하게 한다.
import "@/lib/server-action/ssr-bridge";
import { PWA_CONFIG } from "@/lib/pwa";
import { config } from "@/server/config";
import { RootLayout } from "@/lib/layout";
import { ReactGrabInit } from "@/lib/components/react-grab-init";
import { SandboxBridge } from "@/lib/components/sandbox-bridge";
import { ServiceWorkerRegister } from "@/lib/components/service-worker-register";

const pretendard = localFont({
  src: "./fonts/PretendardVariable.woff2",
  display: "swap",
  weight: "45 920",
  variable: "--font-pretendard",
});

// Set maximum execution time for server actions and routes (5 minutes)
export const maxDuration = 300;

// Viewport settings - prevent zoom on mobile input focus
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

/**
 * SEO & Open Graph Metadata
 *
 * 가게 이름은 `src/lib/shop-info.ts`, 소개는 `src/lib/pwa/config.ts` 에서 바꾼다.
 * metadataBase와 서비스별 값은 SEO 설정 단계에서 추가합니다. 기본 메타데이터는
 * Cache Components가 정적 App Shell에 포함할 수 있도록 요청 데이터에 의존하지 않습니다.
 */
export const metadata: Metadata = {
  title: {
    default: `${PWA_CONFIG.name} | 한우·한돈 직접 판매`,
    template: `%s | ${PWA_CONFIG.name}`,
  },
  description: PWA_CONFIG.description,
  manifest: "/manifest.webmanifest",
  metadataBase: config.SITE_URL ? new URL(config.SITE_URL) : undefined,

  // Open Graph metadata for social sharing
  openGraph: {
    type: "website",
    locale: "ko_KR",
    title: PWA_CONFIG.name,
    description: PWA_CONFIG.description,
    siteName: PWA_CONFIG.name,
    images: [{ url: "/og.png", width: 1200, height: 630 }],
  },

  // Twitter Card metadata
  twitter: {
    card: "summary_large_image",
    title: PWA_CONFIG.name,
    description: PWA_CONFIG.description,
  },

  // Additional metadata
  robots: {
    index: true,
    follow: true,
  },
};

export default function Layout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // 폰트 변수는 <html>에 둔다. :root 의 --font-sans/--display-font 가 이 변수를 읽어야 제목·본문 서체가 적용된다.
    // 서체는 로컬 파일만 쓴다(next/font/google 은 빌드·dev 에서 네트워크를 타서 타임아웃이 난다).
    <html lang="ko" className={pretendard.variable}>
      <body className="antialiased">
        <RootLayout>
          {/* 전역 동적 경계 — 서비스 레이아웃·페이지가 요청 시점 데이터를 읽어도 정적 셸이 깨지지 않게 한다. */}
          <Suspense fallback={null}>{children}</Suspense>
        </RootLayout>
        <ReactGrabInit />
        <SandboxBridge />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
