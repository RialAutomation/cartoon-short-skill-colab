// SET #3: STORE INSIDE (LIBRARY_PLAN.md set order). Works as a Walmart-type store, a gas-station shop or a corner shop
// (swap the sign text / products). Library pieces first (Quaternius food + survival packs: bottles, jars, cans, fruit,
// bread), instanced so the shelves can be FULL; simple rounded hand-built pieces where the library has none (shelf
// gondolas, product boxes / cans / bottles, checkout with register + card reader, sliding glass doors, light panels,
// aisle signs; the shopping cart is the approved one from Shop with a Cop).
// One call loads everything: `const st = await loadStore(url, env, { name: "CITY MARKET" })`; add `st.root`.
// Room frame: floor y 0, x -6..6, z -3.5 (back wall) .. 4.5 (front wall, seen from inside only), ceiling 3.6.
// The entrance (sliding doors, daylight outside) is in the right wall (x = 6).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const PACKS = { FO: "quaternius_food/", SV: "quaternius_survival/", RC: "quaternius_realistic_cars/", NA: "quaternius_stylized_nature/" };
const { FO, SV, RC, NA } = PACKS;
const R = Math.PI / 2, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const ROOM = { x0: -6, x1: 6, z0: -3.5, z1: 4.5, h: 3.6 };
/** library products: file, scale, footprint width on a shelf (m), height (m) */
const LIB: Record<string, { file: string; s: number; w: number; h: number; y0?: number }> = {
  soda: { file: FO + "Soda.glb", s: 0.14, w: 0.15, h: 0.27 }, ketchup: { file: FO + "KetchupBottle.glb", s: 0.14, w: 0.09, h: 0.21 },
  mustard: { file: FO + "MustardBottle.glb", s: 0.14, w: 0.09, h: 0.21 }, bottle1: { file: FO + "Bottle1.glb", s: 0.17, w: 0.1, h: 0.27 },
  jar: { file: FO + "Jar_Large.glb", s: 0.25, w: 0.17, h: 0.16 }, pb: { file: FO + "PeanutButter.glb", s: 0.2, w: 0.11, h: 0.14 },
  canred: { file: SV + "Can_Red.glb", s: 0.2, w: 0.11, h: 0.13 }, water: { file: SV + "WaterBottle_1.glb", s: 0.15, w: 0.1, h: 0.28, y0: 0.54 },
  apple: { file: FO + "Apple.glb", s: 0.12, w: 0.1, h: 0.1, y0: 0.39 }, orange: { file: FO + "Orange.glb", s: 0.13, w: 0.1, h: 0.1, y0: 0.34 },
  bread: { file: FO + "Bread.glb", s: 0.24, w: 0.3, h: 0.2 },
};

// ------------------------------------------------------------------ helpers
const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
let SEED = 11;
const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** clean white / light-grey tiles, 0.6 m, soft speckle, thick soft grout (no shimmer) */
const floorTex = () => ctex(1024, 1024, (g) => {
  const n = 4, s = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = ["#eceae5", "#e4e2dc", "#efede8", "#e7e5df"][(i * 3 + j) % 4]; g.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 220; k++) { g.fillStyle = `rgba(${120 + rnd() * 60},${120 + rnd() * 60},${120 + rnd() * 60},${0.12 + rnd() * 0.12})`; g.fillRect(i * s + rnd() * s, j * s + rnd() * s, 3, 3); } }
  g.fillStyle = "rgba(160,156,148,0.9)"; for (let i = 0; i <= n; i++) { g.fillRect(i * s - 7, 0, 14, 1024); g.fillRect(0, i * s - 7, 1024, 14); }
  g.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.fillRect(i * s + 12, j * s + 12, s - 24, 5);
});
/** white wall with a coloured stripe band near the top */
const wallTex = (stripe: string) => ctex(1024, 512, (g) => {
  g.fillStyle = "#f3f2ee"; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 1800; k++) { g.fillStyle = `rgba(150,140,120,${0.02 + rnd() * 0.03})`; g.fillRect(rnd() * 1024, rnd() * 512, 3, 3); }
  g.fillStyle = stripe; g.fillRect(0, 56, 1024, 44); g.fillStyle = "rgba(255,255,255,0.25)"; g.fillRect(0, 56, 1024, 6);
  g.fillStyle = "#c9c6bd"; g.fillRect(0, 470, 1024, 42);
});
/** product box designs (front faces): cereal, crackers, pasta, cookies, tea, rice, detergent, snacks */
const BOX_DESIGNS: [string, string, string][] = [["#e2452f", "#f6d24a", "OATS"], ["#2f7ad0", "#ffffff", "CRISP"], ["#f2b33a", "#7a3a1a", "PASTA"], ["#6a3fa0", "#f6e9ff", "COOKIE"],
  ["#2e9a5a", "#f4f0d0", "TEA"], ["#f4efe2", "#d0402e", "RICE"], ["#16a3c8", "#ffffff", "CLEAN"], ["#e8702a", "#fff1d0", "CHIPS"]];
