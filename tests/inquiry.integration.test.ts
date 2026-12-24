import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createClient, type Client } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";
import type { Database } from "@/server/db";
import * as schema from "@/server/db/schema";

const context = vi.hoisted(() => ({
  db: null as Database | null,
  admin: true,
}));
vi.mock("@/server/db", () => ({ getDb: async () => context.db! }));
vi.mock("@/server/auth", () => ({
  requireAdmin: async () => {
    if (!context.admin) throw new Error("Unauthorized");
    return { id: "admin" };
  },
}));
vi.mock("@/lib/utils", () => ({ createAction: (fn: unknown) => fn }));
vi.mock("@/server/commerce", () => ({
  commerceAction: (work: () => unknown) => work(),
}));
import { create } from "@/services/app/api/inquiry/actions/create";
import { findAll } from "@/services/admin/api/inquiries/actions/find-all";
import { setStatus } from "@/services/admin/api/inquiries/actions/set-status";

const input = {
  organization: "예시식당",
  name: "홍길동",
  phone: "000-0000-0000",
  items: "삼겹살 20kg",
  schedule: "화요일",
};
const list = (filter = {}) =>
  findAll({ search: "", status: "", ...filter }, { page: 1, limit: 20 });
let dir: string;
let client: Client;
beforeEach(async () => {
  dir = mkdtempSync(join(tmpdir(), "shop-inquiry-test-"));
  client = createClient({ url: `file:${join(dir, "db.sqlite")}` });
  context.db = drizzle(client, { schema }) as unknown as Database;
  context.admin = true;
  await migrate(context.db, { migrationsFolder: "./migrations" });
});
afterEach(() => {
  client.close();
  rmSync(dir, { recursive: true, force: true });
});

it("lets a visitor leave an inquiry that the admin finds and closes", async () => {
  await create(input);
  const [saved] = (await list({ search: "000-0000" })).items;
  expect(saved).toMatchObject({
    ...input,
    phone: "00000000000",
    statusLabel: "새 문의",
  });
  await setStatus(saved.id, "done");
  expect((await list({ status: "new" })).total).toBe(0);
  expect((await list({ status: "done" })).items[0].statusLabel).toBe(
    "답변 완료",
  );
});

it("rejects incomplete input and more than three inquiries from one phone", async () => {
  await expect(create({ ...input, items: " " })).rejects.toThrow();
  await expect(create({ ...input, phone: "전화" })).rejects.toThrow();
  for (let i = 0; i < 3; i++) await create(input);
  await expect(create({ ...input, phone: "00000000000" })).rejects.toThrow(
    "10분 뒤",
  );
  await create({ ...input, phone: "00000000001" });
  expect((await list()).total).toBe(4);
});

it("hides inquiries from anyone but an admin", async () => {
  await create(input);
  const [saved] = (await list()).items;
  context.admin = false;
  await expect(list()).rejects.toThrow("Unauthorized");
  await expect(setStatus(saved.id, "done")).rejects.toThrow("Unauthorized");
});
