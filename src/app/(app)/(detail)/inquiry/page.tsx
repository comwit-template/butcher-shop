import type { Metadata } from "next";
import { DetailScreen } from "@/lib/components/ui/app-screen";
import Inquiry from "@/services/app/page/inquiry";

export const metadata: Metadata = {
  title: "대량 주문 문의",
  description: "식당, 급식, 행사에 필요한 고기를 부위와 양에 맞춰 문의하세요.",
};

export default function Page() {
  return (
    <DetailScreen fallback="/" title="대량 주문 문의">
      <Inquiry />
    </DetailScreen>
  );
}
