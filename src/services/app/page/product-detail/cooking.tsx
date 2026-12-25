"use client";
import { useState } from "react";
import type { Cooking } from "@/lib/product-text";
import { Button } from "@/lib/components/ui/button";

/** 두께를 누르면 불 세기와 시간이 바뀐다. 두께가 없는 상품은 순서만 나온다. */
export function CookingGuide({
  guides,
  first,
}: {
  guides: Cooking[];
  /** 먼저 골라져 있는 두께. */
  first: string | null;
}) {
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      guides.findIndex((guide) => guide.thickness === first),
    ),
  );
  const guide = guides[index] ?? guides[0];
  const timed = guide.steps.some((step) => step.label === "앞면");
  return (
    <>
      {guides.length > 1 && (
        <div className="shop-choices" role="group" aria-label="두께">
          {guides.map((item, at) => (
            <Button
              key={item.thickness ?? at}
              variant="plain"
              size="none"
              type="button"
              className="shop-choice"
              aria-pressed={at === index}
              onClick={() => setIndex(at)}
            >
              {item.thickness}
            </Button>
          ))}
        </div>
      )}
      <ol
        className="shop-cooking"
        data-timed={timed || undefined}
        aria-live="polite"
      >
        {guide.steps.map((step) => (
          <li key={step.label}>
            <span>{step.label}</span>
            <strong>{step.value}</strong>
          </li>
        ))}
      </ol>
      {timed && (
        <p className="shop-note">
          불과 팬에 따라 시간이 달라요. 처음 굽는 한 점을 잘라 보고 맞춰 주세요.
        </p>
      )}
    </>
  );
}
