"use server";
import { createAction } from "@/lib/utils";
import { commerceAction } from "@/server/commerce";
import { inquiryRepository } from "@/server/repository";
import { inquirySchema, type InquiryInput } from "@/lib/commerce";
async function _create(input: InquiryInput): Promise<void> {
  return commerceAction(() =>
    inquiryRepository.create(inquirySchema.parse(input)),
  );
}
export const create = createAction(_create);
