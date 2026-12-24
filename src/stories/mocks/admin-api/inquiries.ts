import type { AdminInquiriesAPI } from "@/services/admin/api/inquiries";
import { findItem, list, mockApi } from "../runtime";
export const adminInquiries = {
  findAll: mockApi<AdminInquiriesAPI["findAll"]>((db, filter, page) =>
    list(db.inquiries, filter, page),
  ),
  setStatus: mockApi<AdminInquiriesAPI["setStatus"]>((db, id, status) => {
    Object.assign(findItem(db.inquiries, id), {
      status,
      statusLabel: status === "new" ? "새 문의" : "답변 완료",
    });
  }),
} satisfies AdminInquiriesAPI;
