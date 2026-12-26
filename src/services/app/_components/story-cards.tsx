"use client";
import Link from "next/link";
import type { ArticleCard, EventCard } from "@/lib/content";
import { Scene } from "./scene";

export function EventCards({ events }: { events: EventCard[] }) {
  return (
    <ul className="shop-events">
      {events.map((event) => (
        <li key={event.slug} data-ended={event.phase === "ended" || undefined}>
          <Link href={"/events/" + event.slug}>
            <Scene image={event.image} />
            <small>
              {event.phase === "ended"
                ? `${event.phaseLabel} · ${event.periodLabel}`
                : event.periodLabel}
            </small>
            <h3>{event.title}</h3>
            {event.summary && <p>{event.summary}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** 큰 것 하나와 작은 것들. `all` 은 목록 화면에서 작은 글을 오른쪽에 줄로 놓는다. */
export function ArticleCards({
  articles,
  all = false,
}: {
  articles: ArticleCard[];
  all?: boolean;
}) {
  return (
    <ul className="shop-guides" data-all={all || undefined}>
      {articles.map((article) => (
        <li key={article.slug}>
          <Link href={"/magazine/" + article.slug}>
            <Scene image={article.image} />
            <div>
              <h3>{article.title}</h3>
              {article.summary && <p>{article.summary}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
