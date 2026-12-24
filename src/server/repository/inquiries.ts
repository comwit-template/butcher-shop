import "server-only";
import { and, count, desc, eq, gte, isNull, like, or } from "drizzle-orm";
import { getDb } from "@/server/db";
import { inquiries } from "@/server/db/schema";
import type { InquiryInput, InquiryStatus, ListFilter } from "@/lib/commerce";
import { atomic } from "./atomic";
import {
  audit,
  ensure,
  offset,
  paginate,
  stamp,
  updated,
} from "./commerce-support";
import { uuid } from "./id";
import type { PageRequest } from "./types";

// 로그인 없이 쓰는 창구라 한꺼번에 밀려드는 문의를 막는다.
const WINDOW_MS = 10 * 60_000;
const MAX_PER_PHONE = 3;
const MAX_TOTAL = 50;

export async function create(input: InquiryInput) {
  const phone = input.phone.replace(/[^0-9+]/g, "");
  await atomic(async (db, add) => {
    const recent = gte(inquiries.createdAt, new Date(Date.now() - WINDOW_MS));
    const [mine] = await db
      .select({ value: count() })
      .from(inquiries)
      .where(and(eq(inquiries.phone, phone), recent));
    const [all] = await db
      .select({ value: count() })
      .from(inquiries)
      .where(recent);
    ensure(
      mine.value < MAX_PER_PHONE && all.value < MAX_TOTAL,
      "문의가 많이 들어와 잠시 멈췄어요. 10분 뒤에 다시 보내거나 전화해 주세요.",
    );
    add(
      db.insert(inquiries).values({ id: uuid(), ...input, phone, ...stamp() }),
    );
  });
}

export async function findAll(filter: ListFilter, pageable: PageRequest) {
  const db = await getDb();
  const digits = filter.search.replace(/[^0-9]/g, "");
  const where = and(
    isNull(inquiries.deletedAt),
    filter.status
      ? eq(inquiries.status, filter.status as InquiryStatus)
      : undefined,
    filter.search
      ? or(
          like(inquiries.organization, `%${filter.search}%`),
          like(inquiries.name, `%${filter.search}%`),
          digits ? like(inquiries.phone, `%${digits}%`) : undefined,
        )
      : undefined,
  );
  const rows = await db
    .select()
    .from(inquiries)
    .where(where)
    .orderBy(desc(inquiries.createdAt), desc(inquiries.id))
    .limit(pageable.limit)
    .offset(offset(pageable));
  const [total] = await db
    .select({ value: count() })
    .from(inquiries)
    .where(where);
  return paginate(rows, total.value, pageable);
}

export async function setStatus(
  id: string,
  status: InquiryStatus,
  actorId: string,
) {
  await atomic(async (db, add) => {
    const [row] = await db
      .select()
      .from(inquiries)
      .where(and(eq(inquiries.id, id), isNull(inquiries.deletedAt)));
    ensure(row, "문의를 찾을 수 없습니다.", "NOT_FOUND");
    if (row.status === status) return;
    add(
      db
        .update(inquiries)
        .set({ status, ...updated() })
        .where(eq(inquiries.id, id)),
    );
    add(audit(db, actorId, "inquiry.status", id, { status }));
  });
}
