"use client";

import { useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { useGL, rng } from "./useGL";

/**
 * Real-time stand-in for the reference's three full-bleed story films.
 * Same choreography (slow camera drift, one scene per stage, cuts through black),
 * original content:
 *   0 — dusk: a glass office tower, lit floors, drone rising past the facade
 *   1 — paperwork: a dolly between tall stacks of files and folders
 *   2 — night aerial: a city grid where thirteen towers glow, traffic streaking
 * `progress.current` is the story stage progress P (0 → 3).
 */
export function StoryFilm({ progress }: { progress: MutableRefObject<number> }) {
  const host = useRef<HTMLDivElement>(null);

  useGL(
    host,
    ({ scene, camera, renderer, reduced }) => {
      renderer.toneMappingExposure = 1.05;
      const A = towerScene();
      const B = paperScene();
      const C = cityScene();
      const all = [A, B, C];
      all.forEach((s) => scene.add(s.group));
      let active = -1;

      return {
        update(t) {
          const P = progress.current;
          const k = P < 1 ? 0 : P < 2 ? 1 : 2;
          if (k !== active) {
            active = k;
            all.forEach((s, i) => (s.group.visible = i === k));
            scene.background = all[k].bg;
            scene.fog = all[k].fog;
          }
          // local stage time keeps drifting; stage progress adds a gentle push
          const local = reduced ? 0.5 : P - k;
          all[k].shoot(camera, t, local);
        },
      };
    },
    { fov: 38, alpha: false, clear: "#05070f" }
  );

  return <div ref={host} className="cs-film" aria-hidden="true" />;
}

type Shot = {
  group: THREE.Group;
  bg: THREE.Color;
  fog: THREE.Fog | THREE.FogExp2;
  shoot: (cam: THREE.PerspectiveCamera, t: number, local: number) => void;
};

/* ── Window facade texture: floors of offices, some lit, a few with people/desks ── */
function facadeTexture(seed: number, cols = 10, rows = 48, warm = 0.55, litRatio = 0.62) {
  const r = rng(seed);
  const cw = 48;
  const ch = 40;
  const c = document.createElement("canvas");
  c.width = cols * cw;
  c.height = rows * ch;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0a0f19";
  g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < rows; y++) {
    const floorLit = r() < litRatio;
    for (let x = 0; x < cols; x++) {
      const lit = floorLit ? r() < 0.85 : r() < 0.12;
      const px = x * cw + 3;
      const py = y * ch + 4;
      const w = cw - 6;
      const h = ch - 9;
      if (lit) {
        const isWarm = r() < warm;
        const l = 0.55 + r() * 0.45;
        const grad = g.createLinearGradient(0, py, 0, py + h);
        const top = isWarm ? `rgba(255,214,160,${l})` : `rgba(190,215,255,${l})`;
        const bot = isWarm ? `rgba(200,150,95,${l * 0.8})` : `rgba(120,160,230,${l * 0.8})`;
        grad.addColorStop(0, top);
        grad.addColorStop(1, bot);
        g.fillStyle = grad;
        g.fillRect(px, py, w, h);
        // furniture / people silhouettes
        g.fillStyle = "rgba(10,14,24,0.65)";
        if (r() < 0.6) g.fillRect(px + r() * w * 0.6, py + h * 0.62, w * (0.25 + r() * 0.3), h * 0.12);
        if (r() < 0.35) g.fillRect(px + r() * w * 0.8, py + h * 0.35, 3, h * 0.5);
        // ceiling light strip
        g.fillStyle = "rgba(255,255,255,0.35)";
        g.fillRect(px + 2, py + 1, w - 4, 1.5);
      } else {
        g.fillStyle = r() < 0.5 ? "#101827" : "#0c1320";
        g.fillRect(px, py, w, h);
        g.fillStyle = "rgba(120,150,200,0.06)";
        g.fillRect(px, py, w, h * 0.4);
      }
    }
    // slab edge
    g.fillStyle = "#1a2232";
    g.fillRect(0, y * ch, c.width, 3);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function towerScene(): Shot {
  const group = new THREE.Group();
  const r = rng(7);
  const near = facadeTexture(11, 12, 56, 0.5, 0.7);
  const far = facadeTexture(23, 10, 40, 0.35, 0.45);

  // Hero tower, close to camera on the right
  const towerMat = new THREE.MeshBasicMaterial({ map: near });
  const tower = new THREE.Mesh(new THREE.BoxGeometry(36, 150, 36), towerMat);
  near.repeat.set(2, 2.6);
  tower.position.set(26, 55, -10);
  group.add(tower);
  // its mullions catch some sky
  const frame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(36.2, 150.2, 36.2)),
    new THREE.LineBasicMaterial({ color: 0x5d6f8f, transparent: true, opacity: 0.5 })
  );
  frame.position.copy(tower.position);
  group.add(frame);

  // Second tower on the left, further away
  const t2 = new THREE.Mesh(new THREE.BoxGeometry(22, 170, 22), new THREE.MeshBasicMaterial({ map: far }));
  t2.position.set(-38, 60, -70);
  group.add(t2);

  // Skyline field
  for (let i = 0; i < 70; i++) {
    const w = 8 + r() * 16;
    const h = 20 + r() * 90;
    const tex = far.clone();
    tex.repeat.set(w / 22, h / 90);
    tex.offset.set(r(), r());
    tex.needsUpdate = true;
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, w),
      new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color().setHSL(0.6, 0.2, 0.5 + r() * 0.3) })
    );
    const ang = -Math.PI * 0.9 + r() * Math.PI * 0.8;
    const dist = 110 + r() * 260;
    m.position.set(Math.cos(ang) * dist * 0.9, h / 2 - 10, -60 - Math.abs(Math.sin(ang)) * dist);
    group.add(m);
  }
  // Ground glow (streets)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(1200, 1200),
    new THREE.MeshBasicMaterial({ color: 0x1b2438 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -10;
  group.add(ground);
  const lights = new THREE.BufferGeometry();
  const pts: number[] = [];
  for (let i = 0; i < 1800; i++) pts.push((r() - 0.5) * 900, -9.5, -40 - r() * 600);
  lights.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  group.add(
    new THREE.Points(
      lights,
      new THREE.PointsMaterial({ color: 0xffc98a, size: 1.6, sizeAttenuation: true, transparent: true, opacity: 0.8 })
    )
  );

  const bg = new THREE.Color(0x2b3d5c);
  const fog = new THREE.Fog(0x33476a, 60, 520);
  return {
    group,
    bg,
    fog,
    shoot(cam, t, local) {
      // drone rising slowly along the facade, drifting left; pushes a little with scroll
      const y = 28 + t * 0.9 + local * 8;
      const yy = 28 + (((y - 28) % 60) + 60) % 60; // long loop
      cam.position.set(-6 - Math.sin(t * 0.05) * 6 - local * 4, yy, 46 - local * 6);
      cam.lookAt(14, yy + 6, -30);
    },
  };
}

function paperScene(): Shot {
  const group = new THREE.Group();
  const r = rng(3);
  const sheet = new THREE.BoxGeometry(1, 1, 1);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.0 });
  const stacks: { x: number; z: number; n: number; w: number; d: number }[] = [];
  // left wall, right wall, low centre piles, far wall
  for (let i = 0; i < 7; i++) stacks.push({ x: -2.3 - r() * 0.6, z: 2 - i * 1.6, n: 70 + Math.floor(r() * 40), w: 1.25, d: 0.95 });
  for (let i = 0; i < 7; i++) stacks.push({ x: 2.3 + r() * 0.6, z: 2 - i * 1.6, n: 70 + Math.floor(r() * 40), w: 1.25, d: 0.95 });
  for (let i = 0; i < 4; i++) stacks.push({ x: -0.6 + i * 0.45, z: -7.2 - r() * 0.4, n: 16 + Math.floor(r() * 10), w: 1.1, d: 0.85 });
  for (let i = 0; i < 9; i++) stacks.push({ x: -4 + i, z: -11, n: 120, w: 1.1, d: 0.9 });
  const total = stacks.reduce((a, s) => a + s.n, 0);
  const inst = new THREE.InstancedMesh(sheet, mat, total);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const col = new THREE.Color();
  const papers = [0x8796ae, 0x9fb0c8, 0x6f7f99, 0xb9c4d4, 0x55657f];
  const accents = [0xc79a5a, 0xb4573e, 0xd9b26a];
  let k = 0;
  stacks.forEach((s) => {
    let y = 0;
    for (let j = 0; j < s.n; j++) {
      const h = 0.035 + r() * 0.05; // folders and bundles of different thickness
      e.set((r() - 0.5) * 0.03, (r() - 0.5) * 0.16, (r() - 0.5) * 0.03);
      q.setFromEuler(e);
      m4.compose(
        new THREE.Vector3(s.x + (r() - 0.5) * 0.09, y + h / 2, s.z + (r() - 0.5) * 0.09),
        q,
        new THREE.Vector3(s.w * (0.9 + r() * 0.15), h, s.d * (0.9 + r() * 0.15))
      );
      inst.setMatrixAt(k, m4);
      col.setHex(r() < 0.06 ? accents[Math.floor(r() * accents.length)] : papers[Math.floor(r() * papers.length)]);
      inst.setColorAt(k, col);
      y += h * 0.98;
      k++;
    }
  });
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  group.add(inst);

  // shelving behind
  const shelf = new THREE.Mesh(new THREE.PlaneGeometry(40, 12), new THREE.MeshStandardMaterial({ color: 0x1b2a40, roughness: 1 }));
  shelf.position.set(0, 4, -13);
  group.add(shelf);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x141c2a, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  group.add(new THREE.HemisphereLight(0x9fb8e8, 0x0a0f1a, 1.1));
  const key = new THREE.DirectionalLight(0xdce8ff, 1.6);
  key.position.set(-3, 8, 4);
  group.add(key);
  const back = new THREE.PointLight(0x6f8fd0, 18, 18, 1.6);
  back.position.set(0, 3, -9);
  group.add(back);

  const bg = new THREE.Color(0x0d1524);
  const fog = new THREE.FogExp2(0x101a2c, 0.075);
  return {
    group,
    bg,
    fog,
    shoot(cam, t, local) {
      // dolly forward down the aisle, slight handheld sway
      const z = 6.2 - ((t * 0.12 + local * 1.6) % 5.2);
      cam.position.set(Math.sin(t * 0.21) * 0.12, 1.55 + Math.sin(t * 0.33) * 0.05, z);
      cam.lookAt(Math.sin(t * 0.13) * 0.3, 1.9, z - 6);
    },
  };
}

