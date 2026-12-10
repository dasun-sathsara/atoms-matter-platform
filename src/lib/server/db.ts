import { type NeonQueryFunction, neon } from "@neondatabase/serverless";

// Versioned migrations. Each entry runs once, in order, guarded by the
// schema_migrations table. Statements use IF NOT EXISTS so a rerun after a
// partial failure is safe.
const migrations: { version: number; statements: string[] }[] = [
  {
    version: 1,
    statements: [
      `CREATE TABLE IF NOT EXISTS users (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        username text NOT NULL UNIQUE,
        display_name text NOT NULL,
        password_hash text NOT NULL,
        helper text NOT NULL DEFAULT 'English only',
        grade text NOT NULL DEFAULT 'Account learner',
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE TABLE IF NOT EXISTS sessions (
        token_hash text PRIMARY KEY,
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at timestamptz NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id)`,
      `CREATE TABLE IF NOT EXISTS learner_records (
        user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        kind text NOT NULL CHECK (kind IN ('lesson', 'journal', 'assessment', 'written')),
        name text NOT NULL,
        value jsonb NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (user_id, kind, name)
      )`,
      `CREATE TABLE IF NOT EXISTS terms (
        id uuid PRIMARY KEY,
        title text NOT NULL,
        definition text NOT NULL,
        example text NOT NULL,
        unit integer NOT NULL CHECK (unit BETWEEN 1 AND 4),
        contributor text NOT NULL,
        owner_id uuid REFERENCES users(id) ON DELETE SET NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE UNIQUE INDEX IF NOT EXISTS terms_title_lower_idx ON terms (lower(title))`,
      `CREATE TABLE IF NOT EXISTS replies (
        id uuid PRIMARY KEY,
        thread text NOT NULL,
        text text NOT NULL,
        owner_id uuid REFERENCES users(id) ON DELETE SET NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
      `CREATE INDEX IF NOT EXISTS replies_thread_idx ON replies(thread, created_at)`,
      `CREATE TABLE IF NOT EXISTS login_attempts (
        key text PRIMARY KEY,
        failures integer NOT NULL DEFAULT 0,
        window_start timestamptz NOT NULL DEFAULT now()
      )`,
    ],
  },
];

let client: NeonQueryFunction<false, false> | null = null;
let migrationPromise: Promise<void> | null = null;

export function databaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.DATABASE_URL_UNPOOLED
  );
}

export function sql(): NeonQueryFunction<false, false> {
  const url = databaseUrl();
  if (!url) throw Error("DATABASE_URL is not configured");
  client ??= neon(url);
  return client;
}

async function runMigrations(db: NeonQueryFunction<false, false>) {
  await db.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
      version integer PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`,
  );
  const applied = (await db.query(
    `SELECT version FROM schema_migrations ORDER BY version`,
  )) as { version: number }[];
  const done = new Set(applied.map((row) => row.version));
  for (const migration of migrations) {
    if (done.has(migration.version)) continue;
    for (const statement of migration.statements) await db.query(statement);
    await db.query(
      `INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING`,
      [migration.version],
    );
  }
}

export function ensureMigrated(): Promise<void> {
  const db = sql();
  migrationPromise ??= (async () => {
    // A cold database can refuse the first try. Each migration statement is
    // idempotent and the version row is written last, so a full retry is safe.
    for (let attempt = 1; ; attempt++) {
      try {
        await runMigrations(db);
        return;
      } catch (error) {
        if (attempt >= 3) throw error;
        await new Promise((resolve) => setTimeout(resolve, 250 * attempt));
      }
    }
  })().catch((error) => {
    migrationPromise = null;
    throw error;
  });
  return migrationPromise;
}
