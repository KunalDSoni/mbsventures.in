"use client";

import { useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useGL } from "./useGL";

/**
 * Real-time loops for the two platform cards (reference: pre-rendered glass films).
 *  - "corridor": flying through nested hexagonal glass frames, iridescent teal → violet edges
 *  - "ring":     a ring of frosted glass tiles twisting around its axis, teal → lilac → peach
 */
export function GlassLoop({ kind }: { kind: "corridor" | "ring" }) {
  const host = useRef<HTMLDivElement>(null);

  useGL(
    host,
    (ctx) => (kind === "ring" ? ring(ctx) : corridor(ctx)),
    { fov: kind === "ring" ? 30 : 55 }
  );

  return <div ref={host} className={`cs-loop cs-loop--${kind}`} aria-hidden="true" />;
}

type Ctx = Parameters<Parameters<typeof useGL>[1]>[0];

function envFor(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return env;
}

/* ── Ring of glass tiles ── */
function ring({ scene, camera, renderer }: Ctx) {
  const env = envFor(renderer);
  scene.environment = env;
  renderer.toneMappingExposure = 0.95;
  camera.position.set(0.4, 1.2, 12.5);
  camera.lookAt(0, 0, 0);

  const N = 30;
  const geo = new RoundedBoxGeometry(1.7, 1.7, 0.14, 3, 0.06);
  const root = new THREE.Group();
  root.rotation.set(-0.55, 0.35, 0.2);
  scene.add(root);
  const spin = new THREE.Group();
  root.add(spin);
  const stops = [new THREE.Color("#3fd2ff"), new THREE.Color("#8d97ff"), new THREE.Color("#f09cc0"), new THREE.Color("#ff9a4d")];
  const colAt = (u: number) => {
    const x = u * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(x));
    return stops[i].clone().lerp(stops[i + 1], x - i);
  };
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const u = 0.5 - 0.5 * Math.cos(a); // symmetric gradient around the ring
    const mat = new THREE.MeshPhysicalMaterial({
      color: colAt(u),
      roughness: 0.38,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.15,
      transparent: true,
      opacity: 0.9,
      envMapIntensity: 0.45,
    });
    const tile = new THREE.Mesh(geo, mat);
    const pivot = new THREE.Group();
    pivot.rotation.z = a;
    tile.position.set(0, 2.05, 0);
    tile.rotation.set(0, 0.95, 0.2); // twist each tile around the ring's tangent
    pivot.add(tile);
    spin.add(pivot);
  }
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-3, 4, 6);
  scene.add(key);

  return {
    update(t: number) {
      spin.rotation.z = -t * 0.22;
      root.rotation.y = 0.35 + Math.sin(t * 0.25) * 0.08;
    },
    dispose() {
      env.dispose();
    },
  };
}

/* ── Hexagonal glass corridor ── */
const hexVert = /* glsl */ `
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main(){
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    vec4 mv = viewMatrix * w;
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const hexFrag = /* glsl */ `
  uniform float uTime; uniform float uFade;
  varying vec3 vN; varying vec3 vV; varying vec3 vW;
  void main(){
    float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6);
    float h = 0.5 + 0.5 * sin(atan(vW.y, vW.x) * 1.0 + vW.z * 0.35 + uTime * 0.4);
    vec3 teal = vec3(0.12, 0.86, 0.92);
    vec3 violet = vec3(0.55, 0.42, 1.0);
    vec3 blue = vec3(0.10, 0.25, 0.98);
    vec3 col = mix(teal, violet, h);
    col = mix(col, blue, smoothstep(0.55, 1.0, fres) * 0.6);
    col = mix(col, vec3(1.0), 0.12 * (1.0 - fres));
    float a = (0.42 + fres * 0.58) * uFade;
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;

function corridor({ scene, camera, renderer }: Ctx) {
  renderer.toneMapping = THREE.NoToneMapping;
  const R = 3.2;
  const shape = new THREE.Shape();
  const hole = new THREE.Path();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const [x, y] = [Math.cos(a) * R, Math.sin(a) * R];
    const [hx, hy] = [Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9];
    if (i === 0) {
      shape.moveTo(x, y);
      hole.moveTo(hx, hy);
    } else {
      shape.lineTo(x, y);
      hole.lineTo(hx, hy);
    }
  }
  shape.closePath();
  hole.closePath();
  shape.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
  geo.center();

  const FR = 12;
  const SPACING = 1.4;
  const frames: { m: THREE.Mesh; mat: THREE.ShaderMaterial }[] = [];
  for (let i = 0; i < FR; i++) {
    const mat = new THREE.ShaderMaterial({
      vertexShader: hexVert,
      fragmentShader: hexFrag,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: { uTime: { value: 0 }, uFade: { value: 1 } },
    });
    const m = new THREE.Mesh(geo, mat);
    scene.add(m);
    frames.push({ m, mat });
  }
  camera.position.set(-1.6, -1.2, 4);
  camera.lookAt(1.2, 0.8, -10);

  return {
    update(t: number) {
      const travel = t * 0.55;
      frames.forEach((f, i) => {
        // recycle frames so the corridor never ends
        const z = -((i * SPACING - (travel % (FR * SPACING)) + FR * SPACING) % (FR * SPACING));
        f.m.position.set(0, 0, z + 2);
        f.m.rotation.z = i * 0.05 + t * 0.03;
        const s = 1 + (i % 2) * 0.04;
        f.m.scale.set(s, s, 1);
        const depth = -z / (FR * SPACING);
        f.mat.uniforms.uTime.value = t;
        f.mat.uniforms.uFade.value = Math.min(1, (1 - depth) * 1.6) * Math.min(1, -z / 1.2);
      });
    },
  };
}
