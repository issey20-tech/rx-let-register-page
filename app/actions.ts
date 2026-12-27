"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, createUser, currentUser, deleteUser, endSession, isAdmin, startSession } from "@/lib/auth";
import { FIELDS, review, submitVerification } from "@/lib/verification";
import { getRole } from "@/lib/roles";

export type FormState = { error?: string; values?: Record<string, string> };

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function register(_prev: FormState, form: FormData): Promise<FormState> {
  const role = text(form, "role");
  const fullName = text(form, "full_name");
  const email = text(form, "email").toLowerCase();
  const phone = text(form, "phone");
  const password = String(form.get("password") ?? "");
  const values = { role, full_name: fullName, email, phone };

  if (!getRole(role)) return { error: "Choose an account type.", values };
  if (fullName.length < 2 || fullName.length > 100)
    return { error: "Enter your full name.", values };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200)
    return { error: "Enter a valid email address.", values };
  if (phone && !/^[+\d][\d\s-]{5,19}$/.test(phone))
    return { error: "Enter a valid phone number, or leave it empty.", values };
  if (password.length < 8) return { error: "Password must be at least 8 characters.", values };
  if (password.length > 72) return { error: "Password must be 72 characters or fewer.", values };

  const id = await createUser({ role, fullName, email, phone: phone || null, password });
  if (id === null)
    return { error: "An account with this email already exists. Try signing in.", values };

  await startSession(id);
  redirect("/dashboard");
}

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const id = email && password ? await checkPassword(email, password.slice(0, 72)) : null;
  if (id === null) return { error: "Wrong email or password.", values: { email } };
  await startSession(id);
  redirect("/dashboard");
}

export async function logout() {
  await endSession();
  redirect("/login");
}

export async function submitVerificationAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) redirect("/login");
  const kind = getRole(user.role)?.verification;
  if (kind !== "kyc" && kind !== "kyb") redirect("/dashboard");

  const values: Record<string, string> = {};
  for (const f of FIELDS[kind]) {
    const v = text(form, f.name);
    values[f.name] = v;
  }
  for (const f of FIELDS[kind]) {
    const v = values[f.name];
    if (v.length < 2 || v.length > 200) return { error: `Fill in "${f.label}".`, values };
    if (f.type === "date" && !/^\d{4}-\d{2}-\d{2}$/.test(v))
      return { error: `Enter a valid date for "${f.label}".`, values };
  }
  if (form.get("confirm") !== "on")
    return { error: "Confirm that the details are true and correct.", values };

  const saved = await submitVerification(user.id, kind, values);
  if (!saved) return { error: "Your details are already submitted.", values };
  revalidatePath("/verify");
  revalidatePath("/dashboard");
  redirect("/verify");
}

export async function reviewAction(form: FormData) {
  const user = await currentUser();
  if (!isAdmin(user)) redirect("/login");
  const userId = Number(form.get("user_id"));
  const decision = String(form.get("decision"));
  const note = text(form, "note").slice(0, 500);
  if (Number.isInteger(userId) && (decision === "approved" || decision === "rejected")) {
    await review(userId, decision, note || null);
  }
  revalidatePath("/admin");
  redirect("/admin");
}

export async function deleteUserAction(form: FormData) {
  const user = await currentUser();
  if (!user || !isAdmin(user)) redirect("/login");
  const userId = Number(form.get("user_id"));
  // Admins cannot delete their own account from here.
  if (Number.isInteger(userId) && userId !== user.id) await deleteUser(userId);
  revalidatePath("/admin");
  redirect("/admin");
}
