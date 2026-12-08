import { NextResponse } from "next/server";

type Payload = { name?: string; email?: string; organisation?: string; topic?: string; message?: string; website?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Contact endpoint.
 * Delivery: set CONTACT_WEBHOOK_URL (e.g. a Slack/Zapier/Make/Formspree webhook)
 * to forward submissions as JSON. Without it, production returns 503 so no
 * message is silently lost; development logs the submission instead.
 */
export async function POST(req: Request) {
  let body: Payload;
  try {
    body = (await req.json()) as Payload;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot
  if (body.website) return NextResponse.json({ ok: true });

  const name = (body.name ?? "").trim().slice(0, 120);
  const email = (body.email ?? "").trim().slice(0, 200);
  const organisation = (body.organisation ?? "").trim().slice(0, 160);
  const topic = (body.topic ?? "").trim().slice(0, 120);
  const message = (body.message ?? "").trim().slice(0, 4000);

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL.test(email)) errors.email = "Please enter a valid email address.";
  if (message.length < 10) errors.message = "Please write a little more (at least 10 characters).";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, errors }, { status: 422 });

  const submission = { name, email, organisation, topic, message, receivedAt: new Date().toISOString() };
  const hook = process.env.CONTACT_WEBHOOK_URL;

  if (hook) {
    try {
      const r = await fetch(hook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(submission),
      });
      if (!r.ok) throw new Error(String(r.status));
      return NextResponse.json({ ok: true });
    } catch {
      return NextResponse.json({ ok: false, error: "We couldn't send your message. Please try again shortly." }, { status: 502 });
    }
  }

  if (process.env.NODE_ENV !== "production") {
    console.info("[contact] submission (no CONTACT_WEBHOOK_URL set):", submission);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json(
    { ok: false, error: "Online enquiries are temporarily unavailable. Please try again later." },
    { status: 503 }
  );
}
