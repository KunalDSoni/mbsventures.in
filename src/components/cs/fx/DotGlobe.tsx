"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useGL } from "./useGL";
import { useCountries, loadedCountries, makeProj, pathFor } from "../geo";

/**
 * Reference ("exchanges"): a dark globe drawn in tiny light dots, the active
 * region lit bright blue with a glow, the globe turning to each region in turn.
 * Land dots are sampled from world-atlas 110m on a Fibonacci sphere.
 */
type Target = { country: string; lon: number; lat: number };

const vert = /* glsl */ `
  attribute float aHit; attribute float aSeed;
  uniform float uTime; uniform float uActive; uniform float uPx;
  varying float vHit; varying float vFront; varying float vTw;
  void main(){
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vec3 n = normalize(normalMatrix * normalize(position));
    vFront = smoothstep(-0.15, 0.55, dot(n, normalize(-mv.xyz)));
    float on = step(abs(aHit - uActive), 0.1);
    vHit = on;
    vTw = 0.65 + 0.35 * sin(uTime * 1.7 + aSeed * 40.0);
    gl_PointSize = uPx * (on > 0.5 ? 3.4 : 1.25) * (18.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`;
const frag = /* glsl */ `
  uniform float uMix;
  varying float vHit; varying float vFront; varying float vTw;
  void main(){
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.15, d);
    float glow = smoothstep(0.5, 0.0, d);
    vec3 land = vec3(0.62, 0.68, 0.95);
    vec3 hot = vec3(0.16, 0.26, 1.0);
    float h = vHit * uMix;
    vec3 col = mix(land, hot, h);
    float a = vFront * mix(0.5 * vTw * core, 0.55 * glow + 0.45 * core, h);
    gl_FragColor = vec4(col, a);
    #include <colorspace_fragment>
  }
`;

export function DotGlobe({ targets, active }: { targets: Target[]; active: number }) {
  const host = useRef<HTMLDivElement>(null);
  const countries = useCountries();
  const data = useRef(countries);
  const act = useRef(active);
  useEffect(() => {
    data.current = countries;
    act.current = active;
  });

  useGL(
    host,
    ({ scene, camera, renderer, reduced }) => {
      renderer.toneMapping = THREE.NoToneMapping;
      const R = 10;
      let px = renderer.getPixelRatio() * 2.2;
      camera.position.set(0, 0, 30);
      camera.lookAt(0, 0, 0);
      const tilt = new THREE.Group();
      const spin = new THREE.Group();
      tilt.add(spin);
      tilt.position.y = -8.5;
      scene.add(tilt);

      // faint body + rim glow
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(R * 0.995, 64, 48),
        new THREE.MeshBasicMaterial({ color: 0x07061c })
      );
      spin.add(body);
      const halo = new THREE.Mesh(
        new THREE.SphereGeometry(R * 1.06, 64, 48),
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: THREE.BackSide,
          blending: THREE.AdditiveBlending,
          vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
          fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(vec3(0.27,0.33,1.0)*f*0.9, f); }`,
        })
      );
      tilt.add(halo);

      let points: THREE.Points | null = null;
      let mat: THREE.ShaderMaterial | null = null;
      let mix = 0;
      let shown = -1;
      const cur = new THREE.Euler(0, 0, 0);

      const build = () => {
        const cs = data.current ?? loadedCountries();
        if (!cs) return;
        // rasterise land + the target countries into an equirectangular mask
        const W = 1440;
        const H = 720;
        const cv = document.createElement("canvas");
        cv.width = W;
        cv.height = H;
        const g = cv.getContext("2d", { willReadFrequently: true })!;
        const proj = makeProj([-180, -90, 180, 90], W, H);
        g.fillStyle = "rgb(255,0,0)";
        cs.forEach((f) => g.fill(new Path2D(pathFor(f.geometry, proj))));
        targets.forEach((t, k) => {
          const f = cs.find((c) => c.properties.name === t.country);
          if (!f) return;
          g.fillStyle = `rgb(255,${40 + k * 60},0)`;
          g.fill(new Path2D(pathFor(f.geometry, proj)));
        });
        const img = g.getImageData(0, 0, W, H).data;
        const N = 42000;
        const pos: number[] = [];
        const hit: number[] = [];
        const seed: number[] = [];
        const golden = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < N; i++) {
          const y = 1 - (i / (N - 1)) * 2;
          const th = golden * i;
          const lat = Math.asin(y);
          let lon = Math.atan2(Math.sin(th), Math.cos(th));
          const px = Math.floor(((lon * 180) / Math.PI + 180) / 360 * (W - 1));
          const py = Math.floor((90 - (lat * 180) / Math.PI) / 180 * (H - 1));
          const o = (py * W + px) * 4;
          if (img[o] < 128) continue;
          const gch = img[o + 1];
          const k = gch >= 30 ? Math.round((gch - 40) / 60) : -1;
          lon = (lon * 180) / Math.PI;
          const la = (lat * 180) / Math.PI;
          const p = lonLat(lon, la, R);
          pos.push(p.x, p.y, p.z);
          hit.push(k);
          seed.push(Math.random());
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        geo.setAttribute("aHit", new THREE.Float32BufferAttribute(hit, 1));
        geo.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
        mat = new THREE.ShaderMaterial({
          vertexShader: vert,
          fragmentShader: frag,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uTime: { value: 0 },
            uActive: { value: 0 },
            uPx: { value: px },
            uMix: { value: 0 },
          },
        });
        points = new THREE.Points(geo, mat);
        spin.add(points);
      };

      return {
        update(t, dt) {
          if (!points && (data.current || loadedCountries())) build();
          const k = act.current;
          const tg = targets[k];
          if (k !== shown) {
            shown = k;
            mix = 0;
            if (mat) mat.uniforms.uActive.value = k;
          }
          // bring the region to the front-top of the globe
          const ty = THREE.MathUtils.degToRad(-(tg.lon + 90));
          const tx = THREE.MathUtils.degToRad(tg.lat) - 0.8;
          const ease = reduced ? 1 : 1 - Math.pow(0.0015, dt); // ~1.4s settle
          let dy = ty - cur.y;
          dy = Math.atan2(Math.sin(dy), Math.cos(dy)); // shortest way round
          cur.y += dy * ease;
          cur.x += (tx - cur.x) * ease;
          spin.rotation.y = cur.y + (reduced ? 0 : Math.sin(t * 0.15) * 0.03);
          tilt.rotation.x = cur.x;
          mix = Math.min(1, mix + dt * 0.9 + (reduced ? 1 : 0));
          if (mat) {
            mat.uniforms.uTime.value = t;
            mat.uniforms.uMix.value = mix * mix * (3 - 2 * mix);
          }
        },
        resize(w, h) {
          camera.position.z = w / h < 1 ? 46 : 30;
          tilt.position.y = w / h < 1 ? -4 : -8.5;
          px = renderer.getPixelRatio() * 2.2 * Math.min(1, Math.max(0.5, w / 1200));
          if (mat) mat.uniforms.uPx.value = px;
        },
      };
    },
    { fov: 35 }
  );

  return <div ref={host} className="cs-globe" aria-hidden="true" />;
}

function lonLat(lon: number, lat: number, r: number) {
  const a = THREE.MathUtils.degToRad(lon);
  const b = THREE.MathUtils.degToRad(lat);
  return new THREE.Vector3(r * Math.cos(b) * Math.cos(a), r * Math.sin(b), -r * Math.cos(b) * Math.sin(a));
}
