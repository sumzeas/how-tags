"use server";

import { after } from "next/server";
import { requestPasswordReset } from "@/lib/auth/passwordReset";
import { appUrl, assertEmailConfigured, sendEmail } from "@/lib/email/mailer";
import { getUserStore } from "@/lib/users/db";
import { InvalidEmailError, normalizeEmail } from "@/lib/users/email";

export interface ForgotPasswordState {
  error?: string;
  sent?: boolean;
  /** Echoed back so the email field isn't cleared after submitting. */
  email?: string;
}

export async function sendResetLink(_: ForgotPasswordState, formData: FormData): Promise<ForgotPasswordState> {
  const email = String(formData.get("email") ?? "");
  try {
    normalizeEmail(email);
    assertEmailConfigured();
  } catch (err) {
    if (err instanceof InvalidEmailError) return { error: err.message, email };
    console.error(err);
    return { error: "Password reset isn't available right now. Try again later.", email };
  }

  // Runs after the response, so neither the message nor the response time
  // reveals whether the email is registered.
  after(async () => {
    try {
      await requestPasswordReset(getUserStore(), email, (to, token) =>
        sendEmail({
          to,
          subject: "Reset your HowTags password",
          text: [
            "Someone asked to reset the password for your HowTags account.",
            `To choose a new password, open this link within 1 hour:\n${appUrl(`/reset-password?token=${token}`)}`,
            "If this wasn't you, ignore this email. Your password hasn't changed.",
          ].join("\n\n"),
        }),
      );
    } catch (err) {
      console.error("Could not send a password reset email:", err);
    }
  });
  return { sent: true, email };
}
