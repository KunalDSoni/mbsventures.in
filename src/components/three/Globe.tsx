"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import * as THREE from "three";
import { locations } from "@/lib/data";

const R = 2;

function toVec(lat: number, lon: number, r = R) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

/** Rasterise Natural Earth land (public domain) to an equirectangular mask. */
async function loadLandMask() {
  const [{ feature }, topo] = await Promise.all([
    import("topojson-client"),
    import("world-atlas/land-110m.json"),
  ]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const land = feature(topo.default as any, (topo.default as any).objects.land) as unknown as GeoJSON.FeatureCollection;
  const W = 1024;
  const H = 512;
  const cv = document.createElement("canvas");
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext("2d", { willReadFrequently: true })!;
  ctx.fillStyle = "#fff";
  const drawPoly = (rings: number[][][]) => {
    ctx.beginPath();
    for (const ring of rings) {
      ring.forEach(([lon, lat], i) => {
        const x = ((lon + 180) / 360) * W;
        const y = ((90 - lat) / 180) * H;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
    ctx.fill("evenodd");
  };
  for (const f of land.features) {
    const g = f.geometry;
    if (g.type === "Polygon") drawPoly(g.coordinates as number[][][]);
    else if (g.type === "MultiPolygon") (g.coordinates as number[][][][]).forEach(drawPoly);
  }
  const data = ctx.getImageData(0, 0, W, H).data;
  return (lat: number, lon: number) => {
    const x = Math.min(W - 1, Math.max(0, Math.floor(((lon + 180) / 360) * W)));
    const y = Math.min(H - 1, Math.max(0, Math.floor(((90 - lat) / 180) * H)));
    return data[(y * W + x) * 4] > 128;
  };
}

const dotVert = /* glsl */ `
  uniform float uSize; uniform float uPixelRatio;
  attribute float aIndia;
  varying float vFacing; varying float vIndia;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize((modelViewMatrix * vec4(position, 0.0)).xyz);
    vFacing = dot(n, vec3(0.0, 0.0, 1.0));
    vIndia = aIndia;
    gl_PointSize = uSize * uPixelRatio * (1.0 + aIndia * 0.35) * (8.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const dotFrag = /* glsl */ `
  uniform vec3 uColor; uniform vec3 uHot;
  varying float vFacing; varying float vIndia;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c,c) > 0.25) discard;
    float a = smoothstep(-0.15, 0.55, vFacing);
    vec3 col = mix(uColor, uHot, vIndia);
    gl_FragColor = vec4(col, a * (0.55 + vIndia * 0.45));
    #include <colorspace_fragment>
  }
`;

function Dots() {
  const [geo, setGeo] = useState<THREE.BufferGeometry | null>(null);
  const { gl } = useThree();
  useEffect(() => {
    let alive = true;
    loadLandMask().then((isLand) => {
      if (!alive) return;
      const N = 26000;
      const pos: number[] = [];
      const india: number[] = [];
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2;
        const lat = THREE.MathUtils.radToDeg(Math.asin(y));
        const L = (THREE.MathUtils.radToDeg(golden * i) % 360) - 180;
        if (!isLand(lat, L)) continue;
        const v = toVec(lat, L);
        pos.push(v.x, v.y, v.z);
        india.push(lat > 7 && lat < 36 && L > 68 && L < 97 ? 1 : 0);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("aIndia", new THREE.Float32BufferAttribute(india, 1));
      setGeo(g);
    });
    return () => {
      alive = false;
    };
  }, []);
  const uniforms = useMemo(
    () => ({
      uSize: { value: 2.1 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uColor: { value: new THREE.Color("#7c82e8") },
      uHot: { value: new THREE.Color("#ffffff") },
    }),
    [gl]
  );
  if (!geo) return null;
  return (
    <points geometry={geo}>
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={dotVert}
        fragmentShader={dotFrag}
        transparent
        depthWrite={false}
      />
    </points>
  );
}

const atmoVert = /* glsl */ `
  varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;
const atmoFrag = /* glsl */ `
  uniform vec3 uColor; varying vec3 vN;
  void main(){
    float f = pow(0.72 - dot(vN, vec3(0.0,0.0,1.0)), 3.0);
    gl_FragColor = vec4(uColor, 1.0) * f;
    #include <colorspace_fragment>
  }
`;

const arcVert = /* glsl */ `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const arcFrag = /* glsl */ `
  uniform float uT; uniform vec3 uColor; varying vec2 vUv;
  void main(){
    float d = uT - vUv.x;
    float a = smoothstep(0.35, 0.0, d) * step(0.0, d);
    gl_FragColor = vec4(uColor, max(a, 0.18));
    #include <colorspace_fragment>
  }
`;

function Arc({ from, to, delay }: { from: THREE.Vector3; to: THREE.Vector3; delay: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const arcUniforms = useMemo(() => ({ uT: { value: 0 }, uColor: { value: new THREE.Color("#ff8a3d") } }), []);
  const geo = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const lift = 1 + from.distanceTo(to) * 0.28;
    mid.normalize().multiplyScalar(R * lift);
    const curve = new THREE.QuadraticBezierCurve3(from, mid, to);
    return new THREE.TubeGeometry(curve, 96, 0.008, 6, false);
  }, [from, to]);
  useFrame((s) => {
    if (mat.current) mat.current.uniforms.uT.value = ((s.clock.elapsedTime * 0.28 + delay) % 1.6) / 1.2;
  });
  return (
    <mesh geometry={geo}>
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={arcUniforms}
        vertexShader={arcVert}
        fragmentShader={arcFrag}
      />
    </mesh>
  );
}

function Marker({ lat, lon, hot, active }: { lat: number; lon: number; hot: boolean; active: boolean }) {
  const ring = useRef<THREE.Mesh>(null);
  const p = useMemo(() => toVec(lat, lon, R * 1.004), [lat, lon]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), p.clone().normalize()), [p]);
  useFrame((s) => {
    if (!ring.current) return;
    const k = (s.clock.elapsedTime * 0.6 + lat * 0.01) % 1;
    const base = active ? 2.2 : 1;
    ring.current.scale.setScalar(base * (0.6 + k * 2.2));
    (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - k) * (active ? 1 : 0.7);
  });
  const color = hot ? "#ff8a3d" : "#ffffff";
  return (
    <group position={p} quaternion={q}>
      <mesh>
        <circleGeometry args={[active ? 0.04 : 0.026, 20]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.03, 0.036, 32]} />
        <meshBasicMaterial color={color} transparent toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

function World({ active }: { active: MutableRefObject<number> }) {
  const g = useRef<THREE.Group>(null);
  const drag = useRef({ on: false, x: 0, vy: 0, off: 0 });
  const [act, setAct] = useState(-1);
  const { gl, size } = useThree();

  const baseRot = useMemo(() => {
    const v = toVec(18, 82);
    return -Math.atan2(v.x, v.z);
  }, []);
  const india = useMemo(() => toVec(22.5, 78.9, R), []);

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => {
      drag.current.on = true;
      drag.current.x = e.clientX;
    };
    const move = (e: PointerEvent) => {
      if (!drag.current.on) return;
      const dx = e.clientX - drag.current.x;
      drag.current.x = e.clientX;
      drag.current.vy = dx * 0.005;
      drag.current.off += dx * 0.005;
    };
    const up = () => (drag.current.on = false);
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, [gl]);

  useFrame((s, dt) => {
    if (act !== active.current) setAct(active.current);
    const d = drag.current;
    if (!d.on) {
      d.vy *= 0.94;
      d.off += d.vy;
      d.off += (0 - d.off) * Math.min(1, dt * 0.25); // ease back toward India
    }
    if (g.current) {
      g.current.rotation.y = baseRot + d.off + Math.sin(s.clock.elapsedTime * 0.15) * 0.12;
      g.current.rotation.x = 0.32;
    }
  });

  const scale = size.width < 768 ? 0.86 : 1;
  const atmoUniforms = useMemo(() => ({ uColor: { value: new THREE.Color("#4a52ff") } }), []);

  return (
    <group ref={g} scale={scale}>
      <mesh>
        <sphereGeometry args={[R * 0.985, 64, 64]} />
        <meshBasicMaterial color="#070a24" transparent opacity={0.92} />
      </mesh>
      <Dots />
      <mesh scale={1.18}>
        <sphereGeometry args={[R, 64, 64]} />
        <shaderMaterial
          vertexShader={atmoVert}
          fragmentShader={atmoFrag}
          uniforms={atmoUniforms}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent
          depthWrite={false}
        />
      </mesh>
      {locations.map((l, i) => (
        <Marker key={l.name} lat={l.lat} lon={l.lon} hot={!("international" in l && l.international)} active={act === i} />
      ))}
      {locations
        .filter((l) => "international" in l && l.international)
        .map((l, i) => (
          <Arc key={l.name} from={india} to={toVec(l.lat, l.lon, R)} delay={i * 0.7} />
        ))}
    </group>
  );
}

export default function Globe({ active }: { active: MutableRefObject<number> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "200px" });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="absolute inset-0 cursor-grab active:cursor-grabbing" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        frameloop={reduced ? "demand" : visible ? "always" : "never"}
        camera={{ position: [0, 0, 6.4], fov: 40 }}
        gl={{ antialias: true, alpha: true }}
      >
        <World active={active} />
      </Canvas>
    </div>
  );
}
