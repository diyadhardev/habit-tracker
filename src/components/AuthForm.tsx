"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useState } from "react";
import { Leaf } from "lucide-react";
import { useAuth } from "../context/AuthContext";

type Mode = "login" | "signup";

export default function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, signup } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const nextPath = searchParams.get("next") || "/";
  const isSignup = mode === "signup";

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setPending(true);
    const result = isSignup
      ? await signup(email, password)
      : await login(email, password);
    setPending(false);
    if (!result.ok) {
      setError(result.error || "Request failed");
      return;
    }
    router.replace(nextPath.startsWith("/") ? nextPath : "/");
    router.refresh();
  };

  return (
    <div className="relative flex min-h-[100dvh] items-center justify-center px-4 py-8 sm:py-10">
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        aria-hidden
      >
        <div className="absolute -top-36 left-1/3 h-80 w-80 rounded-full bg-emerald-200/45 blur-3xl" />
        <div className="absolute right-0 bottom-0 h-72 w-72 rounded-full bg-green-200/35 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md rounded-3xl border border-emerald-200/80 bg-white/95 p-6 shadow-sm backdrop-blur-xl sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
            <Leaf className="h-5 w-5" strokeWidth={2.25} />
          </span>
          <div>
            <p className="text-lg font-bold tracking-tight text-emerald-950">
              Diya
            </p>
            <p className="text-xs font-semibold tracking-wider text-emerald-600 uppercase">
              {isSignup ? "Create account" : "Welcome back"}
            </p>
          </div>
        </div>

        <h1 className="text-2xl font-bold text-emerald-950">
          {isSignup ? "Sign up" : "Log in"}
        </h1>
        <p className="mt-1 text-sm text-emerald-800/75">
          {isSignup
            ? "Use your email and password. Each account keeps its own habits."
            : "Sign in to access your habits stored in MongoDB."}
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-semibold text-emerald-800"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-emerald-200 bg-[#f6fcf8] px-3.5 py-2.5 text-base text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 sm:text-sm"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold text-emerald-800"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-emerald-200 bg-[#f6fcf8] px-3.5 py-2.5 text-base text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 sm:text-sm"
              placeholder="At least 8 characters"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="inline-flex w-full items-center justify-center rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {pending
              ? isSignup
                ? "Creating account…"
                : "Signing in…"
              : isSignup
                ? "Create account"
                : "Log in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-emerald-800/80">
          {isSignup ? (
            <>
              Already have an account?{" "}
              <Link
                href="/login"
                className="font-semibold text-emerald-700 underline-offset-2 hover:underline"
              >
                Log in
              </Link>
            </>
          ) : (
            <>
              New here?{" "}
              <Link
                href="/signup"
                className="font-semibold text-emerald-700 underline-offset-2 hover:underline"
              >
                Create an account
              </Link>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
