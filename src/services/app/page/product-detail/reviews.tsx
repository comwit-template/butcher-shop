"use client";
import { useState } from "react";
import { Button } from "@/lib/components/ui/button";
import { Pager } from "@/lib/components/ui/pager";
import { everyReview, reviewFilters } from "@/lib/content";
import { ReviewText, Stars } from "@/services/app/_components/review-cards";
import { useReviews } from "@/services/app/state/reviews";

/** 이 상품을 산 손님의 리뷰. 사진과 업종 항목으로 걸러 본다. */
export function Reviews({ productId }: { productId: string }) {
  const [filter, setFilter] = useState(everyReview);
  const [page, setPage] = useState(1);
  const reviews = useReviews((s) => ({
    summary: s.summary.load(productId),
    list: s.list.load({ productId, filter, page }),
  }));
  const { list, summary } = reviews;
  const narrow = (change: Partial<typeof filter>) => {
    setFilter({ ...filter, ...change });
    setPage(1);
  };
  if (!summary.data)
    return summary.isError ? (
      <section className="shop-section" aria-label="리뷰">
        <p role="alert">리뷰를 불러오지 못했어요.</p>
      </section>
    ) : null;
  const { total, average, averageLabel, photos } = summary.data;
  if (!total)
    return (
      <section className="shop-section" aria-label="리뷰">
        <div className="shop-section-head">
          <h2>리뷰</h2>
        </div>
        <p>첫 리뷰를 기다려요.</p>
        <p className="shop-card-note">
          고기를 받은 뒤 주문 상세에서 두께와 굽기를 함께 남길 수 있어요.
        </p>
      </section>
    );
  return (
    <section className="shop-section" aria-label="리뷰">
      <div className="shop-review-head">
        <h2>리뷰 {total.toLocaleString("ko-KR")}</h2>
        <Stars rating={Math.round(average)} />
        <b>{averageLabel}</b>
      </div>
      <div className="shop-review-filter">
        <div>
          <Button
            variant="plain"
            size="none"
            aria-pressed={!filter.photoOnly && !filter.field}
            onClick={() => narrow(everyReview())}
          >
            전체
          </Button>
          {photos > 0 && (
            <Button
              variant="plain"
              size="none"
              aria-pressed={filter.photoOnly}
              onClick={() => narrow({ photoOnly: !filter.photoOnly })}
            >
              사진 {photos}
            </Button>
          )}
          {reviewFilters.flatMap(({ name, values }) =>
            values.map((value) => {
              const on = filter.field === name && filter.value === value;
              return (
                <Button
                  key={name + value}
                  variant="plain"
                  size="none"
                  aria-pressed={on}
                  onClick={() =>
                    narrow(
                      on ? { field: "", value: "" } : { field: name, value },
                    )
                  }
                >
                  {name} {value}
                </Button>
              );
            }),
          )}
        </div>
      </div>
      {list.data.items.length ? (
        <ul className="shop-reviews" aria-busy={list.isFetching}>
          {list.data.items.map((review) => (
            <li key={review.id}>
              <ReviewText review={review} />
              <small>{review.dateLabel}</small>
              {review.reply && (
                <p className="shop-reply">
                  <b>가게 답글</b>
                  {review.reply}
                </p>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="shop-empty">
          {list.isLoading ? "불러오는 중…" : "고른 조건에 맞는 리뷰가 없어요."}
        </p>
      )}
      <Pager page={page} totalPages={list.data.totalPages} onChange={setPage} />
    </section>
  );
}
