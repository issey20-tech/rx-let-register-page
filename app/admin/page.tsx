import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { logout } from "@/app/actions";
import { Logo } from "@/components/AuthShell";
import { currentUser, isAdmin, listUsers } from "@/lib/auth";
import { ROLES, getRole } from "@/lib/roles";

export default async function AdminPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  if (!isAdmin(user)) notFound();

  const users = await listUsers();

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

        <div className="mt-8 overflow-x-auto rounded-xl border border-orange-100 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-orange-100 text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Phone</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Signed up (UTC)</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b border-orange-50 last:border-0">
                  <td className="px-4 py-3 font-medium">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{u.phone ?? "—"}</td>
                  <td className="px-4 py-3">{getRole(u.role)?.label ?? u.role}</td>
                  <td className="px-4 py-3 text-slate-600">{u.createdAt}</td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">No sign-ups yet.</td>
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
