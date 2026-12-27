import "server-only";
import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db } from "./db";

const COOKIE = "session";
const SESSION_DAYS = 14;

export type User = {
  id: number;
  role: string;
  fullName: string;
  email: string;
  phone: string | null;
};

const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");

export async function createUser(input: {
  role: string;
  fullName: string;
  email: string;
  phone: string | null;
  password: string;
}): Promise<number | null> {
  const c = await db();
  const hash = await bcrypt.hash(input.password, 12);
  try {
    const r = await c.execute({
      sql: "INSERT INTO users (role, full_name, email, phone, password_hash) VALUES (?, ?, ?, ?, ?)",
      args: [input.role, input.fullName, input.email, input.phone, hash],
    });
    return Number(r.lastInsertRowid);
  } catch (e) {
    if (String(e).includes("UNIQUE")) return null; // email already registered
    throw e;
  }
}

// Hash compared when the email is unknown, so timing does not reveal
// whether an account exists.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

export async function checkPassword(email: string, password: string): Promise<number | null> {
  const c = await db();
  const r = await c.execute({
    sql: "SELECT id, password_hash FROM users WHERE email = ?",
    args: [email],
  });
  const row = r.rows[0];
  const ok = await bcrypt.compare(password, row ? String(row.password_hash) : DUMMY_HASH);
  return row && ok ? Number(row.id) : null;
}

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const expires = Date.now() + SESSION_DAYS * 86_400_000;
  const c = await db();
  await c.execute({
    sql: "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)",
    args: [sha256(token), userId, expires],
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(expires),
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) {
    const c = await db();
    await c.execute({ sql: "DELETE FROM sessions WHERE token_hash = ?", args: [sha256(token)] });
  }
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const c = await db();
  const r = await c.execute({
    sql: `SELECT u.id, u.role, u.full_name, u.email, u.phone
          FROM sessions s JOIN users u ON u.id = s.user_id
          WHERE s.token_hash = ? AND s.expires_at > unixepoch() * 1000`,
    args: [sha256(token)],
  });
  const row = r.rows[0];
  if (!row) return null;
  return {
    id: Number(row.id),
    role: String(row.role),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
  };
}

// Admins are the accounts whose email is listed in ADMIN_EMAILS
// (comma-separated). Nobody is an admin until that variable is set.
export function isAdmin(user: User | null): boolean {
  if (!user) return false;
  const list = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(user.email.toLowerCase());
}

export type UserRow = User & { createdAt: string; verification: string | null };

export async function listUsers(): Promise<UserRow[]> {
  const c = await db();
  const r = await c.execute(
    `SELECT u.id, u.role, u.full_name, u.email, u.phone, u.created_at, v.status
     FROM users u LEFT JOIN verifications v ON v.user_id = u.id
     ORDER BY u.id DESC LIMIT 1000`,
  );
  return r.rows.map((row) => ({
    id: Number(row.id),
    role: String(row.role),
    fullName: String(row.full_name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    createdAt: String(row.created_at),
    verification: row.status ? String(row.status) : null,
  }));
}

export async function deleteUser(userId: number) {
  const c = await db();
  await c.batch(
    [
      { sql: "DELETE FROM sessions WHERE user_id = ?", args: [userId] },
      { sql: "DELETE FROM verifications WHERE user_id = ?", args: [userId] },
      { sql: "DELETE FROM prescriptions WHERE user_id = ?", args: [userId] },
      { sql: "DELETE FROM users WHERE id = ?", args: [userId] },
    ],
    "write",
  );
}
