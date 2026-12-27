"use client";

import { useActionState, useState } from "react";
import { register, type FormState } from "@/app/actions";
import { ROLES } from "@/lib/roles";
import { buttonClass, inputClass } from "@/components/AuthShell";

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(register, {});
  const v = state.values ?? {};
  const [role, setRole] = useState(v.role || "patient");

  return (
    <form action={action} className="space-y-5">
      <fieldset>
        <legend className="text-sm font-medium">I am a…</legend>
        <input type="hidden" name="role" value={role} />
        <div className="mt-2 grid grid-cols-2 gap-2">
          {ROLES.map((r) => (
            <button
              key={r.id}
              type="button"
              aria-pressed={role === r.id}
              onClick={() => setRole(r.id)}
              className={`rounded-xl border p-3 text-left transition ${
                role === r.id
                  ? "border-brand bg-indigo-50 ring-2 ring-indigo-200"
                  : "border-slate-200 bg-white hover:border-slate-400"
              }`}
            >
              <span aria-hidden className="text-xl">{r.icon}</span>
              <span className="mt-1 block font-semibold">{r.label}</span>
              <span className="block text-xs text-slate-600">{r.blurb}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <label className="block text-sm font-medium">
        Full name
        <input name="full_name" required defaultValue={v.full_name} autoComplete="name" className={inputClass} />
      </label>
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" required defaultValue={v.email} autoComplete="email" className={inputClass} />
      </label>
      <label className="block text-sm font-medium">
        Phone <span className="font-normal text-slate-500">(optional)</span>
        <input name="phone" type="tel" defaultValue={v.phone} autoComplete="tel" className={inputClass} />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={inputClass} />
        <span className="mt-1 block text-xs font-normal text-slate-500">At least 8 characters.</span>
      </label>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
