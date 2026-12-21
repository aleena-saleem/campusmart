"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type ActionResult } from "@/lib/actions/auth";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(loginAction, {});

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-bg">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#111108] flex items-center justify-center">
              <span className="text-gold font-bold text-sm">CM</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-text">Welcome back</h1>
          <p className="text-text-muted text-sm mt-1">Sign in to your CampusMart account</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-8 shadow-sm">
          <form action={formAction} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Email address</label>
              <input
                name="email" type="email" required
                placeholder="you@university.edu" autoComplete="email"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-text">Password</label>
                <Link href="/help/forgot-password" className="text-xs text-olive-700 hover:text-olive-800">
                  Forgot password?
                </Link>
              </div>
              <input
                name="password" type="password" required
                placeholder="••••••••" autoComplete="current-password"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint"
              />
            </div>

            {state.error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-xl">
                {state.error}
              </p>
            )}

            <button
              type="submit" disabled={pending}
              className="w-full bg-olive-700 text-white font-semibold py-3 rounded-xl hover:bg-olive-800 transition-colors disabled:opacity-50 mt-1"
            >
              {pending ? "Signing in…" : "Sign In"}
            </button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-olive-700 hover:text-olive-800 font-medium">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
