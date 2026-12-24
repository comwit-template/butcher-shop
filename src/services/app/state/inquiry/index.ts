"use client";
export * from "./types";
import { create } from "@comwit/state";
import { domain } from "./model";
import { manageActions } from "./actions/manage";
import type { InquiryState, InquiryActions } from "./types";
export const useInquiry = create<InquiryState, InquiryActions>(domain, {
  actions: [manageActions],
});
