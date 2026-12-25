"use client";
import { Suspense, useState } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Pager } from "@/lib/components/ui/pager";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { EventCards } from "@/services/app/_components/story-cards";
import { useEvents } from "@/services/app/state/events";

export default function Events() {
  return (
    <AppScreen>
      <main className="shop-section shop-section-page">
        <h1 className="shop-page-title">기획전</h1>
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <EventList />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

function EventList() {
  const [page, setPage] = useState(1);
  const list = useEvents((s) => s.list.suspend(page));
  if (list.isError) return <p role="alert">{list.error}</p>;
  const { items, totalPages } = list.data;
  if (!items.length)
    return <p className="shop-empty">지금 진행하는 기획전가 없어요.</p>;
  // 서버가 진행 중인 것을 먼저 준다. 화면은 받은 순서대로 두 묶음으로 나눠 그린다.
  const open = items.filter((event) => event.phase !== "ended");
  const ended = items.filter((event) => event.phase === "ended");
  return (
    <div className="space-y-16">
      {open.length > 0 && <EventCards events={open} />}
      {ended.length > 0 && (
        <section>
          <div className="shop-section-head">
            <h2>끝난 기획전</h2>
          </div>
          <EventCards events={ended} />
        </section>
      )}
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
