"use client";

import { Button } from "@/components/ui/button";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState, Suspense } from "react";

function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const defaultRole = searchParams.get("role") === "teacher" ? "teacher" : "student";
  const [role, setRole] = useState<"teacher" | "student">(defaultRole);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);

    const result =
      role === "teacher"
        ? await signIn("teacher", {
            email: form.get("email") as string,
            password: form.get("password") as string,
            redirect: false,
          })
        : await signIn("student", {
            joinCode: form.get("joinCode") as string,
            nickname: form.get("nickname") as string,
            redirect: false,
          });

    setLoading(false);

    if (result?.error) {
      setError(
        role === "teacher"
          ? "Invalid email or password."
          : "Could not join class. Check your class code and nickname.",
      );
      return;
    }

    router.push(role === "teacher" ? "/teacher" : "/student");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="mb-8 flex rounded-xl bg-slate-100 p-1">
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
            role === "student" ? "bg-white text-indigo-700 shadow" : "text-slate-600"
          }`}
          onClick={() => setRole("student")}
        >
          Student
        </button>
        <button
          type="button"
          className={`flex-1 rounded-lg py-2 text-sm font-semibold ${
            role === "teacher" ? "bg-white text-indigo-700 shadow" : "text-slate-600"
          }`}
          onClick={() => setRole("teacher")}
        >
          Teacher
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-lg border border-slate-200">
        {role === "teacher" ? (
          <>
            <label className="block text-sm font-medium text-slate-700">
              School email
              <input
                name="email"
                type="email"
                required
                defaultValue="teacher@maple.edu"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Password
              <input
                name="password"
                type="password"
                required
                defaultValue="teacher123"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
          </>
        ) : (
          <>
            <label className="block text-sm font-medium text-slate-700">
              Class code
              <input
                name="joinCode"
                type="text"
                required
                placeholder="e.g. BEEP42"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 uppercase"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Nickname (first name only)
              <input
                name="nickname"
                type="text"
                required
                minLength={2}
                maxLength={24}
                placeholder="Alex"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </label>
            <p className="text-xs text-slate-500">
              No email needed. Your teacher can see progress by nickname.
            </p>
          </>
        )}

        {error ? (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</p>
        ) : null}

        <Button type="submit" variant={role === "student" ? "kid" : "primary"} className="w-full" disabled={loading}>
          {loading ? "Signing in…" : role === "teacher" ? "Sign in" : "Join class"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        <Link href="/" className="text-indigo-600 hover:underline">
          ← Back to home
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-full bg-slate-50 flex flex-col">
      <div className="mx-auto w-full max-w-lg px-4 py-12">
        <h1 className="mb-2 text-center text-3xl font-bold text-slate-900">Sign in to Cod-IE</h1>
        <p className="mb-8 text-center text-slate-600">
          Students join with a class code. Teachers use their school email.
        </p>
        <Suspense fallback={<p className="text-center">Loading…</p>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
