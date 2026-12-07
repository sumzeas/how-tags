"use client";

import { useActionState, useState } from "react";
import { chooseNewPassword } from "./actions";

interface ResetPasswordFormProps {
  token: string;
  passwordMin: number;
  passwordMax: number;
}

export function ResetPasswordForm({ token, passwordMin, passwordMax }: ResetPasswordFormProps) {
  const [password, setPassword] = useState("");
  // Like sign-up, the confirm box has no `name`, so it's never sent.
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, formAction, pending] = useActionState(async (_: string | undefined, formData: FormData) => {
    if (password !== confirm) return "Passwords don't match.";
    return (await chooseNewPassword(formData)).error;
  }, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <div className="flex flex-col gap-1">
        <label className="flex flex-col gap-1">
          New password
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="new-password"
            aria-describedby="password-hint"
            className="rounded border px-3 py-2"
          />
        </label>
        <span id="password-hint" className="text-sm opacity-70">
          {passwordMin}–{passwordMax} characters.
        </span>
      </div>
      <label className="flex flex-col gap-1">
        Confirm new password
        <input
          type={showPassword ? "text" : "password"}
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          required
          autoComplete="new-password"
          className="rounded border px-3 py-2"
        />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />
        Show password
      </label>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <button type="submit" disabled={pending} className="rounded bg-foreground px-4 py-2 text-background disabled:opacity-50">
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
