import { redirect } from "next/navigation";
import { logout } from "@/app/actions";
import { Logo } from "@/components/AuthShell";
import Link from "next/link";
import { currentUser, isAdmin } from "@/lib/auth";
import { getRole } from "@/lib/roles";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const role = getRole(user.role);

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-orange-100 bg-white px-6 py-4">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden text-slate-600 sm:inline">{user.email}</span>
          {isAdmin(user) && (
            <Link href="/admin" className="font-medium text-brand">Admin</Link>
          )}
          <form action={logout}>
            <button className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium hover:bg-slate-50">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 p-6 lg:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-sm font-semibold text-brand">
          <span aria-hidden>{role?.icon}</span> {role?.label ?? user.role}
        </span>
        <h1 className="mt-4 text-3xl font-bold">Hello, {user.fullName}</h1>
        <p className="mt-2 text-slate-600">{role?.blurb}</p>

        <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-slate-500">
          Your workspace
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          {role?.tasks.map((t) => (
            <div key={t} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <p className="font-semibold">{t}</p>
              <p className="mt-2 text-sm text-slate-500">Coming soon</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export const instant = false;
