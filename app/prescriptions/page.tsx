import Link from "next/link";
import { redirect } from "next/navigation";
import { deletePrescriptionAction, logout, sendPrescriptionAction } from "@/app/actions";
import { Logo } from "@/components/AuthShell";
import { currentUser } from "@/lib/auth";
import { STATUS_LABEL, listPharmacies, listPrescriptions } from "@/lib/prescriptions";
import { UploadForm } from "./UploadForm";

export default async function PrescriptionsPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "patient") redirect("/dashboard");
  const items = await listPrescriptions(user.id);
  const pharmacies = await listPharmacies();

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-orange-100 bg-white px-6 py-4">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <Link href="/dashboard" className="font-medium text-brand">Dashboard</Link>
          <form action={logout}>
            <button className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50">Sign out</button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-lg flex-1 p-6 lg:p-10">
        <h1 className="text-2xl font-bold">Upload a prescription</h1>
        <p className="mt-2 text-slate-600">Take a clear photo of your prescription, or choose one from your phone.</p>
        <div className="mt-6">
          <UploadForm pharmacies={pharmacies} />
        </div>

        <h2 className="mt-10 text-lg font-bold">Your prescriptions ({items.length})</h2>
        {items.length === 0 && <p className="mt-2 text-slate-600">Nothing uploaded yet.</p>}
        <ul className="mt-4 space-y-4">
          {items.map((p) => (
            <li key={p.id} className="rounded-2xl border border-orange-100 bg-white p-4">
              <a href={`/prescriptions/${p.id}/image`} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/prescriptions/${p.id}/image`} alt={`Prescription uploaded ${p.createdAt}`} className="max-h-64 w-full rounded-lg object-contain" />
              </a>
              <p className="mt-3 text-sm font-semibold">
                {STATUS_LABEL[p.status]}
                {p.pharmacyName && p.status !== "saved" && (
                  <span className="font-normal text-slate-600"> · {p.pharmacyName}</span>
                )}
              </p>
              {p.pharmacyNote && <p className="mt-1 text-sm text-slate-600">Pharmacy says: {p.pharmacyNote}</p>}
              {(p.status === "saved" || p.status === "rejected") && pharmacies.length > 0 && (
                <form action={sendPrescriptionAction} className="mt-3 flex gap-2">
                  <input type="hidden" name="id" value={p.id} />
                  <select name="pharmacy_id" required defaultValue="" aria-label="Pharmacy" className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                    <option value="" disabled>Choose a pharmacy</option>
                    {pharmacies.map((ph) => (
                      <option key={ph.id} value={ph.id}>{ph.name}</option>
                    ))}
                  </select>
                  <button className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">Send</button>
                </form>
              )}
              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <div>
                  <p className="text-slate-600">Uploaded {p.createdAt} UTC</p>
                  {p.note && <p className="mt-1">{p.note}</p>}
                </div>
                <form action={deletePrescriptionAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <button className="rounded-lg border border-red-300 px-3 py-1 font-medium text-red-700 hover:bg-red-50">Delete</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export const instant = false;
