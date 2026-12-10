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

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const threadIds = threads.map((thread) => thread.id);
const replyInput = z.object({
  id: z.string().uuid().optional(),
  userId: z.string().max(80).optional(),
  thread: z.enum(threadIds as [string, ...string[]]),
  text: z.string().trim().min(5).max(1800),
});

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = replyInput.safeParse(await readBody(request));
  if (!parsed.success)
    return errorJson("Write a reply of at least 5 characters.", 400);
  if (parsed.data.userId && parsed.data.userId !== user.id)
    return errorJson("This post belongs to a different account.", 409);
  await ensureMigrated();
  const db = sql();
  const id = parsed.data.id ?? randomUUID();
  const inserted = (await db.query(
    `INSERT INTO replies (id, thread, text, owner_id)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (id) DO NOTHING
     RETURNING id, created_at::text AS created_at`,
    [id, parsed.data.thread, parsed.data.text, user.id],
  )) as { id: string; created_at: string }[];
  if (!inserted[0]) {
    const existing = (await db.query(
      `SELECT id, thread, text, owner_id::text AS owner_id, created_at::text AS created_at
       FROM replies WHERE id = $1`,
      [id],
    )) as {
      id: string;
      thread: string;
      text: string;
      owner_id: string | null;
      created_at: string;
    }[];
    const row = existing[0];
    if (!row || row.owner_id !== user.id)
      return errorJson("That reply id belongs to another learner.", 409);
    return json({
      reply: {
        id: row.id,
        thread: row.thread,
        author: user.displayName,
        text: row.text,
        date: Date.parse(row.created_at) || Date.now(),
        ownerId: user.id,
      },
    });
  }
  return json(
    {
      reply: {
        id,
        thread: parsed.data.thread,
        author: user.displayName,
        text: parsed.data.text,
        date: Date.parse(inserted[0].created_at) || Date.now(),
        ownerId: user.id,
      },
    },
    201,
  );
}
