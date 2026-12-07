"use server";

import { redirect } from "next/navigation";
import { resetPassword } from "@/lib/auth/passwordReset";
import { clearStaleSession } from "@/lib/auth/session";
import { getUserStore } from "@/lib/users/db";
import { InvalidPasswordError } from "@/lib/users/password";

/** Returns an error to show, or redirects once the password has changed. */
export async function chooseNewPassword(formData: FormData): Promise<{ error: string }> {
  const token = String(formData.get("token") ?? "");
  const password = String(formData.get("password") ?? "");
  try {
    if (!(await resetPassword(getUserStore(), token, password))) {
      return { error: "This link has expired or was already used. Request a new one." };
    }
  } catch (err) {
    if (err instanceof InvalidPasswordError) return { error: err.message };
    throw err;
  }
  // The reset ended this account's sessions, which may include this browser's.
  await clearStaleSession();
  redirect("/reset-password/done");
}
