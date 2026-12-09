"use client";

import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { useGL } from "./useGL";

/**
 * Real-time take on the reference "This is where … comes in" films (intro 3.35s → loop):
 * translucent glass bars sweep in from beyond the frame and settle into a tilted vortex
 * ring around the statement, which then turns slowly. Softened with a CSS blur (the
 * film's depth of field). The intro starts the first time `progress.current` > 0
 * (reference: the intro video plays on ScrollTrigger enter, top of section at viewport bottom).
 */
const vert = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying float vDepth;
  void main(){
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  uniform vec3 uA; uniform vec3 uB; uniform float uAlpha; uniform float uTint;
  varying vec3 vN; varying vec3 vV; varying vec2 vUv; varying float vDepth;
  void main(){
    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
    vec3 body = mix(uB, uA, smoothstep(0.0, 1.0, vUv.y));
    vec3 col = mix(body, vec3(1.0), fres * 0.55) ;
    col = mix(col, uA, uTint);
    float edge = smoothstep(0.0, 0.08, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
    float a = (0.34 + fres * 0.66) * uAlpha * edge;
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;

export function GlassBlades({
  progress,
  tone = "frost",
  still = false,
}: {
  progress: MutableRefObject<number>;
  tone?: "frost" | "berry";
  /** Hold the settled ring without turning (the reference "get in touch" art is a still). */
  still?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);

  useGL(
    host,
    ({ scene, camera, renderer, reduced }) => {
      renderer.toneMapping = THREE.NoToneMapping;
      camera.position.set(0, 0, 12);
      camera.lookAt(0, 0, 0);
      const ring = new THREE.Group();
      ring.rotation.x = -0.72;
      ring.position.y = 0.44;
      scene.add(ring);
      const N = 26;
      const R = 3.5;
      const geo = new THREE.BoxGeometry(0.46, 2.7, 0.46, 1, 6, 1);
      const palette =
        tone === "frost"
          ? [
              ["#1240ff", "#b9d0ff"],
              ["#3f6dff", "#e5efff"],
              ["#7a9cff", "#eaf2ff"],
            ]
          : [
              ["#9bbcfd", "#2e21de"],
              ["#c7dcfe", "#4655ff"],
            ];
      const bars: { pivot: THREE.Group; mesh: THREE.Mesh; mat: THREE.ShaderMaterial; a: number; d: number; tw: number; alpha: number }[] = [];
      for (let i = 0; i < N; i++) {
        const [a, b] = palette[(i * 5) % palette.length];
        const alpha = 0.55 + ((i * 37) % 10) / 20;
        const mat = new THREE.ShaderMaterial({
          vertexShader: vert,
          fragmentShader: frag,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: {
            uA: { value: new THREE.Color(a) },
            uB: { value: new THREE.Color(b) },
            uAlpha: { value: 0 },
            uTint: { value: i % 5 === 0 ? 0.4 : 0 },
          },
        });
        const pivot = new THREE.Group();
        const mesh = new THREE.Mesh(geo, mat);
        pivot.add(mesh);
        ring.add(pivot);
        bars.push({
          pivot,
          mesh,
          mat,
          a: (i / N) * Math.PI * 2,
          d: (((i * 11) % N) / N) * 1.25, // scattered arrival
          tw: ((i * 29) % 7) / 7,
          alpha,
        });
      }

      let t0 = -1;
      const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
      const place = (t: number) => {
        if (t0 < 0 && (reduced || still || progress.current > 0)) t0 = t;
        const T = t0 < 0 ? 0 : reduced || still ? 99 : t - t0;
        ring.rotation.z = still ? -0.35 : -t * 0.09;
        bars.forEach((b, i) => {
          const k = t0 < 0 ? 0 : easeOut(Math.min(1, Math.max(0, (T - b.d) / 1.9)));
          const r = R + (1 - k) * 7;
          const a = b.a + (1 - k) * 1.1;
          b.pivot.position.set(Math.cos(a) * r, Math.sin(a) * r, (b.tw - 0.5) * 0.9);
          // long axis skewed off the tangent: the turbine look of the film
          b.pivot.rotation.set(0, 0, a + Math.PI / 2 - 0.62);
          b.mesh.rotation.set(0.35 + b.tw * 0.5, 0.2 + Math.sin(t * 0.35 + i) * 0.06, 0);
          b.mat.uniforms.uAlpha.value = b.alpha * Math.min(1, k * 1.4);
        });
      };

      return {
        update(t) {
          place(t);
        },
        resize(w, h) {
          // keep the ring around the statement on tall/narrow screens
          camera.position.z = w / h < 1 ? 17 : 12;
        },
      };
    },
    { fov: 40 }
  );

  return <div ref={host} className="cs-blades" aria-hidden="true" />;
}
