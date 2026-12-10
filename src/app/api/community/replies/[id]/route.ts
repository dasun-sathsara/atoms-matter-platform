import { NextResponse } from "next/server";
import { checkMutation, errorJson, json, requireUser } from "@/lib/server/api";
import { ensureMigrated, sql } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const user = await requireUser();
  if (user instanceof NextResponse) return user;
  const { id } = await params;
  await ensureMigrated();
  const rows = (await sql().query(
    `DELETE FROM replies WHERE id = $1 AND owner_id = $2 RETURNING id`,
    [id, user.id],
  )) as { id: string }[];
  if (!rows[0]) return errorJson("Reply not found for this account.", 404);
  return json({ ok: true });
}
