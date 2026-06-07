import Link from "next/link";
import { ReactNode } from "react";

export function AppShell({
  title,
  subtitle,
  theme = "default",
  children,
  actions,
}: {
  title: string;
  subtitle?: string;
  theme?: "default" | "kid";
  children: ReactNode;
  actions?: ReactNode;
}) {
  const isKid = theme === "kid";

  return (
    <div
      className={
        isKid
          ? "min-h-full flex flex-col bg-gradient-to-b from-sky-100 via-indigo-50 to-violet-100"
          : "min-h-full flex flex-col bg-slate-50"
      }
    >
      <header
        className={
          isKid
            ? "border-b border-white/60 bg-white/70 backdrop-blur"
            : "border-b border-slate-200 bg-white"
        }
      >
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <Link
              href="/"
              className="text-sm font-bold tracking-tight text-indigo-700"
            >
              Cod-IE
            </Link>
            <h1 className="text-xl font-bold text-slate-900">{title}</h1>
            {subtitle ? (
              <p className="text-sm text-slate-600">{subtitle}</p>
            ) : null}
          </div>
          {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
