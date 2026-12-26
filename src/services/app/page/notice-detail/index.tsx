"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/lib/components/ui/button";
import { MarkdownViewer } from "@/lib/components/ui/markdown-viewer";
import { keepPreviousKey } from "@/lib/state";
import { useNotices } from "@/services/app/state/notices";

export function NoticeDetailRoute() {
  const { id } = useParams<{ id?: string }>();
  return <NoticeDetail id={id} />;
}

export default function NoticeDetail({ id }: { id: string | undefined }) {
  const detail = useNotices((s) => s.detail.suspend(id ?? keepPreviousKey));
  const notice = detail.data;
  if (id == null && !notice && !detail.isSuccess) return null;
  if (!notice)
    return (
      <main className="shop-section shop-empty">
        <p>찾는 공지가 없어요.</p>
        <Button asChild variant="outline">
          <Link href="/notices">공지 모두 보기</Link>
        </Button>
      </main>
    );
  return (
    <main className="shop-narrow" aria-busy={detail.isPartial}>
      <div>
        <h1 className="shop-page-title">{notice.title}</h1>
        <p className="shop-card-note">{notice.dateLabel}</p>
      </div>
      <MarkdownViewer value={notice.content} className="shop-prose" />
    </main>
  );
}
