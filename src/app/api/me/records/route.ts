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
import {
  parseRecordValue,
  recordKinds,
  recordName,
} from "@/lib/storage/records";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// A save names the account it belongs to and, unless forced, the version it
// was read from. The server refuses a save addressed to a different account
// than the session, so a delayed tab cannot publish into the wrong account.
// baseUpdatedAt is the updated_at the client last saw: null means the record
// must not exist yet. Omitting it keeps older clients working as a plain
// last-write-wins save.
const recordSchema = z.object({
  kind: z.enum(recordKinds),
  name: recordName.or(z.string().regex(/^\d$/)),
  value: z.unknown(),
  userId: z.string().max(80).optional(),
  baseUpdatedAt: z.string().max(80).nullable().optional(),
  force: z.boolean().optional(),
});

async function currentVersion(
  userId: string,
  kind: string,
  name: string,
): Promise<string | null> {
  const rows = (await sql().query(
    `SELECT updated_at::text AS updated_at FROM learner_records
     WHERE user_id = $1 AND kind = $2 AND name = $3`,
    [userId, kind, name],
  )) as { updated_at: string }[];
  return rows[0]?.updated_at ?? null;
}

export async function PUT(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = recordSchema.safeParse(await readBody(request));
  if (!parsed.success) return errorJson(firstError(parsed.error), 400);
  const { kind, name, force } = parsed.data;
  if (parsed.data.userId && parsed.data.userId !== user.id)
    return errorJson("This save belongs to a different account.", 409);
  let value: unknown;
  try {
    value = parseRecordValue(kind, parsed.data.value);
  } catch {
    return errorJson("That record does not match the expected shape.", 400);
  }
  if (kind === "journal" && !/^[1-4]$/.test(name))
    return errorJson("Journal weeks run from 1 to 4.", 400);
  await ensureMigrated();
  const db = sql();
  const base = parsed.data.baseUpdatedAt;
  let savedVersion: string | null = null;
  if (force || base === undefined) {
    const rows = (await db.query(
      `INSERT INTO learner_records (user_id, kind, name, value, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, now())
       ON CONFLICT (user_id, kind, name) DO UPDATE SET
         value = EXCLUDED.value, updated_at = now()
       RETURNING updated_at::text AS updated_at`,
      [user.id, kind, name, JSON.stringify(value)],
    )) as { updated_at: string }[];
    savedVersion = rows[0]?.updated_at ?? null;
  } else if (base === null) {
    const rows = (await db.query(
      `INSERT INTO learner_records (user_id, kind, name, value, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, now())
       ON CONFLICT (user_id, kind, name) DO NOTHING
       RETURNING updated_at::text AS updated_at`,
      [user.id, kind, name, JSON.stringify(value)],
    )) as { updated_at: string }[];
    savedVersion = rows[0]?.updated_at ?? null;
  } else {
    const rows = (await db.query(
      `INSERT INTO learner_records (user_id, kind, name, value, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, now())
       ON CONFLICT (user_id, kind, name) DO UPDATE SET
         value = EXCLUDED.value, updated_at = now()
       WHERE learner_records.updated_at = $5::timestamptz
       RETURNING updated_at::text AS updated_at`,
      [user.id, kind, name, JSON.stringify(value), base],
    )) as { updated_at: string }[];
    savedVersion = rows[0]?.updated_at ?? null;
  }
  if (!savedVersion) {
    const current = await currentVersion(user.id, kind, name);
    return json(
      {
        error:
          "A newer version was saved by another tab or device. Your draft is still open here.",
        updatedAt: current,
      },
      409,
    );
  }
  return json({ ok: true, kind, name, value, updatedAt: savedVersion });
}
