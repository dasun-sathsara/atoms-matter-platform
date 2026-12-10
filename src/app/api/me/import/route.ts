import { randomUUID } from "node:crypto";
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
  learnerSchema,
  parseRecordValue,
  recordKinds,
  termSchema,
} from "@/lib/storage/records";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const importTermSchema = termSchema
  .pick({ title: true, definition: true, example: true, unit: true })
  .extend({ id: z.string().optional() });
const importReplySchema = z.object({
  id: z.string().optional(),
  thread: z.string().min(1).max(80),
  text: z.string().trim().min(5).max(1800),
});
const importSchema = z.object({
  learner: learnerSchema,
  terms: z.array(importTermSchema).max(200).default([]),
  replies: z.array(importReplySchema).max(500).default([]),
});

function newer(incoming: unknown, existing: unknown): boolean {
  const a = (incoming as { updatedAt?: number })?.updatedAt;
  const b = (existing as { updatedAt?: number })?.updatedAt;
  return typeof a === "number" && typeof b === "number" && a > b;
}

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = importSchema.safeParse(await readBody(request));
  if (!parsed.success) return errorJson(firstError(parsed.error), 400);
  const { learner, terms, replies } = parsed.data;
  await ensureMigrated();
  const db = sql();
  const existing = (await db.query(
    `SELECT kind, name, value FROM learner_records WHERE user_id = $1`,
    [user.id],
  )) as { kind: string; name: string; value: unknown }[];
  const current = new Map(
    existing.map((row) => [`${row.kind}:${row.name}`, row.value]),
  );

  let importedRecords = 0;
  const upsert = async (kind: string, name: string, value: unknown) => {
    const key = `${kind}:${name}`;
    if (current.has(key) && !newer(value, current.get(key))) return;
    const valid = parseRecordValue(kind, value);
    await db.query(
      `INSERT INTO learner_records (user_id, kind, name, value, updated_at)
       VALUES ($1, $2, $3, $4::jsonb, now())
       ON CONFLICT (user_id, kind, name) DO UPDATE SET
         value = EXCLUDED.value, updated_at = now()`,
      [user.id, kind, name, JSON.stringify(valid)],
    );
    current.set(key, valid);
    importedRecords++;
  };
  try {
    for (const [name, value] of Object.entries(learner.lessons))
      await upsert("lesson", name, value);
    for (const [week, value] of Object.entries(learner.journal))
      await upsert("journal", week, value);
    for (const [name, value] of Object.entries(learner.assessments))
      await upsert("assessment", name, value);
    for (const [name, value] of Object.entries(learner.written))
      await upsert("written", name, value);
  } catch {
    return errorJson(
      "Some imported records did not match the expected shape.",
      400,
    );
  }

  let importedTerms = 0;
  for (const term of terms) {
    const rows = (await db.query(
      `INSERT INTO terms (id, title, definition, example, unit, contributor, owner_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (lower(title)) DO NOTHING
       RETURNING id`,
      [
        term.id ?? randomUUID(),
        term.title.trim(),
        term.definition.trim(),
        term.example.trim(),
        term.unit,
        user.displayName,
        user.id,
      ],
    )) as { id: string }[];
    if (rows[0]) importedTerms++;
  }

  let importedReplies = 0;
  for (const reply of replies) {
    const rows = (await db.query(
      `INSERT INTO replies (id, thread, text, owner_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING
       RETURNING id`,
      [reply.id ?? randomUUID(), reply.thread, reply.text.trim(), user.id],
    )) as { id: string }[];
    if (rows[0]) importedReplies++;
  }

  return json({
    ok: true,
    imported: {
      records: importedRecords,
      terms: importedTerms,
      replies: importedReplies,
    },
    kinds: recordKinds,
  });
}
