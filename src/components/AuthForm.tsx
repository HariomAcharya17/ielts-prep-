"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, signup, type FormState } from "@/app/actions";
import { btn } from "./ui";

const input = "mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export function AuthForm({ mode, next }: { mode: "login" | "signup"; next?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(mode === "login" ? login : signup, {});
  return (
    <form action={action} className="space-y-4">
      {next && <input type="hidden" name="next" value={next} />}
      {mode === "signup" && (
        <label className="block text-sm font-medium text-slate-700">
          Name
          <input name="name" required autoComplete="name" className={input} />
        </label>
      )}
      <label className="block text-sm font-medium text-slate-700">
        Email
        <input name="email" type="email" required autoComplete="email" className={input} />
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Password
        <input name="password" type="password" required minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "signup" ? "new-password" : "current-password"} className={input} />
      </label>
      {mode === "signup" && (
        <label className="block text-sm font-medium text-slate-700">
          Target band
          <select name="targetBand" defaultValue="7" className={input}>
            {[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((b) => (
              <option key={b} value={b}>{b.toFixed(1)}</option>
            ))}
          </select>
        </label>
      )}
      {state.error && <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{state.error}</p>}
      <button className={`${btn.primary} w-full py-2.5`} disabled={pending}>
        {pending ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
      <p className="text-center text-sm text-slate-600">
        {mode === "login" ? (
          <>No account yet? <Link className="font-semibold text-indigo-600" href={`/signup${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Sign up free</Link></>
        ) : (
          <>Already registered? <Link className="font-semibold text-indigo-600" href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Sign in</Link></>
        )}
      </p>
    </form>
  );
}
