"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/lib/components/ui/button";
import { keepPreviousKey } from "@/lib/state";
import {
  ContentBody,
  ContentBodyBones,
} from "@/services/app/_components/content-body";
import { Scene } from "@/services/app/_components/scene";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useArticles } from "@/services/app/state/articles";

export function ArticleDetailRoute() {
  const { slug } = useParams<{ slug?: string }>();
  return <ArticleDetail slug={slug} />;
}

export default function ArticleDetail({ slug }: { slug: string | undefined }) {
  const detail = useArticles((s) => s.detail.suspend(slug ?? keepPreviousKey));
  const article = detail.data;
  if (slug == null && !article && !detail.isSuccess) return null;
  if (!article)
    return (
      <main className="shop-section shop-empty">
        <p>찾는 글이 없어요.</p>
        <Button asChild variant="outline">
          <Link href="/magazine">굽는 법 모두 보기</Link>
        </Button>
      </main>
    );
  return (
    <>
      <main className="shop-article" data-read aria-busy={detail.isPartial}>
        <header>
          <small>굽는 법 · {article.dateLabel}</small>
          <h1>{article.title}</h1>
          {article.summary && <p>{article.summary}</p>}
        </header>
        <Scene image={article.image} eager />
        {article.body ? (
          <ContentBody blocks={article.body} />
        ) : (
          <ContentBodyBones />
        )}
      </main>
      <ShopFooter />
    </>
  );
}
