"use server";
import { createAction } from "@/lib/utils";
import { requireAdmin } from "@/server/auth";
import { commerceAction } from "@/server/commerce";
import { inquiryRepository } from "@/server/repository";
import { kstCompactDateTime } from "@/lib/kst";
import {
  listFilterSchema,
  pageSchema,
  type InquiryView,
  type ListFilter,
} from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
async function _findAll(
  filter: ListFilter,
  pageable: PageRequest,
): Promise<Pageable<InquiryView>> {
  return commerceAction(async () => {
    await requireAdmin();
    const result = await inquiryRepository.findAll(
      listFilterSchema.parse(filter),
      pageSchema.parse(pageable),
    );
    return {
      ...result,
      items: result.items.map((row) => ({
        id: row.id,
        organization: row.organization,
        name: row.name,
        phone: row.phone,
        items: row.items,
        schedule: row.schedule,
        status: row.status,
        statusLabel: row.status === "new" ? "새 문의" : "답변 완료",
        createdLabel: kstCompactDateTime(row.createdAt),
      })),
    };
  });
}
export const findAll = createAction(_findAll);
