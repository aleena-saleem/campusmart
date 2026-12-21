"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, type ActionResult } from "@/lib/actions/auth";
import { AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    loginAction, {}
  );

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-bg">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2.5 mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#111108] flex items-center justify-center">
              <span className="text-gold font-bold">CM</span>
            </div>
            <span className="text-xl font-bold text-text">CampusMart</span>
          </Link>
          <h1 className="text-2xl font-bold text-text">Welcome back</h1>
          <p className="text-text-muted text-sm mt-1">Sign in to your account</p>
        </div>

        {/* Demo credentials banner */}
        <div className="mb-4 bg-olive-50 border border-olive-200 rounded-xl px-4 py-3 text-sm text-olive-800">
          <p className="font-semibold mb-1">Demo accounts:</p>
          <p>Buyer → <code className="bg-olive-100 px-1 rounded">student@uni.edu</code> / <code className="bg-olive-100 px-1 rounded">Student@123!</code></p>
          <p>Vendor → <code className="bg-olive-100 px-1 rounded">vendor@uni.edu</code> / <code className="bg-olive-100 px-1 rounded">Vendor@123!</code></p>
          <p>Admin → <code className="bg-olive-100 px-1 rounded">admin@campusmart.edu</code> / <code className="bg-olive-100 px-1 rounded">Admin@123!</code></p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-8 shadow-sm">
          <form action={formAction} className="flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-text">Email address</label>
              <input
                id="email" name="email" type="email" required
                placeholder="you@university.edu" autoComplete="email"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium text-text">Password</label>
                <Link href="/help/forgot-password" className="text-xs text-olive-700 hover:text-olive-800">
                  Forgot password?
                </Link>
              </div>
              <input
                id="password" name="password" type="password" required
                placeholder="••••••••" autoComplete="current-password"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
              />
            </div>

            {state.error && (
              <div className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{state.error}</span>
              </div>
            )}

            <button
              type="submit" disabled={pending}
              className="w-full bg-olive-700 text-white font-semibold py-3 rounded-xl hover:bg-olive-800 transition-colors disabled:opacity-60 mt-1 flex items-center justify-center gap-2"
            >
              {pending ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                  </svg>
                  Signing in…
                </>
              ) : "Sign In"}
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
