import { randomBytes } from "node:crypto";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { InvalidEmailError } from "@/lib/users/email";
import { InvalidPasswordError } from "@/lib/users/password";
import { SqliteUserStore } from "@/lib/users/store";
import { UserProfile } from "@/lib/users/UserProfile";
import { isResetTokenValid, requestPasswordReset, resetPassword } from "./passwordReset";
import { hashToken } from "./token";

const EMAIL = "sam@mail.com";
const OLD = "correct horse battery";
const NEW = "a brand new passphrase";
const FUTURE = "2999-01-01T00:00:00.000Z";
const PAST = "2000-01-01T00:00:00.000Z";

let store: SqliteUserStore;
let user: UserProfile;
const send = vi.fn<(to: string, token: string) => Promise<void>>();

beforeAll(() => {
  process.env.EMAIL_HMAC_KEY = randomBytes(32).toString("base64");
});
beforeEach(async () => {
  store = new SqliteUserStore(":memory:");
  send.mockReset().mockResolvedValue();
  user = await UserProfile.create(store, { email: EMAIL, username: "Sam", password: OLD });
});
afterEach(() => store.close());

async function requestToken(): Promise<string> {
  await requestPasswordReset(store, EMAIL, send);
  return send.mock.lastCall![1];
}

describe("requestPasswordReset", () => {
  it("sends a working link to the normalized address", async () => {
    // U+212A (Kelvin sign) lowercases to a plain "k".
    await UserProfile.create(store, { email: "kim@mail.com", username: "Kim", password: OLD });
    await requestPasswordReset(store, " \u212Aim@Mail.com ", send);
    expect(send).toHaveBeenCalledExactlyOnceWith("kim@mail.com", expect.any(String));
    expect(isResetTokenValid(store, send.mock.lastCall![1])).toBe(true);
  });

  it("sends nothing for an unknown email and rejects an invalid one", async () => {
    await requestPasswordReset(store, "nobody@mail.com", send);
    await expect(requestPasswordReset(store, "nope", send)).rejects.toThrow(InvalidEmailError);
    expect(send).not.toHaveBeenCalled();
  });

  it("stops after 3 live links", async () => {
    for (let i = 0; i < 5; i++) await requestPasswordReset(store, EMAIL, send);
    expect(send).toHaveBeenCalledTimes(3);
  });

  it("doesn't count expired links or failed sends toward the limit", async () => {
    for (let i = 0; i < 3; i++) store.createPasswordReset(`old-${i}`, user.id, PAST);
    send.mockRejectedValue(new Error("mail is down"));
    for (let i = 0; i < 3; i++) {
      await expect(requestPasswordReset(store, EMAIL, send)).rejects.toThrow("mail is down");
    }
    expect(store.countPasswordResets(user.id)).toBe(0);
    send.mockResolvedValue();
    expect(isResetTokenValid(store, await requestToken())).toBe(true);
  });
});

describe("resetPassword", () => {
  it("changes the password and ends every session and link", async () => {
    store.createSession("session", user.id, FUTURE);
    const other = await requestToken();
    const token = await requestToken();

    expect(await resetPassword(store, token, NEW)).toBe(true);
    expect(await UserProfile.authenticate(store, EMAIL, OLD)).toBeNull();
    expect((await UserProfile.authenticate(store, EMAIL, NEW))?.id).toBe(user.id);
    expect(store.findSessionUserId("session")).toBeUndefined();
    expect(await resetPassword(store, token, OLD)).toBe(false);
    expect(await resetPassword(store, other, OLD)).toBe(false);
  });

  it("leaves other accounts' sessions alone", async () => {
    const kim = await UserProfile.create(store, { email: "kim@mail.com", username: "Kim", password: OLD });
    store.createSession("kim-session", kim.id, FUTURE);
    await resetPassword(store, await requestToken(), NEW);
    expect(store.findSessionUserId("kim-session")).toBe(kim.id);
  });

  it("lets a link be used only once, even by simultaneous requests", async () => {
    const token = await requestToken();
    const results = await Promise.all([resetPassword(store, token, NEW), resetPassword(store, token, NEW)]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });

  it("rejects unknown, expired and deleted-account links", async () => {
    expect(await resetPassword(store, "made-up", NEW)).toBe(false);
    store.createPasswordReset(hashToken("expired"), user.id, PAST);
    expect(await resetPassword(store, "expired", NEW)).toBe(false);
    const token = await requestToken();
    await user.delete(store, OLD);
    expect(await resetPassword(store, token, NEW)).toBe(false);
  });

  it("keeps the link usable after a password that's too short", async () => {
    const token = await requestToken();
    await expect(resetPassword(store, token, "short")).rejects.toThrow(InvalidPasswordError);
    expect(await resetPassword(store, token, NEW)).toBe(true);
  });
});
