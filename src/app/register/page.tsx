"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction, type ActionResult } from "@/lib/actions/auth";
import { AlertCircle } from "lucide-react";

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(
    registerAction, {}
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
          <h1 className="text-2xl font-bold text-text">Create your account</h1>
          <p className="text-text-muted text-sm mt-1">Join thousands of students on CampusMart</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-8 shadow-sm">
          <form action={formAction} className="flex flex-col gap-5">

            {/* Name row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="firstName" className="text-sm font-medium text-text">First name</label>
                <input
                  id="firstName" name="firstName" required placeholder="Ali"
                  className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="lastName" className="text-sm font-medium text-text">Last name</label>
                <input
                  id="lastName" name="lastName" required placeholder="Khan"
                  className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
                />
              </div>
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="email" className="text-sm font-medium text-text">Email address</label>
              <input
                id="email" name="email" type="email" required
                placeholder="you@university.edu" autoComplete="email"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="password" className="text-sm font-medium text-text">Password</label>
              <input
                id="password" name="password" type="password" required
                placeholder="Min. 8 characters" autoComplete="new-password"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint text-text"
              />
            </div>

            {/* Role */}
            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-text">I want to…</p>
              <div className="grid grid-cols-2 gap-3">
                {([
                  ["BUYER",  "Buy",  "Browse & reserve products"],
                  ["VENDOR", "Sell", "Open my own store"],
                ] as const).map(([v, l, d]) => (
                  <label
                    key={v}
                    className="flex items-center gap-3 p-3 border border-border rounded-xl cursor-pointer hover:border-olive-400 transition-colors has-[:checked]:border-olive-700 has-[:checked]:bg-olive-50"
                  >
                    <input
                      type="radio" name="role" value={v}
                      defaultChecked={v === "BUYER"}
                      className="text-olive-700 accent-olive-700"
                    />
                    <div>
                      <p className="text-sm font-semibold text-text">{l}</p>
                      <p className="text-xs text-text-muted">{d}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Error */}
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
                  Creating account…
                </>
              ) : "Create Account"}
            </button>
          </form>

          <p className="text-center text-sm text-text-muted mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-olive-700 hover:text-olive-800 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
