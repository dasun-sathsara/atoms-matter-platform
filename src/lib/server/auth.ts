import {
  createHash,
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
import { ensureMigrated, sql } from "./db";

const scrypt = promisify(scryptCallback) as (
  password: string,
  salt: Buffer,
  keylen: number,
  options: { N: number; r: number; p: number },
) => Promise<Buffer>;
const SESSION_DAYS = 30;
export const sessionCookie = "am_session";

export const usernameSchema = z
  .string()
  .trim()
  .regex(
    /^[a-z0-9][a-z0-9_.-]{2,23}$/i,
    "Use 3 to 24 letters, numbers, dots, hyphens or underscores.",
  );
export const passwordSchema = z.string().min(8).max(128);

export type AccountUser = {
  id: string;
  username: string;
  displayName: string;
  helper: string;
  grade: string;
};

type UserRow = {
  id: string;
  username: string;
  display_name: string;
  helper: string;
  grade: string;
};

function toUser(row: UserRow): AccountUser {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    helper: row.helper,
    grade: row.grade,
  };
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64, {
    N: 16384,
    r: 8,
    p: 1,
  });
  return `scrypt$16384$8$1$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 6 || parts[0] !== "scrypt") return false;
  const [, nRaw, rRaw, pRaw, saltRaw, keyRaw] = parts;
  const expected = Buffer.from(keyRaw, "base64url");
  if (!expected.length) return false;
  try {
    const key = await scrypt(
      password,
      Buffer.from(saltRaw, "base64url"),
      expected.length,
      {
        N: Number(nRaw),
        r: Number(rRaw),
        p: Number(pRaw),
      },
    );
    return key.length === expected.length && timingSafeEqual(key, expected);
  } catch {
    return false;
  }
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string): Promise<string> {
  await ensureMigrated();
  const token = randomBytes(32).toString("base64url");
  await sql().query(
    `INSERT INTO sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, now() + ($3 || ' days')::interval)`,
    [hashToken(token), userId, String(SESSION_DAYS)],
  );
  return token;
}

export async function destroySession(token: string | undefined): Promise<void> {
  if (!token) return;
  await ensureMigrated();
  await sql().query(`DELETE FROM sessions WHERE token_hash = $1`, [
    hashToken(token),
  ]);
}

export async function userByToken(
  token: string | undefined,
): Promise<AccountUser | null> {
  if (!token) return null;
  await ensureMigrated();
  const rows = (await sql().query(
    `SELECT u.id, u.username, u.display_name, u.helper, u.grade
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  )) as UserRow[];
  return rows[0] ? toUser(rows[0]) : null;
}

export async function userByUsername(
  username: string,
): Promise<(AccountUser & { passwordHash: string }) | null> {
  await ensureMigrated();
  const rows = (await sql().query(
    `SELECT id, username, display_name, helper, grade, password_hash
     FROM users WHERE username = $1`,
    [username],
  )) as (UserRow & { password_hash: string })[];
  const row = rows[0];
  return row ? { ...toUser(row), passwordHash: row.password_hash } : null;
}

export async function createUser(input: {
  username: string;
  displayName: string;
  passwordHash: string;
  helper: string;
}): Promise<AccountUser> {
  await ensureMigrated();
  const rows = (await sql().query(
    `INSERT INTO users (username, display_name, password_hash, helper)
     VALUES ($1, $2, $3, $4)
     RETURNING id, username, display_name, helper, grade`,
    [input.username, input.displayName, input.passwordHash, input.helper],
  )) as UserRow[];
  return toUser(rows[0]);
}

const LOCK_WINDOW_MINUTES = 15;
const LOCK_THRESHOLD = 10;

export async function loginLocked(key: string): Promise<boolean> {
  await ensureMigrated();
  const rows = (await sql().query(
    `SELECT failures FROM login_attempts
     WHERE key = $1 AND window_start > now() - ($2 || ' minutes')::interval`,
    [key, String(LOCK_WINDOW_MINUTES)],
  )) as { failures: number }[];
  return (rows[0]?.failures ?? 0) >= LOCK_THRESHOLD;
}

export async function recordLoginFailure(key: string): Promise<void> {
  await ensureMigrated();
  await sql().query(
    `INSERT INTO login_attempts (key, failures, window_start)
     VALUES ($1, 1, now())
     ON CONFLICT (key) DO UPDATE SET
       failures = CASE
         WHEN login_attempts.window_start <= now() - ($2 || ' minutes')::interval THEN 1
         ELSE login_attempts.failures + 1
       END,
       window_start = CASE
         WHEN login_attempts.window_start <= now() - ($2 || ' minutes')::interval THEN now()
         ELSE login_attempts.window_start
       END`,
    [key, String(LOCK_WINDOW_MINUTES)],
  );
}

export async function clearLoginFailures(key: string): Promise<void> {
  await ensureMigrated();
  await sql().query(`DELETE FROM login_attempts WHERE key = $1`, [key]);
}

export function cookieOptions() {
  const secure =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production";
  return {
    httpOnly: true,
    path: "/",
    sameSite: "lax" as const,
    secure,
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}

export function publicProfile(user: AccountUser) {
  return {
    id: user.id,
    name: user.displayName,
    username: user.username,
    grade: user.grade,
    helper: user.helper,
  };
}
