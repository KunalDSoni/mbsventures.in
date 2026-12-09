"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useGL } from "./useGL";
import { clamp01 } from "../useScrollFrame";

/**
 * Real-time take on the studio film: a domino arc of tall frosted-glass panes whose
 * edges are tinted violet → magenta → cyan (normal blending, for a light ground). A slow wave travels along the row and
 * the arc swings with scroll (both directions). `side` mirrors the arc.
 */
const vert = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  void main(){
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  uniform float uHue; uniform float uGlow;
  varying vec2 vUv; varying vec3 vN; varying vec3 vV;
  vec3 neon(float h){
    vec3 a = vec3(0.45, 0.30, 1.00);  // violet
    vec3 b = vec3(1.00, 0.30, 0.85);  // magenta
    vec3 c = vec3(0.35, 0.85, 1.00);  // cyan
    return h < 0.5 ? mix(a, b, h * 2.0) : mix(b, c, (h - 0.5) * 2.0);
  }
  void main(){
    vec2 d = min(vUv, 1.0 - vUv);
    float edge = min(d.x * 0.62, d.y);           // distance to the pane border
    float rim = exp(-edge * 90.0);               // hot edge
    float halo = exp(-edge * 16.0) * 0.35;       // soft glow inside the glass
    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
    vec3 col = neon(fract(uHue + vUv.y * 0.35));
    vec3 glass = mix(vec3(0.95, 0.96, 1.00), vec3(0.78, 0.76, 1.00), fres);
    vec3 outc = mix(glass, col, clamp((rim * 1.6 + halo) * uGlow, 0.0, 1.0));
    float a = clamp(0.10 + fres * 0.25 + rim * 0.9 + halo, 0.0, 1.0);
    gl_FragColor = vec4(outc, a);
    #include <colorspace_fragment>
  }
`;

export function NeonPanes({ side = "left" }: { side?: "left" | "right" }) {
  const host = useRef<HTMLDivElement>(null);

  useGL(
    host,
    ({ scene, camera, renderer }) => {
      renderer.toneMapping = THREE.NoToneMapping;
      camera.position.set(0, 0.6, 14);
      camera.lookAt(0, 0, 0);
      const flip = side === "right" ? -1 : 1;
      const N = 14;
      const geo = new THREE.BoxGeometry(2.6, 4.2, 0.06);
      const arc = new THREE.Group();
      scene.add(arc);
      const panes: { m: THREE.Mesh; mat: THREE.ShaderMaterial; k: number }[] = [];
      for (let i = 0; i < N; i++) {
        const mat = new THREE.ShaderMaterial({
          vertexShader: vert,
          fragmentShader: frag,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: { uHue: { value: (i / N) * 0.8 }, uGlow: { value: 1 } },
        });
        const m = new THREE.Mesh(geo, mat);
        arc.add(m);
        panes.push({ m, mat, k: i / (N - 1) });
      }
      let scrollK = 0;

      return {
        update(t) {
          const el = host.current;
          if (el) {
            const r = el.getBoundingClientRect();
            scrollK = clamp01((window.innerHeight - r.top) / (window.innerHeight + r.height));
          }
          panes.forEach(({ m, mat, k }, i) => {
            // a curving row: near the camera on the outside, receding towards the centre
            const a = -0.2 + k * 1.5 + scrollK * 0.35;
            const x = flip * (-9.5 + k * 9.5);
            const z = -k * 7 + Math.sin(a) * 1.2;
            const wave = Math.sin(t * 0.8 - k * 5.5) * 0.18;
            m.position.set(x, -0.6 + k * 0.9 + wave * 0.6, z);
            m.rotation.set(0.05, flip * (0.95 - k * 0.55 + wave), flip * (0.12 - k * 0.1));
            mat.uniforms.uHue.value = (k * 0.8 + t * 0.03) % 1;
            mat.uniforms.uGlow.value = 0.75 + 0.35 * Math.sin(t * 1.4 - i * 0.6) ** 2;
          });
          arc.rotation.y = flip * (-0.15 + scrollK * 0.25);
        },
        resize(w, h) {
          camera.position.z = w / h < 1 ? 20 : 14;
        },
      };
    },
    { fov: 40 }
  );

  return <div ref={host} className={`cs-neon cs-neon--${side}`} aria-hidden="true" />;
}
