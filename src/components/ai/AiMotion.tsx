"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { clamp, drawBridge, drawLayers, drawScan, ease, HOLD, mix, type Flow, type Traces } from "./draw";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Turns of the layered scene, one for each message. */
const TURNS = [36, -34, 30];

/** Wraps the AI page and drives its scroll and timed movement through data attributes. */
export function AiMotion({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const all = (s: string) => [...root.querySelectorAll<HTMLElement>(s)];
    const one = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
    const mq = matchMedia("(prefers-reduced-motion: reduce)");

    const hero = one("[data-hero]"), card = one("[data-card]"), dark = one("[data-dark]");
    const heroArt = one<HTMLCanvasElement>("[data-hero-art]"), heads = all("[data-head]"), slides = all("[data-slide]");
    const show = one("[data-show]"), stage = one("[data-stage]"), stack = one("[data-stack]"), art = one<HTMLCanvasElement>("[data-art]");
    const photo = one("[data-photos]"), photos = all("[data-photo]"), pane = one("[data-pane]"), rows = all("[data-row]"), beats = all("[data-beat]");
    const quoteBox = one("[data-quote-box]"), quote = one("[data-quote]"), words = all("[data-word]"), scanBox = one("[data-scan-box]");
    const scans = all("[data-scan]"), dots = all("[data-dot]"), boxes = all("[data-box]"), unders = all("[data-under]");
    const bridge = one<HTMLCanvasElement>("[data-bridge]"), reveals = all("[data-in]");
    const nodes = pane.dataset.nodes!.split(",");
    const font = getComputedStyle(root).getPropertyValue("--font-mono") || "monospace";

    let raf = 0;
    let traces: Traces = {};
    let flows: Flow[] = [];
    let lastScan = "";
    let built = 0;
    let before = 0;
    // Both photo clocks start here, not at page load, so the bridge is always the first picture.
    let start = -1, scanStart = -1;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };

    const pick = (list: HTMLElement[], i: number) =>
      list.forEach((el, k) => {
        const v = k === i ? "1" : "0";
        if (el.style.opacity !== v) el.style.opacity = v;
      });
    const seen = (r: DOMRect) => r.bottom > -50 && r.top < innerHeight + 50;

    const frame = (now: number) => {
      const still = mq.matches;
      if (start < 0) start = now;
      const t = still ? 0 : Math.max(0, now - start) / 1000;
      const dt = Math.min(0.05, t - before);
      before = t;
      const vh = innerHeight;
      mouse.sx += (mouse.x - mouse.sx) * 0.05;
      mouse.sy += (mouse.y - mouse.sy) * 0.05;

      const y = scrollY;
      // One photo clock for the opening and the layered scene.
      const n = Math.floor(t / HOLD) % slides.length;
      const u = still ? HOLD / 2 : t % HOLD;
      const trace = traces[slides[n].dataset.slide!];

      // Opening picture: shrinks and turns into the photo layer of the scene while the page turns green.
      const wr = show.getBoundingClientRect(), hr = hero.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      const p = still ? 0 : clamp(1 - wr.top / (wr.top + y)), e = ease(p);
      const pos = still ? 0 : Math.max(0, -wr.top / vh);
      const w1 = ease(clamp((pos - 0.62) / 0.5)), w2 = ease(clamp((pos - 1.62) / 0.5));
      const rx = -8 + Math.sin(t * 0.5) * 1.2 - mouse.sy * 4;
      const ry = mix(mix(TURNS[0], TURNS[1], w1), TURNS[2], w2) + Math.sin(t * 0.35) * 2.5 + mouse.sx * 5;

      if (still || p < 1) {
        pick(slides, n);
        const dy = sr.top + sr.height / 2 - (hr.top + hr.height / 2);
        card.style.inset = `${((hr.height - sr.height) / 2) * e}px ${((hr.width - sr.width) / 2) * e}px`;
        card.style.transform = p ? `translateY(${dy * e}px) perspective(1500px) rotateX(${rx * e}deg) rotateY(${ry * e}deg)` : "none";
        heads.forEach((h) => {
          h.style.opacity = String(1 - clamp(p / 0.25));
          h.style.visibility = p > 0.25 ? "hidden" : "visible";
        });
        heroArt.style.opacity = String(1 - clamp((p - 0.5) / 0.3));
        if (trace && !still && p < 0.8) drawScan(heroArt, trace, u);
      }
      card.style.opacity = String(1 - clamp((p - 0.93) / 0.07));
      const g = clamp(p / 0.6);
      dark.style.background = p > 0 ? `rgb(${mix(240, 0, g)},${mix(237, 115, g)},${mix(232, 84, g)})` : "";
      stage.style.opacity = still ? "1" : String(clamp((p - 0.86) / 0.14));

      if (still || (p > 0.8 && seen(wr))) {
        pick(photos, n);
        const lift = Math.min(clamp((u - 0.55) / 1.1), clamp((HOLD - u) / 0.45));
        photo.style.opacity = String((1 - 0.45 * lift) * (1 - w2));
        pane.style.opacity = String(w2);
        const w = stage.clientWidth, h = stage.clientHeight, shift = -0.1 * w * w2;
        stack.style.setProperty("--rx", `${rx}deg`);
        stack.style.setProperty("--ry", `${ry}deg`);
        stack.style.setProperty("--x", `${shift}px`);
        stack.style.setProperty("--d", `${w * 0.24}px`);
        drawLayers(art, { rx, ry, shift, w, h }, { trace, u, data: w2, flow: clamp((pos - 1.95) / 0.55), t, flows, nodes, font });
        beats.forEach((b, i) => {
          if (still) return void (b.style.cssText = "");
          const inn = i === 0 ? clamp((p - 0.8) / 0.2) : i === 1 ? w1 : w2;
          const out = i === 0 ? w1 : i === 1 ? w2 : 0;
          const o = clamp(inn * 2 - 1) * clamp(1 - out * 2);
          b.style.opacity = String(o);
          b.style.visibility = o > 0.02 ? "visible" : "hidden";
          b.style.transform = `translateY(${(1 - inn) * 36 - out * 36}px)`;
          b.style.filter = o > 0.98 ? "none" : `blur(${(1 - o) * 6}px)`;
        });
      }

      // Sheets: each one stays put and darkens while the next slides over it.
      unders.forEach((el) => {
        const next = el.nextElementSibling!.getBoundingClientRect();
        el.style.top = still ? "" : `${Math.min(0, vh - el.offsetHeight)}px`;
        el.style.setProperty("--dim", still ? "0" : String(clamp((vh - next.top) / vh)));
      });

      // Statement: words light up one at a time as the picture grows to meet them.
      const qr = quoteBox.getBoundingClientRect();
      if (still || seen(qr)) {
        const lit = still ? 1 : clamp((vh * 0.7 - quote.getBoundingClientRect().top) / (vh * 0.62));
        words.forEach((w, i) => (w.style.opacity = String(0.16 + 0.84 * clamp(lit * (words.length + 3) - i))));
        scanBox.style.setProperty("--grow", still ? "1" : String(ease(clamp((vh - qr.top) / vh))));
        if (scanStart < 0) scanStart = t;
        const s = Math.max(0, t - scanStart);
        const k = Math.floor(s / 2.6) % scans.length, beat = Math.floor(s / 1.3);
        pick(scans, k);
        const pins = traces[scans[k].dataset.scan!]?.pins;
        if (pins && lastScan !== `${beat}`) {
          lastScan = `${beat}`;
          const put = (el: HTMLElement, i: number) => {
            const j = (i % (pins.length / 2)) * 2;
            el.style.left = `${pins[j] / 10}%`;
            el.style.top = `${pins[j + 1] / 10}%`;
          };
          dots.forEach(put);
          boxes.forEach((b, i) => put(b, beat * 5 + i * 3));
        }
      }

      const br = bridge.getBoundingClientRect();
      if (still || seen(br)) {
        // Building starts once the drawing is well in view, and never runs backward.
        if (br.top < vh * 0.72) built = Math.min(1, built + dt / 3.2);
        drawBridge(bridge, still ? 1 : built, t, -0.62 + (still ? 0 : ((br.top - vh * 0.2) / vh) * 0.5) + Math.sin(t * 0.25) * 0.1 + mouse.sx * 0.25, 0.2 + mouse.sy * 0.08);
      }
      raf = still ? 0 : requestAnimationFrame(frame);
    };

    const kick = () => {
      cancelAnimationFrame(raf);
      flows = rows.map((r) => {
        const bar = r.lastElementChild as HTMLElement;
        return {
          x: (r.offsetLeft + bar.offsetLeft + bar.offsetWidth) / (pane.clientWidth || 1),
          y: (r.offsetTop + r.offsetHeight / 2) / (pane.clientHeight || 1),
          to: Number(r.dataset.row),
        };
      });
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mouse.x = (e.clientX / innerWidth) * 2 - 1;
      mouse.y = (e.clientY / innerHeight) * 2 - 1;
    };
    /** Keyboard focus can land on a control that the next sheet is covering: slide that sheet back down. */
    const uncover = (e: FocusEvent) => {
      const under = (e.target as HTMLElement).closest("[data-under]");
      if (!under || mq.matches) return;
      const cover = under.nextElementSibling!.getBoundingClientRect().top;
      if (cover < (e.target as HTMLElement).getBoundingClientRect().bottom + 10) window.scrollTo({ top: scrollY + cover - innerHeight, behavior: "instant" });
    };
    const io = new IntersectionObserver(
      (list) => list.forEach((i) => i.isIntersecting && ((i.target as HTMLElement).dataset.in = "on")),
      { threshold: 0.35 }
    );
    reveals.forEach((el) => io.observe(el));

    let gone = false;
    fetch(`${BASE}/ai/lines.json`)
      .then((r) => r.json())
      .then((j: Traces) => {
        if (gone) return;
        traces = j;
        kick();
      })
      .catch(() => {}); // Without the drawings the photos still show.
    kick();
    mq.addEventListener("change", kick);
    addEventListener("resize", kick);
    addEventListener("pointermove", move, { passive: true });
    root.addEventListener("focusin", uncover);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      mq.removeEventListener("change", kick);
      removeEventListener("resize", kick);
      removeEventListener("pointermove", move);
      root.removeEventListener("focusin", uncover);
    };
  }, []);

  return (
    <div ref={ref} className="aix">
      {children}
    </div>
  );
}
