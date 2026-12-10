import { cookies } from "next/headers";
import { checkMutation, errorJson, json } from "@/lib/server/api";
import { destroySession, sessionCookie } from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const store = await cookies();
  await destroySession(store.get(sessionCookie)?.value);
  store.delete(sessionCookie);
  return json({ ok: true });
}
