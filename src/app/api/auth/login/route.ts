import { cookies } from "next/headers";
import { z } from "zod";
import {
  checkMutation,
  errorJson,
  firstError,
  json,
  readBody,
} from "@/lib/server/api";
import {
  clearLoginFailures,
  cookieOptions,
  createSession,
  loginLocked,
  passwordSchema,
  publicProfile,
  recordLoginFailure,
  sessionCookie,
  userByUsername,
  usernameSchema,
  verifyPassword,
} from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const loginSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
});

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const parsed = loginSchema.safeParse(await readBody(request));
  if (!parsed.success) return errorJson(firstError(parsed.error), 400);
  const username = parsed.data.username.toLowerCase();
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const key = `${ip}:${username}`;
  try {
    if (await loginLocked(key))
      return errorJson(
        "Too many attempts. Wait a few minutes and try again.",
        429,
      );
    const user = await userByUsername(username);
    const ok = user
      ? await verifyPassword(parsed.data.password, user.passwordHash)
      : false;
    if (!user || !ok) {
      await recordLoginFailure(key);
      return errorJson("Username or password does not match.", 401);
    }
    await clearLoginFailures(key);
    const token = await createSession(user.id);
    const store = await cookies();
    store.set(sessionCookie, token, cookieOptions());
    return json({ profile: publicProfile(user) });
  } catch {
    return errorJson("Could not sign in. Try again.", 500);
  }
}
