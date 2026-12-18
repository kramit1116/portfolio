/** Receives a letter from the site and emails it to me through Resend. Needs RESEND_API_KEY. */
const TO = "kramit1116@gmail.com";
const FROM = process.env.MESSAGE_FROM ?? "Portfolio <onboarding@resend.dev>";
const KINDS = ["build a web app", "add AI to something", "fix something", "just say hello"];

const reply = (status: number, error?: string) => Response.json(error ? { error } : { ok: true }, { status });
const oneLine = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\r\n\t]+/g, " ").trim().slice(0, max) : "");

// Per instance, so a backstop and not a guarantee: five letters per address every ten minutes.
const seen = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const times = (seen.get(ip) ?? []).filter((t) => now - t < 600_000);
  times.push(now);
  if (seen.size > 5000) seen.clear();
  seen.set(ip, times);
  return times.length > 5;
}

export async function POST(request: Request): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return reply(400, "Expected JSON.");
  }
  if (!body || typeof body !== "object") return reply(400, "Expected JSON.");

  // The hidden field and a two-second letter are both signs of a bot. It gets a normal answer and no email is sent.
  if (body.website || (typeof body.took === "number" && body.took < 2000)) return reply(200);

  const name = oneLine(body.name, 80);
  const email = oneLine(body.email, 200);
  const kind = KINDS.includes(body.kind as string) ? (body.kind as string) : "say something";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 4000) : "";
  if (!name || message.length < 10 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply(400, "Name, email and message are all needed.");
  if (tooMany(request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown")) return reply(429, "Too many letters. Try again later.");

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("RESEND_API_KEY is not set, so a letter could not be sent");
    return reply(503, "Email isn't set up.");
  }
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: email,
      subject: `${name} would like to ${kind}`,
      text: `${message}\n\n${name}\n${email}\n\nSent from kramit1116.me. Replying goes straight to ${name}.`,
    }),
    signal: AbortSignal.timeout(10_000),
  }).catch((e: unknown) => {
    console.error("Resend could not be reached", e);
    return null;
  });
  if (!sent?.ok) {
    if (sent) console.error("Resend refused a letter", sent.status, await sent.text());
    return reply(502, "The email could not be sent.");
  }
  return reply(200);
}
