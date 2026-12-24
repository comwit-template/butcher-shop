import { action } from "@comwit/state";
import { adminInquiries as api } from "@/services/admin/api/inquiries";
import { mutate } from "@/lib/commerce-state";
import type { InquiryStatus, ListFilter } from "@/lib/commerce";
import type { DomainActions } from "../types";
import { domain } from "../model";
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    setFilter(filter: Partial<ListFilter>) {
      this.model.filter = { ...this.model.filter, ...filter };
      this.model.page = 1;
    }
    setPage(page: number) {
      this.model.page = page;
    }
    async refresh() {
      await this.model.list.refetch();
    }
    async setStatus(id: string, status: InquiryStatus) {
      await mutate(
        this.model,
        async () => {
          await api.setStatus(id, status);
          await this.refresh();
        },
        status === "done"
          ? "답변 완료로 바꿨습니다."
          : "새 문의로 되돌렸습니다.",
      );
    }
  }
  return new ManageActions();
});
