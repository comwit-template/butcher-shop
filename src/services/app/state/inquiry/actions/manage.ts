import { action } from "@comwit/state";
import { inquiry as liveInquiry } from "@/services/app/api/inquiry";
import { sampleInquiry } from "@/lib/sample-shop";
import { sampleShop } from "@/lib/shop-mode";
import { inquirySchema, type InquiryInput } from "@/lib/commerce";
import { domain } from "../model";
import type { InquiryActions } from "../types";
const api = sampleShop ? sampleInquiry : liveInquiry;
export const manageActions = action<InquiryActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    async submit(input: InquiryInput) {
      if (this.model.isSaving) return false;
      const parsed = inquirySchema.safeParse(input);
      if (!parsed.success) {
        this.model.error = parsed.error.issues[0].message;
        return false;
      }
      this.model.isSaving = true;
      this.model.error = null;
      try {
        await api.create(parsed.data);
        return true;
      } catch (error) {
        this.model.error =
          error instanceof Error ? error.message : "문의를 보내지 못했어요.";
        return false;
      } finally {
        this.model.isSaving = false;
      }
    }
  }
  return new ManageActions();
});
