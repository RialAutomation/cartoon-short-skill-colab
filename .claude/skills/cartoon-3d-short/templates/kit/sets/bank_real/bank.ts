// The Bank Job - REALISTIC WORLD sets (CLAUDE.md top rule): real CC0 photo textures (ambientCG via
// github.com/amazingsammed/mini_textures: Marble012, Wood095, WoodFloor051, Metal063, Tiles141, Concrete034,
// Asphalt033, PavingStones151, Grass005, Bricks105), physical light, soft shadows; no scenery outlines.
//   LOBBY: classic grand bank hall: polished cream marble floor with a rose-marble border, marble columns, walnut
//          teller counter with a marble top, brass-and-glass teller screen with 3 open teller windows, green banker's
//          lamps, a big brass wall clock, brass pendant globes, tall daylight windows with light shafts, velvet rope
//          queue, potted palms, writing desk, red alarm beacons, the alarm wiring panel, a revolving door.
//   VAULT: round steel vault door (bolts, spoked wheel, hinge) + steel safe-deposit room behind it.
//   STREET: stone bank front, sidewalk, asphalt road, trees, sky (built in street.ts).
// Room frame: floor y 0, x -9..9, z -7 (back wall) .. 7, ceiling 6.5. Teller counter front at z = -2.6.
import * as THREE from "three";
import { staticFile } from "remotion";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rng } from "../../common/paint";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const ROOM = { x0: -9, x1: 9, z0: -7, z1: 7, h: 6.5 };
export const COUNTER = { x0: -4.2, x1: 4.2, z: -2.6, h: 1.08, d: 0.7 };
export const WINDOWS = [-2.7, 0, 2.7];
export const CLOCK = V(0, 4.55, -6.93);
export const VAULT = { x: -6.2, z: -7, r: 1.25, y: 1.45 };
export const REVOLVE = { x: 9, z: 1.2, r: 1.25 };
export const PANEL = V(8.93, 1.55, -2.6);

// ------------------------------------------------------------------ photo textures (loaded once, render waits)
const LOADER = new THREE.TextureLoader();
const BASE = new Map<string, THREE.Texture>();
const TEX = new Map<string, THREE.Texture>();
export const TEX_NAMES = ["Bricks105", "Marble012", "Wood095", "WoodFloor051", "Metal063", "Tiles141", "Concrete034", "Asphalt033", "PavingStones151"];
/** load every photo texture BEFORE the 3D canvas mounts (the canvas only redraws on frame changes) */
export const preloadTextures = () => Promise.all(TEX_NAMES.flatMap((n) => (["diffuse", "normal", "roughness"] as const).map((k) =>
  LOADER.loadAsync(staticFile(`tex/${n}_${k}.jpg`)).then((t) => { BASE.set(`${n}_${k}`, t); }).catch(() => undefined))));
export const photo = (name: string, kind: "diffuse" | "normal" | "roughness", rx = 1, ry = 1) => {
  const key = `${name}_${kind}_${rx}_${ry}`; const c = TEX.get(key); if (c) return c;
  const b = BASE.get(`${name}_${kind}`); const t = b ? b.clone() : new THREE.Texture();
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; t.needsUpdate = true;
  if (kind === "diffuse") t.colorSpace = THREE.SRGBColorSpace;
  TEX.set(key, t); return t;
};
type MO = Partial<THREE.MeshPhysicalMaterialParameters> & { nrm?: number; rough?: boolean };
/** a real-photo PBR material: colour map tinted by `tint`, normal + roughness maps */
export const pbr = (name: string, rx: number, ry: number, tint = "#ffffff", o: MO = {}) => {
  const { nrm = 1, rough = true, ...rest } = o;
  const m = new THREE.MeshPhysicalMaterial({ map: photo(name, "diffuse", rx, ry), normalMap: photo(name, "normal", rx, ry), color: tint, roughness: 0.8, ...rest });
  m.normalScale.set(nrm, nrm);
  if (rough) m.roughnessMap = photo(name, "roughness", rx, ry);
  return m;
};
export const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
export const BRASS = () => new THREE.MeshPhysicalMaterial({ color: "#c9a256", metalness: 1, roughness: 0.28, clearcoat: 0.3, envMapIntensity: 1.2 });
export const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, shadow = true) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.002, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))), m);
  o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; p.add(o); return o;
};
export const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 32) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
export const lathe = (p: THREE.Object3D, pts: [number, number][], m: THREE.Material, x: number, y: number, z: number, seg = 40) => {
  const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const plane = (p: THREE.Object3D, w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0) => {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; p.add(o); return o;
};
/** box with real-world UVs (texture repeats per `tile` metres on every face) */
export const tbox = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, tile = 1, shadow = true) => {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv as THREE.BufferAttribute, nrm = g.attributes.normal as THREE.BufferAttribute, pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) { const nx = Math.abs(nrm.getX(i)), ny = Math.abs(nrm.getY(i)); const px = pos.getX(i) + x, py = pos.getY(i) + y, pz = pos.getZ(i) + z;
    const [a, b] = nx > 0.5 ? [pz, py] : ny > 0.5 ? [px, pz] : [px, py]; uv.setXY(i, a / tile, b / tile); }
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; p.add(o); return o;
};

// ------------------------------------------------------------------ painted helper textures (non-photo parts only)
export const glowTex = (key: string, inner: string, outer: string) => ctex("bj_glow" + key, 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(0.45, outer); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
export const puffTex = (key: string, col: string, seed = 1) => ctex("bj_puff" + key + seed, 256, 256, (g, r) => {
  for (let i = 0; i < 26; i++) { const x = 128 + (r() - 0.5) * 120, y = 128 + (r() - 0.5) * 110, rr = 30 + r() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, rr);
    gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.globalAlpha = 0.35; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill(); }
});
/** a banknote (generic: green-grey paper, an oval portrait frame, border; NO words or numbers) */
export const billTex = () => ctex("bj_bill", 256, 110, (g, r) => {
  g.fillStyle = "#cfd8c0"; g.fillRect(0, 0, 256, 110);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "90,120,90" : "240,245,230"},${0.08 + r() * 0.1})`; g.fillRect(r() * 256, r() * 110, 2, 2); }
  g.strokeStyle = "#4f6e52"; g.lineWidth = 5; g.strokeRect(7, 7, 242, 96); g.lineWidth = 1.5; g.strokeRect(14, 14, 228, 82);
  g.fillStyle = "#8fa88c"; g.beginPath(); g.ellipse(128, 55, 26, 32, 0, 0, 7); g.fill(); g.strokeStyle = "#3f5e44"; g.lineWidth = 3; g.stroke();
  g.fillStyle = "#5f7e60"; g.beginPath(); g.arc(128, 48, 10, 0, 7); g.fill(); g.beginPath(); g.ellipse(128, 72, 16, 10, 0, Math.PI, 0); g.fill();
  for (const x of [40, 216]) { g.beginPath(); g.arc(x, 55, 18, 0, 7); g.strokeStyle = "#4f6e52"; g.lineWidth = 3; g.stroke(); }
});
/** clock face: cream enamel, bold tick marks (no numerals), a soft brass ring */
const clockFace = () => ctex("bj_clock", 512, 512, (g) => {
  const gr = g.createRadialGradient(256, 230, 30, 256, 256, 256); gr.addColorStop(0, "#fbf6e8"); gr.addColorStop(1, "#e8dcc0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0, r0 = big ? 196 : 212, r1 = 232; g.strokeStyle = "#2a2420"; g.lineWidth = big ? 14 : 4;
    g.beginPath(); g.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); g.lineTo(256 + Math.sin(a) * r1, 256 - Math.cos(a) * r1); g.stroke(); }
  g.strokeStyle = "rgba(150,120,70,0.5)"; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 150, 0, 7); g.stroke();
});
/** daylight seen through the windows: soft real-looking sky + far city (blurred, warm) */
export const daylightTex = () => ctex("bj_day", 512, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#7fb2e4"); gr.addColorStop(0.55, "#cfe2f0"); gr.addColorStop(0.75, "#f4ead6"); gr.addColorStop(1, "#d8cbb4"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  g.filter = "blur(10px)"; for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.25})`; g.beginPath(); g.ellipse(r() * 512, 80 + r() * 380, 40 + r() * 90, 18 + r() * 30, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { const x = i * 60 - 20 + r() * 20, h = 200 + r() * 260; g.fillStyle = ["#c8b8a0", "#b9a68c", "#d6c9b2", "#a9987f"][i % 4]; g.fillRect(x, 1024 - 260 - h * 0.5, 70, h); }
  g.fillStyle = "#6f8a54"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(r() * 512, 830 + r() * 60, 40 + r() * 30, 0, 7); g.fill(); }
  g.filter = "none";
});

