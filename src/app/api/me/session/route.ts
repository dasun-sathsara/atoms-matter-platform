import { cookies } from "next/headers";
import { errorJson, json } from "@/lib/server/api";
import { sessionCookie, userByToken } from "@/lib/server/auth";
import { loadAccountWork } from "../route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Session restore probe. Signed-out visitors are the normal case on every
// page load, so this answers 200 with authenticated:false instead of a 401
// that the console reports as an error. A refused token also clears the
// cookie. Database failures stay a distinct 503 so the client can tell an
// expired sign-in apart from an unreachable server.
export async function GET() {
  const store = await cookies();
  const token = store.get(sessionCookie)?.value;
  if (!token) return json({ authenticated: false });
  try {
    const user = await userByToken(token);
    if (!user) {
      store.delete(sessionCookie);
      return json({ authenticated: false, expired: true });
    }
    const work = await loadAccountWork(user.id);
    return json({
      authenticated: true,
      profile: {
        id: user.id,
        name: user.displayName,
        username: user.username,
        grade: user.grade,
        helper: user.helper,
      },
      ...work,
    });
  } catch {
    return errorJson("Account work is unavailable.", 503);
  }
}
