import "server-only";
import { db } from "./db";

export type Kind = "kyc" | "kyb";
export type Status = "pending" | "approved" | "rejected";

export type Field = { name: string; label: string; type?: string; hint?: string };

// KYC: individuals (caregivers, dispatch and delivery staff).
// KYB: businesses (pharmacies, laboratories, clinics).
export const FIELDS: Record<Kind, Field[]> = {
  kyc: [
    { name: "legal_name", label: "Full legal name", hint: "As written on your ID." },
    { name: "date_of_birth", label: "Date of birth", type: "date" },
    { name: "id_number", label: "National ID or passport number" },
    { name: "address", label: "Home address" },
    { name: "island", label: "Island / city" },
  ],
  kyb: [
    { name: "business_name", label: "Registered business name" },
    { name: "registration_number", label: "Business registration number" },
    { name: "licence_number", label: "Health / operating licence number" },
    { name: "address", label: "Business address" },
    { name: "contact_person", label: "Contact person" },
    { name: "contact_phone", label: "Contact phone", type: "tel" },
  ],
};

export const KIND_LABEL: Record<Kind, string> = {
  kyc: "Identity check (KYC)",
  kyb: "Business check (KYB)",
};

export type Verification = {
  userId: number;
  kind: Kind;
  data: Record<string, string>;
  status: Status;
  note: string | null;
  submittedAt: string;
};

function parse(row: Record<string, unknown>): Verification {
  let data: Record<string, string> = {};
  try {
    data = JSON.parse(String(row.data));
  } catch {}
  return {
    userId: Number(row.user_id),
    kind: String(row.kind) as Kind,
    data,
    status: String(row.status) as Status,
    note: row.note ? String(row.note) : null,
    submittedAt: String(row.submitted_at),
  };
}

export async function getVerification(userId: number): Promise<Verification | null> {
  const c = await db();
  const r = await c.execute({ sql: "SELECT * FROM verifications WHERE user_id = ?", args: [userId] });
  return r.rows[0] ? parse(r.rows[0]) : null;
}

// Saves a submission. Refused while one is pending or already approved.
export async function submitVerification(userId: number, kind: Kind, data: Record<string, string>) {
  const c = await db();
  const r = await c.execute({
    sql: `INSERT INTO verifications (user_id, kind, data) VALUES (?, ?, ?)
          ON CONFLICT(user_id) DO UPDATE SET
            kind = excluded.kind, data = excluded.data, status = 'pending',
            note = NULL, submitted_at = datetime('now'), reviewed_at = NULL
          WHERE verifications.status = 'rejected'`,
    args: [userId, kind, JSON.stringify(data)],
  });
  return r.rowsAffected > 0;
}

export type PendingRow = Verification & { fullName: string; email: string; role: string };

export async function listPending(): Promise<PendingRow[]> {
  const c = await db();
  const r = await c.execute(
    `SELECT v.*, u.full_name, u.email, u.role FROM verifications v
     JOIN users u ON u.id = v.user_id WHERE v.status = 'pending'
     ORDER BY v.submitted_at LIMIT 200`,
  );
  return r.rows.map((row) => ({
    ...parse(row),
    fullName: String(row.full_name),
    email: String(row.email),
    role: String(row.role),
  }));
}

export async function review(userId: number, status: "approved" | "rejected", note: string | null) {
  const c = await db();
  await c.execute({
    sql: `UPDATE verifications SET status = ?, note = ?, reviewed_at = datetime('now')
          WHERE user_id = ? AND status = 'pending'`,
    args: [status, note, userId],
  });
}
