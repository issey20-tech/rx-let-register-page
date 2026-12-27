"use server";

import { redirect } from "next/navigation";
import { checkPassword, createUser, endSession, startSession } from "@/lib/auth";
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
