"use client";
import { useAdminInquiries } from "@/services/admin/state/inquiries";
import { InquiriesSection } from "./inquiries-section";
export default function InquiriesPage() {
  const inquiries = useAdminInquiries((s) => ({
    list: s.list.load({
      filter: s.filter,
      pageable: { page: s.page, limit: 20 },
    }),
    filter: s.filter,
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  return (
    <InquiriesSection
      query={inquiries.list}
      filter={inquiries.filter}
      busy={inquiries.busy}
      error={inquiries.error}
      onFilter={inquiries.actions.setFilter}
      onPage={inquiries.actions.setPage}
      onRefresh={() => void inquiries.actions.refresh()}
      onStatus={(id, status) => void inquiries.actions.setStatus(id, status)}
    />
  );
}
