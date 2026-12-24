import type { InquiryStatus, InquiryView, ListFilter } from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
export interface AdminInquiriesAPI {
  findAll(
    filter: ListFilter,
    pageable: PageRequest,
  ): Promise<Pageable<InquiryView>>;
  setStatus(id: string, status: InquiryStatus): Promise<void>;
}
