import Link from "next/link";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions";
import { Logo } from "@/components/AuthShell";
import { currentUser } from "@/lib/auth";
import { getRole } from "@/lib/roles";
import { FIELDS, KIND_LABEL, getVerification } from "@/lib/verification";
import { VerifyForm } from "./VerifyForm";

export default async function VerifyPage() {
  const user = await currentUser();
  if (!user) redirect("/login");
  const kind = getRole(user.role)?.verification;
  if (kind !== "kyc" && kind !== "kyb") redirect("/dashboard");
  const v = await getVerification(user.id);
  if (v?.status === "approved") redirect("/dashboard");

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-orange-100 bg-white px-6 py-4">
        <Logo />
        <form action={logout}>
          <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50">
            Sign out
          </button>
        </form>
      </header>
      <main className="mx-auto w-full max-w-lg flex-1 p-6 lg:p-10">
        <h1 className="text-2xl font-bold">{KIND_LABEL[kind]}</h1>
        {v?.status === "pending" ? (
          <div className="mt-6 rounded-2xl border border-orange-100 bg-white p-6">
            <p className="font-semibold">Your details are being reviewed.</p>
            <p className="mt-2 text-sm text-slate-600">
              Submitted {v.submittedAt} UTC. Your workspace unlocks once an administrator approves
              your account.
            </p>
            <Link href="/dashboard" className="mt-4 inline-block text-sm font-semibold text-brand">
              Back to dashboard
            </Link>
          </div>
        ) : (
          <>
            <p className="mt-2 text-slate-600">
              {kind === "kyb"
                ? "Before your business can use IslandCare, we need to confirm it is registered and licensed."
                : "Before you can work on IslandCare, we need to confirm who you are."}
            </p>
            {v?.status === "rejected" && (
              <p role="status" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                Your last submission was not approved{v.note ? `: ${v.note}` : "."} Correct the
                details and submit again.
              </p>
            )}
            <div className="mt-6">
              <VerifyForm fields={FIELDS[kind]} initial={v?.data ?? {}} />
            </div>
          </>
        )}
      </main>
    </div>
  );
}

export const instant = false;
