import { model, query, keepPreviousData } from "@comwit/state";
import { adminInquiries as api } from "@/services/admin/api/inquiries";
import { emptyPage, type InquiryView } from "@/lib/commerce";
import type { Pageable } from "@/server/repository/types";
import type { DomainState, ListArgs } from "./types";
export const domain = model<DomainState>({
  list: query<Pageable<InquiryView>, ListArgs>({
    initialData: emptyPage<InquiryView>(),
    queryFn: (arg) => api.findAll(arg.filter, arg.pageable),
    placeholderData: keepPreviousData,
  }),
  filter: { search: "", status: "" },
  page: 1,
  isSaving: false,
  error: null,
});
