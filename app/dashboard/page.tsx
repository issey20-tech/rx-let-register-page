import { redirect } from "next/navigation";
import { logout } from "@/app/actions";
import { Logo } from "@/components/AuthShell";
import Link from "next/link";
import { currentUser, isAdmin } from "@/lib/auth";
import { getRole } from "@/lib/roles";
import { getVerification } from "@/lib/verification";

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const role = getRole(user.role);
  const needsCheck = role?.verification === "kyc" || role?.verification === "kyb";
  const check = needsCheck ? await getVerification(user.id) : null;
  const locked = needsCheck && check?.status !== "approved";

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

        {locked ? (
          <div className="mt-10 rounded-2xl border border-orange-200 bg-white p-6">
            <p className="font-semibold">
              {check?.status === "pending"
                ? "Your verification is being reviewed"
                : check?.status === "rejected"
                  ? "Your verification was not approved"
                  : "Verify your account to unlock your workspace"}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {check?.status === "pending"
                ? "An administrator is checking your details. Your workspace unlocks once you are approved."
                : role?.verification === "kyb"
                  ? "We need your business registration and licence details."
                  : "We need a few details to confirm who you are."}
            </p>
            <Link href="/verify" className="mt-4 inline-block rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white">
              {check?.status === "pending" ? "View status" : check?.status === "rejected" ? "Fix and resubmit" : "Start verification"}
            </Link>
          </div>
        ) : (
          <>
            {needsCheck && (
              <p className="mt-4 inline-block rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-800">
                ✓ Verified
              </p>
            )}
        <h2 className="mt-10 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Your workspace
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-3">
              {role?.tasks.map((t) =>
                (user.role === "patient" && t === "Upload a prescription") ||
                (user.role === "pharmacy" && t === "Review new prescriptions") ? (
                  <Link key={t} href={user.role === "patient" ? "/prescriptions" : "/orders"} className="rounded-2xl border border-brand bg-white p-5 shadow-sm hover:bg-indigo-50">
                    <p className="font-semibold">{t}</p>
                    <p className="mt-2 text-sm font-semibold text-brand">
                      {user.role === "patient" ? "Upload a photo →" : "Open prescriptions →"}
                    </p>
                  </Link>
                ) : (
                  <div key={t} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                    <p className="font-semibold">{t}</p>
                    <p className="mt-2 text-sm text-slate-500">Coming soon</p>
                  </div>
                ),
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export const instant = false;
