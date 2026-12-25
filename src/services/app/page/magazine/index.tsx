"use client";
import { Suspense, useState } from "react";
import { AppScreen } from "@/lib/components/ui/app-screen";
import { Pager } from "@/lib/components/ui/pager";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { ArticleCards } from "@/services/app/_components/story-cards";
import { useArticles } from "@/services/app/state/articles";

export default function Magazine() {
  return (
    <AppScreen>
      <main className="shop-section shop-section-page">
        <h1 className="shop-page-title">굽는 법</h1>
        <Suspense fallback={<Skeleton className="h-96 w-full" />}>
          <ArticleList />
        </Suspense>
      </main>
      <ShopFooter />
    </AppScreen>
  );
}

function ArticleList() {
  const [page, setPage] = useState(1);
  const list = useArticles((s) => s.list.suspend(page));
  if (list.isError) return <p role="alert">{list.error}</p>;
  if (!list.data.items.length)
    return <p className="shop-empty">아직 올린 글이 없어요.</p>;
  return (
    <div className="space-y-16">
      <ArticleCards articles={list.data.items} all />
      <Pager page={page} totalPages={list.data.totalPages} onChange={setPage} />
    </div>
  );
}
