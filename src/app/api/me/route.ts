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

export async function loadLearner(userId: string): Promise<Learner> {
  await ensureMigrated();
  const rows = (await sql().query(
    `SELECT kind, name, value FROM learner_records WHERE user_id = $1`,
    [userId],
  )) as { kind: string; name: string; value: unknown }[];
  const learner: Learner = {
    lessons: {},
    journal: {},
    assessments: {},
    written: {},
  };
  for (const row of rows) {
    if (row.kind === "lesson") learner.lessons[row.name] = row.value as never;
    else if (row.kind === "journal")
      learner.journal[Number(row.name)] = row.value as never;
    else if (row.kind === "assessment")
      learner.assessments[row.name] = row.value as never;
    else if (row.kind === "written")
      learner.written[row.name] = row.value as string;
  }
  return learner;
}

export async function GET() {
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  return json({
    profile: publicProfile(user),
    learner: await loadLearner(user.id),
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
  await db.query(`DELETE FROM learner_records WHERE user_id = $1`, [user.id]);
  await db.query(`DELETE FROM terms WHERE owner_id = $1`, [user.id]);
  await db.query(`DELETE FROM replies WHERE owner_id = $1`, [user.id]);
  return json({ ok: true, kinds: recordKinds });
}
