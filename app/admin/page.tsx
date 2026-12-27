import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { logout, reviewAction } from "@/app/actions";
import { Logo } from "@/components/AuthShell";
import { currentUser, isAdmin, listUsers } from "@/lib/auth";
import { DeleteButton } from "./DeleteButton";
import { ROLES, getRole } from "@/lib/roles";
import { FIELDS, KIND_LABEL, listPending } from "@/lib/verification";
import { listAllPrescriptions } from "@/lib/prescriptions";

export default async function AdminPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!isAdmin(user)) notFound();

  const users = await listUsers();
  const pending = await listPending();
  const prescriptions = await listAllPrescriptions();

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-orange-100 bg-white px-6 py-4">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <Link href="/dashboard" className="font-medium text-brand">Dashboard</Link>
          <form action={logout}>
            <button className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 p-6 lg:p-10">
        <h1 className="text-3xl font-bold">Sign-ups</h1>
        <p className="mt-2 text-slate-600">
          {users.length} account{users.length === 1 ? "" : "s"} registered.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ROLES.map((r) => (
            <div key={r.id} className="rounded-xl border border-orange-100 bg-white p-4">
              <p className="text-sm text-slate-600">{r.label}</p>
              <p className="text-2xl font-bold">{users.filter((u) => u.role === r.id).length}</p>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-xl font-bold">Waiting for verification ({pending.length})</h2>
        {pending.length === 0 && <p className="mt-2 text-slate-600">Nothing to review.</p>}
        <div className="mt-4 space-y-4">
          {pending.map((v) => (
            <div key={v.userId} className="rounded-xl border border-orange-200 bg-white p-5">
              <p className="font-semibold">
                {v.fullName} <span className="font-normal text-slate-600">· {v.email}</span>
              </p>
              <p className="text-sm text-slate-600">
                {getRole(v.role)?.label ?? v.role} · {KIND_LABEL[v.kind]} · submitted {v.submittedAt} UTC
              </p>
              <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                {(FIELDS[v.kind] ?? []).map((f) => (
                  <div key={f.name}>
                    <dt className="text-slate-500">{f.label}</dt>
                    <dd className="font-medium break-words">{v.data[f.name] || "—"}</dd>
                  </div>
                ))}
              </dl>
              <form action={reviewAction} className="mt-4 flex flex-wrap items-center gap-2">
                <input type="hidden" name="user_id" value={v.userId} />
                <input name="note" maxLength={500} placeholder="Reason (shown to the user if rejected)" aria-label="Reason" className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                <button name="decision" value="approved" className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white">Approve</button>
                <button name="decision" value="rejected" className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">Reject</button>
              </form>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-xl font-bold">Prescriptions ({prescriptions.length})</h2>
        {prescriptions.length === 0 && <p className="mt-2 text-slate-600">None uploaded yet.</p>}
        <ul className="mt-4 divide-y divide-orange-50 rounded-xl border border-orange-100 bg-white text-sm">
          {prescriptions.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <span>
                <span className="font-medium">{p.fullName}</span>{" "}
                <span className="text-slate-600">
                  · {p.email} · {p.createdAt} UTC · {p.status}
                  {p.pharmacyName && p.status !== "saved" ? ` → ${p.pharmacyName}` : ""}
                </span>
                {p.note && <span className="block text-slate-600">{p.note}</span>}
              </span>
              <a href={`/prescriptions/${p.id}/image`} target="_blank" rel="noreferrer" className="font-semibold text-brand">
                View photo
              </a>
            </li>
          ))}
        </ul>

        <h2 className="mt-10 text-xl font-bold">All accounts</h2>
        <div className="mt-4 overflow-x-auto rounded-xl border border-orange-100 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-orange-100 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Verification</th>
                <th className="px-4 py-3 font-medium">Signed up (UTC)</th>
                <th className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-orange-50 last:border-0">
                  <td className="px-4 py-3 font-medium">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.phone ?? "—"}</td>
                  <td className="px-4 py-3">{getRole(u.role)?.label ?? u.role}</td>
                  <td className="px-4 py-3">
                    {getRole(u.role)?.verification === "none" ? "Not needed" : (u.verification ?? "Not submitted")}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.createdAt}</td>
                  <td className="px-4 py-3">
                    {u.id !== user.id && <DeleteButton userId={u.id} name={u.fullName} />}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">No sign-ups yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

export const instant = false;
