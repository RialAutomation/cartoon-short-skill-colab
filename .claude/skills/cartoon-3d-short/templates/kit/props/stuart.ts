// KIT: Stuart-era (1600s England) outfits + the birch rod / strike move + impact fx + a sealed scroll.
// Harvested from videos/Whipping_Boy (2026-11-12). Use: copy the pieces you need into the video's Story.tsx.
// - outfits: dress(castLook("main", "kid", "brown"), PRINCE) etc. (needs kit/cast/toon.ts with band / chain / ermine / beard / specs + hatOnHair crown / circlet / flatcap)
// - makeRod(): pivot = the grip; set rod.position = hand point, rod.rotation.z = a (rodDir(a) = twig direction)
// - swingAt(u, hits, aHit): wind-up -> fast swing -> follow-through; .hit drives fxCard (motion lines + dust puff)
// - the striker's hand grips the rod every frame: hand = gripFrom(shoulder, a) (see videos/Whipping_Boy/src/Story.tsx armTo hand)
import * as THREE from "three";
import { NOINK } from "../cast/ink";
import type { Outfit } from "../cast/toon";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
const easeOut = (k: number) => { k = clamp(k, 0, 1); return 1 - (1 - k) * (1 - k); };
const q = (x: number, s: number) => Math.round(x / s) * s;
// ---------------------------------------------------------------- outfits (clothes only; faces / hair = recurring cast)
/** PRINCE CHARLES (kid MAIN): royal-blue velvet doublet, gold buttons, white lace falling collar, puffy blue breeches,
 *  white stockings, black shoes, a small gold circlet ON his hair */
export const PRINCE: Partial<Outfit> = { jacket: "#2f5bb0", buttons: "#e2b84a", collar: undefined, band: "lace", shorts: "#284c96", trousers: "#eeeae0", pants: "#eeeae0", boots: "#1c1c22", plain: false, hatOnHair: { kind: "circlet", col: "#e2b440" } };
/** WILLIAM MURRAY, the whipping boy (kid SECOND, auburn): plain brown wool doublet, simple white collar, grey breeches, brown stockings, scuffed brown shoes */
export const WILL: Partial<Outfit> = { jacket: "#7a5434", buttons: "#4a3220", band: "plain", shorts: "#6e6c68", trousers: "#7a5a3c", pants: "#7a5a3c", boots: "#5a3a22", plain: false };
/** THE TUTOR (older MAIN): black scholar's gown to the floor, white band collar, black flat cap ON his hair, round spectacles, short grey beard */
export const TUTOR: Partial<Outfit> = { jacket: "#25232a", dress: "#211f26", band: "plain", boots: "#1a1a1e", plain: true, hatOnHair: { kind: "flatcap", col: "#1e1c22" }, specs: true, beard: "#b4b2ae", moustache: "#a9a7a2" };
/** KING CHARLES I (adult MAIN): red velvet robe with ermine trim, lace collar, crown ON his hair, pointed beard + moustache */
export const KING: Partial<Outfit> = { jacket: "#a8262a", dress: "#a02428", ermine: true, band: "lace", boots: "#1c1c22", plain: true, hatOnHair: { kind: "crown", col: "#e2b440" }, beard: "#6a3a1e", moustache: "#6a3a1e" };
/** EARL WILLIAM MURRAY (adult SECOND, auburn): rich green velvet coat with gold embroidery, lace collar, gold chain of office */
export const EARL: Partial<Outfit> = { jacket: "#2e6a3c", trim: "#d8b04a", buttons: "#e2b84a", band: "lace", chain: "#e2b440", trousers: "#24442c", pants: "#24442c", boots: "#5a3a22", plain: false };

