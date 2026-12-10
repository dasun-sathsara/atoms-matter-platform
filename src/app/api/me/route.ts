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
import { publicProfile } from "@/lib/server/auth";
import { ensureMigrated, sql } from "@/lib/server/db";
import {
  glossaryLanguages,
  type Learner,
  recordKinds,
} from "@/lib/storage/records";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function loadAccountWork(userId: string): Promise<{
  learner: Learner;
  versions: Record<string, string>;
}> {
  await ensureMigrated();
  const rows = (await sql().query(
    `SELECT kind, name, value, updated_at::text AS updated_at
     FROM learner_records WHERE user_id = $1`,
    [userId],
  )) as { kind: string; name: string; value: unknown; updated_at: string }[];
  const learner: Learner = {
    lessons: {},
    journal: {},
    assessments: {},
    written: {},
  };
  const versions: Record<string, string> = {};
  for (const row of rows) {
    versions[`${row.kind}:${row.name}`] = row.updated_at;
    if (row.kind === "lesson") learner.lessons[row.name] = row.value as never;
    else if (row.kind === "journal")
      learner.journal[Number(row.name)] = row.value as never;
    else if (row.kind === "assessment")
      learner.assessments[row.name] = row.value as never;
    else if (row.kind === "written")
      learner.written[row.name] = row.value as string;
  }
  return { learner, versions };
}

export async function loadLearner(userId: string): Promise<Learner> {
  return (await loadAccountWork(userId)).learner;
}

export async function GET() {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  return json({
    profile: publicProfile(user),
    ...(await loadAccountWork(user.id)),
  });
}

const helperSchema = z.object({
  helper: z.enum(glossaryLanguages),
});

export async function PATCH(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = helperSchema.safeParse(await readBody(request));
  if (!parsed.success) return errorJson(firstError(parsed.error), 400);
  await ensureMigrated();
  await sql().query(`UPDATE users SET helper = $1 WHERE id = $2`, [
    parsed.data.helper,
    user.id,
  ]);
  return json({
    profile: { ...publicProfile(user), helper: parsed.data.helper },
  });
}

export async function DELETE(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  await ensureMigrated();
  const db = sql();
  await db.transaction((tx) => [
    tx.query(`DELETE FROM learner_records WHERE user_id = $1`, [user.id]),
    tx.query(`DELETE FROM terms WHERE owner_id = $1`, [user.id]),
    tx.query(`DELETE FROM replies WHERE owner_id = $1`, [user.id]),
  ]);
  return json({ ok: true, kinds: recordKinds });
}
