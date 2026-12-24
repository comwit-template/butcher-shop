import type { InquiryAPI } from "@/services/app/api/inquiry";
import { inquiry as sample } from "../../fixtures";
import { mockApi } from "../runtime";
export const inquiry = {
  create: mockApi<InquiryAPI["create"]>((db, input) => {
    db.inquiries.unshift({
      ...sample,
      ...input,
      id: `story-inquiry-${db.inquiries.length + 1}`,
    });
  }),
} satisfies InquiryAPI;
