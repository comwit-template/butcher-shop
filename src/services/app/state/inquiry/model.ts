import { model } from "@comwit/state";
import type { InquiryState } from "./types";
export const domain = model<InquiryState>({ isSaving: false, error: null });
