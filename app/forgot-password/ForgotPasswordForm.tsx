"use client";

import Link from "next/link";
import { useActionState } from "react";
import { sendResetLink, type ForgotPasswordState } from "./actions";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(sendResetLink, {} as ForgotPasswordState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {/* The form stays visible after sending: Next.js keeps this page's state
          when you navigate away and back, and you may need another link. */}
      {state.sent ? (
        <p role="status">
          If an account uses that email, we&apos;ve sent it a link to reset the password. The link works for 1 hour.
          If you don&apos;t see it, check your spam folder.
        </p>
      ) : (
        <p>Enter the email you signed up with and we&apos;ll send you a link to choose a new password.</p>
      )}
      <label className="flex flex-col gap-1">
        Email
        <input
          name="email"
          type="email"
          defaultValue={state.email}
          required
          autoComplete="email"
          className="rounded border px-3 py-2"
        />
      </label>
      {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="rounded bg-foreground px-4 py-2 text-background disabled:opacity-50">
        {pending ? "Sending…" : "Send reset link"}
      </button>
      <Link href="/sign-in" className="text-sm underline">Back to sign in</Link>
    </form>
  );
}
