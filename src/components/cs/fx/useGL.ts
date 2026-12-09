"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";

export type GLContext = {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  width: number;
  height: number;
  reduced: boolean;
};

export type GLScene = {
  /** t: seconds since start, dt: frame delta (s). */
  update: (t: number, dt: number) => void;
  resize?: (w: number, h: number) => void;
  dispose?: () => void;
};

/**
 * Minimal real-time WebGL runner for the homepage motion pieces.
 *  - renders on the GSAP ticker, only while the host element is near the viewport
 *  - device-pixel ratio capped at 1.75 (1.25 on narrow screens)
 *  - prefers-reduced-motion: renders a single still frame
 */
export function useGL(
  host: RefObject<HTMLElement | null>,
  setup: (ctx: GLContext) => GLScene,
  opts: { fov?: number; alpha?: boolean; clear?: string } = {}
) {
  const setupRef = useRef(setup);
  useEffect(() => {
    setupRef.current = setup;
  });

  const { fov = 35, alpha = true, clear } = opts;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha, powerPreference: "high-performance" });
    } catch {
      return; // no WebGL: the CSS fallback underneath stays visible
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    if (clear) renderer.setClearColor(clear, 1);
    else renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.className = "cs-gl";
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 400);
    const ctx: GLContext = { renderer, scene, camera, width: 1, height: 1, reduced };
    const sc = setupRef.current(ctx);

    const size = () => {
      const r = el.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width));
      const h = Math.max(1, Math.round(r.height));
      ctx.width = w;
      ctx.height = h;
      const cap = w < 768 ? 1.25 : 1.75;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, cap));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      sc.resize?.(w, h);
    };
    size();
    const ro = new ResizeObserver(() => {
      size();
      if (reduced || !visible) draw(0);
    });
    ro.observe(el);

    let t = 0;
    let visible = false;
    const draw = (dt: number) => {
      t += dt;
      sc.update(t, dt);
      renderer.render(scene, camera);
    };
    const tick = (_time: number, deltaMs: number) => {
      if (!visible) return;
      draw(Math.min(deltaMs, 50) / 1000);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting && !reduced;
        if (e.isIntersecting && reduced) draw(0);
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(el);
    draw(reduced ? 6 : 0);
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      ro.disconnect();
      sc.dispose?.();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else mat?.dispose?.();
      });
      renderer.dispose();
      canvas.remove();
    };
  }, [host, fov, alpha, clear]);
}

/** Deterministic PRNG so scenes look the same on every load. */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
