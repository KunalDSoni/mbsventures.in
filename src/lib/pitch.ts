/** Carries a founder's two answers from the AI page to the contact form, inside this browser tab only. */
const KEY = "mbs-pitch";

export const PITCH_TOPIC = "Building with AI";
export type Pitch = { organisation: string; message: string };

const tidy = (s: string) => s.trim().replace(/[\s.]+$/, "");

export function pitchMessage(company: string, does: string) {
  const c = tidy(company);
  const d = tidy(does).replace(/^to\s+/i, "");
  if (c && d) return `We're building ${c}. It uses AI to ${d}.`;
  if (c) return `We're building ${c}.`;
  return d ? `We're building a company that uses AI to ${d}.` : "";
}

export function savePitch(company: string, does: string) {
  const message = pitchMessage(company, does);
  try {
    if (message) sessionStorage.setItem(KEY, JSON.stringify({ organisation: tidy(company), message } satisfies Pitch));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage is blocked: the contact form simply opens empty.
  }
}

/** Reads the answers once, then forgets them. */
export function takePitch(): Pitch | null {
  try {
    const saved = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return saved ? (JSON.parse(saved) as Pitch) : null;
  } catch {
    return null;
  }
}
