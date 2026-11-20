// KIT SET: FUNERAL RECEPTION ROOM + the sunny OUTSIDE behind its back door (Fake Mourner, 2026-11-12).
// Room frame: floor y 0, x -4.6..4.6, z -6.6 (front wall: easel, photo, flowers, lectern) .. 5.0 (back wall, door
// at x = DOOR_X leading OUTSIDE). Chairs: 5 rows x 6 facing the front (-z), aisle with a burgundy runner at x = 0.
// Windows: three tall windows in the left wall (x = -4.6) with warm daylight. Outside (z > 5): path along the wall,
// parking with white lines, grass, lumpy trees, a dark green bin (library Trashcan, restyled), sky with clouds.
// Hand-built (rounded): chairs, easel + gold frame + portrait (cast-drawn smiling older man), lily + rose stands,
// lectern, the panelled door, windows, moulding. Library (Quaternius CC0): Houseplant_3/4, Trashcan.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cloudHD, planksHD, grassHD, stoneHD, rep } from "../../common/paint";
import { makeTree } from "../../station/station";
import { Pen, bodyFront } from "../../cast/toon";
import { dress } from "../../cast/cast_defs";
import { castLook } from "../../cast/uniforms";

const R = Math.PI / 2, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const ROOM = { x0: -4.6, x1: 4.6, z0: -6.6, z1: 5.0, h: 3.5 };
export const DOOR_X = 2.6, DOOR_W = 1.05, DOOR_H = 2.3;
export const ROWS_Z = [-3.9, -2.9, -1.9, -0.9, 0.1];
export const SEATS_X = [-2.9, -2.05, -1.2, 1.2, 2.05, 2.9];
export const SEAT_Y = 0.47;
export const BIN = V(6.3, 0, 6.45);
export const BIN_TOP = 0.95;

