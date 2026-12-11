"use client";

import { useRef, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { companies } from "@/lib/data";
import { PillButton } from "@/components/ui/Button";
import { site } from "@/lib/site";

type Status = "idle" | "sending" | "sent" | "error";

const topics = ["General enquiry", "Partnerships", ...companies.map((c) => `About ${c.short}`)];

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const form = useRef<HTMLFormElement>(null);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    setStatus("sending");
    setErrors({});
    setMessage("");
    // Client-side validation (static site: no server).
    const errs: Record<string, string> = {};
    if (String(data.name ?? "").trim().length < 2) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(data.email ?? "").trim())) errs.email = "Please enter a valid email address.";
    if (String(data.message ?? "").trim().length < 10) errs.message = "Please write a little more (at least 10 characters).";
    if (Object.keys(errs).length) {
      setErrors(errs);
      form.current?.querySelector<HTMLElement>(`[name="${Object.keys(errs)[0]}"]`)?.focus();
      setMessage("Please check the highlighted fields.");
      setStatus("error");
      return;
    }
    if (data.website) return; // honeypot
    // Set NEXT_PUBLIC_CONTACT_ENDPOINT (e.g. a Formspree form URL) at build time to enable delivery.
    const endpoint = process.env.NEXT_PUBLIC_CONTACT_ENDPOINT;
    if (!endpoint) {
      // No form service configured: hand the message to the visitor's email app, addressed to the inbox.
      if (site.contact.inbox) {
        const subject = `${data.topic || "Enquiry"} — ${data.name}`;
        const body = [
          String(data.message ?? ""),
          "",
          `${data.name}${data.organisation ? `, ${data.organisation}` : ""}`,
          String(data.email ?? ""),
        ].join("\n");
        window.location.href = `mailto:${site.contact.inbox}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        setMessage("");
        setStatus("idle");
        return;
      }
      setMessage("Online enquiries are temporarily unavailable. Please try again later.");
      setStatus("error");
      return;
    }
    try {
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!r.ok) throw new Error(String(r.status));
      setStatus("sent");
      form.current?.reset();
    } catch {
      setMessage("We couldn't send your message. Please try again shortly.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex min-h-[420px] flex-col items-start justify-center gap-6" role="status">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-ultra text-white">
          <Check className="h-6 w-6" strokeWidth={1.75} />
        </span>
        <p className="t-h2 max-w-[14ch]">Thank you. Your message has been sent.</p>
        <button type="button" className="link-sweep text-[0.95rem] text-ultra" onClick={() => setStatus("idle")}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-x-[var(--gutter)] gap-y-8 sm:grid-cols-2">
      <Field label="Name" name="name" autoComplete="name" required error={errors.name} />
      <Field label="Email" name="email" type="email" autoComplete="email" required error={errors.email} />
      <Field label="Organisation" name="organisation" autoComplete="organization" />
      <div className="grid gap-2">
        <label htmlFor="topic" className="t-label text-ink/60">
          Topic
        </label>
        <select
          id="topic"
          name="topic"
          className="h-12 w-full min-w-0 appearance-none border-b border-ink/25 bg-transparent text-[1.05rem] outline-none transition-colors focus:border-ultra"
          defaultValue={topics[0]}
        >
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <label htmlFor="message" className="t-label text-ink/60">
          Message <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
          className="resize-y border-b border-ink/25 bg-transparent py-2 text-[1.05rem] leading-relaxed outline-none transition-colors focus:border-ultra aria-[invalid=true]:border-red-600"
        />
        {errors.message && (
          <p id="message-error" className="text-[0.85rem] text-red-700">
            {errors.message}
          </p>
        )}
      </div>
      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
        <PillButton type="submit">{status === "sending" ? "Sending…" : "Send message"}</PillButton>
        <p className="text-[0.85rem] text-ink/60" aria-live="polite">
          {message && <span className="text-red-700">{message}</span>}
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
  error,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  error?: string;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="t-label text-ink/60">
        {label} {required && <span aria-hidden="true">*</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-error` : undefined}
        className="h-12 border-b border-ink/25 bg-transparent text-[1.05rem] outline-none transition-colors focus:border-ultra aria-[invalid=true]:border-red-600"
      />
      {error && (
        <p id={`${name}-error`} className="text-[0.85rem] text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
