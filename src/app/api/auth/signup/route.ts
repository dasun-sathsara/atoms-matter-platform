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
  cookieOptions,
  createSession,
  createUser,
  hashPassword,
  passwordSchema,
  publicProfile,
  sessionCookie,
  usernameSchema,
} from "@/lib/server/auth";
import { glossaryLanguages } from "@/lib/storage/records";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const signupSchema = z.object({
  username: usernameSchema,
  password: passwordSchema,
  helper: z.enum(glossaryLanguages).default("English only"),
});

export async function POST(request: Request) {
  const blocked = checkMutation(request);
  if (blocked) return errorJson(blocked, 403);
  const parsed = signupSchema.safeParse(await readBody(request));
  if (!parsed.success) return errorJson(firstError(parsed.error), 400);
  const username = parsed.data.username.toLowerCase();
  try {
    const user = await createUser({
      username,
      displayName: parsed.data.username.trim(),
      passwordHash: await hashPassword(parsed.data.password),
      helper: parsed.data.helper,
    });
    const token = await createSession(user.id);
    const store = await cookies();
    store.set(sessionCookie, token, cookieOptions());
    return json({ profile: publicProfile(user) }, 201);
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes("duplicate") || error.message.includes("unique"))
    )
      return errorJson("That username is already taken.", 409);
    return errorJson("Could not create the account. Try again.", 500);
  }
}
