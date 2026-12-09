"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { companies, sectorById } from "@/lib/data";

/* ── Shared pointer (window-level so overlays don't block it) ── */
const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    },
    { passive: true }
  );
}

type Palette = "dark" | "light" | "frost";
type Layout = "fan" | "crown";

const PALETTES: Record<Palette, { a: string; b: string; c: string }> = {
  dark: { a: "#3b41f0", b: "#0a0d3a", c: "#9aa1ff" },
  light: { a: "#f3f4fd", b: "#cfd3f7", c: "#ffffff" },
  /* Homepage light sections: matches the #EAF2FF / #FFFFFF grounds. */
  frost: { a: "#f6f9ff", b: "#dbe7ff", c: "#ffffff" },
};

/* ── Backdrop shader: slow fbm flow, a soft key light, faint vertical streaks ── */
const backdropVert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;
const backdropFrag = /* glsl */ `
  uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform vec3 uC; uniform vec2 uMouse; uniform float uLight;
  varying vec2 vUv;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.0-2.0*f);
    return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x), mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x), u.y); }
  float fbm(vec2 p){ float v=0.0, a=0.5; for(int i=0;i<5;i++){ v+=a*noise(p); p*=2.03; a*=0.5; } return v; }
  void main(){
    vec2 uv = vUv;
    float t = uTime * 0.045;
    vec2 p = uv * vec2(2.2, 1.3);
    float warp = fbm(p * 1.4 - vec2(t, t * 0.4));
    float n = fbm(p + vec2(t, -t * 0.6) + warp * 0.8);
    float grad = mix(uv.y, 1.0 - uv.y, uLight);
    vec3 col = mix(uB, uA, smoothstep(0.05, 0.95, grad * 0.75 + n * 0.55));
    vec2 key = vec2(0.5 + uMouse.x * 0.06, 0.62 + uMouse.y * 0.05);
    float g = smoothstep(0.7, 0.0, distance(uv * vec2(1.6, 1.0), key * vec2(1.6, 1.0)));
    col = mix(col, uC, g * (0.35 + n * 0.45));
    float streak = pow(noise(vec2(uv.x * 46.0, t * 3.0)), 10.0) * 0.22 * smoothstep(0.1, 0.9, uv.y) * (1.0 - uLight);
    col += streak * uC;
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

function Backdrop({ palette }: { palette: Palette }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { camera, size } = useThree();
  const uniforms = useMemo(() => {
    const p = PALETTES[palette];
    return {
      uTime: { value: 0 },
      uA: { value: new THREE.Color(p.a) },
      uB: { value: new THREE.Color(p.b) },
      uC: { value: new THREE.Color(p.c) },
      uMouse: { value: new THREE.Vector2() },
      uLight: { value: palette !== "dark" ? 1 : 0 },
    };
  }, [palette]);

  const scale = useMemo(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const dist = cam.position.z + 8;
    const h = 2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * dist;
    return [h * (size.width / size.height) * 1.25, h * 1.25, 1] as const;
  }, [camera, size]);

  useFrame((_, dt) => {
    if (!mat.current) return;
    mat.current.uniforms.uTime.value += dt;
    mat.current.uniforms.uMouse.value.set(pointer.sx, pointer.sy);
  });

  return (
    <mesh position={[0, 0, -8]} scale={scale as unknown as [number, number, number]}>
      <planeGeometry args={[1, 1]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={backdropVert}
        fragmentShader={backdropFrag}
        toneMapped={false}
        depthWrite={false}
      />
    </mesh>
  );
}

function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/* ── The thirteen slabs ── */
function Slabs({
  layout,
  palette,
  progress,
  still,
}: {
  layout: Layout;
  palette: Palette;
  progress?: MutableRefObject<number>;
  still: boolean;
}) {
  const root = useRef<THREE.Group>(null);
  const pivots = useRef<(THREE.Group | null)[]>([]);
  const { size } = useThree();
  const narrow = size.width < 768;

  const geo = useMemo(() => new RoundedBoxGeometry(1.3, 3.9, 0.11, 4, 0.05), []);
  const mats = useMemo(
    () =>
      companies.map((c, i) => {
        // "frost" (homepage) uses the reference's cool blue glass instead of sector hues.
        const hue =
          palette === "frost"
            ? new THREE.Color(i % 3 === 0 ? "#2e21de" : i % 3 === 1 ? "#4655ff" : "#9bbcfd")
            : new THREE.Color(sectorById[c.sector].hue);
        return new THREE.MeshPhysicalMaterial({
          color: palette !== "dark" ? new THREE.Color("#ffffff") : new THREE.Color("#f4f5ff"),
          transmission: 1,
          thickness: 0.9,
          roughness: palette !== "dark" ? 0.12 : 0.06,
          ior: 1.5,
          iridescence: 1,
          iridescenceIOR: 1.25,
          iridescenceThicknessMinimum: 120,
          iridescenceThicknessMaximum: 520,
          attenuationColor: hue,
          attenuationDistance: palette !== "dark" ? 1.1 : 1.6,
          clearcoat: 1,
          clearcoatRoughness: 0.08,
          specularIntensity: 1,
          envMapIntensity: palette !== "dark" ? 1.1 : 1.5,
        });
      }),
    [palette]
  );

  useEffect(
    () => () => {
      geo.dispose();
      mats.forEach((m) => m.dispose());
    },
    [geo, mats]
  );

  const n = companies.length;

  useFrame((state, dt) => {
    const t = still ? 2 : state.clock.elapsedTime;
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 2.2);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 2.2);
    const pr = progress?.current ?? 0;
    const g = root.current;
    if (!g) return;

    if (layout === "fan") {
      // A fanned hand of glass cards, pivoting from a shared base.
      const spread = 0.95 + Math.sin(t * 0.32) * 0.08 + pointer.sx * 0.12 + pr * 0.55;
      pivots.current.forEach((p, i) => {
        if (!p) return;
        const k = i / (n - 1);
        p.rotation.z = THREE.MathUtils.lerp(spread, -spread, k);
        p.rotation.y = Math.sin(t * 0.5 + i * 0.5) * 0.06;
        p.position.z = (i - (n - 1) / 2) * 0.07;
      });
      g.rotation.x = -0.18 + pointer.sy * 0.1 - pr * 0.2;
      g.rotation.y = -0.5 + pointer.sx * 0.25 + Math.sin(t * 0.2) * 0.08 + pr * 0.6;
      g.position.y = (narrow ? 0.25 : -1.05) + pr * 1.4;
      g.position.x = narrow ? 0 : 1.45;
      const s = (narrow ? 0.5 : 0.84) * (1 - pr * 0.1);
      g.scale.setScalar(s);
    } else {
      const open = 0.5 + Math.sin(t * 0.3) * 0.05 + pr * 0.4;
      pivots.current.forEach((p, i) => {
        if (!p) return;
        const a = (i / n) * Math.PI * 2 + t * 0.05;
        p.rotation.set(0, 0, a);
        p.children[0].rotation.set(open + Math.sin(t * 0.5 + i) * 0.04, 0, 0);
      });
      g.rotation.x = -0.55 + pointer.sy * 0.1;
      g.rotation.y = pointer.sx * 0.18;
      g.scale.setScalar(narrow ? 0.62 : 0.95);
    }
  });

  return (
    <group ref={root}>
      {companies.map((c, i) => (
        <group key={c.slug} ref={(el) => void (pivots.current[i] = el)}>
          <mesh
            geometry={geo}
            material={mats[i]}
            position={layout === "fan" ? [0, 2.05, 0] : [0, 2.35, 0]}
            rotation={layout === "crown" ? [0.5, 0, 0] : [0, 0, 0]}
          />
        </group>
      ))}
    </group>
  );
}

/* ── Public component ── */
export default function PrismField({
  palette = "dark",
  layout = "fan",
  progress,
  className = "",
}: {
  palette?: Palette;
  layout?: Layout;
  progress?: MutableRefObject<number>;
  className?: string;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={wrap}
      className={`absolute inset-0 transition-opacity duration-[1400ms] ease-out ${shown ? "opacity-100" : "opacity-0"} ${className}`}
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={reduced ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, 9], fov: 35 }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = palette !== "dark" ? 1.0 : 1.15;
          // Reveal once the first frames (and shader compilation) are done.
          requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
        }}
      >
        <Environment />
        <Backdrop palette={palette} />
        <directionalLight position={[4, 6, 5]} intensity={2.2} />
        <directionalLight position={[-6, -2, 3]} intensity={0.8} color="#9aa1ff" />
        <Slabs layout={layout} palette={palette} progress={progress} still={reduced} />
      </Canvas>
    </div>
  );
}
