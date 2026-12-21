"use client";

import Link from "next/link";
import { useActionState } from "react";
import { registerAction, type ActionResult } from "@/lib/actions/auth";

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState<ActionResult, FormData>(registerAction, {});

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-bg">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#111108] flex items-center justify-center">
              <span className="text-gold font-bold text-sm">CM</span>
            </div>
          </Link>
          <h1 className="text-2xl font-bold text-text">Create your account</h1>
          <p className="text-text-muted text-sm mt-1">Join thousands of students on CampusMart</p>
        </div>

        <div className="bg-surface border border-border rounded-2xl p-8 shadow-sm">
          <form action={formAction} className="flex flex-col gap-5">
            <div className="grid grid-cols-2 gap-4">
              {(["firstName", "lastName"] as const).map((n, i) => (
                <div key={n} className="flex flex-col gap-1.5">
                  <label className="text-sm font-medium text-text">
                    {i === 0 ? "First name" : "Last name"}
                  </label>
                  <input
                    name={n} required
                    placeholder={i === 0 ? "Ali" : "Khan"}
                    className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint"
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">University email</label>
              <input
                name="email" type="email" required
                placeholder="2021-cs-100@uni.edu" autoComplete="email"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint"
              />
              <p className="text-xs text-text-muted">Use your official university email</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-text">Password</label>
              <input
                name="password" type="password" required
                placeholder="••••••••" autoComplete="new-password"
                className="px-3.5 py-2.5 text-sm bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-gold placeholder:text-text-faint"
              />
              <p className="text-xs text-text-muted">Minimum 8 characters</p>
            </div>

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium text-text">I want to…</p>
              <div className="grid grid-cols-2 gap-3">
                {([["BUYER","Buy","Browse & reserve"],["VENDOR","Sell","Create a store"]] as const).map(([v, l, d]) => (
                  <label key={v} className="flex items-center gap-3 p-3 border border-border rounded-xl cursor-pointer hover:border-olive-400 transition-colors has-[:checked]:border-olive-700 has-[:checked]:bg-olive-50">
                    <input type="radio" name="role" value={v} defaultChecked={v === "BUYER"} className="text-olive-700" />
                    <div>
                      <p className="text-sm font-medium">{l}</p>
                      <p className="text-xs text-text-muted">{d}</p>
                    </div>
                  </label>
                ))}
              </div>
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
              {pending ? "Creating account…" : "Create Account"}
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
