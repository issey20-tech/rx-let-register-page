import Link from "next/link";
import { redirect } from "next/navigation";
import { logout, pharmacyUpdateAction } from "@/app/actions";
import { Logo } from "@/components/AuthShell";
import { currentUser } from "@/lib/auth";
import { STATUS_LABEL, isApprovedPharmacy, listForPharmacy } from "@/lib/prescriptions";

export default async function OrdersPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role !== "pharmacy" || !(await isApprovedPharmacy(user.id))) redirect("/dashboard");
  const items = await listForPharmacy(user.id);
  const waiting = items.filter((p) => p.status === "sent").length;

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
      <main className="mx-auto w-full max-w-2xl flex-1 p-6 lg:p-10">
        <h1 className="text-2xl font-bold">Prescriptions</h1>
        <p className="mt-2 text-slate-600">
          {items.length === 0
            ? "No prescriptions have been sent to you yet."
            : `${waiting} waiting for your answer, ${items.length} in total.`}
        </p>
        <ul className="mt-6 space-y-4">
          {items.map((p) => (
            <li key={p.id} className="rounded-2xl border border-orange-100 bg-white p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{p.fullName}</p>
                  <p className="text-sm text-slate-600">
                    {p.phone ?? p.email} · sent {p.createdAt} UTC
                  </p>
                </div>
                <span className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-brand">
                  {p.status === "sent" ? "New" : STATUS_LABEL[p.status]}
                </span>
              </div>
              {p.note && <p className="mt-2 text-sm">Patient note: {p.note}</p>}
              <a href={`/prescriptions/${p.id}/image`} target="_blank" rel="noreferrer" className="mt-3 block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/prescriptions/${p.id}/image`} alt={`Prescription from ${p.fullName}`} className="max-h-80 w-full rounded-lg object-contain" />
              </a>
              {p.pharmacyNote && <p className="mt-2 text-sm text-slate-600">Your note: {p.pharmacyNote}</p>}
              {p.status === "sent" && (
                <form action={pharmacyUpdateAction} className="mt-3 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={p.id} />
                  <input name="note" maxLength={300} placeholder="Note to the patient (optional)" aria-label="Note to the patient" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <button name="next" value="preparing" className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white">Accept</button>
                  <button name="next" value="rejected" className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">Reject</button>
                </form>
              )}
              {p.status === "preparing" && (
                <form action={pharmacyUpdateAction} className="mt-3 flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={p.id} />
                  <input name="note" maxLength={300} placeholder="Note to the patient (optional)" aria-label="Note to the patient" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                  <button name="next" value="ready" className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white">Mark as ready</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

export const instant = false;
