import { randomUUID } from "node:crypto";
import { threads } from "@content/seed-community";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  checkMutation,
  errorJson,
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

const threadIds = new Set(threads.map((thread) => thread.id));
const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// The payload is checked entry by entry before anything is written. Valid
// entries go into one transaction. Invalid names, shapes, weeks, threads and
// over-limit entries are counted as unsupported and skipped, and conflicts
// with newer or existing account records count as skipped, so a single bad
// local record cannot drop the rest of an import or leave a half import.
const importBody = z.object({
  userId: z.string().max(80).optional(),
  learner: z
    .object({
      lessons: z.record(z.string(), z.unknown()).default({}),
      journal: z.record(z.string(), z.unknown()).default({}),
      assessments: z.record(z.string(), z.unknown()).default({}),
      written: z.record(z.string(), z.unknown()).default({}),
    })
    .default({ lessons: {}, journal: {}, assessments: {}, written: {} }),
  terms: z.array(z.unknown()).default([]),
  replies: z.array(z.unknown()).default([]),
});

const importTerm = z.object({
  id: z.string().max(80).optional(),
  title: z.string().trim().min(1).max(120),
  definition: z.string().trim().min(1).max(2000),
  example: z.string().trim().min(1).max(2000),
  unit: z.number().int().min(1).max(4),
});

const importReply = z.object({
  id: z.string().max(80).optional(),
  thread: z.string().min(1).max(80),
  text: z.string().trim().min(5).max(1800),
});

type RecordOp = { kind: string; name: string; value: unknown };

const recordCaps: Record<string, number> = {
  lesson: 100,
  journal: 4,
  assessment: 50,
  written: 200,
};

function collectRecords(
  kind: keyof typeof recordCaps,
  entries: Record<string, unknown>,
  ops: RecordOp[],
): number {
  let unsupported = 0;
  let seen = 0;
  for (const [name, value] of Object.entries(entries)) {
    seen++;
    const nameOk =
      kind === "journal"
        ? /^[1-4]$/.test(name)
        : recordName.safeParse(name).success;
    if (!nameOk || seen > recordCaps[kind]) {
      unsupported++;
      continue;
    }
    try {
      ops.push({ kind, name, value: parseRecordValue(kind, value) });
    } catch {
      unsupported++;
    }
  }
  return unsupported;
}

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = importBody.safeParse(await readBody(request));
  if (!parsed.success)
    return errorJson("Import that work again from the profile menu.", 400);
  if (parsed.data.userId && parsed.data.userId !== user.id)
    return errorJson("This import belongs to a different account.", 409);
  const { learner } = parsed.data;

  const ops: RecordOp[] = [];
  let unsupportedRecords = 0;
  unsupportedRecords += collectRecords("lesson", learner.lessons, ops);
  unsupportedRecords += collectRecords("journal", learner.journal, ops);
  unsupportedRecords += collectRecords("assessment", learner.assessments, ops);
  unsupportedRecords += collectRecords("written", learner.written, ops);

  const termRows: ReturnType<typeof importTerm.parse>[] = [];
  let unsupportedTerms = Math.max(0, parsed.data.terms.length - 200);
  for (const raw of parsed.data.terms.slice(0, 200)) {
    const term = importTerm.safeParse(raw);
    if (!term.success) unsupportedTerms++;
    else termRows.push(term.data);
  }

  const replyRows: ReturnType<typeof importReply.parse>[] = [];
  let unsupportedReplies = Math.max(0, parsed.data.replies.length - 500);
  for (const raw of parsed.data.replies.slice(0, 500)) {
    const reply = importReply.safeParse(raw);
    if (!reply.success || !threadIds.has(reply.data.thread))
      unsupportedReplies++;
    else replyRows.push(reply.data);
  }

  await ensureMigrated();
  const db = sql();
  const recordSql = (op: RecordOp) => {
    const stamped = op.kind === "lesson" || op.kind === "journal";
    return {
      text: stamped
        ? `INSERT INTO learner_records (user_id, kind, name, value, updated_at)
           VALUES ($1, $2, $3, $4::jsonb, now())
           ON CONFLICT (user_id, kind, name) DO UPDATE SET
             value = EXCLUDED.value, updated_at = now()
           WHERE COALESCE((learner_records.value->>'updatedAt')::bigint, -1)
               < COALESCE((EXCLUDED.value->>'updatedAt')::bigint, -1)
           RETURNING user_id`
        : `INSERT INTO learner_records (user_id, kind, name, value, updated_at)
           VALUES ($1, $2, $3, $4::jsonb, now())
           ON CONFLICT (user_id, kind, name) DO NOTHING
           RETURNING user_id`,
      params: [user.id, op.kind, op.name, JSON.stringify(op.value)],
    };
  };
  const queries = [
    ...ops.map(recordSql),
    ...termRows.map((term) => ({
      text: `INSERT INTO terms (id, title, definition, example, unit, contributor, owner_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (lower(title)) DO NOTHING
       RETURNING id`,
      params: [
        term.id && uuidPattern.test(term.id) ? term.id : randomUUID(),
        term.title,
        term.definition,
        term.example,
        term.unit,
        user.displayName,
        user.id,
      ],
    })),
    ...replyRows.map((reply) => ({
      text: `INSERT INTO replies (id, thread, text, owner_id)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (id) DO NOTHING
       RETURNING id`,
      params: [
        reply.id && uuidPattern.test(reply.id) ? reply.id : randomUUID(),
        reply.thread,
        reply.text,
        user.id,
      ],
    })),
  ];

  let results: { length: number }[] = [];
  try {
    if (queries.length)
      results = (await db.transaction((tx) =>
        queries.map((query) => tx.query(query.text, query.params)),
      )) as { length: number }[];
  } catch {
    return errorJson("The import did not save. Try again.", 500);
  }
  const inserted = (slice: { length: number }[]) =>
    slice.reduce((sum, rows) => sum + (rows.length ? 1 : 0), 0);
  const importedRecords = inserted(results.slice(0, ops.length));
  const importedTerms = inserted(
    results.slice(ops.length, ops.length + termRows.length),
  );
  const importedReplies = inserted(results.slice(ops.length + termRows.length));

  return json({
    ok: true,
    imported: {
      records: importedRecords,
      terms: importedTerms,
      replies: importedReplies,
    },
    skipped: {
      records: ops.length - importedRecords,
      terms: termRows.length - importedTerms,
      replies: replyRows.length - importedReplies,
    },
    unsupported: {
      records: unsupportedRecords,
      terms: unsupportedTerms,
      replies: unsupportedReplies,
    },
    kinds: recordKinds,
  });
}
