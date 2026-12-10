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
  id: z.string().optional(),
  title: z.string().trim().min(2).max(60),
  definition: z.string().trim().min(8).max(400),
  example: z.string().trim().min(5).max(400),
  unit: z.number().int().min(1).max(4),
});

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const parsed = termInput.safeParse(await readBody(request));
  if (!parsed.success) return errorJson(firstError(parsed.error), 400);
  await ensureMigrated();
  try {
    const rows = (await sql().query(
      `INSERT INTO terms (id, title, definition, example, unit, contributor, owner_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (lower(title)) DO NOTHING
       RETURNING id, title, definition, example, unit, contributor, owner_id::text AS owner_id`,
      [
        parsed.data.id ?? randomUUID(),
        parsed.data.title,
        parsed.data.definition,
        parsed.data.example,
        parsed.data.unit,
        user.displayName,
        user.id,
      ],
    )) as {
      id: string;
      title: string;
      definition: string;
      example: string;
      unit: number;
      contributor: string;
      owner_id: string;
    }[];
    const term = rows[0];
    if (!term)
      return errorJson("There is already an entry for this term.", 409);
    return json(
      {
        term: {
          id: term.id,
          title: term.title,
          definition: term.definition,
          example: term.example,
          unit: term.unit,
          contributor: term.contributor,
          ownerId: term.owner_id,
        },
      },
      201,
    );
  } catch {
    return errorJson("Could not save the term.", 500);
  }
}