// ------------------------------------------------------------------ props
/** potted palm: glazed ceramic pot + many arching fronds with real leaflets (dark green with variation) */
export const makePalm = (seed = 1, h = 2.1) => {
  const g = new THREE.Group(), r = rng(seed);
  lathe(g, [[0, 0], [0.26, 0], [0.3, 0.06], [0.36, 0.5], [0.39, 0.56], [0.37, 0.6], [0, 0.6]], new THREE.MeshPhysicalMaterial({ color: "#2f4a5a", roughness: 0.25, clearcoat: 0.8 }), 0, 0, 0);
  cyl(g, 0.35, 0.35, 0.02, std("#3a2a1e", { roughness: 1 }), 0, 0.585, 0);
  const leafM = [0, 1, 2].map((i) => new THREE.MeshStandardMaterial({ color: ["#2f5a2a", "#3d6b30", "#28502a"][i], roughness: 0.55, side: THREE.DoubleSide }));
  const stemM = std("#4a5a2a", { roughness: 0.7 });
  for (let f = 0; f < 11; f++) {
    const a = (f / 11) * Math.PI * 2 + r() * 0.4, up = 0.55 + r() * 0.35, L = h * (0.55 + r() * 0.3);
    const pts: THREE.Vector3[] = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(V(Math.cos(a) * L * u * 0.75, 0.6 + L * (up * u - 0.55 * u * u * (1 - up * 0.5)) + 0.25, Math.sin(a) * L * u * 0.75)); }
    const curve = new THREE.CatmullRomCurve3(pts); const stem = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.012, 5), stemM); stem.castShadow = true; g.add(stem);
    for (let k = 3; k < 30; k++) { const u = k / 30, p = curve.getPoint(u), tg = curve.getTangent(u); for (const s of [-1, 1]) {
      const len = 0.28 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.06; const lg = new THREE.PlaneGeometry(len, 0.035); lg.translate(len / 2, 0, 0);
      const m = new THREE.Mesh(lg, leafM[(k + f) % 3]); m.position.copy(p); const side = V(-tg.z, 0, tg.x).normalize().multiplyScalar(s);
      m.lookAt(p.clone().add(V(0, 1, 0))); m.rotation.set(0, 0, 0); const q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), side.clone().add(V(0, -0.35 - u * 0.4, 0)).add(tg.clone().multiplyScalar(0.5)).normalize()); m.quaternion.copy(q);
      m.castShadow = true; g.add(m); } }
  }
  return g;
};
/** brass stanchion (lathe) */
export const stanchion = (p: THREE.Object3D, x: number, z: number, brass: THREE.Material) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); p.add(g);
  lathe(g, [[0, 0], [0.17, 0], [0.17, 0.02], [0.12, 0.05], [0.03, 0.07], [0.022, 0.1], [0.022, 0.86], [0.032, 0.88], [0.045, 0.93], [0.03, 0.97], [0, 0.98]], brass, 0, 0, 0, 28);
  return g;
};
/** velvet rope between two hook points (sagging catenary, thick plush red) */
export const rope = (p: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3, m: THREE.Material, sag = 0.18) => {
  const pts: THREE.Vector3[] = []; for (let k = 0; k <= 16; k++) { const u = k / 16; const q = a.clone().lerp(b, u); q.y -= sag * 4 * u * (1 - u); pts.push(q); }
  const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.028, 10), m); o.castShadow = true; p.add(o); return o;
};
/** green banker's lamp */
const bankerLamp = (p: THREE.Object3D, x: number, y: number, z: number, brass: THREE.Material) => {
  const g = new THREE.Group(); g.position.set(x, y, z); p.add(g);
  lathe(g, [[0, 0], [0.1, 0], [0.1, 0.02], [0.05, 0.035], [0, 0.04]], brass, 0, 0, 0);
  cyl(g, 0.012, 0.012, 0.3, brass, 0, 0.18, 0, 12);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.32, 24, 1, true, 0, Math.PI), new THREE.MeshPhysicalMaterial({ color: "#1f6a3a", roughness: 0.15, clearcoat: 1, side: THREE.DoubleSide, emissive: "#0f3a1e", emissiveIntensity: 0.4 }));
  shade.rotation.z = Math.PI / 2; shade.rotation.x = Math.PI; shade.position.set(0, 0.33, 0.02); g.add(shade);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.05), new THREE.MeshBasicMaterial({ color: "#ffe2a0", toneMapped: false })); glow.rotation.x = Math.PI / 2; glow.position.set(0, 0.29, 0.03); g.add(glow);
  return g;
};
/** a wall-mounted red alarm beacon (dome); returns the dome material to pulse */
const beacon = (p: THREE.Object3D, x: number, y: number, z: number, ry: number) => {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; p.add(g);
  rbox(g, 0.2, 0.08, 0.06, 0.01, std("#d9d4cc", { roughness: 0.4 }), 0, 0, 0.03);
  const dm = new THREE.MeshPhysicalMaterial({ color: "#c2141a", emissive: "#ff2010", emissiveIntensity: 0, roughness: 0.1, clearcoat: 1, transparent: true, opacity: 0.92 });
  const d = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), dm); d.rotation.x = Math.PI / 2; d.position.z = 0.06; g.add(d);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("alarm", "rgba(255,90,70,0.9)", "rgba(255,30,20,0.35)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  halo.scale.setScalar(0.9); halo.position.z = 0.12; g.add(halo); dm.userData.halo = halo;
  return dm;
};

