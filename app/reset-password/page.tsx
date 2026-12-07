import Link from "next/link";
import { Suspense } from "react";
import { isResetTokenValid } from "@/lib/auth/passwordReset";
import { getUserStore } from "@/lib/users/db";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/users/password";
import { ResetPasswordForm } from "./ResetPasswordForm";

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-col gap-6 px-4 py-12">
      <h1 className="text-2xl font-semibold">Choose a new password</h1>
      {/* Reads the URL's token, so it has to stream in behind a boundary. */}
      <Suspense fallback={<p>Loading…</p>}>
        <ResetPassword searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function ResetPassword({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !isResetTokenValid(getUserStore(), token)) {
    return (
      <>
        <p>This link has expired or was already used.</p>
        <Link href="/forgot-password" className="underline">Request a new link</Link>
      </>
    );
  }
  return <ResetPasswordForm token={token} passwordMin={PASSWORD_MIN_LENGTH} passwordMax={PASSWORD_MAX_LENGTH} />;
}
