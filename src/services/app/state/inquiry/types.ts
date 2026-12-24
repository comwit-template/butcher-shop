import type { InquiryInput } from "@/lib/commerce";
export type InquiryState = { isSaving: boolean; error: string | null };
export type InquiryActions = {
  /** 저장되면 true. 실패하면 error 에 이유가 남는다. */
  submit(input: InquiryInput): Promise<boolean>;
};
