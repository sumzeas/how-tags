import "server-only";

// Sends email through Brevo's HTTP API (https://www.brevo.com). This is the only
// file that knows the provider, so switching means changing only this one.
// Without BREVO_API_KEY, development prints emails to the terminal instead.

export interface Email {
  to: string;
  subject: string;
  text: string;
}

const isProduction = () => process.env.NODE_ENV === "production";

/** Throws if this server can't send email. */
export function assertEmailConfigured(): void {
  if (process.env.BREVO_API_KEY) sender();
  else if (isProduction()) throw new Error("BREVO_API_KEY must be set to send email. See .env.example.");
  appUrl("/");
}

/** EMAIL_FROM, as "Name <address>" or just an address, in the shape Brevo wants. */
function sender(): { name?: string; email: string } {
  const from = process.env.EMAIL_FROM?.trim() ?? "";
  const [, name, address] = /^(.*)<(.+)>$/.exec(from) ?? [, "", from];
  const email = address.trim();
  if (!/^[^\s@<>]+@[^\s@<>]+$/.test(email)) {
    throw new Error('EMAIL_FROM must be set to an address like "HowTags <name@example.com>". See .env.example.');
  }
  return name.trim() ? { name: name.trim(), email } : { email };
}

/**
 * An absolute link to this site, for use in emails. Built from APP_URL and
 * never from the request's Host header, which an attacker can set to point a
 * victim's reset link at their own site.
 */
export function appUrl(path: string): string {
  const base = process.env.APP_URL || (isProduction() ? undefined : "http://localhost:3000");
  if (!base) throw new Error("APP_URL must be set to send email. See .env.example.");
  return new URL(path, base).href;
}

export async function sendEmail(email: Email): Promise<void> {
  assertEmailConfigured();
  if (!process.env.BREVO_API_KEY) {
    console.log(`[dev email] To: ${email.to}\nSubject: ${email.subject}\n\n${email.text}`);
    return;
  }
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: sender(),
      to: [{ email: email.to }],
      subject: email.subject,
      textContent: email.text,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  // Leave the response body out: it can repeat the address, and this is logged.
  if (!response.ok) throw new Error(`Brevo rejected an email (HTTP ${response.status}).`);
}
