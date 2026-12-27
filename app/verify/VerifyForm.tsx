"use client";

import { useActionState } from "react";
import { submitVerificationAction, type FormState } from "@/app/actions";
import { buttonClass, inputClass } from "@/components/AuthShell";

type Field = { name: string; label: string; type?: string; hint?: string };

export function VerifyForm({ fields, initial }: { fields: Field[]; initial: Record<string, string> }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitVerificationAction, {});
  const v = state.values ?? initial;
  return (
    <form action={action} className="space-y-5">
      {fields.map((f) => (
        <label key={f.name} className="block text-sm font-medium">
          {f.label}
          <input name={f.name} type={f.type ?? "text"} required maxLength={200} defaultValue={v[f.name]} className={inputClass} />
          {f.hint && <span className="mt-1 block text-xs font-normal text-slate-500">{f.hint}</span>}
        </label>
      ))}
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="confirm" required className="mt-1" />
        <span>I confirm these details are true and correct, and I agree to them being reviewed.</span>
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "Submitting…" : "Submit for review"}
      </button>
    </form>
  );
}
