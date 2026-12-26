"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/lib/components/ui/button";
import { keepPreviousKey } from "@/lib/state";
import {
  ContentBody,
  ContentBodyBones,
} from "@/services/app/_components/content-body";
import { CouponTicket } from "@/services/app/_components/coupon-ticket";
import { Scene } from "@/services/app/_components/scene";
import { ShopFooter } from "@/services/app/_components/shop-footer";
import { useEvents } from "@/services/app/state/events";

export function EventDetailRoute() {
  const { slug } = useParams<{ slug?: string }>();
  return <EventDetail slug={slug} />;
}

export default function EventDetail({ slug }: { slug: string | undefined }) {
  const detail = useEvents((s) => s.detail.suspend(slug ?? keepPreviousKey));
  const event = detail.data;
  if (slug == null && !event && !detail.isSuccess) return null;
  if (!event)
    return (
      <main className="shop-section shop-empty">
        <p>찾는 기획전이 없어요.</p>
        <Button asChild variant="outline">
          <Link href="/events">기획전 모두 보기</Link>
        </Button>
      </main>
    );
  return (
    <>
      <main className="shop-article" aria-busy={detail.isPartial}>
        <Scene
          image={event.image}
          mobile={event.mobileImage ?? undefined}
          eager
        />
        <header>
          <small>
            {event.phase === "ended"
              ? `끝난 기획전 · ${event.periodLabel}`
              : event.periodLabel}
          </small>
          <h1>{event.title}</h1>
          {event.summary && <p>{event.summary}</p>}
        </header>
        {event.coupon && <CouponTicket coupon={event.coupon} />}
        {event.body ? (
          <ContentBody blocks={event.body} />
        ) : (
          <ContentBodyBones />
        )}
      </main>
      <ShopFooter />
    </>
  );
}
