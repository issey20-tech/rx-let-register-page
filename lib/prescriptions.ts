import "server-only";
import { db } from "./db";

export const MAX_BYTES = 2 * 1024 * 1024;
export const MAX_PER_USER = 20;

export type PrescriptionRow = {
  id: number;
  userId: number;
  note: string | null;
  createdAt: string;
  fullName?: string;
  email?: string;
};

export async function addPrescription(userId: number, image: Uint8Array, note: string | null) {
  const c = await db();
  await c.execute({
    sql: "INSERT INTO prescriptions (user_id, image, note) VALUES (?, ?, ?)",
    args: [userId, image, note],
  });
}

export async function countPrescriptions(userId: number) {
  const c = await db();
  const r = await c.execute({ sql: "SELECT COUNT(*) AS n FROM prescriptions WHERE user_id = ?", args: [userId] });
  return Number(r.rows[0].n);
}

export async function listPrescriptions(userId: number): Promise<PrescriptionRow[]> {
  const c = await db();
  const r = await c.execute({
    sql: "SELECT id, user_id, note, created_at FROM prescriptions WHERE user_id = ? ORDER BY id DESC",
    args: [userId],
  });
  return r.rows.map((row) => ({
    id: Number(row.id),
    userId: Number(row.user_id),
    note: row.note ? String(row.note) : null,
    createdAt: String(row.created_at),
  }));
}

export async function listAllPrescriptions(): Promise<PrescriptionRow[]> {
  const c = await db();
  const r = await c.execute(
    `SELECT p.id, p.user_id, p.note, p.created_at, u.full_name, u.email
     FROM prescriptions p JOIN users u ON u.id = p.user_id ORDER BY p.id DESC LIMIT 200`,
  );
  return r.rows.map((row) => ({
    id: Number(row.id),
    userId: Number(row.user_id),
    note: row.note ? String(row.note) : null,
    createdAt: String(row.created_at),
    fullName: String(row.full_name),
    email: String(row.email),
  }));
}

export async function getPrescriptionImage(id: number) {
  const c = await db();
  const r = await c.execute({ sql: "SELECT user_id, image FROM prescriptions WHERE id = ?", args: [id] });
  const row = r.rows[0];
  if (!row) return null;
  return { userId: Number(row.user_id), image: new Uint8Array(row.image as ArrayBuffer) };
}

// Only the owner can delete their own upload.
export async function deletePrescription(id: number, userId: number) {
  const c = await db();
  await c.execute({ sql: "DELETE FROM prescriptions WHERE id = ? AND user_id = ?", args: [id, userId] });
}
