"use client";
import { useRef, useState } from "react";
import type { ProductView } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";

/** 상품 사진. 손으로 넘기고, 넓은 화면에서는 아래 작은 사진을 눌러도 된다. */
export function Gallery({ product }: { product: ProductView }) {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { images, name } = product;
  function go(to: number) {
    const el = rail.current;
    el?.scrollTo({
      left: to * el.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <div className="shop-gallery">
      <div
        ref={rail}
        className="shop-gallery-rail"
        onScroll={(event) => {
          const el = event.currentTarget;
          if (el.clientWidth)
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {images.map((image, at) => (
          <img
            key={image.url}
            src={image.url}
            width={image.width}
            height={image.height}
            alt={`${name} ${at + 1}`}
            loading={at === 0 ? "eager" : "lazy"}
          />
        ))}
      </div>
      {images.length > 1 && (
        <>
          <span className="shop-gallery-count" aria-hidden>
            {index + 1} / {images.length}
          </span>
          <div className="shop-gallery-thumbs">
            {images.map((image, at) => (
              <Button
                key={image.url}
                variant="plain"
                size="none"
                type="button"
                aria-label={`${at + 1}번째 사진 보기`}
                aria-pressed={at === index}
                onClick={() => go(at)}
              >
                <img src={image.thumb ?? image.url} alt="" loading="lazy" />
              </Button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
