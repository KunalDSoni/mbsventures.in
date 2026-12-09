"use client";

import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { useGL } from "./useGL";

/**
 * Real-time take on the "This is where … comes in" film: a turbine of long
 * translucent glass blades swirling around the statement, softly out of focus.
 * `progress.current` (0 → 1 while the section crosses the viewport) adds an
 * extra quarter turn and opens the fan, so the motion tracks scroll both ways.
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
}: {
  progress: MutableRefObject<number>;
  tone?: "frost" | "berry";
}) {
  const host = useRef<HTMLDivElement>(null);

  useGL(
    host,
    ({ scene, camera, renderer }) => {
      renderer.toneMapping = THREE.NoToneMapping;
      camera.position.set(0, 0, 12);
      camera.lookAt(0, 0, 0);
      const turbine = new THREE.Group();
      scene.add(turbine);
      const N = 16;
      const geo = new THREE.BoxGeometry(1.05, 4.6, 0.42, 1, 8, 1);
      geo.translate(0, 2.3, 0); // pivot at the inner end
      const palette =
        tone === "frost"
          ? [
              ["#2e21de", "#9bbcfd"],
              ["#4655ff", "#c7dcfe"],
              ["#6f8dff", "#e5efff"],
            ]
          : [
              ["#9bbcfd", "#2e21de"],
              ["#c7dcfe", "#4655ff"],
            ];
      const blades: { pivot: THREE.Group; mesh: THREE.Mesh; base: number; tilt: number; lift: number }[] = [];
      for (let i = 0; i < N; i++) {
        const [a, b] = palette[i % palette.length];
        const mat = new THREE.ShaderMaterial({
          vertexShader: vert,
          fragmentShader: frag,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: {
            uA: { value: new THREE.Color(a) },
            uB: { value: new THREE.Color(b) },
            uAlpha: { value: 0.75 + (i % 3) * 0.12 },
            uTint: { value: i % 4 === 0 ? 0.35 : 0 },
          },
        });
        const pivot = new THREE.Group();
        const mesh = new THREE.Mesh(geo, mat);
        pivot.add(mesh);
        turbine.add(pivot);
        blades.push({ pivot, mesh, base: (i / N) * Math.PI * 2, tilt: 0.5 + ((i * 37) % 10) / 9, lift: ((i * 53) % 7) / 7 });
      }

      const place = (t: number) => {
        const p = progress.current;
        const open = 0.6 + p * 0.5;
        turbine.rotation.z = -t * 0.12 - p * Math.PI * 0.5;
        turbine.rotation.x = -0.35 + p * 0.25;
        blades.forEach((b, i) => {
          b.pivot.rotation.set(0, 0, b.base);
          b.pivot.position.set(0, 0, (b.lift - 0.5) * 1.6);
          b.mesh.position.set(0, 1.2 + open * 1.1 + Math.sin(t * 0.4 + i) * 0.08, 0);
          b.mesh.rotation.set(0.25 + ((i * 29) % 5) * 0.12, b.tilt + Math.sin(t * 0.3 + i * 0.7) * 0.08, 0);
        });
      };

      return {
        update(t) {
          place(t);
        },
        resize(w, h) {
          // keep the ring filling the band on tall/narrow screens
          camera.position.z = w / h < 1 ? 17 : 12;
        },
      };
    },
    { fov: 40 }
  );

  return <div ref={host} className="cs-blades" aria-hidden="true" />;
}
