import { createClient, type Client } from "@libsql/client";
import { connection } from "next/server";

// Local development uses a SQLite file. In production set DATABASE_URL
// (and DATABASE_AUTH_TOKEN) to a hosted libSQL/Turso database. Without one,
// a serverless host only has a temporary disk, so accounts are NOT kept:
// the /tmp fallback below is for demos only.
const FALLBACK_URL = process.env.VERCEL ? "file:/tmp/islandcare.db" : "file:local.db";
let client: Client | undefined;
let ready: Promise<void> | undefined;

export async function db(): Promise<Client> {
  // Only talk to the database for a real request, never while Next.js is
  // prerendering: a prerender aborts in-flight queries.
  await connection();
  if (!client) {
    client = createClient({
      url: process.env.DATABASE_URL ?? process.env.TURSO_DATABASE_URL ?? FALLBACK_URL,
      authToken: process.env.DATABASE_AUTH_TOKEN ?? process.env.TURSO_AUTH_TOKEN,
    });
  }
  if (!ready) {
    ready = client
      .batch(
        [
          `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            role TEXT NOT NULL,
            full_name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
          )`,
          `CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            expires_at INTEGER NOT NULL
          )`,
          `CREATE TABLE IF NOT EXISTS prescriptions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            image BLOB NOT NULL,
            note TEXT,
            created_at TEXT NOT NULL DEFAULT (datetime('now'))
          )`,
          `CREATE TABLE IF NOT EXISTS verifications (
            user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
            kind TEXT NOT NULL,
            data TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'pending',
            note TEXT,
            submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
            reviewed_at TEXT
          )`,
        ],
        "write",
      )
      .then(async () => {
        // Columns added after the first release. SQLite has no
        // "ADD COLUMN IF NOT EXISTS", so ignore "duplicate column" errors.
        for (const sql of [
          "ALTER TABLE prescriptions ADD COLUMN pharmacy_id INTEGER",
          "ALTER TABLE prescriptions ADD COLUMN status TEXT NOT NULL DEFAULT 'saved'",
          "ALTER TABLE prescriptions ADD COLUMN pharmacy_note TEXT",
        ]) {
          try {
            await client!.execute(sql);
          } catch (e) {
            if (!String(e).includes("duplicate column")) throw e;
          }
        }
      });
    // Do not keep a failed setup around: let the next request try again.
    ready.catch(() => {
      ready = undefined;
    });
  }
  await ready;
  return client;
}
