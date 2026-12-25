"use client";
import Link from "next/link";
import { useState } from "react";
import type { InquiryInput } from "@/lib/commerce";
import { shopInfo } from "@/lib/shop-info";
import { sampleShop } from "@/lib/shop-mode";
import { Alert } from "@/lib/components/ui/alert";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { TextField } from "@/lib/components/ui/text-field";
import { Textarea } from "@/lib/components/ui/textarea";
import { photo } from "@/lib/sample-shop/photos";
import { Scene } from "@/services/app/_components/scene";
import { useInquiry } from "@/services/app/state/inquiry";
import { SampleInquiries } from "./sample-inquiries";

/** 식당·단체용 대량 주문 문의. 로그인 없이 남긴다. */
export default function Inquiry() {
  const { busy, error, actions } = useInquiry((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const [sent, setSent] = useState<InquiryInput | null>(null);
  if (sent)
    return (
      <main className="shop-section shop-empty">
        <h1 className="shop-page-title">
          {sampleShop ? "문의 내용을 저장했어요" : "문의를 받았어요"}
        </h1>
        <p className="whitespace-pre-line">
          {sent.organization} · {sent.name} · {sent.phone}
          {"\n"}
          {sent.items}
        </p>
        <p>
          {sampleShop
            ? "지금은 이 브라우저에만 남고 실제로 접수되지 않아요."
            : "남겨 주신 연락처로 견적을 알려 드릴게요."}
        </p>
        <Button asChild size="lg">
          <Link href="/products">상품 둘러보기</Link>
        </Button>
      </main>
    );
  return (
    <main className="shop-section shop-section-page">
      <h1 className="shop-page-title">대량 주문 문의</h1>
      <p className="shop-inquiry-lead">
        식당, 급식, 행사처럼 많이 필요할 때 부위와 양을 적어 주세요. 썰어 드리는
        두께와 포장도 함께 맞춰 드려요.
      </p>
      <div className="shop-inquiry-photo">
        <Scene image={photo("shop-front")} />
      </div>
      <div className="shop-inquiry">
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const text = (name: string) => String(data.get(name) ?? "");
            const input = {
              organization: text("organization"),
              name: text("name"),
              phone: text("phone"),
              items: text("items"),
              schedule: text("schedule"),
            };
            if (await actions.submit(input)) {
              setSent(input);
              window.scrollTo(0, 0);
            }
          }}
        >
          <TextField label="상호나 단체 이름" required>
            <Input
              name="organization"
              autoComplete="organization"
              maxLength={60}
              required
            />
          </TextField>
          <TextField label="담당자" required>
            <Input name="name" autoComplete="name" maxLength={30} required />
          </TextField>
          <TextField label="연락처" required>
            <Input
              name="phone"
              inputMode="tel"
              autoComplete="tel"
              maxLength={20}
              required
            />
          </TextField>
          <TextField label="필요한 고기와 양" required>
            <Textarea
              name="items"
              rows={5}
              maxLength={1000}
              placeholder="예: 삼겹살 1.5cm 20kg, 한우 국거리 10kg"
              required
            />
          </TextField>
          <TextField label="받고 싶은 날">
            <Input
              name="schedule"
              maxLength={60}
              placeholder="예: 매주 화요일 오전"
            />
          </TextField>
          {error && <Alert tone="destructive">{error}</Alert>}
          <p className="text-soft-foreground">
            {sampleShop
              ? "지금은 이 브라우저에만 남고 실제로 접수되지 않아요."
              : "이름과 연락처는 문의에 답할 때만 써요."}
          </p>
          <Button type="submit" size="lg" disabled={busy}>
            문의 남기기
          </Button>
        </form>
        <aside className="shop-summary" aria-label="전화와 메일 문의">
          <p>매주 같은 요일에 받는 정기 주문도 이 양식으로 남겨 주세요.</p>
          <p className="whitespace-pre-line">
            {[shopInfo.hours, shopInfo.phone, shopInfo.email]
              .filter(Boolean)
              .join("\n")}
          </p>
        </aside>
      </div>
      {sampleShop && <SampleInquiries />}
    </main>
  );
}
