import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { appUrl, assertEmailConfigured, sendEmail } from "./mailer";

const EMAIL = { to: "sam@mail.com", subject: "Hi", text: "Hello" };
const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock.mockReset());
  for (const name of ["BREVO_API_KEY", "EMAIL_FROM", "APP_URL"]) vi.stubEnv(name, "");
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("mailer", () => {
  it("prints emails in development when there's no API key", async () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await sendEmail(EMAIL);
    expect(log).toHaveBeenCalledWith(expect.stringContaining("Hello"));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("requires every setting in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(assertEmailConfigured).toThrow("BREVO_API_KEY");
    vi.stubEnv("BREVO_API_KEY", "key");
    expect(assertEmailConfigured).toThrow("EMAIL_FROM");
    vi.stubEnv("EMAIL_FROM", "HowTags");
    expect(assertEmailConfigured).toThrow("EMAIL_FROM");
    vi.stubEnv("EMAIL_FROM", "no-reply@example.com");
    expect(assertEmailConfigured).toThrow("APP_URL");
    vi.stubEnv("APP_URL", "https://example.com");
    expect(assertEmailConfigured).not.toThrow();
    expect(appUrl("/reset-password?token=x")).toBe("https://example.com/reset-password?token=x");
  });

  it("sends through Brevo and reports failures without the address", async () => {
    vi.stubEnv("BREVO_API_KEY", "key");
    vi.stubEnv("EMAIL_FROM", "HowTags <no-reply@example.com>");
    fetchMock.mockResolvedValueOnce(new Response("{}"));
    await sendEmail(EMAIL);
    const [url, init] = fetchMock.mock.lastCall!;
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(JSON.parse(init!.body as string)).toEqual({
      sender: { name: "HowTags", email: "no-reply@example.com" },
      to: [{ email: EMAIL.to }],
      subject: EMAIL.subject,
      textContent: EMAIL.text,
    });
    expect(init!.headers).toMatchObject({ "api-key": "key" });

    vi.stubEnv("EMAIL_FROM", "no-reply@example.com");
    fetchMock.mockResolvedValueOnce(new Response("{}"));
    await sendEmail(EMAIL);
    expect(JSON.parse(fetchMock.mock.lastCall![1]!.body as string).sender).toEqual({ email: "no-reply@example.com" });

    fetchMock.mockResolvedValueOnce(new Response("bad sam@mail.com", { status: 422 }));
    await expect(sendEmail(EMAIL)).rejects.toThrow("Brevo rejected an email (HTTP 422).");
  });
});
