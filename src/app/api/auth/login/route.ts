import { cookies } from "next/headers";
import { z } from "zod";
import { checkMutation, errorJson, json, readBody } from "@/lib/server/api";
import {
  clearLoginFailures,
  cookieOptions,
  createSession,
  dummyVerify,
  loginLocked,
  publicProfile,
  recordLoginFailure,
  sessionCookie,
  userByUsername,
  usernameSchema,
  verifyPassword,
} from "@/lib/server/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Login failures always read the same way. Length and format checks on this
// route must not tell a caller whether a username exists or how a password
// was judged, so validation detail stays out of the response.
const loginSchema = z.object({
  username: usernameSchema,
  password: z.string().min(1).max(1024),
});

const mismatch = () => errorJson("Username or password does not match.", 401);

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const parsed = loginSchema.safeParse(await readBody(request));
  if (!parsed.success) return mismatch();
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
    const password = parsed.data.password;
    const tooLong = password.length > 128;
    const ok =
      user && !tooLong
        ? await verifyPassword(password, user.passwordHash)
        : false;
    if (!user || tooLong) await dummyVerify(password);
    if (!user || !ok) {
      await recordLoginFailure(key);
      return mismatch();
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