export type Lobby = {
  g: THREE.Group; clockHour: THREE.Object3D; clockMin: THREE.Object3D; beacons: THREE.MeshPhysicalMaterial[]; alarmLights: THREE.PointLight[];
  revolve: THREE.Group; wires: { red: THREE.Mesh; redCut: THREE.Group }; panelDoor: THREE.Object3D; vaultDoor: THREE.Group; vaultWheel: THREE.Object3D;
  vaultRoom: THREE.Group; cashStacks: THREE.Group; shafts: THREE.Mesh[]; brass: THREE.Material; pendants: THREE.PointLight[]; desk: THREE.Group;
  outside: THREE.Group;
};

export const makeLobby = (env: THREE.Texture): Lobby => {
  const g = new THREE.Group(), r = rng(7), brass = BRASS();
  // ---------------- floor: cream marble field + rose-marble border band + dark inlay lines (separate, non-overlapping strips)
  const W = ROOM.x1 - ROOM.x0, D = ROOM.z1 - ROOM.z0, B = 0.55;
  const marble = pbr("Marble012", 1, 1, "#fff2e0", { roughness: 0.35, clearcoat: 0.45, clearcoatRoughness: 0.28, envMapIntensity: 0.9, nrm: 0.4 });
  const rose = pbr("Marble012", 1, 1, "#c79a86", { roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 0.9, nrm: 0.4 });
  const floorStrip = (x0: number, x1: number, z0: number, z1: number, m: THREE.Material, tile: number) => {
    const w = x1 - x0, d = z1 - z0, geo = new THREE.PlaneGeometry(w, d); const uv = geo.attributes.uv as THREE.BufferAttribute, pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + (x0 + x1) / 2) / tile, (pos.getY(i) - (z0 + z1) / 2) / tile);
    const o = new THREE.Mesh(geo, m); o.rotation.x = -Math.PI / 2; o.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); o.receiveShadow = true; g.add(o); return o; };
  // field tiles: 1.2 m slabs with thin grout gaps (each slab its own quad so the grout is real geometry, no fine texture lines)
  const T = 1.2, gap = 0.012, grout = std("#b8ab98", { roughness: 0.9 });
  floorStrip(ROOM.x0 + B, ROOM.x1 - B, ROOM.z0 + B, ROOM.z1 - B, grout, 1).position.y = -0.004;
  for (let x = ROOM.x0 + B; x < ROOM.x1 - B - 0.01; x += T) for (let z = ROOM.z0 + B; z < ROOM.z1 - B - 0.01; z += T) {
    const x1 = Math.min(x + T, ROOM.x1 - B), z1 = Math.min(z + T, ROOM.z1 - B); const m = floorStrip(x + gap, x1 - gap, z + gap, z1 - gap, marble, 2.4);
    const mat = (m.material as THREE.MeshPhysicalMaterial); void mat; }
  floorStrip(ROOM.x0, ROOM.x1, ROOM.z0, ROOM.z0 + B, rose, 2.4); floorStrip(ROOM.x0, ROOM.x1, ROOM.z1 - B, ROOM.z1, rose, 2.4);
  floorStrip(ROOM.x0, ROOM.x0 + B, ROOM.z0 + B, ROOM.z1 - B, rose, 2.4); floorStrip(ROOM.x1 - B, ROOM.x1, ROOM.z0 + B, ROOM.z1 - B, rose, 2.4);
  // ---------------- walls: honey-cream stone blocks above a walnut wainscot with raised panels + brass rail
  const stone = pbr("Tiles141", 1, 1, "#f3e3c8", { roughness: 0.75, nrm: 0.8 });
  const walnut = pbr("Wood095", 1, 1, "#7a4a2a", { roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.25, nrm: 0.7 });
  const walnutDark = pbr("Wood095", 1, 1, "#5a321a", { roughness: 0.5, clearcoat: 0.3, nrm: 0.7 });
  const wall = (x0: number, z0: number, x1: number, z1: number, holes: { a: number; b: number; y0: number; y1: number }[] = []) => {
    const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0), wg = new THREE.Group(); wg.position.set(x0, 0, z0); wg.rotation.y = -ang; g.add(wg);
    // solid pieces around the holes (each hole: along-wall a..b, height y0..y1)
    const cuts = [...holes].sort((p, q) => p.a - q.a); let s = 0;
    const piece = (a: number, b: number, y0: number, y1: number) => { if (b - a < 0.01 || y1 - y0 < 0.01) return; tbox(wg, b - a, y1 - y0, 0.3, stone, (a + b) / 2, (y0 + y1) / 2, -0.15, 2.0); };
    for (const c of cuts) { piece(s, c.a, 0, ROOM.h); piece(c.a, c.b, 0, c.y0); piece(c.a, c.b, c.y1, ROOM.h); s = c.b; }
    piece(s, L, 0, ROOM.h);
    // wainscot (skips door holes that reach the floor)
    let s2 = 0; for (const c of [...cuts.filter((c) => c.y0 < 1.3), { a: L, b: L, y0: 0, y1: 0 }]) { const a = s2, b = c.a; if (b - a > 0.05) {
      tbox(wg, b - a, 1.25, 0.06, walnut, (a + b) / 2, 0.625, 0.03, 1.2);
      for (let x = a + 0.12; x + 0.75 < b; x += 0.9) rbox(wg, 0.72, 0.78, 0.04, 0.012, walnutDark, x + 0.36, 0.58, 0.075);
      rbox(wg, b - a, 0.05, 0.05, 0.015, brass, (a + b) / 2, 1.27, 0.07); rbox(wg, b - a, 0.14, 0.05, 0.01, walnutDark, (a + b) / 2, 0.07, 0.075); } s2 = c.b; }
    // stone cornice + frieze band near the ceiling
    rbox(wg, L, 0.22, 0.2, 0.04, pbr("Tiles141", 2, 1, "#e6d2b0", { roughness: 0.6 }), L / 2, ROOM.h - 0.45, 0.05);
    rbox(wg, L, 0.08, 0.3, 0.02, brass, L / 2, ROOM.h - 0.3, 0.05, false);
    return wg;
  };
  // left wall (x0): 3 tall windows; right wall (x1): revolving door + side lights; back wall: vault door + clock
  const winA = [-4.6, -0.6, 3.4];   // along the left wall (z from z1 to z0): we go from (x0,z1) to (x0,z0)
  wall(ROOM.x0, ROOM.z1, ROOM.x0, ROOM.z0, winA.map((c) => ({ a: ROOM.z1 - c - 1.0, b: ROOM.z1 - c + 1.0, y0: 1.45, y1: 5.3 })));
  wall(ROOM.x0, ROOM.z0, ROOM.x1, ROOM.z0, [{ a: VAULT.x - ROOM.x0 - VAULT.r - 0.05, b: VAULT.x - ROOM.x0 + VAULT.r + 0.05, y0: 0, y1: VAULT.y + VAULT.r + 0.05 }]);
  wall(ROOM.x1, ROOM.z0, ROOM.x1, ROOM.z1, [{ a: REVOLVE.z - ROOM.z0 - REVOLVE.r - 0.1, b: REVOLVE.z - ROOM.z0 + REVOLVE.r + 0.1, y0: 0, y1: 3.0 }]);
  wall(ROOM.x1, ROOM.z1, ROOM.x0, ROOM.z1);
  // ---------------- tall windows: bronze frames + mullions, daylight beyond, warm sun shafts
  const bronze = new THREE.MeshPhysicalMaterial({ color: "#5a4632", metalness: 0.8, roughness: 0.35 });
  const day = new THREE.MeshBasicMaterial({ map: daylightTex(), toneMapped: false, fog: false });
  const shafts: THREE.Mesh[] = [];
  const shaftT = ctex("bj_shaft", 64, 256, (gg) => { const gr = gg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "rgba(255,236,200,0.9)"); gr.addColorStop(1, "rgba(255,236,200,0)"); gg.fillStyle = gr; gg.fillRect(0, 0, 64, 256);
    const gx = gg.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, "rgba(0,0,0,1)"); gx.addColorStop(0.2, "rgba(0,0,0,0)"); gx.addColorStop(0.8, "rgba(0,0,0,0)"); gx.addColorStop(1, "rgba(0,0,0,1)"); gg.globalCompositeOperation = "destination-out"; gg.fillStyle = gx; gg.fillRect(0, 0, 64, 256); });
  for (const c of winA) {
    const z = c; // window centre z
    plane(g, 2.0, 3.85, day, ROOM.x0 - 0.6, 3.37, z, Math.PI / 2);
    for (const dz of [-1.0, 1.0]) rbox(g, 0.32, 3.95, 0.09, 0.02, bronze, ROOM.x0 - 0.15, 3.37, z + dz);
    for (const y of [1.45, 5.3]) rbox(g, 0.32, 0.1, 2.08, 0.02, bronze, ROOM.x0 - 0.15, y, z);
    for (const dz of [-0.34, 0.34]) rbox(g, 0.06, 3.85, 0.05, 0.01, bronze, ROOM.x0 - 0.2, 3.37, z + dz);
    for (const y of [2.4, 3.6, 4.6]) rbox(g, 0.06, 0.05, 2.0, 0.01, bronze, ROOM.x0 - 0.2, y, z);
    rbox(g, 0.4, 0.08, 2.2, 0.02, pbr("Marble012", 1, 1, "#e9dcc8", { roughness: 0.3 }), ROOM.x0 + 0.02, 1.42, z);
    // a soft sunbeam through the window falling to the floor (additive, low opacity, no flicker)
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 7.0), new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    sh.position.set(ROOM.x0 + 2.4, 2.4, z + 0.3); sh.rotation.set(0, Math.PI / 2, 0.82); sh.renderOrder = 5; g.add(sh); shafts.push(sh);
  }
  // ---------------- coffered ceiling
  const plaster = pbr("Concrete034", 3, 3, "#f1e6d2", { roughness: 0.9, nrm: 0.4 });
  plane(g, W, D, plaster, 0, ROOM.h, 0, 0, Math.PI / 2);
  for (let x = ROOM.x0 + 2; x < ROOM.x1; x += 2) tbox(g, 0.28, 0.32, D, plaster, x, ROOM.h - 0.16, 0, 1.5, false);
  for (let z = ROOM.z0 + 2; z < ROOM.z1; z += 2) tbox(g, W, 0.3, 0.26, plaster, 0, ROOM.h - 0.15, z, 1.5, false);
  // ---------------- marble columns (fluted shaft via many-segment cylinder + normal map) with bases + capitals
  const colM = pbr("Marble012", 1, 2, "#fbf1e2", { roughness: 0.25, clearcoat: 0.7, clearcoatRoughness: 0.08, nrm: 0.5 });
  const flute = (() => { const geo = new THREE.CylinderGeometry(0.36, 0.38, ROOM.h - 1.2, 48, 1); const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z); if (rr < 0.01) continue; const k = 1 - 0.035 * Math.pow(Math.abs(Math.sin(a * 12)), 0.6); p.setX(i, x * k); p.setZ(i, z * k); }
    geo.computeVertexNormals(); return geo; })();
  const COLS: [number, number][] = [[-5.2, -1.4], [5.2, -1.4], [-5.2, 3.4], [5.2, 3.4]];
  for (const [x, z] of COLS) {
    const s = new THREE.Mesh(flute, colM); s.position.set(x, 0.6 + (ROOM.h - 1.2) / 2, z); s.castShadow = s.receiveShadow = true; g.add(s);
    tbox(g, 1.0, 0.36, 1.0, rose, x, 0.18, z, 1.2); lathe(g, [[0.5, 0], [0.5, 0.06], [0.44, 0.12], [0.46, 0.18], [0.38, 0.24], [0, 0.24]], colM, x, 0.36, z);
    lathe(g, [[0, 0], [0.38, 0], [0.44, 0.08], [0.5, 0.16], [0.5, 0.22], [0.58, 0.3], [0.58, 0.38], [0, 0.38]], colM, x, ROOM.h - 0.6, z);
    rbox(g, 1.2, 0.18, 1.2, 0.02, colM, x, ROOM.h - 0.14, z);
  }
  // ---------------- teller counter: walnut front with raised panels, rose-marble top, brass + glass screen, 3 open windows
  const C = COUNTER, cw = C.x1 - C.x0;
  tbox(g, cw, C.h - 0.06, C.d, walnut, 0, (C.h - 0.06) / 2, C.z - C.d / 2, 1.2);
  for (let x = C.x0 + 0.2; x + 0.9 < C.x1; x += 1.05) { rbox(g, 0.9, 0.62, 0.05, 0.015, walnutDark, x + 0.45, 0.52, C.z + 0.02); rbox(g, 0.78, 0.5, 0.03, 0.012, walnut, x + 0.45, 0.52, C.z + 0.05); }
  rbox(g, cw, 0.12, 0.06, 0.02, walnutDark, 0, 0.06, C.z + 0.03); rbox(g, cw, 0.04, 0.06, 0.012, brass, 0, 0.93, C.z + 0.03);
  const topM = pbr("Marble012", 1, 1, "#d8b8a6", { roughness: 0.22, clearcoat: 0.8, clearcoatRoughness: 0.06, nrm: 0.4 });
  rbox(g, cw + 0.16, 0.07, C.d + 0.22, 0.025, topM, 0, C.h - 0.03, C.z - C.d / 2 + 0.05);
  // screen: brass posts every window edge, glass panes between, an arched brass frame around each open window
  const glass = new THREE.MeshPhysicalMaterial({ color: "#eef4f2", transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0, envMapIntensity: 0.35, depthWrite: false });
  const SY0 = C.h, SY1 = 2.55, ZS = C.z - 0.32;
  const posts = [C.x0, ...WINDOWS.flatMap((x) => [x - 0.55, x + 0.55]), C.x1];
  for (const x of posts) { cyl(g, 0.03, 0.03, SY1 - SY0, brass, x, (SY0 + SY1) / 2, ZS, 16); lathe(g, [[0, 0], [0.05, 0], [0.05, 0.04], [0.03, 0.06], [0, 0.06]], brass, x, SY0, ZS, 16); lathe(g, [[0, 0], [0.04, 0], [0.05, 0.03], [0, 0.08]], brass, x, SY1, ZS, 16); }
  rbox(g, cw, 0.06, 0.06, 0.015, brass, 0, SY1, ZS); rbox(g, cw, 0.035, 0.05, 0.01, brass, 0, SY0 + 0.02, ZS);
  for (let i = 0; i < posts.length - 1; i++) { const a = posts[i], b = posts[i + 1], mid = (a + b) / 2; const isWin = WINDOWS.some((w) => Math.abs(w - mid) < 0.1);
    if (!isWin) { const p = plane(g, b - a - 0.06, SY1 - SY0 - 0.08, glass, mid, (SY0 + SY1) / 2, ZS); p.renderOrder = 4; p.receiveShadow = false; } }
  for (const x of WINDOWS) {
    // above the open window: a brass grille arch (bars only ABOVE head height, never across a face) + glass
    const ay = 2.05; const arch = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.025, 10, 40, Math.PI), brass); arch.position.set(x, ay, ZS); arch.castShadow = true; g.add(arch);
    for (let k = 1; k < 8; k++) { const a = (k / 8) * Math.PI; const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.48, 6), brass); bar.position.set(x + Math.cos(a) * 0.26, ay + Math.sin(a) * 0.26, ZS); bar.rotation.z = a - Math.PI / 2; g.add(bar); }
    rbox(g, 1.1, 0.05, 0.06, 0.015, brass, x, ay, ZS);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 10), brass); hub.position.set(x, ay, ZS); g.add(hub);
    // brass deal tray in the counter + a small brass plate (no words)
    rbox(g, 0.5, 0.02, 0.36, 0.01, brass, x, C.h + 0.005, ZS + 0.05, false);
    bankerLamp(g, x - 0.85, C.h, C.z - 0.2, brass);
  }
  // back counter + shelves behind the tellers, a teller's high stool area
  // behind the tellers: tall walnut cabinets with brass pulls along the back wall, ledger books, a framed landscape painting
  const ZB = ROOM.z0 + 0.32;
  for (let i = 0; i < 6; i++) { const x = C.x0 + 0.7 + i * 1.36; if (Math.abs(x - VAULT.x) < 1.8) continue;
    tbox(g, 1.24, 2.0, 0.5, walnut, x, 0.56 + 1.0, ZB, 1.2); rbox(g, 1.3, 0.06, 0.56, 0.02, topM, x, 2.6, ZB);
    for (let r2 = 0; r2 < 4; r2++) { rbox(g, 0.54, 0.4, 0.03, 0.01, walnutDark, x - 0.3, 0.86 + r2 * 0.46, ZB + 0.26); rbox(g, 0.54, 0.4, 0.03, 0.01, walnutDark, x + 0.3, 0.86 + r2 * 0.46, ZB + 0.26);
      for (const dx of [-0.3, 0.3]) { const pull = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.008, 8, 16, Math.PI), brass); pull.position.set(x + dx, 0.95 + r2 * 0.46, ZB + 0.29); pull.rotation.z = Math.PI; g.add(pull); } }
    for (let b = 0; b < 5; b++) rbox(g, 0.07, 0.3 - (b % 2) * 0.04, 0.24, 0.01, std(["#6a2a22", "#2a3a5a", "#3a5a3a", "#7a5a2a", "#4a2a3a"][(b + i) % 5], { roughness: 0.6 }), x - 0.3 + b * 0.08, 2.78 - (b % 2) * 0.02, ZB);
  }
  const art = new THREE.Group(); art.position.set(2.0, 3.45, ROOM.z0 + 0.04); g.add(art);
  rbox(art, 1.9, 1.15, 0.08, 0.02, brass, 0, 0, 0);
  const paintM = new THREE.MeshStandardMaterial({ roughness: 0.7, map: ctex("bj_paint", 512, 288, (gg, rr) => {
    const gr = gg.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, "#8fb3cf"); gr.addColorStop(0.55, "#e9d9b4"); gr.addColorStop(1, "#6f7f4a"); gg.fillStyle = gr; gg.fillRect(0, 0, 512, 288);
    gg.filter = "blur(2px)"; for (let i = 0; i < 18; i++) { gg.fillStyle = `rgba(${60 + rr() * 40},${90 + rr() * 50},${50 + rr() * 20},0.8)`; gg.beginPath(); gg.ellipse(rr() * 512, 190 + rr() * 60, 40 + rr() * 60, 14 + rr() * 20, 0, 0, 7); gg.fill(); }
    gg.fillStyle = "rgba(255,255,255,0.6)"; for (let i = 0; i < 6; i++) { gg.beginPath(); gg.ellipse(rr() * 512, 40 + rr() * 60, 50 + rr() * 40, 12, 0, 0, 7); gg.fill(); } }) });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.95), paintM); pm.position.z = 0.045; art.add(pm);
  // the teller floor behind the counter (wood, slightly raised)
  // raised teller platform (0.42 m) so the tellers' faces sit in the open windows
  tbox(g, cw + 0.4, 0.56, 3.0, walnutDark, 0, 0.28, C.z - C.d - 1.5, 1.2, false);
  floorStrip(C.x0 - 0.2, C.x1 + 0.2, C.z - C.d - 3.0, C.z - C.d, pbr("WoodFloor051", 1, 1, "#c8986a", { roughness: 0.4, clearcoat: 0.4 }), 1.6).position.y = 0.565;
  // ---------------- big brass wall clock over the teller line
  const clock = new THREE.Group(); clock.position.copy(CLOCK); g.add(clock);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.07, 18, 64), brass); rim.castShadow = true; clock.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.76, 64), new THREE.MeshPhysicalMaterial({ map: clockFace(), roughness: 0.3, clearcoat: 0.6 })); face.position.z = 0.01; clock.add(face);
  const handM = std("#1e1a18", { roughness: 0.4 });
  const mkHand = (len: number, w: number, z: number) => { const h = new THREE.Group(); h.position.z = z; const m = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.015), handM); m.position.y = len / 2 - 0.08; m.castShadow = true; h.add(m); clock.add(h); return h; };
  const clockHour = mkHand(0.45, 0.06, 0.04), clockMin = mkHand(0.66, 0.04, 0.06);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 10), brass); pin.position.z = 0.08; clock.add(pin);
  for (let k = 0; k < 2; k++) { const orn = new THREE.Mesh(new THREE.TorusGeometry(0.88 + k * 0.07, 0.015, 8, 64), brass); clock.add(orn); }
  // ---------------- pendant globes (brass rods + opal glass), warm point lights
  const opal = new THREE.MeshStandardMaterial({ color: "#fff4dc", emissive: "#ffd89a", emissiveIntensity: 1.6, roughness: 0.4 });
  const pendants: THREE.PointLight[] = [];
  for (const [x, z] of [[-3, -0.5], [0, -0.5], [3, -0.5], [-3, 3.2], [0, 3.2], [3, 3.2]] as [number, number][]) {
    cyl(g, 0.012, 0.012, 1.9, brass, x, ROOM.h - 0.95, z, 8); lathe(g, [[0, 0], [0.09, 0], [0.11, 0.05], [0.04, 0.12], [0, 0.12]], brass, x, ROOM.h - 2.05, z, 20);
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 20), opal); s.position.set(x, ROOM.h - 2.28, z); g.add(s);
    if (z < 0) { const L = new THREE.PointLight("#ffd9a8", 3, 9, 1.6); L.position.set(x, ROOM.h - 2.6, z); g.add(L); pendants.push(L); }
  }
  // ---------------- velvet rope queue in front of the windows
  const velvet = new THREE.MeshPhysicalMaterial({ color: "#8a1424", roughness: 0.75, sheen: 1, sheenColor: new THREE.Color("#ff6070"), sheenRoughness: 0.5 });
  const QS: [number, number][] = [[-2.2, 0.2], [-0.8, 0.2], [0.6, 0.2], [2.0, 0.2], [-2.2, 1.3], [-0.8, 1.3], [0.6, 1.3]];
  QS.forEach(([x, z]) => stanchion(g, x, z, brass));
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6]] as [number, number][]) rope(g, V(QS[a][0] + 0.03, 0.92, QS[a][1]), V(QS[b][0] - 0.03, 0.92, QS[b][1]), velvet);
  // ---------------- writing desk (island) with marble top + brass pen stands, potted palms, a bench
  const desk = new THREE.Group(); desk.position.set(-3.2, 0, 4.4); g.add(desk);
  tbox(desk, 2.2, 1.0, 0.8, walnut, 0, 0.5, 0, 1.2); rbox(desk, 2.36, 0.06, 0.96, 0.02, topM, 0, 1.03, 0);
  for (const dx of [-0.6, 0.6]) { lathe(desk, [[0, 0], [0.06, 0], [0.04, 0.03], [0, 0.04]], brass, dx, 1.06, 0); cyl(desk, 0.005, 0.005, 0.18, std("#1a1a1a"), dx + 0.02, 1.15, 0, 6); }
  for (const [x, z, s] of [[-7.8, -5.9, 1], [7.7, -5.9, 2], [-7.8, 6.0, 3], [6.3, 4.6, 4], [-6.3, -1.4, 5]] as [number, number, number][]) { const p = makePalm(s, 2.0 + (s % 2) * 0.3); p.position.set(x, 0, z); g.add(p); }
  tbox(g, 2.4, 0.46, 0.5, walnut, 3.6, 0.23, 6.4, 1.2); rbox(g, 2.4, 0.08, 0.52, 0.02, std("#5a1c22", { roughness: 0.8 }), 3.6, 0.5, 6.4);
  // ---------------- red alarm beacons (pulsed by the scene) + their red glow lights
  const beacons = [beacon(g, -2.0, 5.2, ROOM.z0 + 0.3, 0), beacon(g, 2.0, 5.2, ROOM.z0 + 0.3, 0), beacon(g, ROOM.x0 + 0.3, 5.5, 1.4, Math.PI / 2), beacon(g, ROOM.x1 - 0.3, 5.0, -2.6, -Math.PI / 2), beacon(g, 0, 5.6, ROOM.z1 - 0.3, Math.PI)];
  const alarmLights = [V(0, 5.0, -6.0), V(-7.6, 5.0, 1.4), V(7.8, 4.6, -2.6)].map((p) => { const L = new THREE.PointLight("#ff2a1c", 0, 9, 1.6); L.position.copy(p); g.add(L); return L; });
  // ---------------- alarm wiring panel on the right wall (grey steel box, door open, bundle of coloured wires)
  const panel = new THREE.Group(); panel.position.copy(PANEL); panel.rotation.y = -Math.PI / 2; g.add(panel);
  const steel = pbr("Metal063", 1, 1, "#c8ccd0", { metalness: 0.85, roughness: 0.45, nrm: 0.3 });
  rbox(panel, 0.62, 0.8, 0.14, 0.02, steel, 0, 0, 0.07);
  const inner = rbox(panel, 0.56, 0.74, 0.02, 0.005, std("#2e3236", { roughness: 0.8 }), 0, 0, 0.13, false); void inner;
  const panelDoor = new THREE.Group(); panelDoor.position.set(-0.31, 0, 0.145); panel.add(panelDoor); rbox(panelDoor, 0.62, 0.8, 0.025, 0.01, steel, 0.31, 0, 0.012); panelDoor.rotation.y = -1.9;
  rbox(panel, 0.4, 0.1, 0.04, 0.01, std("#1c1c1c"), 0, 0.28, 0.15); rbox(panel, 0.4, 0.1, 0.04, 0.01, std("#1c1c1c"), 0, -0.28, 0.15);
  const wireCols = ["#1c4ad0", "#f0c020", "#d81c18", "#2a9a3a", "#f2f2ee"]; let red!: THREE.Mesh; const redCut = new THREE.Group(); panel.add(redCut);
  wireCols.forEach((c, i) => { const x = -0.16 + i * 0.08, wm = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.35, clearcoat: 0.8 });
    const pts = [V(x, 0.24, 0.16), V(x + 0.02 * Math.sin(i), 0.05, 0.2), V(x - 0.01, -0.1, 0.19), V(x, -0.24, 0.16)];
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.011, 8), wm); m.castShadow = true;
    if (c === "#d81c18") { red = m; // the red one also exists as two cut halves (shown after the snip)
      const top = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x, 0.24, 0.16), V(x + 0.03, 0.08, 0.21), V(x + 0.05, 0.02, 0.23)]), 12, 0.011, 8), wm);
      const bot = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(x - 0.05, -0.04, 0.23), V(x - 0.02, -0.12, 0.2), V(x, -0.24, 0.16)]), 12, 0.011, 8), wm);
      const cu = std("#d08a3a", { metalness: 0.9, roughness: 0.3 }); for (const [p] of [[V(x + 0.05, 0.02, 0.23)], [V(x - 0.05, -0.04, 0.23)]] as [THREE.Vector3][]) { const tip = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), cu); tip.position.copy(p); redCut.add(tip); }
      redCut.add(top, bot); }
    panel.add(m); });
  redCut.visible = false;
  // ---------------- the VAULT: round steel door in the back wall (left), open-able; steel deposit room behind
  const vaultDoor = new THREE.Group(); const vRoot = new THREE.Group(); vRoot.position.set(VAULT.x, VAULT.y, VAULT.z); g.add(vRoot);
  const vsteel = pbr("Metal063", 1, 1, "#e4e7ea", { metalness: 0.55, roughness: 0.38, nrm: 0.3, clearcoat: 0.3, envMapIntensity: 2.5 });
  const vframe = new THREE.Mesh(new THREE.TorusGeometry(VAULT.r + 0.06, 0.12, 20, 64), vsteel); vframe.position.z = 0.02; vframe.castShadow = true; vRoot.add(vframe);
  // hinge on the right side; door pivots there
  const hinge = new THREE.Group(); hinge.position.set(VAULT.r + 0.05, 0, 0.12); vRoot.add(hinge); hinge.add(vaultDoor); vaultDoor.position.set(-(VAULT.r + 0.05), 0, 0);
  const slab = new THREE.Mesh(new THREE.CylinderGeometry(VAULT.r, VAULT.r, 0.55, 64), vsteel); slab.rotation.x = Math.PI / 2; slab.position.z = -0.12; slab.castShadow = true; vaultDoor.add(slab);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(VAULT.r * 0.82, 0.03, 10, 64), vsteel); ring.position.z = 0.17; vaultDoor.add(ring);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const bolt = cyl(vaultDoor, 0.06, 0.06, 0.32, vsteel, Math.cos(a) * (VAULT.r - 0.08), Math.sin(a) * (VAULT.r - 0.08), -0.12, 20); bolt.rotation.x = Math.PI / 2; }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const rv = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), vsteel); rv.position.set(Math.cos(a) * VAULT.r * 0.92, Math.sin(a) * VAULT.r * 0.92, 0.16); vaultDoor.add(rv); }
  const vaultWheel = new THREE.Group(); vaultWheel.position.z = 0.24; vaultDoor.add(vaultWheel);
  const hubM = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 32), brass); hubM.rotation.x = Math.PI / 2; vaultWheel.add(hubM);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 12), brass); sp.rotation.z = a; vaultWheel.add(sp);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), brass); knob.position.set(Math.sin(-a) * 0.48, Math.cos(a) * 0.48, 0); vaultWheel.add(knob); }
  const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 32), std("#222", { metalness: 0.6, roughness: 0.3 })); dial.rotation.x = Math.PI / 2; dial.position.set(0.55, 0.6, 0.2); vaultDoor.add(dial);
  for (const y of [-0.85, 0.85]) { const h = cyl(hinge, 0.07, 0.07, 0.42, vsteel, 0, y, 0, 20); void h; }
  // the vault room behind the door (steel walls of safe-deposit boxes)
  const vaultRoom = new THREE.Group(); vaultRoom.position.set(VAULT.x, 0, VAULT.z - 0.3); g.add(vaultRoom);
  const boxM = pbr("Metal063", 0.5, 0.5, "#d8c48e", { metalness: 0.55, roughness: 0.35, nrm: 0.3, envMapIntensity: 2.5 });
  const vfloor = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.6), pbr("Concrete034", 2, 2, "#b8b0a4", { roughness: 0.7 })); vfloor.rotation.x = -Math.PI / 2; vfloor.position.set(0, 0.0, -2.3); vfloor.receiveShadow = true; vaultRoom.add(vfloor);
  const vceil = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.6), std("#d8d4cc")); vceil.rotation.x = Math.PI / 2; vceil.position.set(0, 3.2, -2.3); vaultRoom.add(vceil);
  for (const [x, z, ry, L] of [[-2.1, -2.3, Math.PI / 2, 4.6], [2.1, -2.3, -Math.PI / 2, 4.6], [0, -4.6, 0, 4.2]] as [number, number, number, number][]) {
    const wg = new THREE.Group(); wg.position.set(x, 0, z); wg.rotation.y = ry; vaultRoom.add(wg);
    tbox(wg, L, 3.2, 0.1, vsteel, 0, 1.6, -0.05, 1.5);
    for (let i = 0; i < Math.floor(L / 0.42); i++) for (let j = 0; j < 6; j++) { const bx = -L / 2 + 0.25 + i * 0.42, by = 0.35 + j * 0.42;
      rbox(wg, 0.38, 0.38, 0.05, 0.012, boxM, bx, by, 0.03); const kh = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 10), brass); kh.rotation.x = Math.PI / 2; kh.position.set(bx + 0.1, by, 0.065); wg.add(kh); }
  }
  // empty steel shelves in the middle (the money was HERE)
  const shelfM = pbr("Metal063", 1, 1, "#e8eaec", { metalness: 0.5, roughness: 0.35, envMapIntensity: 2.5 });
  for (const sx of [-0.75, 0.75]) { for (const y of [0.3, 0.85, 1.4, 1.95]) rbox(vaultRoom, 0.9, 0.04, 1.8, 0.01, shelfM, sx, y, -2.6); for (const dz of [-0.85, 0.85]) for (const dx of [-0.42, 0.42]) cyl(vaultRoom, 0.018, 0.018, 2.0, shelfM, sx + dx, 1.0, -2.6 + dz, 10); }
  const vl = new THREE.PointLight("#fff2dc", 14, 9, 1.2); const vl2 = new THREE.PointLight("#ffe6c4", 8, 8, 1.2); vl2.position.set(0, 2.2, -0.6); vaultRoom.add(vl2); vl.position.set(0, 2.9, -2.0); vaultRoom.add(vl);
  const vlamp = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.2), new THREE.MeshBasicMaterial({ color: "#fff6e4", toneMapped: false })); vlamp.position.set(0, 3.17, -2.2); vaultRoom.add(vlamp);
  // money stacks (only shown in "full" shots; the twist: the vault is EMPTY)
  const cashStacks = new THREE.Group(); vaultRoom.add(cashStacks); cashStacks.visible = false;
  // the dark-wood frame + stone around the vault opening
  const vaultSurround = new THREE.Mesh(new THREE.TorusGeometry(VAULT.r + 0.25, 0.12, 12, 64), brass); vaultSurround.position.set(VAULT.x, VAULT.y, VAULT.z + 0.05); g.add(vaultSurround);
  // ---------------- revolving door in the right wall (brass drum, glass wings), daylight street beyond
  const revolve = new THREE.Group(); revolve.position.set(REVOLVE.x, 0, REVOLVE.z); g.add(revolve);
  const drumGlass = new THREE.MeshPhysicalMaterial({ color: "#e8f0f0", transparent: true, opacity: 0.14, roughness: 0.05, envMapIntensity: 0.4, side: THREE.DoubleSide, depthWrite: false });
  for (const s of [-1, 1]) { const arc = new THREE.Mesh(new THREE.CylinderGeometry(REVOLVE.r, REVOLVE.r, 2.7, 40, 1, true, s > 0 ? 0.35 : Math.PI + 0.35, Math.PI - 0.7), drumGlass); arc.position.y = 1.35; arc.renderOrder = 4; revolve.add(arc); }
  cyl(revolve, REVOLVE.r + 0.06, REVOLVE.r + 0.06, 0.25, brass, 0, 2.82, 0, 48); cyl(revolve, REVOLVE.r + 0.04, REVOLVE.r + 0.04, 0.04, brass, 0, 0.02, 0, 48);
  const wings = new THREE.Group(); wings.name = "wings"; revolve.add(wings);
  cyl(wings, 0.06, 0.06, 2.7, brass, 0, 1.35, 0, 16);
  for (let i = 0; i < 4; i++) { const w = new THREE.Group(); w.rotation.y = (i / 4) * Math.PI * 2 + Math.PI / 4; wings.add(w);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(REVOLVE.r - 0.08, 2.3), drumGlass); p.position.set((REVOLVE.r - 0.08) / 2 + 0.05, 1.3, 0); p.renderOrder = 4; w.add(p);
    rbox(w, REVOLVE.r - 0.05, 0.06, 0.05, 0.015, brass, (REVOLVE.r) / 2, 0.12, 0); rbox(w, REVOLVE.r - 0.05, 0.06, 0.05, 0.015, brass, REVOLVE.r / 2, 2.48, 0); rbox(w, 0.05, 2.4, 0.05, 0.015, brass, REVOLVE.r - 0.05, 1.3, 0);
    rbox(w, 0.5, 0.04, 0.05, 0.012, brass, REVOLVE.r * 0.55, 1.05, 0.03); }
  // outside the right wall: sunny sidewalk + street (seen through the revolving door) - a simple real-photo strip
  const outside = new THREE.Group(); g.add(outside);
  const pav = new THREE.Mesh(new THREE.PlaneGeometry(10, 14), pbr("PavingStones151", 5, 7, "#e8dcc8", { roughness: 0.8 })); pav.rotation.x = -Math.PI / 2; pav.position.set(ROOM.x1 + 5, -0.01, 1.2); pav.receiveShadow = true; outside.add(pav);
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), day); backdrop.position.set(ROOM.x1 + 9, 5, 1.2); backdrop.rotation.y = -Math.PI / 2; outside.add(backdrop);
  const sunOut = new THREE.PointLight("#fff2d8", 30, 14, 1.2); sunOut.position.set(ROOM.x1 + 3, 4, 1.2); outside.add(sunOut);
  void r; void env;
  return { g, clockHour, clockMin, beacons, alarmLights, revolve, wires: { red, redCut }, panelDoor, vaultDoor: hinge, vaultWheel, vaultRoom, cashStacks, shafts, brass, pendants, desk, outside };
};

