"use server";
import { createAction } from "@/lib/utils";
import { requireAdmin } from "@/server/auth";
import { commerceAction } from "@/server/commerce";
import { inquiryRepository } from "@/server/repository";
import {
  entityId,
  inquiryStatusSchema,
  type InquiryStatus,
} from "@/lib/commerce";
async function _setStatus(id: string, status: InquiryStatus): Promise<void> {
  return commerceAction(async () => {
    const actor = await requireAdmin();
    await inquiryRepository.setStatus(
      entityId.parse(id),
      inquiryStatusSchema.parse(status),
      actor.id,
    );
  });
}
export const setStatus = createAction(_setStatus);