const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
let SEED = 21; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
const tex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** cream plaster above dark wood wainscoting (lower third, raised panels, a chair rail), 1 tile = 3 m wide x 3.5 m */
const wallTex = () => tex(1024, 1194, (g) => {
  g.fillStyle = "#efe3cc"; g.fillRect(0, 0, 1024, 1194);
  for (let k = 0; k < 2600; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? "150,120,80" : "255,250,240"},${0.03 + rnd() * 0.04})`; const s = 2 + rnd() * 6; g.fillRect(rnd() * 1024, rnd() * 800, s, s); }
  const y0 = 820;   // wainscot top (1.1 m)
  g.fillStyle = "#5e3b22"; g.fillRect(0, y0, 1024, 374);
  for (let x = 0; x < 1024; x += 256) { g.fillStyle = "#6e4628"; g.fillRect(x + 22, y0 + 40, 212, 270);
    g.fillStyle = "rgba(255,220,170,0.16)"; g.fillRect(x + 22, y0 + 40, 212, 6); g.fillRect(x + 22, y0 + 40, 6, 270);
    g.fillStyle = "rgba(30,15,5,0.35)"; g.fillRect(x + 22, y0 + 304, 212, 6); g.fillRect(x + 228, y0 + 40, 6, 270);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(40,20,8,${0.12 + rnd() * 0.1})`; g.lineWidth = 2 + rnd() * 2; g.beginPath(); const yy = y0 + 50 + rnd() * 250; g.moveTo(x + 24, yy); g.bezierCurveTo(x + 90, yy + 6, x + 160, yy - 6, x + 232, yy + 3); g.stroke(); } }
  g.fillStyle = "#7a5030"; g.fillRect(0, y0 - 14, 1024, 22); g.fillStyle = "rgba(255,230,190,0.25)"; g.fillRect(0, y0 - 14, 1024, 4);
  g.fillStyle = "#3e2614"; g.fillRect(0, 1150, 1024, 44);
});
/** burgundy runner with a soft gold border (wide soft lines: no shimmer) */
const runnerTex = () => tex(256, 1024, (g) => {
  g.fillStyle = "#7c2228"; g.fillRect(0, 0, 256, 1024);
  for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? "40,8,10" : "160,60,60"},${0.06 + rnd() * 0.06})`; g.fillRect(rnd() * 256, rnd() * 1024, 3, 3); }
  g.fillStyle = "#b8893e"; g.fillRect(14, 0, 14, 1024); g.fillRect(228, 0, 14, 1024);
});

/** a dark wood chair with a dark red cushion + padded back (rounded, legs on the floor). Faces -z. */
const makeChair = (wood: THREE.Material, pad: THREE.Material) => {
  const g = new THREE.Group();
  rbox(g, 0.5, 0.05, 0.46, 0.02, wood, 0, SEAT_Y - 0.075, 0);
  rbox(g, 0.48, 0.07, 0.44, 0.03, pad, 0, SEAT_Y - 0.02, -0.01);
  for (const [x, z] of [[-0.21, -0.19], [0.21, -0.19], [-0.21, 0.19], [0.21, 0.19]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.017, SEAT_Y - 0.1, 10), wood); l.position.set(x, (SEAT_Y - 0.1) / 2, z); l.castShadow = true; g.add(l); }
  for (const x of [-0.22, 0.22]) rbox(g, 0.045, 0.52, 0.045, 0.018, wood, x, SEAT_Y + 0.21, 0.21);
  rbox(g, 0.5, 0.07, 0.05, 0.025, wood, 0, SEAT_Y + 0.48, 0.21);
  rbox(g, 0.4, 0.32, 0.05, 0.025, pad, 0, SEAT_Y + 0.25, 0.205);
  rbox(g, 0.46, 0.035, 0.035, 0.012, wood, 0, 0.12, 0);
  return g;
};
/** the smiling, jolly older man's portrait: the cast drawing (MAIN, older, grey hair, suit) on a warm studio backdrop */
const portraitTex = () => tex(600, 760, (g) => {
  const bg = g.createRadialGradient(300, 330, 40, 300, 380, 460); bg.addColorStop(0, "#d9c3a0"); bg.addColorStop(1, "#8e6f4c"); g.fillStyle = bg; g.fillRect(0, 0, 600, 760);
  const off = document.createElement("canvas"); off.width = 600; off.height = 1000;
  bodyFront(new Pen(off.getContext("2d")!), dress(castLook("main", "older"), { jacket: "#3a3f4a", collar: "#ffffff", tie: "#8a2a30", trousers: "#2e323a", plain: false }), { mode: "stand", expr: "relief", light: -Math.PI / 2, seed: 4, soft: 1 } as never);
  g.drawImage(off, 90, 250, 420, 532, 0, 0, 600, 760);
});
/** a lily: six curved white petals round orange-tipped stamens */
const lily = (m: THREE.Material, st: THREE.Material) => {
  const g = new THREE.Group();
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, pet = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), m);
    pet.scale.set(0.028, 0.008, 0.1); pet.position.set(Math.cos(a) * 0.06, 0.035, Math.sin(a) * 0.06); pet.rotation.set(0, -a + R, 0); pet.rotateX(-0.55); pet.castShadow = true; g.add(pet); }
  for (let i = 0; i < 5; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.07, 5), st); const a = i * 1.26; s.position.set(Math.cos(a) * 0.012, 0.05, Math.sin(a) * 0.012); g.add(s);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), std("#d8792a")); tip.position.set(Math.cos(a) * 0.014, 0.088, Math.sin(a) * 0.014); g.add(tip); }
  return g;
};
/** a white rose: nested cupped petal shells */
const rose = (m: THREE.Material) => {
  const g = new THREE.Group();
  for (let i = 0; i < 4; i++) { const r = 0.022 + i * 0.012, sh = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 8, i * 1.1, Math.PI * 1.55, Math.PI * 0.35, Math.PI * 0.55), m);
    sh.rotation.y = i * 0.9; sh.castShadow = true; g.add(sh); }
  const c = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), m); c.scale.y = 1.2; c.position.y = 0.006; g.add(c);
  return g;
};
const leaf = (m: THREE.Material) => { const l = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), m); l.scale.set(0.022, 0.006, 0.13); l.castShadow = true; return l; };
/** a tall flower stand: dark wood pedestal + a full spray of lilies, white roses and green leaves */
const makeFlowerStand = (seed: number) => {
  SEED = seed; const g = new THREE.Group(), wood = std("#4a2c18", { roughness: 0.45 });
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 1.0, 20), wood); col.position.y = 0.5; col.castShadow = true; g.add(col);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.06, 24), wood); base.position.y = 0.03; g.add(base);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.06, 24), wood); top.position.y = 1.02; g.add(top);
  const urn = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 12, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.65), std("#e9e2d4", { roughness: 0.3 })); urn.position.y = 1.2; g.add(urn);
  const white = std("#f8f6f0", { roughness: 0.55, side: THREE.DoubleSide }), green = std("#3f6a30", { roughness: 0.7 }), green2 = std("#4f7c3a", { roughness: 0.7 }), stem = std("#5a7a34");
  const spray = new THREE.Group(); spray.position.y = 1.25; g.add(spray);
  for (let i = 0; i < 40; i++) { const a = rnd() * Math.PI * 2, r = 0.05 + rnd() * 0.3, h = 0.02 + rnd() * 0.4;
    const L = leaf(rnd() > 0.5 ? green : green2); L.position.set(Math.cos(a) * r, h, Math.sin(a) * r); L.rotation.set(0, -a, 0); L.rotateX(-0.3 - rnd() * 0.6); L.rotateZ((rnd() - 0.5) * 0.6); L.position.addScaledVector(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)), 0.06); spray.add(L); }
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + rnd() * 0.5, r = 0.08 + rnd() * 0.2, h = 0.15 + rnd() * 0.4;
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.006, h, 5), stem); s.position.set(Math.cos(a) * r * 0.5, h / 2, Math.sin(a) * r * 0.5); s.rotation.z = (rnd() - 0.5) * 0.3; spray.add(s);
    const f = lily(white, stem); f.position.set(Math.cos(a) * r, h, Math.sin(a) * r); f.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); spray.add(f); }
  for (let i = 0; i < 12; i++) { const a = rnd() * Math.PI * 2, r = 0.05 + rnd() * 0.22, h = 0.08 + rnd() * 0.36;
    const f = rose(white); f.scale.setScalar(1.35); f.position.set(Math.cos(a) * r, h, Math.sin(a) * r); f.rotation.set((rnd() - 0.5) * 0.6, rnd() * 3, (rnd() - 0.5) * 0.6); spray.add(f); }
  return g;
};
/** wooden easel with the gold-framed portrait */
const makeEasel = () => {
  const g = new THREE.Group(), wood = std("#6a4024", { roughness: 0.5 }), gold = std("#d0a640", { metalness: 0.65, roughness: 0.3 });
  for (const [x, z, rz, rx] of [[-0.3, 0, 0.1, 0.05], [0.3, 0, -0.1, 0.05], [0, -0.42, 0, 0.32]] as [number, number, number, number][]) {
    const l = rbox(g, 0.05, 1.9, 0.05, 0.02, wood, x, 0.92, z); l.rotation.set(rx, 0, rz); }
  rbox(g, 0.8, 0.05, 0.1, 0.02, wood, 0, 0.9, -0.03);
  const F = new THREE.Group(); F.position.set(0, 1.42, -0.06); F.rotation.x = 0.06; g.add(F);
  rbox(F, 0.78, 0.98, 0.06, 0.025, gold, 0, 0, 0);
  rbox(F, 0.66, 0.86, 0.065, 0.015, std("#a8812c", { metalness: 0.5, roughness: 0.35 }), 0, 0, 0.003);
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.74), new THREE.MeshStandardMaterial({ map: portraitTex(), roughness: 0.45 })); ph.position.z = 0.04; F.add(ph);
  return g;
};
const makeLectern = () => {
  const g = new THREE.Group(), wood = std("#5e3a20", { roughness: 0.45 });
  rbox(g, 0.5, 1.0, 0.4, 0.04, wood, 0, 0.55, 0); rbox(g, 0.62, 0.05, 0.5, 0.02, wood, 0, 0.03, 0);
  const top = rbox(g, 0.64, 0.06, 0.48, 0.02, wood, 0, 1.1, 0); top.rotation.x = -0.25;
  rbox(g, 0.36, 0.6, 0.02, 0.01, std("#7a4e2c"), 0, 0.55, -0.205);
  return g;
};
/** the panelled back door (hinge at its left edge in local x 0, opening OUTWARD = +z) */
const makeDoor = () => {
  const pivot = new THREE.Group(), wood = std("#6a4024", { roughness: 0.5 }), brass = std("#c9a24a", { metalness: 0.7, roughness: 0.3 });
  rbox(pivot, DOOR_W - 0.04, DOOR_H - 0.03, 0.06, 0.015, wood, DOOR_W / 2, DOOR_H / 2, 0);
  for (const y of [0.6, 1.65]) for (const s of [-1, 1]) { rbox(pivot, 0.34, y > 1 ? 0.75 : 0.7, 0.02, 0.01, std("#7a4e2c"), DOOR_W / 2 + s * 0.22, y, -0.035); rbox(pivot, 0.34, y > 1 ? 0.75 : 0.7, 0.02, 0.01, std("#7a4e2c"), DOOR_W / 2 + s * 0.22, y, 0.035); }
  for (const z of [-0.06, 0.06]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), brass); h.position.set(DOOR_W - 0.12, 1.02, z); pivot.add(h);
    rbox(pivot, 0.05, 0.16, 0.012, 0.005, brass, DOOR_W - 0.12, 1.0, z * 0.7); }
  return pivot;
};

export type Funeral = { root: THREE.Group; door: THREE.Group; seatY: number; binMesh: THREE.Object3D | null; inLights: THREE.Light[] };
export const loadFuneral = async (url: (f: string) => string, env?: THREE.Texture): Promise<Funeral> => {
  SEED = 21;
  const ld = new GLTFLoader(), lib = new Map<string, THREE.Group>();
  await Promise.all(["lib/Houseplant_3.glb", "lib/Houseplant_4.glb", "lib/Trashcan.glb"].map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene)).catch(() => undefined)));
  const root = new THREE.Group(), W = ROOM.x1 - ROOM.x0, D = ROOM.z1 - ROOM.z0, zc = (ROOM.z0 + ROOM.z1) / 2, H = ROOM.h;
  // ---- floor: polished medium-brown planks
  const pt = rep(planksHD(), W / 2.2, D / 2.2); pt.rotation = R; pt.center.set(0.5, 0.5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std("#b07a52", { map: pt, roughness: 0.32, envMap: env, envMapIntensity: 0.35 })); floor.rotation.x = -R; floor.position.z = zc; floor.receiveShadow = true; root.add(floor);
  // ---- walls (with openings: three windows in the left wall, the door in the back wall)
  const wm = (w: number) => { const t = wallTex(); t.repeat.set(w / 3, 1); return std("#ffffff", { map: t, roughness: 0.85 }); };
  const wall = (w: number, h: number, x: number, y: number, z: number, ry: number, u0 = 0, v0 = 0) => {
    const geo = new THREE.PlaneGeometry(w, h); const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 / 3 + uv.getX(i) * (w / 3), v0 / H + uv.getY(i) * (h / H));
    const t = wallTex(); const m = std("#ffffff", { map: t, roughness: 0.85 });
    const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; o.castShadow = true; root.add(o); return o; };
  void wm;
  wall(W, H, 0, H / 2, ROOM.z0, 0);                         // front wall
  wall(D, H, ROOM.x1, H / 2, zc, -R);                       // right wall
  // back wall with the door opening
  { const dl = DOOR_X - ROOM.x0, dr = ROOM.x1 - (DOOR_X + DOOR_W);
    wall(dl, H, ROOM.x0 + dl / 2, H / 2, ROOM.z1, Math.PI, 0); wall(dr, H, DOOR_X + DOOR_W + dr / 2, H / 2, ROOM.z1, Math.PI, 0);
    wall(DOOR_W, H - DOOR_H, DOOR_X + DOOR_W / 2, DOOR_H + (H - DOOR_H) / 2, ROOM.z1, Math.PI, 0, DOOR_H);
    const trim = std("#4e301a", { roughness: 0.5 });
    for (const s of [0, 1]) rbox(root, 0.1, DOOR_H + 0.1, 0.24, 0.02, trim, DOOR_X - 0.05 + s * (DOOR_W + 0.1), (DOOR_H + 0.1) / 2, ROOM.z1);
    rbox(root, DOOR_W + 0.3, 0.12, 0.24, 0.02, trim, DOOR_X + DOOR_W / 2, DOOR_H + 0.06, ROOM.z1); }
  // left wall with three windows
  const WZ = [-3.6, -0.6, 2.4], ww = 1.1, wy0 = 0.95, wy1 = 2.85;
  { let z = ROOM.z0;
    for (const wz of WZ) { const a = wz - ww / 2; wall(a - z, H, ROOM.x0, H / 2, (z + a) / 2, R); z = wz + ww / 2;
      wall(ww, wy0, ROOM.x0, wy0 / 2, wz, R); wall(ww, H - wy1, ROOM.x0, wy1 + (H - wy1) / 2, wz, R, 0, wy1); }
    wall(ROOM.z1 - z, H, ROOM.x0, H / 2, (z + ROOM.z1) / 2, R);
    const frame = std("#f4ede0", { roughness: 0.5 }), glass = new THREE.MeshPhysicalMaterial({ color: "#e8f2f4", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.1, envMap: env, envMapIntensity: 0.6, depthWrite: false });
    // the garden seen through the windows (painted, soft daylight, never blown out)
    const outT = tex(1024, 512, (g) => { const sk = g.createLinearGradient(0, 0, 0, 300); sk.addColorStop(0, "#7fa9d6"); sk.addColorStop(1, "#cfe0ec"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 512);
      g.drawImage(cloudHD(2).image as HTMLCanvasElement, 80, 20, 420, 210); g.drawImage(cloudHD(6).image as HTMLCanvasElement, 560, 50, 380, 190);
      for (let i = 0; i < 14; i++) { const x = i * 80 + rnd() * 40, y = 250 + rnd() * 40, r = 60 + rnd() * 40; g.fillStyle = ["#5d8a46", "#6f9a52", "#4f7a3c"][i % 3]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = "rgba(255,250,200,0.18)"; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.6, 0, 7); g.fill(); }
      g.fillStyle = "#7da35a"; g.fillRect(0, 330, 1024, 182); for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? "60,100,40" : "150,190,100"},0.4)`; g.fillRect(rnd() * 1024, 330 + rnd() * 182, 2, 6); } });
    const out = new THREE.Mesh(new THREE.PlaneGeometry(D + 6, 6), new THREE.MeshBasicMaterial({ map: outT, color: "#e8e2d6" })); out.position.set(ROOM.x0 - 3, 2.2, zc); out.rotation.y = R; root.add(out);
    for (const wz of WZ) {
      for (const s of [-1, 1]) rbox(root, 0.2, wy1 - wy0 + 0.16, 0.1, 0.02, frame, ROOM.x0 + 0.02, (wy0 + wy1) / 2, wz + s * (ww / 2 + 0.03));
      rbox(root, 0.3, 0.08, ww + 0.26, 0.02, frame, ROOM.x0 + 0.08, wy0 - 0.02, wz);   // sill
      rbox(root, 0.2, 0.12, ww + 0.2, 0.02, frame, ROOM.x0 + 0.02, wy1 + 0.04, wz);
      rbox(root, 0.08, wy1 - wy0, 0.06, 0.015, frame, ROOM.x0 + 0.0, (wy0 + wy1) / 2, wz);      // thick mullion
      rbox(root, 0.08, 0.06, ww, 0.015, frame, ROOM.x0 + 0.0, wy0 + (wy1 - wy0) * 0.62, wz);   // transom
      const gp = new THREE.Mesh(new THREE.PlaneGeometry(ww, wy1 - wy0), glass); gp.position.set(ROOM.x0 - 0.03, (wy0 + wy1) / 2, wz); gp.rotation.y = R; gp.renderOrder = 3; root.add(gp);
      // soft cream curtains tied at the sides
      for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, wy1 - wy0 + 0.5, 12, 1, true), std("#e6d6b8", { roughness: 0.9, side: THREE.DoubleSide })); c.scale.z = 0.5; c.position.set(ROOM.x0 + 0.14, (wy0 + wy1) / 2 + 0.1, wz + s * (ww / 2 + 0.2)); c.castShadow = true; root.add(c); }
    } }
  // crown moulding + baseboard on every wall
  { const cm = std("#f6eedf", { roughness: 0.6 });
    rbox(root, W, 0.16, 0.14, 0.04, cm, 0, H - 0.08, ROOM.z0 + 0.06); rbox(root, W, 0.16, 0.14, 0.04, cm, 0, H - 0.08, ROOM.z1 - 0.06);
    rbox(root, 0.14, 0.16, D, 0.04, cm, ROOM.x0 + 0.06, H - 0.08, zc); rbox(root, 0.14, 0.16, D, 0.04, cm, ROOM.x1 - 0.06, H - 0.08, zc); }
  // ceiling: warm plaster + two brass pendant lamps
  const inLights: THREE.Light[] = [];
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std("#f3eadb", { roughness: 0.95 })); c.rotation.x = R; c.position.set(0, H, zc); root.add(c);
    for (const z of [-3.2, 1.4]) { const brass = std("#c9a24a", { metalness: 0.6, roughness: 0.35 });
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.7, 6), brass); rod.position.set(0, H - 0.35, z); root.add(rod);
      const shade = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), std("#f4e8cf", { emissive: "#ffdca0", emissiveIntensity: 0.55, side: THREE.DoubleSide })); shade.position.set(0, H - 0.72, z); root.add(shade);
      const L = new THREE.PointLight("#ffe0b0", 4.5, 9, 1.4); L.position.set(0, H - 0.9, z); root.add(L); inLights.push(L); }
    // brass wall sconces on the right wall
    for (const z of [-4.2, -1.2, 1.8]) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), std("#f6ead2", { emissive: "#ffd89a", emissiveIntensity: 0.7 })); s.position.set(ROOM.x1 - 0.12, 2.15, z); root.add(s);
      rbox(root, 0.04, 0.2, 0.08, 0.015, std("#c9a24a", { metalness: 0.6, roughness: 0.35 }), ROOM.x1 - 0.03, 2.05, z); } }
  // ---- the runner down the aisle
  { const rt = runnerTex(); rt.repeat.set(1, (ROOM.z1 - 0.4 - (ROOM.z0 + 1.2)) / 2.2);
    const run = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.01, ROOM.z1 - 0.4 - (ROOM.z0 + 1.2), 2, 0.004), std("#ffffff", { map: rt, roughness: 0.95 }));
    run.position.set(0, 0.006, (ROOM.z1 - 0.4 + ROOM.z0 + 1.2) / 2); run.receiveShadow = true; root.add(run); }
  // ---- chairs: 5 rows x 6
  { const wood = std("#3e2414", { roughness: 0.45, envMap: env, envMapIntensity: 0.25 }), pad = std("#6e1d24", { roughness: 0.85 }), proto = makeChair(wood, pad);
    for (const z of ROWS_Z) for (const x of SEATS_X) { if (z === ROWS_Z[0] && x > 0) continue; const c = proto.clone(); c.position.set(x, 0, z); root.add(c); } }
  // ---- the front: easel + portrait, two flower stands, lectern
  { const e = makeEasel(); e.position.set(0, 0, -5.75); e.rotation.y = 0; root.add(e);
    for (const [x, s] of [[-0.82, 3], [0.82, 7]] as [number, number][]) { const f = makeFlowerStand(s); f.position.set(x, 0, -5.7); root.add(f); }
    const l = makeLectern(); l.position.set(-2.0, 0, -5.3); l.rotation.y = 0.35; root.add(l);
    const tbl = new THREE.Group(); tbl.position.set(-3.5, 0, -5.9); root.add(tbl);   // a guest-book table with a candle
    rbox(tbl, 1.0, 0.05, 0.5, 0.02, std("#5e3a20"), 0, 0.76, 0); for (const [x, z] of [[-0.44, -0.2], [0.44, -0.2], [-0.44, 0.2], [0.44, 0.2]]) rbox(tbl, 0.05, 0.74, 0.05, 0.02, std("#5e3a20"), x, 0.37, z);
    rbox(tbl, 0.32, 0.03, 0.24, 0.01, std("#f4eee0"), -0.15, 0.8, 0.02); const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.2, 14), std("#f6efe0")); cd.position.set(0.3, 0.88, 0); tbl.add(cd);
    const fl = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), std("#ffd070", { emissive: "#ffb040", emissiveIntensity: 1 })); fl.scale.y = 1.6; fl.position.set(0.3, 1.0, 0); tbl.add(fl); }
  // plants in the corners
  for (const [f, x, z, s] of [["lib/Houseplant_3.glb", -4.1, -6.1, 1.5], ["lib/Houseplant_4.glb", 4.1, -6.1, 1.5], ["lib/Houseplant_3.glb", 4.1, 4.5, 1.4], ["lib/Houseplant_4.glb", -4.1, 4.5, 1.4]] as [string, number, number, number][]) {
    const src = lib.get(f); if (!src) continue; const o = src.clone(true); o.position.set(x, 0, z); o.scale.setScalar(s); o.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); root.add(o); }
  // ---- the door
  const door = makeDoor(); door.position.set(DOOR_X, 0, ROOM.z1); root.add(door);

  // ================= OUTSIDE (z > 5) =================
  const OZ = ROOM.z1 + 0.02;
  // exterior wall: same cream plaster, a stone base band, door frame + small canopy + a lamp
  { const et = tex(1024, 1024, (g) => { g.fillStyle = "#efe3cc"; g.fillRect(0, 0, 1024, 1024); for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(${rnd() > 0.5 ? "150,120,80" : "255,250,240"},${0.03 + rnd() * 0.05})`; const s = 2 + rnd() * 7; g.fillRect(rnd() * 1024, rnd() * 1024, s, s); }
      g.fillStyle = "#b8ab94"; g.fillRect(0, 900, 1024, 124); g.fillStyle = "rgba(90,80,60,0.35)"; for (let x = 0; x < 1024; x += 128) g.fillRect(x, 900, 6, 124); g.fillRect(0, 900, 1024, 6); });
    const mk = (w: number, h: number, x: number, y: number, u0: number, v0 = 0) => { const geo = new THREE.PlaneGeometry(w, h), uv = geo.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (u0 + uv.getX(i) * w) / 4, (v0 + uv.getY(i) * h) / 4);
      const o = new THREE.Mesh(geo, std("#ffffff", { map: et, roughness: 0.9 })); o.position.set(x, y, OZ + 0.2); o.receiveShadow = o.castShadow = true; root.add(o); };
    const xa = -8, xb = 14, hh = 4.2;
    mk(DOOR_X - xa, hh, (xa + DOOR_X) / 2, hh / 2, 0); mk(xb - DOOR_X - DOOR_W, hh, (DOOR_X + DOOR_W + xb) / 2, hh / 2, DOOR_X + DOOR_W - xa); mk(DOOR_W, hh - DOOR_H, DOOR_X + DOOR_W / 2, DOOR_H + (hh - DOOR_H) / 2, DOOR_X - xa, DOOR_H);
    // reveal (wall thickness) around the doorway
    const rv = std("#e8dcc4", { roughness: 0.9 });
    for (const s of [0, 1]) rbox(root, 0.04, DOOR_H, 0.24, 0.01, rv, DOOR_X + s * DOOR_W, DOOR_H / 2, OZ + 0.09);
    const trim = std("#f4ede0", { roughness: 0.5 });
    for (const s of [0, 1]) rbox(root, 0.14, DOOR_H + 0.14, 0.08, 0.02, trim, DOOR_X - 0.07 + s * (DOOR_W + 0.14), (DOOR_H + 0.14) / 2, OZ + 0.24);
    rbox(root, DOOR_W + 0.42, 0.14, 0.08, 0.02, trim, DOOR_X + DOOR_W / 2, DOOR_H + 0.08, OZ + 0.24);
    const can = rbox(root, DOOR_W + 0.9, 0.08, 0.8, 0.03, std("#4a5a4a", { roughness: 0.6 }), DOOR_X + DOOR_W / 2, DOOR_H + 0.42, OZ + 0.6); can.rotation.x = 0.12;
    for (const s of [-1, 1]) { const br = rbox(root, 0.05, 0.05, 0.62, 0.015, std("#3a463a"), DOOR_X + DOOR_W / 2 + s * (DOOR_W / 2 + 0.3), DOOR_H + 0.3, OZ + 0.5); br.rotation.x = 0.55; }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), std("#f6ead2", { emissive: "#ffd89a", emissiveIntensity: 0.3 })); lamp.position.set(DOOR_X - 0.5, 2.1, OZ + 0.32); root.add(lamp);
    // painted exterior windows (the room's windows are on the other side; these are a neighbouring hall)
    for (const x of [-4.5, -1.5, 6.4, 9.4]) { rbox(root, 1.2, 1.7, 0.08, 0.02, trim, x, 1.9, OZ + 0.22);
      const gp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.5), std("#9fb6c4", { roughness: 0.15, metalness: 0.2, envMap: env, envMapIntensity: 0.8 })); gp.position.set(x, 1.9, OZ + 0.27); root.add(gp);
      rbox(root, 0.06, 1.5, 0.04, 0.01, trim, x, 1.9, OZ + 0.29); rbox(root, 1.3, 0.08, 0.2, 0.02, trim, x, 1.02, OZ + 0.3); }
  }
  // path (stone slabs) along the wall, a curb, the parking asphalt with white lines, grass
  { const st = rep(stoneHD("pathStone", ["#d8cfc0", "#cfc5b4", "#ddd4c6", "#c8bdab"], "#9a8e7c"), 11, 1.2);
    const path = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.2), std("#ffffff", { map: st, roughness: 0.85 })); path.rotation.x = -R; path.position.set(3, 0.005, OZ + 0.2 + 1.1); path.receiveShadow = true; root.add(path);
    rbox(root, 22, 0.12, 0.18, 0.04, std("#bdb6aa", { roughness: 0.8 }), 3, 0.06, OZ + 2.4);
    const at = tex(1024, 1024, (g) => { g.fillStyle = "#6c6c6a"; g.fillRect(0, 0, 1024, 1024); for (let k = 0; k < 9000; k++) { const v = 80 + rnd() * 70; g.fillStyle = `rgba(${v},${v},${v - 4},0.5)`; g.fillRect(rnd() * 1024, rnd() * 1024, 3, 3); }
      g.fillStyle = "#ecebe4"; for (let x = 0; x <= 1024; x += 256) g.fillRect(x - 10, 0, 20, 700); });
    at.repeat.set(1, 1);
    const asp = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), std("#ffffff", { map: at, roughness: 0.9 })); asp.rotation.x = -R; asp.position.set(8.0, 0.003, OZ + 2.5 + 5); asp.receiveShadow = true; root.add(asp);
    const gt = rep(grassHD(), 8, 8);
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), std("#ffffff", { map: gt, roughness: 0.95 })); gr.rotation.x = -R; gr.position.set(2, -0.002, OZ + 20.5); gr.receiveShadow = true; root.add(gr);
    // grass tufts along the path edge
    const tuft = std("#5f8f3e", { roughness: 0.9, side: THREE.DoubleSide });
    for (let i = 0; i < 60; i++) { const x = -7 + rnd() * 9.5, z = OZ + 2.6 + rnd() * 3; const t = new THREE.Mesh(new THREE.ConeGeometry(0.04 + rnd() * 0.03, 0.12 + rnd() * 0.08, 4), tuft); t.position.set(x, 0.06, z); t.rotation.z = (rnd() - 0.5) * 0.4; root.add(t); }
    for (const [x, z, s, h] of [[-3.2, OZ + 6.5, 3, 5.4], [-6.5, OZ + 11, 5, 6.0], [14, OZ + 4.5, 8, 5.6], [4, OZ + 16, 11, 6.4]] as [number, number, number, number][]) { const tr = makeTree(s, h); tr.position.set(x, 0, z); root.add(tr); }
    // low hedge along the parking edge
    for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), std(["#4f7a3a", "#5a8644"][i % 2], { roughness: 0.9 })); b.scale.set(1, 0.7, 0.8); b.position.set(-6.6 + i * 0.75, 0.3, OZ + 3.4); b.castShadow = true; root.add(b); }
  }
  // sky dome + clouds
  { const c = document.createElement("canvas"); c.width = 16; c.height = 512; const g = c.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#5f93cc"); gr.addColorStop(0.3, "#8fb8e0"); gr.addColorStop(0.5, "#dbe8f0"); gr.addColorStop(1, "#dbe8f0");
    g.fillStyle = gr; g.fillRect(0, 0, 16, 512); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, depthWrite: false })); sky.position.set(0, 0, 20); sky.renderOrder = -10; root.add(sky);
    for (const [s, x, y, z, w] of [[1, -20, 26, 70, 60], [4, 25, 32, 80, 70], [6, 0, 40, 95, 80], [3, 50, 22, 60, 50]] as [number, number, number, number, number][]) {
      const cl = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 2), new THREE.MeshBasicMaterial({ map: cloudHD(s), transparent: true, depthWrite: false })); cl.position.set(x, y, z); cl.rotation.y = Math.PI; root.add(cl); } }
  // the bin (library Trashcan, restyled dark green metal) by the path, open top
  let binMesh: THREE.Object3D | null = null;
  { const src = lib.get("lib/Trashcan.glb");
    if (src) { const o = src.clone(true); const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(V(0, 0, 0)), k = BIN_TOP / sz.y;
      o.scale.setScalar(k); o.position.set(BIN.x - (bb.min.x + sz.x / 2) * k, -bb.min.y * k, BIN.z - (bb.min.z + sz.z / 2) * k);
      o.traverse((m) => { const mm = m as THREE.Mesh; if (mm.isMesh) { const old = mm.material as THREE.MeshStandardMaterial; const lum = old.color ? (old.color.r + old.color.g + old.color.b) / 3 : 0.5;
        mm.material = std(lum < 0.15 ? "#1d2a20" : "#2f5a3a", { metalness: 0.35, roughness: 0.45, envMap: env, envMapIntensity: 0.5 }); mm.castShadow = mm.receiveShadow = true; } });
      root.add(o); binMesh = o; } }
  return { root, door, seatY: SEAT_Y, binMesh, inLights };
};
