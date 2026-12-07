import "server-only";
import { emailLookupKey, normalizeEmail } from "@/lib/users/email";
import { hashPassword } from "@/lib/users/password";
import type { PasswordResetStore, SessionStore, UserStore } from "@/lib/users/store";
import { hashToken, newToken } from "./token";

// Emails are never stored, and resets don't need them to be: the user types
// their address, its HMAC finds the account, and the link goes to the address
// they typed.

const RESET_MS = 60 * 60 * 1000;
// Also the most reset emails an account can be sent per hour, so nobody can
// flood someone else's inbox.
const MAX_LIVE_LINKS = 3;

type ResetStore = UserStore & SessionStore & PasswordResetStore;

/**
 * Creates a reset link for the account using `email` and passes its token to
 * `send`. Does nothing if there's no such account or it has too many live
 * links; callers must not reveal which. Throws InvalidEmailError.
 */
export async function requestPasswordReset(
  store: ResetStore,
  email: string,
  send: (to: string, token: string) => Promise<void>,
): Promise<void> {
  // Send to the normalized address, the one the HMAC matched. Lowercasing can
  // turn a look-alike character into a plain letter, so the raw input could be
  // someone else's mailbox.
  const to = normalizeEmail(email);
  const user = store.findByEmailHmac(emailLookupKey(to));
  if (!user) return;

  const token = newToken();
  const tokenHash = hashToken(token);
  const created = store.transaction(() => {
    if (store.countPasswordResets(user.id) >= MAX_LIVE_LINKS) return false;
    store.createPasswordReset(tokenHash, user.id, new Date(Date.now() + RESET_MS).toISOString());
    return true;
  });
  if (!created) return;

  try {
    await send(to, token);
  } catch (err) {
    // An email that never went out shouldn't count toward the limit.
    store.deletePasswordReset(tokenHash);
    throw err;
  }
}

/** Whether a reset link still works. Doesn't use it up, since mail scanners open links too. */
export function isResetTokenValid(store: PasswordResetStore, token: string): boolean {
  return store.findPasswordResetUserId(hashToken(token)) !== undefined;
}

/**
 * Sets a new password, then ends all of the account's sessions and reset
 * links. Returns false if the link is unknown, expired or already used.
 * Throws InvalidPasswordError, which leaves the link usable.
 */
export async function resetPassword(store: ResetStore, token: string, password: string): Promise<boolean> {
  // Checked first so made-up tokens don't cost a slow password hash.
  if (!isResetTokenValid(store, token)) return false;
  const passwordHash = await hashPassword(password);

  return store.transaction(() => {
    // Checked again because the link may have been used while hashing.
    const userId = store.findPasswordResetUserId(hashToken(token));
    if (!userId) return false;
    store.updatePasswordHash(userId, passwordHash);
    store.deleteUserPasswordResets(userId);
    store.deleteUserSessions(userId);
    return true;
  });
}
