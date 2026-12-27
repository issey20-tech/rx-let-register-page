import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/AuthShell";
import { currentUser } from "@/lib/auth";
import { RegisterForm } from "./RegisterForm";

export default async function RegisterPage() {
  if (await currentUser()) redirect("/dashboard");
  return (
    <AuthShell title="Create your account" subtitle="Pick the account type that fits you.">
      <RegisterForm />
      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand">Sign in</Link>
      </p>
    </AuthShell>
  );
}

export const instant = false;