const boxTex = (i: number) => { const [bg, fg, name] = BOX_DESIGNS[i]; return ctex(256, 256, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 0, 256, 40);
  g.fillStyle = fg; g.font = '900 52px "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.fillText(name, 128, 96);
  g.beginPath(); g.ellipse(128, 168, 70, 50, 0, 0, 7); g.fillStyle = "rgba(255,255,255,0.85)"; g.fill();
  g.fillStyle = bg; g.beginPath(); g.arc(128, 168, 26, 0, 7); g.fill(); g.fillStyle = fg; g.fillRect(40, 228, 176, 12);
}); };
const canTex = (bg: string, band: string) => ctex(256, 128, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 256, 128); g.fillStyle = band; g.fillRect(0, 44, 256, 40); g.fillStyle = "rgba(255,255,255,0.8)"; g.beginPath(); g.arc(128, 64, 16, 0, 7); g.fill(); g.fillStyle = "#c9ccd0"; g.fillRect(0, 0, 256, 8); g.fillRect(0, 120, 256, 8); });
/** drop ceiling: 0.6 m light-grey tiles, soft speckle, a soft grid */
const ceilTex = () => ctex(512, 512, (g) => { g.fillStyle = "#dedcd6"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(140,135,125,${0.08 + rnd() * 0.08})`; g.fillRect(rnd() * 512, rnd() * 512, 3, 3); }
  g.fillStyle = "#b8b6b0"; for (const p of [0, 256]) { g.fillRect(p - 5, 0, 10, 512); g.fillRect(0, p - 5, 512, 10); } });
/** gondola end panel: aisle colour, a big SALE badge and a price */
const endTex = (col: string) => ctex(256, 512, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 512); g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(0, 0, 256, 60);
  g.fillStyle = "#f6d24a"; g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, r = i % 2 ? 70 : 92; g.lineTo(128 + r * Math.cos(a), 200 + r * Math.sin(a)); } g.fill();
  g.fillStyle = "#c8302a"; g.font = '900 46px "Arial Black", Arial'; g.textAlign = "center"; g.fillText("SALE", 128, 216);
  g.fillStyle = "#ffffff"; g.font = '900 64px "Arial Black", Arial'; g.fillText("$1.99", 128, 380); });
const pegTex = () => ctex(256, 256, (g) => { g.fillStyle = "#d7d8d6"; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(90,90,90,0.35)"; for (let x = 16; x < 256; x += 32) for (let y = 16; y < 256; y += 32) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } });
const tagTex = () => ctex(512, 32, (g) => { g.fillStyle = "#3a3e46"; g.fillRect(0, 0, 512, 32); for (let x = 10; x < 512; x += 64) { g.fillStyle = "#f6f4ee"; g.fillRect(x, 6, 40, 20); g.fillStyle = "#d0402e"; g.fillRect(x + 4, 10, 18, 4); } });

// ------------------------------------------------------------------ instanced products
type Slot = { type: string; m: THREE.Matrix4; col?: THREE.Color };
const BOTTLE_COLS = ["#d0402e", "#2f7ad0", "#2e9a5a", "#f2b33a", "#6a3fa0", "#e8702a"].map((c) => new THREE.Color(c));
/** fill a shelf run with products: start point, along-direction, facing normal, length, depth, type mix */
const fillRun = (out: Slot[], start: THREE.Vector3, along: THREE.Vector3, face: THREE.Vector3, len: number, depth: number, mix: string[], maxH: number) => {
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), face);
  let s = 0.04, k = Math.floor(rnd() * mix.length);
  while (s < len - 0.08) {
    const type = mix[k % mix.length]; let w = 0.1, h = 0.2, d = 0.08, sc = V(1, 1, 1), yOff = 0;
    if (/^box\d$/.test(type)) { w = 0.15 + rnd() * 0.07; h = Math.min(maxH, 0.22 + rnd() * 0.1); d = 0.07; sc = V(w, h, d); }
    else if (/^can\d$/.test(type)) { w = 0.085; h = 0.12; sc = V(1, 1, 1); }
    else if (type === "bottle") { w = 0.085; h = 0.26; sc = V(1, 1, 1); }
    else { const L = LIB[type]; w = L.w; h = L.h; sc = V(L.s, L.s, L.s); yOff = (L.y0 ?? 0) * L.s; }
    const facings = type.startsWith("box") ? 1 : 2;   // rows deep
    const nCopies = Math.max(1, Math.round(1 + rnd() * 2));
    for (let c = 0; c < nCopies && s + w < len - 0.02; c++) {
      for (let r = 0; r < Math.max(1, Math.floor(depth / (type.startsWith("box") ? 0.1 : w + 0.02)) ); r++) {
        if (r >= 3 || (facings === 1 && r >= 3)) break;
        const p = start.clone().addScaledVector(along, s + w / 2).addScaledVector(face, -0.06 - r * (type.startsWith("box") ? 0.1 : w + 0.02));
        p.y += yOff + (type.startsWith("box") ? h / 2 : 0);
        const m = new THREE.Matrix4().compose(p, q, sc);
        out.push({ type, m, col: type === "bottle" ? BOTTLE_COLS[Math.floor(rnd() * BOTTLE_COLS.length)] : undefined });
      }
      s += w + 0.012;
    }
    s += 0.02; k += 1 + Math.floor(rnd() * 2);
  }
};

// ------------------------------------------------------------------ hand-built pieces
/** a double-sided shelf gondola running along z: rounded base, pegboard spine, 4 shelf levels with price strips, end caps */
const SHELF_Y = [0.12, 0.52, 0.92, 1.32];
export const makeGondola = (len: number, dep = 1.0, h = 1.7, col = "#9aa0a6") => {
  const g = new THREE.Group(), white = std("#f2f2ef", { roughness: 0.45 }), grey = std("#9aa0a6", { roughness: 0.5, metalness: 0.3 });
  const tags = new THREE.MeshStandardMaterial({ map: tagTex(), roughness: 0.6 }); (tags.map as THREE.Texture).repeat.set(len / 1.2, 1);
  rbox(g, dep, 0.12, len, 0.04, std("#5a5e66", { roughness: 0.6 }), 0, 0.06, 0);
  const pt = pegTex(); pt.repeat.set(len / 0.5, h / 0.5);
  rbox(g, 0.06, h, len, 0.02, std("#ffffff", { map: pt, roughness: 0.8 }), 0, h / 2, 0);
  for (const y of SHELF_Y) { rbox(g, dep, 0.035, len, 0.012, white, 0, y, 0);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.045), tags); st.position.set(s * (dep / 2 + 0.002), y - 0.01, 0); st.rotation.y = s * R; g.add(st); } }
  rbox(g, dep + 0.04, 0.05, len + 0.04, 0.02, white, 0, h, 0);
  for (const z of [-len / 2, len / 2]) { rbox(g, dep, h, 0.06, 0.025, grey, 0, h / 2, z);
    const ep = new THREE.Mesh(new THREE.PlaneGeometry(dep - 0.08, h - 0.1), new THREE.MeshStandardMaterial({ map: endTex(col), roughness: 0.55 })); ep.position.set(0, h / 2, z + Math.sign(z) * 0.032); ep.rotation.y = z > 0 ? 0 : Math.PI; g.add(ep); }
  return g;
};
/** checkout: rounded counter with a dark conveyor, register (screen + cash drawer), card reader on a stand, a candy rack */
/** register top in checkout-local coords (for a cashier hand) */
export const REGISTER = V(-0.7, 0.78, -0.05);
export const makeCheckout = () => {
  const g = new THREE.Group(), body = std("#e8e6e0", { roughness: 0.5 }), blue = std("#2f62b4", { roughness: 0.45 }), dark = std("#2a2c30", { roughness: 0.45 });
  rbox(g, 2.2, 0.62, 0.75, 0.06, body, 0, 0.31, 0); rbox(g, 2.2, 0.12, 0.77, 0.04, blue, 0, 0.44, 0.0);
  rbox(g, 1.3, 0.04, 0.5, 0.02, std("#3a3c40", { roughness: 0.8 }), 0.35, 0.64, 0);                                   // conveyor belt
  rbox(g, 0.42, 0.14, 0.4, 0.04, dark, -0.7, 0.69, -0.05);                                                             // cash drawer
  const scrT = ctex(256, 160, (c) => { c.fillStyle = "#1f3a5a"; c.fillRect(0, 0, 256, 160); c.fillStyle = "#e9eef3"; c.fillRect(14, 14, 228, 132); c.fillStyle = "#2e9a5a"; c.font = "bold 34px Arial"; c.fillText("$12.49", 40, 92); c.fillStyle = "#9aa6b2"; c.fillRect(28, 108, 180, 10); });
  rbox(g, 0.05, 0.22, 0.05, 0.02, dark, -0.7, 0.87, -0.05);
  const scr = rbox(g, 0.34, 0.24, 0.04, 0.02, dark, -0.7, 1.02, -0.03); scr.rotation.y = 0.0;
  const sm = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ map: scrT, emissive: "#ffffff", emissiveMap: scrT, emissiveIntensity: 0.3 })); sm.position.set(-0.7, 1.02, -0.052); sm.rotation.y = Math.PI; g.add(sm);
  const sm2 = sm.clone(); sm2.rotation.y = 0; sm2.position.z = -0.008; g.add(sm2);
  // card reader on a short stand, facing the customer (+z)
  rbox(g, 0.04, 0.16, 0.04, 0.015, dark, -0.25, 0.74, 0.25);
  const rd = rbox(g, 0.12, 0.18, 0.05, 0.02, dark, -0.25, 0.88, 0.26); rd.rotation.x = -0.4;
  const keys = ctex(64, 96, (c) => { c.fillStyle = "#2a2c30"; c.fillRect(0, 0, 64, 96); c.fillStyle = "#8fd0a0"; c.fillRect(8, 8, 48, 26); c.fillStyle = "#d8dadc"; for (let i = 0; i < 9; i++) c.fillRect(10 + (i % 3) * 16, 42 + Math.floor(i / 3) * 16, 12, 12); });
  const kp = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.15), new THREE.MeshStandardMaterial({ map: keys, roughness: 0.5 })); kp.position.set(-0.25, 0.88, 0.29); kp.rotation.x = -0.4; g.add(kp);
  // candy rack at the customer end
  const rack = new THREE.Group(); rack.position.set(1.15, 0, 0.55); g.add(rack);   // candy rack at the door end, facing the customer
  rbox(rack, 0.6, 0.95, 0.28, 0.04, std("#c8453c", { roughness: 0.5 }), 0, 0.475, 0);   // (stays full height: a separate rack)
  for (const [i, y] of [0.25, 0.5, 0.75].entries()) { rbox(rack, 0.58, 0.02, 0.2, 0.01, std("#f2f2ef"), 0, y - 0.06, 0.1);
    for (let k = 0; k < 5; k++) rbox(rack, 0.09, 0.12, 0.05, 0.015, std(["#f2b33a", "#6a3fa0", "#2e9a5a", "#e2452f", "#2f7ad0"][(i + k) % 5]), -0.22 + k * 0.11, y + 0.01, 0.15); }
  return g;
};
/** sliding glass entrance: aluminium frame, two glass leaves (one slid open), a rubber mat inside */
export const makeSlidingDoors = (w: number, h: number) => {
  const g = new THREE.Group(), alu = std("#c9ccd0", { metalness: 0.7, roughness: 0.3 });
  const glass = new THREE.MeshPhysicalMaterial({ color: "#d8ecf6", transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  rbox(g, 0.12, 0.16, w + 0.2, 0.03, alu, 0, h + 0.08, 0); for (const s of [-1, 1]) rbox(g, 0.12, h, 0.1, 0.03, alu, 0, h / 2, s * (w / 2 + 0.05));
  for (const [z, x] of [[-w / 4 - w * 0.32, -0.04], [w / 4, 0.04]] as [number, number][]) {   // left leaf slid behind the wall side, right leaf closed
    const leaf = new THREE.Group(); leaf.position.set(x, 0, z); g.add(leaf);
    rbox(leaf, 0.05, h - 0.04, 0.06, 0.02, alu, 0, h / 2, -w / 4 + 0.03); rbox(leaf, 0.05, h - 0.04, 0.06, 0.02, alu, 0, h / 2, w / 4 - 0.03);
    rbox(leaf, 0.05, 0.08, w / 2, 0.02, alu, 0, 0.06, 0); rbox(leaf, 0.05, 0.08, w / 2, 0.02, alu, 0, h - 0.06, 0);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w / 2 - 0.08, h - 0.16), glass); p.rotation.y = R; p.position.y = h / 2; p.renderOrder = 3; leaf.add(p);
  }
  const mat = rbox(g, 1.4, 0.02, w, 0.01, std("#4a4c52", { roughness: 0.95 }), -0.8, 0.011, 0); void mat;
  return g;
};
/** the approved shopping cart (Shop with a Cop): rounded steel frame, wire basket, blue plastic handle, 4 casters.
 *  Local: handle at -x, front +x, ground y 0. */
export const makeCart = (env?: THREE.Texture) => {
  const g = new THREE.Group(), steel = std("#c8ccd2", { metalness: 0.75, roughness: 0.3, envMap: env }), blue = std("#2f62b4", { roughness: 0.45 }), blk = std("#2a2a2e");
  const L = 0.95, Wd = 0.56, y0 = 0.42, y1 = 0.95, flare = 0.08, bx0 = -L / 2, bx1 = L / 2;
  const bar = (a: THREE.Vector3, b: THREE.Vector3, rr = 0.011, m: THREE.Material = steel) => { const d = b.clone().sub(a), len = d.length(); const c = new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, len, 8), m); c.position.copy(a).addScaledVector(d, 0.5); c.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); c.castShadow = true; g.add(c); };
  const top = (x: number, s: number) => V(x, y1 - (x - bx0) * 0.06, s * (Wd / 2 + flare * (bx1 - x) / L)), bot = (x: number, s: number) => V(x * 0.9 + 0.04, y0, s * (Wd / 2 - 0.02));
  for (const s of [-1, 1]) { bar(top(bx0, s), top(bx1, s), 0.016); bar(bot(bx0, s), bot(bx1, s), 0.014); }
  bar(top(bx1, -1), top(bx1, 1), 0.016); bar(top(bx0, -1), top(bx0, 1), 0.016); bar(bot(bx1, -1), bot(bx1, 1), 0.014); bar(bot(bx0, -1), bot(bx0, 1), 0.014);
  for (let i = 0; i <= 9; i++) { const x = bx0 + (i / 9) * L; for (const s of [-1, 1]) bar(bot(x, s), top(x, s)); }
  for (const k of [0.33, 0.66]) for (const s of [-1, 1]) bar(bot(bx0, s).lerp(top(bx0, s), k), bot(bx1, s).lerp(top(bx1, s), k));
  for (let i = 0; i <= 6; i++) { const t = i / 6; bar(bot(bx1, 1).lerp(bot(bx1, -1), t), top(bx1, 1).lerp(top(bx1, -1), t)); bar(bot(bx0, 1).lerp(bot(bx0, -1), t), top(bx0, 1).lerp(top(bx0, -1), t)); }
  for (let i = 0; i <= 8; i++) { const x = bx0 + (i / 8) * L; bar(bot(x, -1), bot(x, 1)); }
  for (const s of [-1, 1]) { bar(V(bx0 + 0.02, y0, s * 0.26), V(bx0 - 0.04, 0.1, s * 0.27), 0.018); bar(V(bx1 - 0.08, y0, s * 0.24), V(bx1 - 0.02, 0.1, s * 0.22), 0.018); bar(V(bx0 - 0.04, 0.1, s * 0.27), V(bx1 - 0.02, 0.1, s * 0.22), 0.02); }
  for (const s of [-1, 1]) bar(top(bx0, s), V(bx0 - 0.12, y1 + 0.06, s * (Wd / 2 + flare - 0.02)), 0.016);
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, Wd + 2 * flare - 0.06, 6, 12), blue); grip.rotation.x = R; grip.position.set(bx0 - 0.12, y1 + 0.06, 0); g.add(grip);
  for (const [x, z] of [[bx0 - 0.04, -0.27], [bx0 - 0.04, 0.27], [bx1 - 0.02, -0.22], [bx1 - 0.02, 0.22]]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.035, 18).rotateX(R), blk); t.position.set(x, 0.055, z); t.castShadow = true; g.add(t); }
  // a few groceries in the basket
  for (const [x, z, c, w, h] of [[0.05, 0.08, "#e2452f", 0.2, 0.3], [-0.15, -0.1, "#2f7ad0", 0.18, 0.24], [0.25, -0.12, "#f2b33a", 0.16, 0.2]] as [number, number, string, number, number][]) {
    const b = rbox(g, w, h, 0.08, 0.015, std(c, { roughness: 0.5 }), x, y0 + h / 2 + 0.01, z); b.rotation.y = 0.3; }
  return g;
};
const signTex = (txt: string, sub: string, bg: string) => ctex(1024, 256, (g) => { g.fillStyle = bg; g.fillRect(0, 0, 1024, 256); g.fillStyle = "#ffffff"; g.font = '900 96px "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 512, 110); g.font = "bold 46px Arial, sans-serif"; g.fillText(sub, 512, 200); });
/** a hanging aisle sign (two-sided), on two thin rods */
export const makeAisleSign = (num: string, what: string, col: string) => {
  const g = new THREE.Group(), t = signTex(num, what, col);
  rbox(g, 1.3, 0.42, 0.06, 0.03, std(col), 0, 0, 0);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.36), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); f.position.z = s * 0.032; f.rotation.y = s < 0 ? Math.PI : 0; g.add(f); }
  for (const s of [-1, 1]) { const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.6, 6), std("#9aa0a6", { metalness: 0.6 })); rod.position.set(s * 0.5, 0.5, 0); g.add(rod); }
  return g;
};

// ------------------------------------------------------------------ layout + loading
/** gondola rows (centre x), all running along z from GZ0 to GZ1 */
export const AISLES = [{ x: -3.7, mix: ["box0", "box1", "box2", "box3", "box7", "box5"], sign: ["1", "CEREAL & SNACKS", "#d0402e"] },
  { x: -1.2, mix: ["soda", "bottle", "water", "can0", "can1", "bottle1", "canred"], sign: ["2", "DRINKS", "#2f62b4"] },
  { x: 1.3, mix: ["jar", "pb", "ketchup", "mustard", "can2", "can3", "box4", "box6"], sign: ["3", "PANTRY", "#2e8a4a"] }] as const;
const GZ0 = -2.3, GZ1 = 1.1;
/** the checkout lane: counter along x, the cashier BEHIND it (back, -z side), customers in front (+z) */
export const CHECKOUT = V(1.75, 0, 2.45);
export const SPOTS = {
  cashier: V(1.05, 0, 1.92),     // BEHIND the counter at the register (MAIN in the store vest + name tag)
  shopper: V(0.05, 0, 3.4),     // pushing the cart toward the checkout, both hands on the handle (FEMALE)
  customer: V(-0.05, 0, -1.55),  // in aisle 2 (deeper, so he stands clear above her in the eye-level frame), pointing at the signs (SECOND)
  cart: V(1.05, 0, 3.4),         // cart in front of her, heading +x
};
export const VIEWS = {
  eye: { pos: V(0.3, 3.3, 9.0), look: V(0.3, -0.52, -3.5), fov: 40 },
  /** whole store, high front-right corner, ceiling cut away (call setCutaway(true) first) */
  wide: { pos: V(6.4, 15.5, 15.0), look: V(0.9, 0.0, -0.3), fov: 54 },
};
export type Store = { root: THREE.Group; spots: typeof SPOTS; views: typeof VIEWS; lights: THREE.Light[]; outsideLight: THREE.DirectionalLight;
  cart: THREE.Group; register: THREE.Vector3; setCutaway: (on: boolean) => void };

export const loadStore = async (url: (file: string) => string, env?: THREE.Texture, o: { name?: string; stripe?: string } = {}): Promise<Store> => {
  SEED = 11;
  const ld = new GLTFLoader(), lib = new Map<string, THREE.Group>();
  await Promise.all([...Object.values(LIB).map((L) => L.file), RC + "NormalCar1.glb", RC + "NormalCar2.glb", RC + "SUV.glb", RC + "Taxi.glb", RC + "Cop.glb", NA + "CommonTree_1.gltf", NA + "CommonTree_2.gltf", NA + "CommonTree_5.gltf"].map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene))));
  const root = new THREE.Group(), name = o.name ?? "CITY MARKET", stripe = o.stripe ?? "#2f62b4";
  const D = ROOM.z1 - ROOM.z0, zc = (ROOM.z0 + ROOM.z1) / 2, W = ROOM.x1 - ROOM.x0;
  // ---- room shell: tile floor, white walls with a coloured stripe, inward-facing front wall, ceiling with light panels
  const ft = floorTex(); ft.repeat.set(W / 2.4, (D + 6) / 2.4);
  ft.repeat.set(W / 2.4, (D + 1.2) / 2.4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 1.2), std("#ffffff", { map: ft, roughness: 0.35, envMap: env, envMapIntensity: 0.25 })); floor.rotation.x = -R; floor.position.z = zc + 0.6; floor.receiveShadow = true; root.add(floor);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), std("#d9d5ca", { roughness: 1 }));   // light neutral round the cut-away (not olive) ground.rotation.x = -R; ground.position.y = -0.03; root.add(ground);
  const wt = wallTex(stripe); wt.repeat.set(4, 1); const wallM = std("#ffffff", { map: wt, roughness: 0.85 });
  const wall = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallM); m.position.set(x, y, z); m.rotation.y = ry; m.receiveShadow = true; root.add(m); return m; };
  wall(W, ROOM.h, 0, ROOM.h / 2, ROOM.z0, 0); wall(D, ROOM.h, ROOM.x0, ROOM.h / 2, zc, R); wall(W, ROOM.h, 0, ROOM.h / 2, ROOM.z1, Math.PI);
  // right wall with the entrance opening (z 1.2..3.2, 2.5 high)
  const dz0 = 1.2, dz1 = 3.2, dh = 2.5;
  wall(dz0 - ROOM.z0, ROOM.h, ROOM.x1, ROOM.h / 2, (ROOM.z0 + dz0) / 2, -R); wall(ROOM.z1 - dz1, ROOM.h, ROOM.x1, ROOM.h / 2, (dz1 + ROOM.z1) / 2, -R);
  const wt2 = wallTex(stripe); const topM = std("#ffffff", { map: wt2, roughness: 0.85 }); wt2.repeat.set(0.5, (ROOM.h - dh) / ROOM.h); wt2.offset.set(0, dh / ROOM.h);
  const over = new THREE.Mesh(new THREE.PlaneGeometry(dz1 - dz0, ROOM.h - dh), topM); over.position.set(ROOM.x1, (ROOM.h + dh) / 2, (dz0 + dz1) / 2); over.rotation.y = -R; root.add(over);
  const doors = makeSlidingDoors(dz1 - dz0, dh); doors.position.set(ROOM.x1, 0, (dz0 + dz1) / 2); root.add(doors);
  // daylight outside the doors: a sunny parking lot backdrop + an outside floor (asphalt)
  const outT = ctex(1024, 512, (g) => { const sk = g.createLinearGradient(0, 0, 0, 300); sk.addColorStop(0, "#8fb9e2"); sk.addColorStop(1, "#d8e8f2"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 300);
    g.fillStyle = "#fbfaf4"; for (const [x, y, r] of [[200, 90, 50], [250, 80, 40], [700, 120, 60], [760, 110, 45]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    g.fillStyle = "#5e8a4a"; for (let i = 0; i < 30; i++) { g.beginPath(); g.arc(i * 36, 300, 26 + (i % 3) * 8, Math.PI, 0); g.fill(); }
    g.fillStyle = "#7a7c80"; g.fillRect(0, 300, 1024, 212); g.fillStyle = "#f2f0e8"; for (let x = 40; x < 1024; x += 160) g.fillRect(x, 330, 8, 182);
    for (const [x, c] of [[120, "#c8453c"], [460, "#3f6fa8"], [820, "#e8e2d6"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.roundRect(x, 360, 150, 60, 20); g.fill(); g.fillStyle = "#2a2a2e"; g.beginPath(); g.arc(x + 35, 425, 16, 0, 7); g.arc(x + 115, 425, 16, 0, 7); g.fill(); } });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: outT, side: THREE.DoubleSide })); back.position.set(ROOM.x1 + 5, 2.6, (dz0 + dz1) / 2); back.rotation.y = -R; root.add(back);
  const lotT = ctex(512, 1024, (g) => { g.fillStyle = "#7c7e82"; g.fillRect(0, 0, 512, 1024); for (let k = 0; k < 6000; k++) { const v = 100 + rnd() * 50; g.fillStyle = `rgba(${v},${v},${v},0.25)`; g.fillRect(rnd() * 512, rnd() * 1024, 3, 3); }
    g.fillStyle = "#f2f0e8"; for (let y = 60; y < 1024; y += 200) g.fillRect(40, y, 470, 12); g.fillStyle = "#d8b040"; g.fillRect(0, 0, 14, 1024); });
  const lot = new THREE.Mesh(new THREE.PlaneGeometry(5, 14), std("#ffffff", { map: lotT, roughness: 1 })); lot.rotation.x = -R; lot.position.set(ROOM.x1 + 2.5, -0.005, (dz0 + dz1) / 2); root.add(lot);
  const outsideLight = new THREE.DirectionalLight("#fff6e6", 1.6); outsideLight.position.set(ROOM.x1 + 6, 4, 2.2); outsideLight.target.position.set(ROOM.x1 - 2, 0, 2.2); root.add(outsideLight, outsideLight.target);
  // ceiling + bright light panels in rows (emissive but not blown out) + point lights
  const ct = ceilTex(); ct.repeat.set(W / 1.2, D / 1.2);
  const ceilG = new THREE.Group(); root.add(ceilG);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std("#ffffff", { map: ct, roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(0, ROOM.h, zc); ceilG.add(ceil);
  const panelM = new THREE.MeshStandardMaterial({ color: "#f4f2ea", emissive: "#fff6e4", emissiveIntensity: 0.45 });
  const lights: THREE.Light[] = [];
  for (const x of [-4.8, -2.45, 0.05, 2.45, 4.6]) for (const z of [-2.0, 0.5, 3.0]) { rbox(ceilG, 0.5, 0.05, 1.3, 0.02, panelM, x, ROOM.h - 0.03, z); }
  for (const x of [-3.6, 0.0, 3.6]) for (const z of [-1.5, 2.2]) { const L = new THREE.PointLight("#fff6ea", 6, 9, 1.5); L.position.set(x, ROOM.h - 0.4, z); root.add(L); lights.push(L); }
  // ---- store sign over the back wall shelving + wall shelving with products along the back
  const nameT = ctex(2048, 256, (g) => { g.fillStyle = stripe; g.fillRect(0, 0, 2048, 256); g.fillStyle = "#ffffff"; g.font = '900 170px "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 1024, 136); });
  rbox(root, 5.2, 0.7, 0.08, 0.04, std(stripe), -0.8, 2.85, ROOM.z0 + 0.06);
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.6), new THREE.MeshStandardMaterial({ map: nameT, roughness: 0.5 })); nm.position.set(-0.8, 2.85, ROOM.z0 + 0.105); root.add(nm);
  const slots: Slot[] = [];
  { // back wall shelving unit (single-sided)
    const len = 10.4, x0 = ROOM.x0 + 0.5, unit = new THREE.Group(); root.add(unit);
    const white = std("#f2f2ef", { roughness: 0.45 }), pt = pegTex(); pt.repeat.set(len / 0.5, 4);
    rbox(unit, len, 1.9, 0.05, 0.02, std("#ffffff", { map: pt, roughness: 0.8 }), x0 + len / 2, 0.95, ROOM.z0 + 0.06);
    rbox(unit, len, 0.12, 0.5, 0.04, std("#5a5e66"), x0 + len / 2, 0.06, ROOM.z0 + 0.3);
    const tags = new THREE.MeshStandardMaterial({ map: tagTex(), roughness: 0.6 }); (tags.map as THREE.Texture).repeat.set(len / 1.2, 1);
    for (const y of [...SHELF_Y, 1.72]) { rbox(unit, len, 0.035, 0.5, 0.012, white, x0 + len / 2, y, ROOM.z0 + 0.3); const st = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.045), tags); st.position.set(x0 + len / 2, y - 0.01, ROOM.z0 + 0.552); unit.add(st); }
    const mixes = [["apple", "orange", "bread"], ["box1", "box3", "box7"], ["soda", "water", "bottle"], ["jar", "pb", "can1", "box5"], ["box0", "box2", "box6", "box4"]];
    [...SHELF_Y, 1.72].forEach((y, i) => fillRun(slots, V(x0, y + 0.018, ROOM.z0 + 0.55), V(1, 0, 0), V(0, 0, 1), len, 0.45, mixes[i % mixes.length], 0.3));
  }
  // ---- the gondola rows + hanging aisle signs
  for (const a of AISLES) {
    const len = GZ1 - GZ0, gd = makeGondola(len, 1.0, 1.7, a.sign[2]); gd.position.set(a.x, 0, (GZ0 + GZ1) / 2); root.add(gd);
    for (const s of [-1, 1]) for (const [i, y] of SHELF_Y.entries()) fillRun(slots, V(a.x + s * 0.5, y + 0.018, s > 0 ? GZ0 : GZ1), V(0, 0, s > 0 ? 1 : -1), V(s, 0, 0), len, 0.44, [...a.mix].slice(i % 2), 0.32);
    const sg = makeAisleSign(a.sign[0], a.sign[1], a.sign[2]); sg.position.set(a.x, 2.3, GZ0 + 0.35); root.add(sg);
    // end cap facing the front: a promo stack of library products on a low table
    if (a.x < 1) { rbox(root, 0.95, 0.5, 0.5, 0.04, std(a.sign[2], { roughness: 0.5 }), a.x, 0.25, GZ1 + 0.3);
      fillRun(slots, V(a.x - 0.45, 0.52, GZ1 + 0.55), V(1, 0, 0), V(0, 0, 1), 0.9, 0.45, [a.mix[0]], 0.3); }
  }
  // ---- floor displays so no big empty floor: pallets stacked with printed cases (water / soda / chips), a promo stand
  const wood = std("#a8784a", { roughness: 0.8 }), wrap = new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.25, roughness: 0.3, depthWrite: false });
  const pallet = (x: number, z: number, design: number, rows: number, ry = 0) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    for (const y of [0.03, 0.12]) rbox(g, 1.1, 0.04, 0.9, 0.01, wood, 0, y, 0);
    for (const xx of [-0.48, 0, 0.48]) rbox(g, 0.1, 0.08, 0.9, 0.01, wood, xx, 0.075, 0);
    const caseM = std("#ffffff", { map: boxTex(design), roughness: 0.6 });
    for (let r = 0; r < rows; r++) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) rbox(g, 0.34, 0.26, 0.42, 0.02, caseM, -0.36 + i * 0.36, 0.28 + r * 0.27, -0.215 + j * 0.43);
    const film = rbox(g, 1.1, rows * 0.27 + 0.02, 0.9, 0.03, wrap, 0, 0.15 + (rows * 0.27) / 2, 0); film.castShadow = false;
  };
  pallet(-3.0, 3.35, 1, 3, 0.2); pallet(-4.75, 2.6, 7, 2, -0.3); pallet(3.7, 0.15, 6, 3, 0.1); pallet(-0.6, -2.85, 4, 2, 0);
  { const st = new THREE.Group(); st.position.set(-1.95, 0, 2.55); st.rotation.y = 0.3; root.add(st);
    const sT = ctex(256, 512, (c) => { c.fillStyle = "#f6d24a"; c.fillRect(0, 0, 256, 512); c.fillStyle = "#c8302a"; c.font = '900 64px "Arial Black", Arial'; c.textAlign = "center"; c.fillText("HOT", 128, 110); c.fillText("DEAL", 128, 180);
      c.fillStyle = "#2f62b4"; c.beginPath(); c.arc(128, 320, 80, 0, 7); c.fill(); c.fillStyle = "#ffffff"; c.font = '900 56px "Arial Black", Arial'; c.fillText("2 for", 128, 315); c.fillText("$5", 128, 370); });
    rbox(st, 0.55, 1.5, 0.08, 0.03, [std("#e8e2d6"), std("#e8e2d6"), std("#e8e2d6"), std("#e8e2d6"), std("#ffffff", { map: sT }), std("#e8e2d6")], 0, 0.75, 0);
    rbox(st, 0.6, 0.06, 0.4, 0.02, std("#e8e2d6"), 0, 0.03, 0.12); }
  // ---- produce table by the entrance (library fruit + bread)
  rbox(root, 1.6, 0.75, 0.9, 0.05, std("#9a6c44", { roughness: 0.6 }), 4.4, 0.375, -0.6);
  fillRun(slots, V(3.65, 0.77, -0.2), V(1, 0, 0), V(0, 0, 1), 1.5, 0.8, ["apple", "orange", "apple", "orange"], 0.3);
  // ---- instanced products (one InstancedMesh per product type / mesh part)
  const byType = new Map<string, Slot[]>(); for (const s of slots) { const l = byType.get(s.type) ?? []; l.push(s); byType.set(s.type, l); }
  const boxGeo = new RoundedBoxGeometry(1, 1, 1, 2, 0.06), canGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.12, 16).translate(0, 0.06, 0);
  const bottleGeo = new THREE.LatheGeometry([[0, 0], [0.04, 0], [0.042, 0.01], [0.042, 0.16], [0.03, 0.2], [0.016, 0.23], [0.016, 0.26], [0, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  const capGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.025, 10).translate(0, 0.27, 0);
  const canCols: [string, string][] = [["#d0402e", "#f2f0e8"], ["#2f7ad0", "#f6d24a"], ["#2e9a5a", "#f2f0e8"], ["#f2b33a", "#7a3a1a"]];
  const inst = (geo: THREE.BufferGeometry, mat: THREE.Material, list: Slot[], pre?: THREE.Matrix4) => {
    const im = new THREE.InstancedMesh(geo, mat, list.length); list.forEach((s, i) => { im.setMatrixAt(i, pre ? s.m.clone().multiply(pre) : s.m); if (s.col) im.setColorAt(i, s.col); });
    im.castShadow = false; im.receiveShadow = true; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; root.add(im); return im; };
  for (const [type, list] of byType) {
    if (/^box\d$/.test(type)) inst(boxGeo, std("#ffffff", { map: boxTex(+type[3]), roughness: 0.55 }), list);
    else if (/^can\d$/.test(type)) { const [bg, band] = canCols[+type[3]]; inst(canGeo, std("#ffffff", { map: canTex(bg, band), roughness: 0.35, metalness: 0.3 }), list); }
    else if (type === "bottle") { inst(bottleGeo, std("#ffffff", { roughness: 0.25 }), list); inst(capGeo, std("#f2f2ee", { roughness: 0.5 }), list.map((s) => ({ ...s, col: undefined }))); }
    else { const L = LIB[type], src = lib.get(L.file); if (!src) continue; src.updateMatrixWorld(true);
      src.traverse((m) => { const mm = m as THREE.Mesh; if (!mm.isMesh) return; inst(mm.geometry, mm.material as THREE.Material, list, mm.matrixWorld); }); }
  }
  // ---- checkout + the cart
  const co = makeCheckout(); co.position.copy(CHECKOUT); root.add(co);
  const cart = makeCart(env); cart.position.copy(SPOTS.cart); cart.rotation.y = 0; root.add(cart);
  const car = lib.get(RC + "NormalCar1.glb"); if (car) { const c = car.clone(true); c.position.set(ROOM.x1 + 3.6, 0, 2.4); c.rotation.y = 0.15; c.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); root.add(c); }
  // the parking lot in front of the store (fills the wide), library cars parked in bays, trees behind the store
  const pkT = ctex(1024, 512, (g) => { g.fillStyle = "#74767a"; g.fillRect(0, 0, 1024, 512); for (let k = 0; k < 9000; k++) { const v = 95 + rnd() * 55; g.fillStyle = `rgba(${v},${v},${v},0.25)`; g.fillRect(rnd() * 1024, rnd() * 512, 3, 3); }
    g.fillStyle = "#f2f0e8"; for (let x = 0; x <= 1024; x += 64) g.fillRect(x, 0, 6, 180); for (let x = 0; x <= 1024; x += 64) g.fillRect(x, 332, 6, 180); g.fillRect(0, 252, 1024, 8); });
  const pk = new THREE.Mesh(new THREE.PlaneGeometry(22, 11), std("#ffffff", { map: pkT, roughness: 1 })); pk.rotation.x = -R; pk.position.set(0, -0.02, ROOM.z1 + 6.7); pk.receiveShadow = true; root.add(pk);
  const walk = new THREE.Mesh(new THREE.PlaneGeometry(22, 1.2), std("#c9c6bf", { roughness: 0.9 })); walk.rotation.x = -R; walk.position.set(0, -0.015, ROOM.z1 + 0.6); root.add(walk);
  const park: [string, number, number, number][] = [[RC + "NormalCar2.glb", -6.6, ROOM.z1 + 3.2, 0], [RC + "SUV.glb", -2.6, ROOM.z1 + 3.3, 0], [RC + "Cop.glb", 1.4, ROOM.z1 + 3.2, 0.05],
    [RC + "Taxi.glb", 5.4, ROOM.z1 + 3.3, 0], [RC + "NormalCar1.glb", -4.6, ROOM.z1 + 10.0, Math.PI], [RC + "SUV.glb", 3.4, ROOM.z1 + 10.1, Math.PI]];
  for (const [f, x, z, ry] of park) { const src = lib.get(f); if (!src) continue; const c = src.clone(true); c.position.set(x, 0, z); c.rotation.y = ry; c.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); root.add(c); }
  [[-7.5, -5.5, 1], [-3.0, -6.0, 2], [1.5, -5.6, 5], [6.0, -6.1, 1], [-9.0, 0.5, 2], [9.0, -2.5, 5]].forEach(([x, z, k]) => { const src = lib.get(NA + `CommonTree_${k}.gltf`); if (!src) return; const t = src.clone(true); t.position.set(x, 0, z); t.traverse((m) => { (m as THREE.Mesh).castShadow = true; }); root.add(t); });
  const register = REGISTER.clone().add(CHECKOUT);
  const setCutaway = (on: boolean) => { ceilG.visible = !on; back.visible = !on; };
  return { root, spots: SPOTS, views: VIEWS, lights, outsideLight, cart, register, setCutaway };
};
