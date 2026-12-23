"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "@comwit/ui/icons";
import { Button } from "@/lib/components/ui/button";
import { storefrontText as text } from "@/lib/ui-text";
import type { StorefrontView } from "@/lib/storefront";

/** 배경색이 어두우면 흰 글자, 밝으면 검은 글자. */
function inkOn(color: string) {
  const [r, g, b] = [1, 3, 5].map((at) =>
    Number.parseInt(color.slice(at, at + 2), 16),
  );
  return r * 0.299 + g * 0.587 + b * 0.114 < 140 ? "#ffffff" : "#17201b";
}

export function BannerRail({
  banners,
}: {
  banners: StorefrontView["banners"];
}) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const current = Math.min(index, banners.length - 1);
  function step(direction: number) {
    const el = rail.current;
    if (!el?.clientWidth) return;
    const next = (current + direction + banners.length) % banners.length;
    el.scrollTo({
      left: next * el.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <section aria-label={text.banners} className="relative">
      <div
        className="shop-banners"
        ref={rail}
        onScroll={(event) => {
          const el = event.currentTarget;
          if (el.clientWidth)
            setIndex(Math.max(0, Math.round(el.scrollLeft / el.clientWidth)));
        }}
      >
        {banners.map((banner, i) => (
          <Link
            key={banner.image.url + i}
            href={banner.href}
            className="shop-banner"
            data-copy={banner.title ? "" : undefined}
            style={
              banner.color
                ? { background: banner.color, color: inkOn(banner.color) }
                : undefined
            }
          >
            <img
              src={banner.image.url}
              width={banner.image.width}
              height={banner.image.height}
              alt={banner.alt}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
            />
            {banner.title && (
              <div className="shop-banner-copy">
                <div className="shop-wrap flex flex-col items-start gap-7">
                  <strong>{banner.title}</strong>
                  <span>보러 가기</span>
                </div>
              </div>
            )}
          </Link>
        ))}
      </div>
      {banners.length > 1 && (
        <div className="shop-banner-steps shop-wrap">
          <div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={text.previousBanner}
              onClick={() => step(-1)}
            >
              <ChevronLeftIcon />
            </Button>
            <span aria-live="polite" className="tabular-nums">
              {current + 1} / {banners.length}
            </span>
            <Button
              variant="ghost"
              size="icon"
              aria-label={text.nextBanner}
              onClick={() => step(1)}
            >
              <ChevronRightIcon />
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
