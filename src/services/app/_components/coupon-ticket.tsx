"use client";
import { Button } from "@/lib/components/ui/button";
import type { CouponView } from "@/lib/commerce";
import { sampleShop } from "@/lib/shop-mode";
import { useCoupons } from "@/services/app/state/coupons";

/** 쿠폰 한 장과 받기 단추. */
export function CouponTicket({ coupon }: { coupon: CouponView }) {
  const { busy, actions, mine } = useCoupons((s) => ({
    busy: s.isSaving,
    actions: s.actions,
    // 견본에서 받은 쿠폰은 이 브라우저에만 있어서 서버가 그린 화면은 모른다. 받은 목록을 보고 맞춘다.
    mine: sampleShop ? s.mine.load().data : [],
  }));
  const claimed = mine.some((claim) => claim.id === coupon.id);
  return (
    <div className="shop-ticket">
      <CouponText coupon={coupon} />
      <Button
        disabled={busy || claimed || !coupon.claimable}
        onClick={() => void actions.claim({ couponId: coupon.id })}
      >
        {claimed ? "받았어요" : coupon.stateLabel}
      </Button>
    </div>
  );
}

export function CouponText({
  coupon,
}: {
  coupon: Pick<
    CouponView,
    "name" | "benefitLabel" | "conditionLabel" | "periodLabel"
  >;
}) {
  return (
    <div>
      <strong>{coupon.benefitLabel}</strong>
      <p>{coupon.name}</p>
      <small>
        {coupon.conditionLabel} · {coupon.periodLabel}
      </small>
    </div>
  );
}
