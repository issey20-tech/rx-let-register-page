import "server-only";
import { db } from "./db";

export const MAX_BYTES = 2 * 1024 * 1024;
export const MAX_PER_USER = 20;

// saved: not sent to a pharmacy yet. sent: waiting for the pharmacy.
export type RxStatus = "saved" | "sent" | "preparing" | "ready" | "rejected";

export const STATUS_LABEL: Record<RxStatus, string> = {
  saved: "Not sent yet",
  sent: "Sent — waiting for the pharmacy",
  preparing: "Accepted — being prepared",
  ready: "Ready",
  rejected: "Not accepted",
};

export type PrescriptionRow = {
  id: number;
  userId: number;
  note: string | null;
  createdAt: string;
  status: RxStatus;
  pharmacyId: number | null;
  pharmacyName: string | null;
  pharmacyNote: string | null;
  fullName?: string;
  email?: string;
  phone?: string | null;
};

export type Pharmacy = { id: number; name: string };

function pharmacyName(fullName: unknown, data: unknown): string {
  try {
    const n = JSON.parse(String(data)).business_name;
    if (n) return String(n);
  } catch {}
  return String(fullName);
}

// Only pharmacies an admin has approved can receive prescriptions.
export async function listPharmacies(): Promise<Pharmacy[]> {
  const c = await db();
  const r = await c.execute(
    `SELECT u.id, u.full_name, v.data FROM users u
     JOIN verifications v ON v.user_id = u.id
     WHERE u.role = 'pharmacy' AND v.status = 'approved' ORDER BY u.id`,
  );
  return r.rows
    .map((row) => ({ id: Number(row.id), name: pharmacyName(row.full_name, row.data) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function isApprovedPharmacy(userId: number) {
  return (await listPharmacies()).some((p) => p.id === userId);
}

export async function addPrescription(
  userId: number,
  image: Uint8Array,
  note: string | null,
  pharmacyId: number | null,
) {
  const c = await db();
  await c.execute({
    sql: "INSERT INTO prescriptions (user_id, image, note, pharmacy_id, status) VALUES (?, ?, ?, ?, ?)",
    args: [userId, image, note, pharmacyId, pharmacyId ? "sent" : "saved"],
  });
}

export async function countPrescriptions(userId: number) {
  const c = await db();
  const r = await c.execute({ sql: "SELECT COUNT(*) AS n FROM prescriptions WHERE user_id = ?", args: [userId] });
  return Number(r.rows[0].n);
}

const SELECT = `SELECT p.id, p.user_id, p.note, p.created_at, p.status, p.pharmacy_id, p.pharmacy_note,
    u.full_name, u.email, u.phone, ph.full_name AS ph_name, pv.data AS ph_data
  FROM prescriptions p
  JOIN users u ON u.id = p.user_id
  LEFT JOIN users ph ON ph.id = p.pharmacy_id
  LEFT JOIN verifications pv ON pv.user_id = p.pharmacy_id`;

function toRow(row: Record<string, unknown>): PrescriptionRow {
  return {
    id: Number(row.id),
    userId: Number(row.user_id),
    note: row.note ? String(row.note) : null,
    createdAt: String(row.created_at),
    status: String(row.status) as RxStatus,
    pharmacyId: row.pharmacy_id == null ? null : Number(row.pharmacy_id),
    pharmacyName: row.ph_name == null ? null : pharmacyName(row.ph_name, row.ph_data),
    pharmacyNote: row.pharmacy_note ? String(row.pharmacy_note) : null,
    fullName: String(row.full_name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
  };
}

export async function listPrescriptions(userId: number): Promise<PrescriptionRow[]> {
  const c = await db();
  const r = await c.execute({ sql: `${SELECT} WHERE p.user_id = ? ORDER BY p.id DESC`, args: [userId] });
  return r.rows.map(toRow);
}

export async function listForPharmacy(pharmacyId: number): Promise<PrescriptionRow[]> {
  const c = await db();
  const r = await c.execute({
    sql: `${SELECT} WHERE p.pharmacy_id = ? AND p.status != 'saved' ORDER BY p.id DESC LIMIT 200`,
    args: [pharmacyId],
  });
  return r.rows.map(toRow);
}

export async function listAllPrescriptions(): Promise<PrescriptionRow[]> {
  const c = await db();
  const r = await c.execute(`${SELECT} ORDER BY p.id DESC LIMIT 200`);
  return r.rows.map(toRow);
}

export async function getPrescriptionImage(id: number) {
  const c = await db();
  const r = await c.execute({
    sql: "SELECT user_id, pharmacy_id, status, image FROM prescriptions WHERE id = ?",
    args: [id],
  });
  const row = r.rows[0];
  if (!row) return null;
  return {
    userId: Number(row.user_id),
    // The pharmacy it was sent to, if any.
    pharmacyId: row.pharmacy_id != null && row.status !== "saved" ? Number(row.pharmacy_id) : null,
    image: new Uint8Array(row.image as ArrayBuffer),
  };
}

// Only the owner can delete their own upload.
export async function deletePrescription(id: number, userId: number) {
  const c = await db();
  await c.execute({ sql: "DELETE FROM prescriptions WHERE id = ? AND user_id = ?", args: [id, userId] });
}

// The patient sends a saved (or rejected) prescription to a pharmacy.
export async function sendToPharmacy(id: number, userId: number, pharmacyId: number) {
  const c = await db();
  await c.execute({
    sql: `UPDATE prescriptions SET pharmacy_id = ?, status = 'sent', pharmacy_note = NULL
          WHERE id = ? AND user_id = ? AND status IN ('saved', 'rejected')`,
    args: [pharmacyId, id, userId],
  });
}

// The pharmacy moves a prescription along: sent -> preparing -> ready, or
// sent -> rejected.
export async function pharmacyUpdate(
  id: number,
  pharmacyId: number,
  next: "preparing" | "ready" | "rejected",
  note: string | null,
) {
  const from = next === "ready" ? "preparing" : "sent";
  const c = await db();
  await c.execute({
    sql: `UPDATE prescriptions SET status = ?, pharmacy_note = ?
          WHERE id = ? AND pharmacy_id = ? AND status = ?`,
    args: [next, note, id, pharmacyId, from],
  });
}