// ---------------------------------------------------------------- the birch rod (3D key prop: ink-outlined)
/** a bundle of thin brown birch twigs tied with string at the handle; pivot = the grip, the twigs point along +y */
export const makeRod = () => {
  const g = new THREE.Group(), twig = new THREE.MeshStandardMaterial({ color: "#7a5636", roughness: 0.85 }), twig2 = new THREE.MeshStandardMaterial({ color: "#8e6a44", roughness: 0.85 });
  const ink = new THREE.MeshBasicMaterial({ color: "#141414", side: THREE.BackSide });
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, pos: THREE.Vector3, rot: THREE.Euler, outline = 0.012) => {
    const o = new THREE.Mesh(geo, m); o.position.copy(pos); o.rotation.copy(rot); o.castShadow = true; g.add(o);
    const h = new THREE.Mesh(geo, ink); h.position.copy(pos); h.rotation.copy(rot); h.scale.set(1 + outline / 0.012 * 0.55, 1.01, 1 + outline / 0.012 * 0.55); g.add(h); return o; };
  // handle: the twigs bound tight, string wraps
  add(new THREE.CylinderGeometry(0.03, 0.028, 0.2, 10), twig, V(0, 0.0, 0), new THREE.Euler(), 0.002);
  for (let i = 0; i < 2; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 14), new THREE.MeshStandardMaterial({ color: "#d8c8a0", roughness: 0.9 })); w.rotation.x = Math.PI / 2; w.position.y = -0.03 + i * 0.07; g.add(w); }
  // twigs fanning out
  const N = 9;
  for (let i = 0; i < N; i++) { const a = ((i / (N - 1)) - 0.5) * 0.34, b = Math.sin(i * 2.3) * 0.12, L = 0.62 + 0.08 * Math.sin(i * 1.7);
    const geo = new THREE.CylinderGeometry(0.004, 0.011, L, 6); geo.translate(0, L / 2, 0);
    add(geo, i % 2 ? twig : twig2, V(Math.sin(a) * 0.02, 0.09, Math.sin(b) * 0.02), new THREE.Euler(b, 0, -a), 0.005);
    if (i % 3 === 1) { const sg = new THREE.CylinderGeometry(0.003, 0.006, 0.14, 5); sg.translate(0, 0.07, 0); add(sg, twig2, V(Math.sin(-a) * L * 0.55 + Math.sin(a) * 0.02, 0.09 + Math.cos(a) * L * 0.55, 0), new THREE.Euler(0, 0, -a + (i % 2 ? 0.5 : -0.5)), 0.004); } }
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};
/** motion lines + a little dust puff at the impact (camera-facing card, drawn on a canvas) */
export const fxCard = () => {
  const mk = (draw: (g: CanvasRenderingContext2D) => void) => { const c = document.createElement("canvas"); c.width = 512; c.height = 512; draw(c.getContext("2d")!); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const lines = mk((g) => { g.lineCap = "round"; for (let i = 0; i < 3; i++) { g.strokeStyle = "#1a1a1a"; g.lineWidth = 16; g.beginPath(); g.arc(470, 40, 250 + i * 70, Math.PI * 0.55, Math.PI * 0.9); g.stroke(); g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.stroke(); } });
  const puff = mk((g) => { for (const [x, y, r] of [[256, 270, 70], [180, 300, 52], [330, 300, 56], [220, 220, 48], [300, 225, 44], [256, 330, 46]]) { g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(x, y, r + 7, 0, 7); g.fill(); }
    for (const [x, y, r] of [[256, 270, 70], [180, 300, 52], [330, 300, 56], [220, 220, 48], [300, 225, 44], [256, 330, 46]]) { g.fillStyle = "#e8dcc4"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });
  const m = (t: THREE.Texture) => new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, depthTest: false }));
  const L = m(lines), P = m(puff); L.layers.set(NOINK); P.layers.set(NOINK); L.renderOrder = 5; P.renderOrder = 6; return { L, P };
};

/** a rolled parchment with a red wax seal + ribbon (held between hands; it faces the camera so it always reads) */
export const makeScroll = () => {
  const g = new THREE.Group(), par = new THREE.MeshStandardMaterial({ color: "#f0e2bc", roughness: 0.85 }), ink = new THREE.MeshBasicMaterial({ color: "#141414", side: THREE.BackSide });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 16), par); body.rotation.z = Math.PI / 2; g.add(body);
  const bo = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.041, 0.35, 16), ink); bo.rotation.z = Math.PI / 2; g.add(bo);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 16), new THREE.MeshStandardMaterial({ color: "#e4d2a6" })); e.rotation.z = Math.PI / 2; e.position.x = s * 0.17; g.add(e); }
  const rib = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.004), new THREE.MeshStandardMaterial({ color: "#b8282e" })); rib.position.set(0, -0.06, 0.036); g.add(rib);
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.012, 18), new THREE.MeshStandardMaterial({ color: "#c0242a", roughness: 0.4 })); seal.rotation.x = Math.PI / 2; seal.position.set(0, -0.12, 0.04); g.add(seal);
  g.traverse((o) => o.layers.set(NOINK)); return g;
};

// ---------------------------------------------------------------- strike choreography
/** rod angle a (radians from straight up, + toward screen-left = down onto the boy): raised -0.6, impact HIT_A */
export type Swing = { a: number; hit: number };   // hit = 0..1 impact flash (fx)
export const swingAt = (u: number, hits: number[], aHit: number): Swing => {
  let a = 0.2, hit = 0;
  for (const h of hits) { const k = u - h;
    if (k > -0.42 && k <= -0.1) a = lerp(0.2, -0.75, ease((k + 0.42) / 0.32));            // wind-up (lean back)
    else if (k > -0.1 && k <= 0) a = lerp(-0.75, aHit, easeOut((k + 0.1) / 0.1));          // the fast swing down
    else if (k > 0 && k <= 0.35) { a = lerp(aHit, 0.2, ease((k - 0.1) / 0.25)); hit = Math.max(hit, 1 - k / 0.3); }   // follow-through / recover
  }
  return { a: q(a, 0.02), hit: clamp(hit, 0, 1) };
};
export const rodDir = (a: number) => V(-Math.sin(a), Math.cos(a), 0);

/** the striker's grip for rod angle a, the arm swinging round the shoulder S (arm 0.5 m) */
export const gripFrom = (S: THREE.Vector3, a: number, arm = 0.5) => { const b = a * 0.72 + 0.35; return S.clone().add(V(-Math.sin(b) * arm, Math.cos(b) * arm, 0)); };
void lerp; void ease; void easeOut; void q;
