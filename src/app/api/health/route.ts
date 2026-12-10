import { errorJson, json, ready } from "@/lib/server/api";
import { databaseUrl } from "@/lib/server/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  if (!databaseUrl()) return errorJson("Database is not configured.", 503);
  try {
    await ready();
    return json({ ok: true, database: "postgres" });
  } catch {
    return errorJson("Database is not reachable.", 503);
  }
}
