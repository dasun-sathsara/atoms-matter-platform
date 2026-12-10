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

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const termInput = z.object({
  id: z.string().uuid().optional(),
  userId: z.string().max(80).optional(),
  title: z.string().trim().min(2).max(60),
  definition: z.string().trim().min(8).max(400),
  example: z.string().trim().min(5).max(400),
  unit: z.number().int().min(1).max(4),
});

type TermRow = {
  id: string;
  title: string;
  definition: string;
  example: string;
  unit: number;
  contributor: string;
  owner_id: string;
};

function shape(term: TermRow) {
  return {
    id: term.id,
    title: term.title,
    definition: term.definition,
    example: term.example,
    unit: term.unit,
    contributor: term.contributor,
    ownerId: term.owner_id,
  };
}

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = termInput.safeParse(await readBody(request));
  if (!parsed.success) return errorJson(firstError(parsed.error), 400);
  if (parsed.data.userId && parsed.data.userId !== user.id)
    return errorJson("This post belongs to a different account.", 409);
  await ensureMigrated();
  try {
    const db = sql();
    const id = parsed.data.id ?? randomUUID();
    const rows = (await db.query(
      `INSERT INTO terms (id, title, definition, example, unit, contributor, owner_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (lower(title)) DO NOTHING
       RETURNING id, title, definition, example, unit, contributor, owner_id::text AS owner_id`,
      [
        id,
        parsed.data.title,
        parsed.data.definition,
        parsed.data.example,
        parsed.data.unit,
        user.displayName,
        user.id,
      ],
    )) as TermRow[];
    const term = rows[0];
    if (!term) {
      // A retry after a lost response carries the same id. Hand that entry
      // back instead of reporting a duplicate title to its own author.
      const mine = (await db.query(
        `SELECT id, title, definition, example, unit, contributor, owner_id::text AS owner_id
         FROM terms WHERE id = $1 AND owner_id = $2`,
        [id, user.id],
      )) as TermRow[];
      if (mine[0]) return json({ term: shape(mine[0]) });
      return errorJson("There is already an entry for this term.", 409);
    }
    return json({ term: shape(term) }, 201);
  } catch {
    return errorJson("Could not save the term.", 500);
  }
}
