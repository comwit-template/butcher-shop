"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

/** 머리글 위 한 줄. 여러 개면 차례로 바뀐다. 보여 줄 것이 없으면 자리도 없다. */
export function AnnouncementBar({
  items,
}: {
  items: { text: string; href: string }[];
}) {
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (count < 2 || paused) return;
    const timer = window.setInterval(
      () => setIndex((current) => (current + 1) % count),
      5000,
    );
    return () => window.clearInterval(timer);
  }, [count, paused]);
  if (!count) return null;
  const { text, href } = items[index % count];
  return (
    <aside
      className="shop-notice"
      aria-label="안내"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {href ? <Link href={href}>{text}</Link> : <span>{text}</span>}
    </aside>
  );
}
