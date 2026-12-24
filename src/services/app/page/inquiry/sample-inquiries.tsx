"use client";
import { useSyncExternalStore } from "react";
import { sampleInquiries } from "@/lib/sample-shop";

const subscribe = () => () => {};

/** 이 브라우저에 남은 견본 문의. */
export function SampleInquiries() {
  // 서버와 첫 화면을 맞춘 다음 브라우저에 저장된 문의를 읽는다.
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const saved = ready ? sampleInquiries.findAll() : [];
  if (!saved.length) return null;
  return (
    <section className="mt-14">
      <h2 className="mb-4 text-[19px] font-semibold">
        이 브라우저에 남은 문의
      </h2>
      <ul className="shop-cart-list">
        {saved.map((item, index) => (
          <li key={index}>
            <div>
              <p className="text-muted-foreground">
                {[item.organization, item.schedule].filter(Boolean).join(" · ")}
              </p>
              <p className="whitespace-pre-line">{item.items}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
