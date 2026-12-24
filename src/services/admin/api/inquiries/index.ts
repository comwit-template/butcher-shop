import { resolveActions } from "@/lib/utils";
export * from "./types";
import { findAll } from "./actions/find-all";
import { setStatus } from "./actions/set-status";
export const adminInquiries = resolveActions({ findAll, setStatus });