function cityScene(): Shot {
  const group = new THREE.Group();
  const r = rng(13);
  const N = 34;
  const gap = 6;
  const tex = facadeTexture(41, 6, 16, 0.6, 0.4);
  const box = new THREE.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const blocks = new THREE.InstancedMesh(box, new THREE.MeshBasicMaterial({ map: tex, color: 0x6c7fa6 }), N * N);
  const m4 = new THREE.Matrix4();
  let k = 0;
  const towers: THREE.Vector3[] = [];
  const pick = new Set<number>();
  while (pick.size < 13) pick.add(Math.floor(r() * N * N));
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x = (i - N / 2) * gap + (r() - 0.5);
      const z = (j - N / 2) * gap + (r() - 0.5);
      const w = 2.6 + r() * 1.8;
      const centre = 1 - Math.min(1, Math.hypot(i - N / 2, j - N / 2) / (N / 2));
      let h = 2 + r() * 6 + centre * centre * 18;
      if (pick.has(k)) {
        h = 22 + r() * 16;
        towers.push(new THREE.Vector3(x, h, z));
      }
      m4.makeScale(w, h, w).setPosition(x, 0, z);
      blocks.setMatrixAt(k++, m4);
    }
  blocks.instanceMatrix.needsUpdate = true;
  group.add(blocks);

  // The thirteen: glowing outlines + roof beacons
  const glowMat = new THREE.LineBasicMaterial({ color: 0x9bbcfd, transparent: true, opacity: 0.9 });
  const beacons: THREE.Mesh[] = [];
  towers.forEach((p) => {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4.6, p.y, 4.6)), glowMat);
    e.position.set(p.x, p.y / 2, p.z);
    group.add(e);
    const b = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xc7dcfe, transparent: true, opacity: 0.9 })
    );
    b.position.set(p.x, p.y + 1.2, p.z);
    group.add(b);
    beacons.push(b);
    const halo = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 2.6, p.y, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0x4655ff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    halo.position.set(p.x, p.y / 2, p.z);
    group.add(halo);
  });

  // Streets + traffic
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), new THREE.MeshBasicMaterial({ color: 0x070b16 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  group.add(ground);
  const CARS = 900;
  const carGeo = new THREE.BufferGeometry();
  const carPos = new Float32Array(CARS * 3);
  const lanes: { axis: 0 | 1; lane: number; s: number; v: number }[] = [];
  for (let i = 0; i < CARS; i++) {
    lanes.push({
      axis: r() < 0.5 ? 0 : 1,
      lane: (Math.floor(r() * N) - N / 2) * gap + gap / 2,
      s: (r() - 0.5) * N * gap,
      v: (r() < 0.5 ? -1 : 1) * (4 + r() * 6),
    });
  }
  carGeo.setAttribute("position", new THREE.BufferAttribute(carPos, 3));
  const cars = new THREE.Points(
    carGeo,
    new THREE.PointsMaterial({ color: 0xffd7a0, size: 0.7, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  group.add(cars);
  const half = (N * gap) / 2;

  const bg = new THREE.Color(0x060a18);
  const fog = new THREE.Fog(0x0a1230, 40, 190);
  return {
    group,
    bg,
    fog,
    shoot(cam, t, local) {
      lanes.forEach((c, i) => {
        c.s += c.v * 0.016;
        if (c.s > half) c.s -= half * 2;
        if (c.s < -half) c.s += half * 2;
        carPos[i * 3] = c.axis ? c.lane : c.s;
        carPos[i * 3 + 1] = 0.3;
        carPos[i * 3 + 2] = c.axis ? c.s : c.lane;
      });
      carGeo.attributes.position.needsUpdate = true;
      beacons.forEach((b, i) => {
        (b.material as THREE.MeshBasicMaterial).opacity = 0.55 + 0.45 * Math.sin(t * 2 + i);
      });
      const a = t * 0.035 + local * 0.5;
      const rad = 92 - local * 14;
      cam.position.set(Math.cos(a) * rad, 54 - local * 8, Math.sin(a) * rad);
      cam.lookAt(0, 6, 0);
    },
  };
}
