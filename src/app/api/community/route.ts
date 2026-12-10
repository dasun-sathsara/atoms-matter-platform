import { errorJson, json } from "@/lib/server/api";
import { ensureMigrated, sql } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type TermRow = {
  id: string;
  title: string;
  definition: string;
  example: string;
  unit: number;
  contributor: string;
  owner_id: string | null;
};
type ReplyRow = {
  id: string;
  thread: string;
  text: string;
  owner_id: string | null;
  display_name: string | null;
  created_at: string;
};

export async function GET() {
  try {
    await ensureMigrated();
    const db = sql();
    const terms = (await db.query(
      `SELECT id, title, definition, example, unit, contributor, owner_id
       FROM terms ORDER BY created_at, title`,
    )) as TermRow[];
    const replies = (await db.query(
      `SELECT r.id, r.thread, r.text, r.owner_id, u.display_name,
              r.created_at::text AS created_at
       FROM replies r LEFT JOIN users u ON u.id = r.owner_id
       ORDER BY r.created_at, r.id`,
    )) as ReplyRow[];
    return json({
      terms: terms.map((term) => ({
        id: term.id,
        title: term.title,
        definition: term.definition,
        example: term.example,
        unit: term.unit,
        contributor: term.contributor,
        ...(term.owner_id ? { ownerId: term.owner_id } : {}),
      })),
      replies: replies.map((reply) => ({
        id: reply.id,
        thread: reply.thread,
        author: reply.display_name ?? "Learner",
        text: reply.text,
        date: Date.parse(reply.created_at) || Date.now(),
        ...(reply.owner_id ? { ownerId: reply.owner_id } : {}),
      })),
    });
  } catch {
    return errorJson("Community content is unavailable.", 503);
  }
}
