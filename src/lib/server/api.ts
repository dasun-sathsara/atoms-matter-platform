import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { type AccountUser, sessionCookie, userByToken } from "./auth";
import { ensureMigrated } from "./db";

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "cache-control": "private, no-store" },
  });
}

export function errorJson(message: string, status: number) {
  return json({ error: message }, status);
}

const maxBodyCharacters = 1_000_000;

export async function readBody(request: Request): Promise<unknown> {
  try {
    const declared = Number(request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > maxBodyCharacters) return null;
    const text = await request.text();
    if (text.length > maxBodyCharacters) return null;
    return text ? JSON.parse(text) : null;
  } catch {
    return null;
  }
}

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the submitted values.";
}

// Mutating routes require the app header and a same-origin Origin when the
// browser sends one. Session cookies are SameSite=Lax on top of this.
export function checkMutation(request: Request): string | null {
  if (request.headers.get("x-am-request") !== "1")
    return "This request needs the app header.";
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host)
        return "Cross-origin writes are not allowed.";
    } catch {
      return "Cross-origin writes are not allowed.";
    }
  }
  return null;
}

export async function ready(): Promise<boolean> {
  await ensureMigrated();
  return true;
}

export async function currentUser(): Promise<AccountUser | null> {
  const store = await cookies();
  return userByToken(store.get(sessionCookie)?.value);
}

export async function requireUser(): Promise<AccountUser | NextResponse> {
  const user = await currentUser();
  if (!user) return errorJson("Sign in to continue.", 401);
  return user;
}
