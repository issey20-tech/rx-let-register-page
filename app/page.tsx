import Link from "next/link";
import { Logo } from "@/components/AuthShell";
import { currentUser } from "@/lib/auth";
import { ROLES } from "@/lib/roles";

export default async function Home() {
  const user = await currentUser();
  return (
    <div className="flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-5">
        <Logo />
        <nav className="flex items-center gap-3 text-sm font-semibold">
          {user ? (
            <Link href="/dashboard" className="rounded-lg bg-brand px-4 py-2 text-white">Dashboard</Link>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-brand">Sign in</Link>
              <Link href="/register" className="rounded-lg bg-brand px-4 py-2 text-white">Get started</Link>
            </>
          )}
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 pb-16">
        <section className="py-14 text-center">
          <h1 className="mx-auto max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Care that crosses <span className="text-accent">the water</span>.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-slate-600">
            Medicine delivery, home lab tests, caregivers and clinic services — one place for
            patients and the people who look after them.
          </p>
          {!user && (
            <Link href="/register" className="mt-8 inline-block rounded-lg bg-accent px-6 py-3 font-semibold text-white">
              Create your account
            </Link>
          )}
        </section>
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ROLES.map((r) => (
            <div key={r.id} className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <span aria-hidden className="text-2xl">{r.icon}</span>
              <h2 className="mt-2 font-semibold">{r.label}</h2>
              <p className="mt-1 text-sm text-slate-600">{r.blurb}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

export const instant = false;
