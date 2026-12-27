"use client";

import { useActionState, useRef, useState } from "react";
import { uploadPrescriptionAction, type FormState } from "@/app/actions";
import { buttonClass, inputClass } from "@/components/AuthShell";

// Shrinks a phone photo to a JPEG at most 1600px on its long side, so uploads
// stay small and fast.
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("convert"))), "image/jpeg", 0.8),
  );
}

export function UploadForm({ pharmacies }: { pharmacies: { id: number; name: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(uploadPrescriptionAction, {});
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  async function pick(file: File | undefined) {
    setLocalError(null);
    if (!file) return;
    try {
      const small = await shrink(file);
      setPhoto(small);
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(small);
      });
    } catch {
      setPhoto(null);
      setLocalError("We could not read that photo. Try a different one.");
    }
  }

  function submit(form: FormData) {
    form.delete("picker");
    if (photo) form.set("photo", photo, "prescription.jpg");
    action(form);
  }

  const error = localError ?? state.error;
  return (
    <form action={submit} className="space-y-4 rounded-2xl border border-orange-100 bg-white p-5">
      <input
        ref={input}
        name="picker"
        type="file"
        accept="image/*"
        className="sr-only"
        aria-label="Prescription photo"
        onChange={(e) => pick(e.target.files?.[0])}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="w-full rounded-lg border-2 border-dashed border-brand px-4 py-6 font-semibold text-brand hover:bg-indigo-50"
      >
        📷 {photo ? "Choose a different photo" : "Upload photo"}
      </button>
      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Selected prescription" className="max-h-72 w-full rounded-lg object-contain" />
      )}
      <label className="block text-sm font-medium">
        Send to pharmacy
        {pharmacies.length > 0 ? (
          <select name="pharmacy_id" defaultValue="" className={inputClass}>
            <option value="">Save only — choose a pharmacy later</option>
            {pharmacies.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        ) : (
          <span className="mt-1 block font-normal text-slate-500">
            No verified pharmacies yet. Your photo will be saved and you can send it later.
          </span>
        )}
      </label>
      <label className="block text-sm font-medium">
        Note <span className="font-normal text-slate-500">(optional)</span>
        <input name="note" maxLength={300} className={inputClass} />
      </label>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
      )}
      <button type="submit" disabled={pending || !photo} className={buttonClass}>
        {pending ? "Uploading…" : "Save prescription"}
      </button>
    </form>
  );
}
