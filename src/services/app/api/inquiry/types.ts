import type { InquiryInput } from "@/lib/commerce";
export type { InquiryInput } from "@/lib/commerce";
export interface InquiryAPI {
  /** 대량 주문 문의를 남긴다. 로그인이 필요 없다. */
  create(input: InquiryInput): Promise<void>;
}