// ------------------------------------------------------------------ THE WATCH (hero prop, his and hers identical)
/** screen: glowing blue dial with TRIES LEFT as a big number + a battery icon (level 0..1, red when low) */
export const watchScreen = (n: number, batt: number, red: boolean, on: number) => ctex(`bj_scr_${n}_${Math.round(batt * 10)}_${red ? 1 : 0}_${Math.round(on * 4)}`, 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 118, 10, 128, 128, 140); gr.addColorStop(0, red ? "#3a0c10" : "#0c2a56"); gr.addColorStop(1, red ? "#16060a" : "#06142c"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const col = red ? "#ff5a5a" : "#7fd8ff", glow = red ? "rgba(255,80,80,0.9)" : "rgba(90,200,255,0.9)";
  g.strokeStyle = red ? "rgba(255,90,90,0.5)" : "rgba(110,210,255,0.45)"; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); g.stroke(); }
  if (on > 0.1) { g.shadowColor = glow; g.shadowBlur = 18; g.fillStyle = col; g.font = `900 ${n >= 10 ? 108 : 126}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = on; g.fillText(String(n), 128, 112); g.globalAlpha = 1; }
  // battery icon
  g.shadowBlur = 8; g.strokeStyle = col; g.lineWidth = 5; g.strokeRect(92, 182, 64, 28); g.fillStyle = col; g.fillRect(156, 190, 7, 12);
  const lv = Math.max(0.06, Math.min(1, batt)); g.fillStyle = batt < 0.2 ? "#ff4a4a" : col; g.fillRect(97, 187, 54 * lv, 18); g.shadowBlur = 0;
});
export type Watch = { g: THREE.Group; screen: THREE.MeshBasicMaterial; glow: THREE.Sprite; set: (n: number, batt: number, red: boolean, on?: number) => void };
/** chunky silver watch, centred at its own origin, screen facing +z; band runs along y */
export const makeWatch = (wrap = 0.052, back = 0.046): Watch => {
  const g = new THREE.Group();
  const silver = new THREE.MeshPhysicalMaterial({ color: "#d8dde2", metalness: 1, roughness: 0.18, clearcoat: 0.6 });
  const case_ = lathe(g, [[0, -0.012], [0.03, -0.012], [0.033, -0.006], [0.034, 0.004], [0.032, 0.01], [0.027, 0.013], [0, 0.013]], silver, 0, 0, 0, 48); case_.rotation.x = Math.PI / 2;
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.0285, 0.0035, 12, 48), silver); bezel.position.z = 0.0125; g.add(bezel);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const n = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.003, 0.003), silver); n.position.set(Math.cos(a) * 0.031, Math.sin(a) * 0.031, 0.013); n.rotation.z = a; g.add(n); }
  const screen = new THREE.MeshBasicMaterial({ map: watchScreen(99, 1, false, 1), toneMapped: false });
  const sc = new THREE.Mesh(new THREE.CircleGeometry(0.0255, 48), screen); sc.position.z = 0.0132; g.add(sc);
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.026, 32, 12, 0, Math.PI * 2, 0, 0.5), new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, roughness: 0, clearcoat: 1, envMapIntensity: 1.5, depthWrite: false })); lens.rotation.x = Math.PI / 2; lens.position.z = 0.002; lens.scale.set(1, 1, 0.5); g.add(lens);
  const crown = cyl(g, 0.0045, 0.0045, 0.007, silver, 0.037, 0, 0.002, 16); crown.rotation.z = Math.PI / 2;
  // COMPLETE bracelet: from each lug down the side of the wrist and all the way round underneath (the two halves meet at
  // the bottom), so the band never ends in mid-air; wrap = wrist radius, back = wrist centre behind the case
  for (const s of [-1, 1]) {
    const lug = new THREE.Mesh(new RoundedBoxGeometry(0.032, 0.014, 0.01, 2, 0.003), silver); lug.position.set(0, s * 0.036, -0.003); g.add(lug);
    const pts: THREE.Vector3[] = [V(0, s * 0.04, -0.006), V(0, s * Math.max(wrap, 0.03) * 1.02, -back * 0.5)];
    for (let k = 0; k <= 10; k++) { const ph = Math.PI / 2 + (k / 10) * (Math.PI / 2 - 0.02); pts.push(V(0, s * Math.sin(ph) * wrap, -back + Math.cos(ph) * wrap)); }
    const cv = new THREE.CatmullRomCurve3(pts), L = cv.getLength(), n = Math.max(8, Math.ceil(L / 0.0072));
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, p = cv.getPointAt(u), tg = cv.getTangentAt(u);
      const link = new THREE.Mesh(new RoundedBoxGeometry(0.03, Math.min(0.0085, (L / n) * 1.05), 0.006, 2, 0.0015), silver);
      link.position.copy(p); link.rotation.x = Math.atan2(tg.z, tg.y); link.castShadow = true; g.add(link); }
  }
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("watch", "rgba(140,220,255,0.9)", "rgba(40,140,255,0.35)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  glow.scale.setScalar(0.16); glow.position.z = 0.016; glow.renderOrder = 6; g.add(glow);
  const set = (n: number, batt: number, red: boolean, on = 1) => { screen.map = watchScreen(n, batt, red, on); screen.needsUpdate = true; };
  return { g, screen, glow, set };
};
