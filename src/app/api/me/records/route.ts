import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkMutation,
  errorJson,
  firstError,
  json,
  readBody,
  requireUser,
} from "@/lib/server/api";
import { ensureMigrated, sql } from "@/lib/server/db";
import { parseRecordValue, recordId, recordKinds } from "@/lib/storage/records";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const recordSchema = z.object({
  kind: z.enum(recordKinds),
  name: recordId.or(z.string().regex(/^\d+$/)).or(z.string().min(1).max(120)),
  value: z.unknown(),
});

export async function PUT(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = recordSchema.safeParse(await readBody(request));
  if (!parsed.success) return errorJson(firstError(parsed.error), 400);
  const { kind, name } = parsed.data;
  let value: unknown;
  try {
    value = parseRecordValue(kind, parsed.data.value);
  } catch {
    return errorJson("That record does not match the expected shape.", 400);
  }
  if (kind === "journal" && !/^[1-4]$/.test(name))
    return errorJson("Journal weeks run from 1 to 4.", 400);
  await ensureMigrated();
  await sql().query(
    `INSERT INTO learner_records (user_id, kind, name, value, updated_at)
     VALUES ($1, $2, $3, $4::jsonb, now())
     ON CONFLICT (user_id, kind, name) DO UPDATE SET
       value = EXCLUDED.value, updated_at = now()`,
    [user.id, kind, name, JSON.stringify(value)],
  );
  return json({ ok: true, kind, name, value });
}
