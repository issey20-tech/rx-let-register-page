import Link from "next/link";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2 font-bold text-lg">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-white">✚</span>
      <span className={light ? "text-white" : "text-ink"}>IslandCare</span>
    </Link>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col lg:flex-row">
      <aside className="flex flex-col justify-between gap-10 bg-brand-dark p-8 text-white lg:w-2/5 lg:p-12">
        <Logo light />
        <div>
          <h2 className="text-3xl font-bold leading-tight">Care that crosses the water.</h2>
          <p className="mt-4 max-w-sm text-indigo-200">
            Medicine delivery, home lab tests, caregivers and clinic services — patients and
            providers on one platform.
          </p>
        </div>
        <p className="text-sm text-indigo-300">© IslandCare</p>
      </aside>
      <main className="flex flex-1 justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="mt-1 text-slate-600">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}

export const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-brand focus:ring-2 focus:ring-indigo-200";
export const buttonClass =
  "w-full rounded-lg bg-brand px-4 py-3 font-semibold text-white hover:bg-brand-dark disabled:opacity-60";
