import "server-only";
import { createHash, randomBytes } from "node:crypto";

/** A random secret for a session cookie or a password reset link. */
export function newToken(): string {
  return randomBytes(32).toString("base64url");
}

// The database keeps only this hash, so a leaked database file can't be used
// to sign in as anyone or to reset their password.
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
