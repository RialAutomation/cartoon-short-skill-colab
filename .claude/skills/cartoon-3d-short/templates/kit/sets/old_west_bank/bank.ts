// The Bank That Got Richer - FIRST BANK OF COPPER CREEK: the wood-panelled lobby (teller cage, counter, bell, ledger,
// wall clock, oil lamps), the red-brick back wall with the big ROUND IRON VAULT DOOR, the vault room behind it (brick,
// iron-strapped shelves of gold, strongboxes, stool, a wide wooden plank floor with the HIDDEN 4-plank TRAPDOOR) and the
// lantern-lit dirt TUNNEL under it. Look = Shovel Seller / Lighthouse warm storybook glow: solid, rounded, painted textures.
// Bank-local frame: the brick vault wall is z = 0 (lobby +z, vault -z), x = across, y = up, floor y = 0.
import * as THREE from "three";
import { V, rnd, roundedBox, glow, signTex, std, mesh, lathe, Tex, makeLantern, makeSack, woodSign, pool } from "./world";
import { GOLD, makeGlints, nugget } from "./store";
import { Pen, bodyFront } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";

export const VR = 1.05, VY = 1.22;          // vault opening radius + centre height
export const LOBBY = { w: 10, d: 8.6, h: 4.2 };
export const VAULT = { w: 4.8, d: 4.6, h: 2.9 };
export const TRAP = { x0: -0.3, x1: 0.9, z0: -3.45, z1: -1.85 };   // 4 planks of 0.3 m, 1.6 m long
const PW = 0.3;

// ---------------- painted textures (bank only)
const painted = (w: number, h: number, seed: number, draw: (x: CanvasRenderingContext2D, r: () => number, w: number, h: number) => void) => {
  let s = seed * 9301 + 49297; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, r, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
export const bankTex = () => {
  const B: Tex = {};
  // warm red brick: chunky, mortar thick enough not to shimmer, colour varied per brick, soft painted highlights
  B.brick = painted(1024, 1024, 5, (x, r, w, h) => { x.fillStyle = "#cdb89a"; x.fillRect(0, 0, w, h); const rows = 14, cols = 5, bh = h / rows, bw = w / cols;
    for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const cx = i * bw + (j % 2) * bw / 2, cy = j * bh;
      const c = ["#a8503a", "#b45a40", "#9a4632", "#bc6446", "#a24c38", "#8e4230"][Math.floor(r() * 6)]; x.fillStyle = c;
      x.beginPath(); x.roundRect(cx + 6, cy + 6, bw - 12, bh - 12, 8); x.fill();
      x.fillStyle = "rgba(255,210,170,0.16)"; x.fillRect(cx + 10, cy + 9, bw - 22, 6); x.fillStyle = "rgba(60,20,10,0.22)"; x.fillRect(cx + 8, cy + bh - 16, bw - 18, 6);
      for (let k = 0; k < 6; k++) { x.fillStyle = r() > 0.5 ? "rgba(70,24,14,0.18)" : "rgba(240,190,150,0.14)"; x.beginPath(); x.arc(cx + 12 + r() * (bw - 24), cy + 12 + r() * (bh - 24), 3 + r() * 6, 0, 7); x.fill(); } } });
  // dark polished wainscot panels
  B.panel = painted(512, 512, 7, (x, r, w, h) => { x.fillStyle = "#6e4426"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const y = r() * h; x.strokeStyle = r() > 0.5 ? "rgba(60,32,16,0.3)" : "rgba(170,110,66,0.22)"; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 12; k++) x.lineTo(k / 12 * w, y + 4 * Math.sin(k * 0.9 + i)); x.stroke(); }
    for (const [px, py] of [[0.06, 0.08], [0.56, 0.08]]) { x.strokeStyle = "rgba(40,20,8,0.55)"; x.lineWidth = 10; x.strokeRect(px * w, py * h, 0.38 * w, 0.84 * h); x.strokeStyle = "rgba(200,140,90,0.3)"; x.lineWidth = 4; x.strokeRect(px * w + 9, py * h + 9, 0.38 * w - 18, 0.84 * h - 18); } });
  // upper walls: warm cream plaster with soft wallpaper stripes + small fleur dots
  B.paper = painted(512, 512, 9, (x, r, w, h) => { x.fillStyle = "#e8d4ae"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "rgba(196,150,96,0.22)" : "rgba(255,244,220,0.25)"; x.fillRect(i * w / 8, 0, w / 16, h); }
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { x.fillStyle = "rgba(150,90,50,0.35)"; x.beginPath(); x.arc((i + 0.75) * w / 8, (j + 0.5 + (i % 2) * 0.5) * h / 8, 5, 0, 7); x.fill(); }
    for (let i = 0; i < 40; i++) { x.fillStyle = "rgba(170,130,90,0.08)"; x.beginPath(); x.arc(r() * w, r() * h, 20 + r() * 60, 0, 7); x.fill(); } });
  // packed earth for the tunnel
  B.earth = painted(512, 512, 11, (x, r, w, h) => { x.fillStyle = "#7a5634"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 1600; i++) { x.fillStyle = r() > 0.5 ? "rgba(160,116,72,0.45)" : "rgba(60,38,20,0.45)"; x.beginPath(); x.arc(r() * w, r() * h, 1.5 + r() * 4, 0, 7); x.fill(); }
    for (let i = 0; i < 60; i++) { x.fillStyle = ["#8a7a68", "#a08c74", "#6a5a4a"][Math.floor(r() * 3)]; x.beginPath(); x.ellipse(r() * w, r() * h, 6 + r() * 9, 5 + r() * 6, r() * 3, 0, 7); x.fill(); } });
  // wide warm floor boards with nail heads (the vault floor: every plank its own box, so the trapdoor looks the same)
  B.board = painted(256, 1024, 13, (x, r, w, h) => { x.fillStyle = "#a87850"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const px = r() * w; x.strokeStyle = r() > 0.5 ? "rgba(96,58,30,0.3)" : "rgba(214,168,118,0.25)"; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(px, 0); for (let k = 1; k <= 20; k++) x.lineTo(px + 3 * Math.sin(k * 0.7 + i), k / 20 * h); x.stroke(); }
    for (let i = 0; i < 4; i++) { const cy = r() * h; x.fillStyle = "rgba(90,52,26,0.35)"; x.beginPath(); x.ellipse(r() * w, cy, 10, 18, 0, 0, 7); x.fill(); }
    for (const y of [0.04, 0.96]) for (const px of [0.25, 0.75]) { x.fillStyle = "#3a2a1e"; x.beginPath(); x.arc(px * w, y * h, 5, 0, 7); x.fill(); x.fillStyle = "rgba(255,230,190,0.4)"; x.beginPath(); x.arc(px * w - 1.5, y * h - 1.5, 2, 0, 7); x.fill(); } });
  return B;
};

// ---------------- gold props (warm glow + glints by day too, never blown-out)
/** a gold bar: a rounded trapezoid ingot (~0.24 x 0.1 x 0.07 m) */
let BARG: THREE.BufferGeometry | null = null;
export const barGeo = () => { if (BARG) return BARG; const g = roundedBox(0.24, 0.07, 0.105, 0.012, 2); const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 0.84); p.setZ(i, p.getZ(i) * 0.78); } g.computeVertexNormals(); return (BARG = g); };
let BARM: THREE.MeshStandardMaterial | null = null;
export const barMat = () => BARM ?? (BARM = (() => { const m = GOLD(); m.metalness = 0.4; m.roughness = 0.34; m.emissiveIntensity = 0.5; return m; })());
export const makeBar = () => mesh(barGeo(), barMat());
/** a pyramid stack of bars (n on the bottom row) */
export const makeBarStack = (n: number, rows: number, seed = 1) => { const g = new THREE.Group();
  for (let r = 0; r < rows; r++) for (let i = 0; i < n - r; i++) { const b = makeBar(); b.position.set((i - (n - r - 1) / 2) * 0.25, 0.035 + r * 0.072, (rnd(seed + r * 9 + i) - 0.5) * 0.02); b.rotation.y = (rnd(seed + i * 3 + r) - 0.5) * 0.06; g.add(b); }
  return g; };
let COINT: THREE.Texture | null = null;
const coinTex = () => COINT ?? (COINT = signTex(128, 128, (x, w, h) => { const g = x.createRadialGradient(w * 0.4, h * 0.4, 4, w / 2, h / 2, w / 2); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.7, "#f2c040"); g.addColorStop(1, "#c88a20"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = "rgba(140,90,20,0.8)"; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, w * 0.38, 0, 7); x.stroke(); x.fillStyle = "rgba(150,96,24,0.75)"; x.font = "bold 56px serif"; x.textAlign = "center"; x.fillText("$", w / 2, h / 2 + 20); }));
let COINM: THREE.MeshStandardMaterial[] | null = null;
export const coinMats = () => COINM ?? (COINM = (() => { const side = std({ color: "#e8b440", metalness: 0.4, roughness: 0.35, emissive: "#b07818", emissiveIntensity: 0.55 });
  const face = std({ map: coinTex(), metalness: 0.35, roughness: 0.32, emissive: "#c88a20", emissiveMap: coinTex(), emissiveIntensity: 0.5 }); return [side, face, face]; })());
let COING: THREE.BufferGeometry | null = null;
export const coinGeo = () => COING ?? (COING = new THREE.CylinderGeometry(0.032, 0.032, 0.007, 20));
/** a short stack of coins */
export const makeCoinStack = (n: number, seed = 1) => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const c = new THREE.Mesh(coinGeo(), coinMats()); c.castShadow = true; c.position.set((rnd(seed + i) - 0.5) * 0.006, 0.0035 + i * 0.0072, (rnd(seed + i * 3) - 0.5) * 0.006); g.add(c); } return g; };
/** a heap of loose coins + bars (r = radius) with glints and a soft warm halo */
export const makeGoldHeap = (r: number, seed: number, bars = 6) => { const g = new THREE.Group();
  const core = mesh(lathe([[0, 0], [r, 0], [r * 0.75, r * 0.22], [r * 0.4, r * 0.42], [0, r * 0.5]], 24), std({ color: "#d8a030", emissive: "#a06a10", emissiveIntensity: 0.5, roughness: 0.5, metalness: 0.2 }), false); g.add(core);
  for (let i = 0; i < 90; i++) { const a = rnd(seed + i) * 6.28, rr = Math.sqrt(rnd(seed + i * 3)) * r; const y = r * 0.5 * Math.max(0, 1 - Math.pow(rr / r, 1.5));
    const c = new THREE.Mesh(coinGeo(), coinMats()); c.position.set(Math.cos(a) * rr, y + 0.004, Math.sin(a) * rr); c.rotation.set((rnd(i + 7) - 0.5) * 1.2, rnd(i) * 3, (rnd(i + 9) - 0.5) * 1.2); c.scale.setScalar(1.2); g.add(c); }
  for (let i = 0; i < bars; i++) { const a = rnd(seed + i * 17) * 6.28, rr = rnd(seed + i * 19) * r * 0.7; const b = makeBar(); b.position.set(Math.cos(a) * rr, r * 0.5 * (1 - rr / r) + 0.02, Math.sin(a) * rr); b.rotation.set((rnd(i + 3) - 0.5) * 0.6, a, (rnd(i + 5) - 0.5) * 0.5); g.add(b); }
  const gl = makeGlints(14, V(r * 1.8, r * 0.6, r * 1.8), r * 0.16, seed, V(0, r * 0.3, 0)); g.add(gl.g);
  const halo = glow("#ffbe50", r * 3.2, 0.28); halo.position.y = r * 0.3; g.add(halo);
  return { g, gl, halo }; };
/** a burlap SACK of gold: a fat soft body, gathered neck with a rope tie, a ruffled open top with gold showing (label = stencil) */
export const makeGoldSack = (T: Tex, s = 1, label = "$", open = true) => { const g = new THREE.Group();
  const prof: [number, number][] = [[0, 0], [0.2, 0.0], [0.27, 0.05], [0.3, 0.16], [0.29, 0.3], [0.24, 0.4], [0.14, 0.47], [0.09, 0.5], [0.1, 0.53], [0.15, 0.6], [0.17, 0.64]];
  const geo = lathe(prof, 28); const p = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x); const k = 1 + 0.06 * Math.sin(a * 5 + y * 9) * Math.min(1, y * 4) + (y > 0.55 ? 0.12 * Math.sin(a * 9) : 0); p.setXYZ(i, x * k, y + (y > 0.55 ? 0.03 * Math.sin(a * 7) : 0), z * k * 0.9); }
  geo.computeVertexNormals();
  const bm = std({ map: T.burlap, color: "#f0dcb4", side: THREE.DoubleSide }); const body = mesh(geo, bm); g.add(body);
  const tie = mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 18), std({ color: "#7a5a32" })); tie.rotation.x = Math.PI / 2; tie.position.y = 0.515; g.add(tie);
  if (open) { const gold = mesh(new THREE.SphereGeometry(0.13, 14, 8, 0, 6.29, 0, 1.2), barMat(), false); gold.position.y = 0.56; gold.scale.y = 0.45; g.add(gold);
    for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(coinGeo(), coinMats()); c.position.set((rnd(i) - 0.5) * 0.14, 0.6 + rnd(i + 3) * 0.02, (rnd(i + 5) - 0.5) * 0.12); c.rotation.set(rnd(i) - 0.5, i, rnd(i + 1) - 0.5); g.add(c); }
    const h = glow("#ffbe58", 0.45, 0.4); h.position.y = 0.6; g.add(h); }
  if (label) { const lt = signTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "rgba(80,44,22,0.85)"; x.font = label.length > 2 ? "bold 44px Rye, serif" : "bold 150px serif"; x.textAlign = "center"; x.textBaseline = "middle";
      const lines = label.split("\n"); lines.forEach((l, k) => x.fillText(l, w / 2, h / 2 + (k - (lines.length - 1) / 2) * 52)); });
    const l = mesh(new THREE.CylinderGeometry(0.302, 0.302, 0.26, 24, 1, true, -0.75, 1.5), new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }), false); l.position.y = 0.2; l.rotation.y = Math.PI / 2 - 0.0; g.add(l); }
  g.scale.setScalar(s); return g; };
export const makeCoinBag = (T: Tex, s = 1, label = "$") => makeGoldSack(T, s * 0.85, label, false);

// ---------------- the round vault door (hinged on its right edge; open = swing toward +z)
const iron = () => std({ color: "#55595a", metalness: 0.3, roughness: 0.55 });
const ironDk = () => std({ color: "#3a3c3e", metalness: 0.25, roughness: 0.6 });
const brass = () => std({ color: "#c8964a", metalness: 0.45, roughness: 0.38, emissive: "#5a3a10", emissiveIntensity: 0.25 });
export const makeVaultDoor = () => {
  const hinge = new THREE.Group(); hinge.position.set(VR + 0.12, VY, 0.2);
  const door = new THREE.Group(); door.position.set(-(VR + 0.12), 0, 0); hinge.add(door);
  const R = VR + 0.04, D = 0.34;
  const body = mesh(new THREE.CylinderGeometry(R, R, D, 48), iron()); body.rotation.x = Math.PI / 2; door.add(body);
  // stepped face: a raised plate + rings
  const plate = mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.9, 0.06, 48), std({ color: "#626868", metalness: 0.3, roughness: 0.5 })); plate.rotation.x = Math.PI / 2; plate.position.z = D / 2 + 0.03; door.add(plate);
  for (const rr of [R * 0.97, R * 0.72]) { const ring = mesh(new THREE.TorusGeometry(rr, 0.022, 8, 64), ironDk()); ring.position.z = D / 2 + (rr > R * 0.9 ? 0.0 : 0.065); door.add(ring); }
  // rivets round the rim
  for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; const rv = mesh(new THREE.SphereGeometry(0.026, 10, 8), ironDk()); rv.position.set(Math.cos(a) * R * 0.93, Math.sin(a) * R * 0.93, D / 2 + 0.01); rv.scale.z = 0.6; door.add(rv); }
  // the spoked wheel (spins)
  const wheel = new THREE.Group(); wheel.position.set(0, -0.05, D / 2 + 0.2); door.add(wheel);
  const br = brass();
  const hub = mesh(lathe([[0, 0], [0.09, 0], [0.1, 0.06], [0.07, 0.12], [0, 0.13]], 20), br); hub.rotation.x = Math.PI / 2; hub.position.z = -0.1; wheel.add(hub);
  const rim = mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 48), br); wheel.add(rim);
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const sp = mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.42, 10), br); sp.position.set(Math.cos(a) * 0.21, Math.sin(a) * 0.21, -0.02); sp.rotation.z = a - Math.PI / 2; wheel.add(sp);
    const kn = mesh(new THREE.SphereGeometry(0.05, 12, 10), br); kn.position.set(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0); wheel.add(kn);
    const st = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.1, 8), br); st.position.set(Math.cos(a) * 0.46, Math.sin(a) * 0.46, 0); st.rotation.z = a - Math.PI / 2; wheel.add(st); }
  const axle = mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.2, 12), ironDk()); axle.rotation.x = Math.PI / 2; axle.position.z = D / 2 + 0.1; axle.position.y = -0.05; door.add(axle);
  // the brass combination dial (upper left) with tick marks
  const dialT = signTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(w * 0.4, h * 0.4, 10, w / 2, h / 2, w / 2); g.addColorStop(0, "#f2d08a"); g.addColorStop(1, "#b07a34"); x.fillStyle = g; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill();
    x.strokeStyle = "#3a2410"; for (let i = 0; i < 50; i++) { const a = i / 50 * 6.283; x.lineWidth = i % 5 ? 2 : 4; x.beginPath(); x.moveTo(w / 2 + Math.cos(a) * w * 0.47, h / 2 + Math.sin(a) * h * 0.47); x.lineTo(w / 2 + Math.cos(a) * w * (i % 5 ? 0.41 : 0.36), h / 2 + Math.sin(a) * h * (i % 5 ? 0.41 : 0.36)); x.stroke(); }
    x.fillStyle = "#3a2410"; x.font = "bold 30px serif"; x.textAlign = "center"; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - Math.PI / 2; x.fillText(String(i * 10), w / 2 + Math.cos(a) * w * 0.27, h / 2 + Math.sin(a) * h * 0.27 + 10); } });
  const dial = new THREE.Group(); dial.position.set(-0.52, 0.5, D / 2 + 0.07); door.add(dial);
  const dBase = mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.04, 32), br); dBase.rotation.x = Math.PI / 2; dial.add(dBase);
  const dFace = mesh(new THREE.CircleGeometry(0.15, 40), std({ map: dialT, roughness: 0.4, metalness: 0.3, emissive: "#3a2408", emissiveIntensity: 0.2 }), false); dFace.position.z = 0.022; dial.add(dFace);
  const dKnob = mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.07, 16), br); dKnob.rotation.x = Math.PI / 2; dKnob.position.z = 0.05; dial.add(dKnob);
  // nameplate
  const npT = woodSign(["COPPER CREEK", "BANK"], { w: 0.7, h: 0.16, bg: "#d8a858", fg: "#3a2410", edge: "#8a5a20" });
  const np = mesh(new THREE.PlaneGeometry(0.62, 0.15), std({ map: npT, metalness: 0.3, roughness: 0.4, emissive: "#3a2408", emissiveIntensity: 0.2 }), false); np.position.set(0, 0.68, D / 2 + 0.065); door.add(np);
  // locking bolts round the door edge (stick out past the door when locked; seen from the side when open)
  const bolts: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.31; const b = mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.22, 14), std({ color: "#9a9c98", metalness: 0.45, roughness: 0.35 })); b.position.set(Math.cos(a) * (R + 0.04), Math.sin(a) * (R + 0.04), -0.02); b.rotation.z = a - Math.PI / 2; door.add(b); bolts.push(b); }
  // back face of the door (inside the vault): bolt mechanism bars
  for (const y of [-0.35, 0, 0.35]) { const bar = mesh(roundedBox(1.6, 0.07, 0.05, 0.02, 2), ironDk()); bar.position.set(0, y, -D / 2 - 0.03); door.add(bar); }
  // two heavy hinges on the right edge
  for (const y of [0.55, -0.55]) { const k = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.34, 16), ironDk()); k.position.set(VR + 0.12, y, 0); door.add(k);
    const arm = mesh(roundedBox(0.42, 0.16, 0.12, 0.03, 2), ironDk()); arm.position.set(VR - 0.06, y, D / 2 - 0.04); door.add(arm); }
  // bolts slide OUT (k = 1, locked) / IN (k = 0, open) along their own radial direction
  const setBolts = (k: number) => bolts.forEach((b, i) => { const a = i / 10 * Math.PI * 2 + 0.31, r = R + 0.04 - 0.14 * (1 - k); b.position.set(Math.cos(a) * r, Math.sin(a) * r, -0.02); });
  setBolts(0);
  return { hinge, door, wheel, dial, bolts, setBolts };
};

// ---------------- the whole bank
export const makeBank = (T: Tex, B: Tex) => {
  const g = new THREE.Group(); const L = LOBBY, VA = VAULT;
  const lights: THREE.Light[] = [];
  // ======== LOBBY
  const floorT = T.planks.clone(); floorT.needsUpdate = true; floorT.repeat.set(3.5, 3); floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping;
  const lf = mesh(new THREE.PlaneGeometry(L.w, L.d), std({ map: floorT, color: "#d8a878" }), false); lf.rotation.x = -Math.PI / 2; lf.position.set(0, 0, L.d / 2); g.add(lf);
  // a patterned runner rug from the door to the vault
  const rugT = signTex(256, 1024, (x, w, h) => { x.fillStyle = "#8a2a24"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d8a050"; x.lineWidth = 10; x.strokeRect(14, 14, w - 28, h - 28); x.strokeStyle = "#2e3a5a"; x.lineWidth = 8; x.strokeRect(34, 34, w - 68, h - 68);
    for (let i = 0; i < 8; i++) { const cy = 90 + i * 120; x.fillStyle = "#d8a050"; x.beginPath(); x.moveTo(w / 2, cy - 40); x.lineTo(w / 2 + 40, cy); x.lineTo(w / 2, cy + 40); x.lineTo(w / 2 - 40, cy); x.fill(); x.fillStyle = "#2e3a5a"; x.beginPath(); x.arc(w / 2, cy, 14, 0, 7); x.fill(); } });
  const rug = mesh(new THREE.PlaneGeometry(1.5, 5.2), std({ map: rugT, roughness: 1 }), false); rug.rotation.x = -Math.PI / 2; rug.position.set(0.0, 0.006, 4.4); g.add(rug);
  // walls: dark wainscot to 1.1 m + cream wallpaper above, crown moulding
  const wall = (w: number, x: number, z: number, ry: number) => { const wg = new THREE.Group(); wg.position.set(x, 0, z); wg.rotation.y = ry; g.add(wg);
    const pt = B.panel.clone(); pt.needsUpdate = true; pt.repeat.set(w / 1.2, 1); const wp = mesh(new THREE.PlaneGeometry(w, 1.1), std({ map: pt }), false); wp.position.y = 0.55; wg.add(wp);
    const ut = B.paper.clone(); ut.needsUpdate = true; ut.repeat.set(w / 2, (L.h - 1.1) / 2); const up = mesh(new THREE.PlaneGeometry(w, L.h - 1.1), std({ map: ut }), false); up.position.y = 1.1 + (L.h - 1.1) / 2; wg.add(up);
    const rail = mesh(roundedBox(w, 0.08, 0.06, 0.02, 2), std({ map: T.wood, color: "#6a4024" })); rail.position.set(0, 1.12, 0.03); wg.add(rail);
    const crown = mesh(roundedBox(w, 0.16, 0.12, 0.03, 2), std({ map: T.wood, color: "#7a4a2a" })); crown.position.set(0, L.h - 0.08, 0.06); wg.add(crown);
    const base = mesh(roundedBox(w, 0.14, 0.05, 0.015, 2), std({ map: T.wood, color: "#4a2a16" })); base.position.set(0, 0.07, 0.03); wg.add(base); return wg; };
  wall(L.d, -L.w / 2, L.d / 2, Math.PI / 2); wall(L.d, L.w / 2, L.d / 2, -Math.PI / 2);
  // ceiling: pressed-tin look in warm cream + beams
  const ceil = mesh(new THREE.PlaneGeometry(L.w, L.d + VA.d), std({ color: "#d8c49a" }), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, L.h, (L.d - VA.d) / 2); g.add(ceil);
  for (let i = 0; i < 4; i++) { const b = mesh(roundedBox(L.w, 0.2, 0.22, 0.04, 2), std({ map: T.wood, color: "#6a4428" })); b.position.set(0, L.h - 0.1, 1.2 + i * 2.2); g.add(b); }
  // FRONT WALL (z = L.d) with two tall windows + the door (sunlight comes through them: real shadow-cast shafts)
  { const s = new THREE.Shape(); s.moveTo(-L.w / 2, 0); s.lineTo(L.w / 2, 0); s.lineTo(L.w / 2, L.h); s.lineTo(-L.w / 2, L.h); s.closePath();
    const hole = (x0: number, y0: number, x1: number, y1: number) => { const p = new THREE.Path(); p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, y1); p.lineTo(x0, y1); p.closePath(); s.holes.push(p); };
    hole(-3.6, 0.9, -1.6, 3.4); hole(1.6, 0.9, 3.6, 3.4); hole(-0.6, 0, 0.6, 2.6);
    const geo = new THREE.ShapeGeometry(s); const uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2, uv.getY(i) / 2);
    const fw = mesh(geo, std({ map: B.paper, side: THREE.DoubleSide })); fw.position.z = L.d; g.add(fw);
    const thick = mesh(new THREE.BoxGeometry(L.w, L.h, 0.2), std({ color: "#8a6a4a" })); thick.position.set(0, L.h / 2, L.d + 0.12); thick.visible = false; g.add(thick);
    const fr = std({ map: T.wood, color: "#5a3a22" });
    for (const cx of [-2.6, 2.6]) { for (const [w, h, x, y] of [[2.1, 0.12, 0, 0.9], [2.1, 0.12, 0, 3.4], [0.12, 2.6, -1.0, 2.15], [0.12, 2.6, 1.0, 2.15], [0.06, 2.5, 0, 2.15], [2.0, 0.06, 0, 1.7], [2.0, 0.06, 0, 2.55]] as number[][]) { const b = mesh(roundedBox(w, h, 0.12, 0.02, 2), fr); b.position.set(cx + x, y, L.d - 0.02); g.add(b); }
      const sill = mesh(roundedBox(2.3, 0.07, 0.3, 0.02, 2), fr); sill.position.set(cx, 0.86, L.d - 0.12); g.add(sill); }
    // outside: a bright morning street seen through the glass (painted backdrop, lit by day)
    const out = signTex(1024, 512, (x, w, h) => { const sk = x.createLinearGradient(0, 0, 0, h * 0.6); sk.addColorStop(0, "#8ec0e8"); sk.addColorStop(1, "#f4e2b8"); x.fillStyle = sk; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 6; i++) { x.fillStyle = ["#d8b48a", "#c89a6a", "#e2c69a", "#b88a62"][i % 4]; const bx = i * w / 6 + 10; x.fillRect(bx, h * 0.3 + (i % 2) * 20, w / 6 - 20, h * 0.5); x.fillStyle = "#5a3a22"; x.fillRect(bx + 30, h * 0.5, 50, 70); x.fillRect(bx + w / 12, h * 0.5, 50, 70); }
      x.fillStyle = "#d2a66c"; x.fillRect(0, h * 0.78, w, h * 0.22); });
    const ob = mesh(new THREE.PlaneGeometry(14, 7), new THREE.MeshBasicMaterial({ map: out, toneMapped: false, color: "#d8d0c0" }), false); ob.position.set(0, 2.4, L.d + 3.0); ob.rotation.y = Math.PI; ob.scale.x = -1; g.add(ob);
    // the front door (shut)
    const dr = mesh(roundedBox(1.18, 2.58, 0.07, 0.02, 2), std({ map: T.wood, color: "#7a4a2a" })); dr.position.set(0, 1.29, L.d - 0.02); g.add(dr);
    const dgl = mesh(new THREE.PlaneGeometry(0.8, 0.9), std({ color: "#cfe0e6", roughness: 0.15, transparent: true, opacity: 0.35 }), false); dgl.position.set(0, 1.85, L.d - 0.06); g.add(dgl); }
  // ======== BACK WALL: red brick with the round vault opening + a heavy iron frame ring
  { const s = new THREE.Shape(); s.moveTo(-L.w / 2, 0); s.lineTo(L.w / 2, 0); s.lineTo(L.w / 2, L.h); s.lineTo(-L.w / 2, L.h); s.closePath();
    const p = new THREE.Path(); p.absarc(0, VY, VR, 0, Math.PI * 2, true); s.holes.push(p);
    const geo = new THREE.ShapeGeometry(s, 48); const uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.4, uv.getY(i) / 2.4);
    const bw = mesh(geo, std({ map: B.brick, color: "#ffffff" })); bw.position.z = 0.2; g.add(bw);
    // the wall's thickness round the opening (a short iron sleeve) + the frame ring
    const sleeve = mesh(new THREE.CylinderGeometry(VR, VR, 0.6, 48, 1, true), std({ color: "#4a4e50", metalness: 0.25, roughness: 0.6, side: THREE.BackSide })); sleeve.rotation.x = Math.PI / 2; sleeve.position.set(0, VY, -0.1); g.add(sleeve);
    const ring = mesh(new THREE.TorusGeometry(VR + 0.1, 0.12, 14, 64), std({ color: "#4e5254", metalness: 0.3, roughness: 0.5 })); ring.position.set(0, VY, 0.24); g.add(ring);
    for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; const rv = mesh(new THREE.SphereGeometry(0.035, 10, 8), std({ color: "#3a3c3e", metalness: 0.3, roughness: 0.5 })); rv.position.set(Math.cos(a) * (VR + 0.1), VY + Math.sin(a) * (VR + 0.1), 0.35); g.add(rv); }
    // brick wall thickness at the top (between lobby ceiling and vault ceiling)
    const cap = mesh(new THREE.BoxGeometry(L.w, 0.4, 0.4), std({ map: B.brick })); cap.position.set(0, L.h - 0.2, 0); cap.visible = false; g.add(cap); }
  const vd = makeVaultDoor(); g.add(vd.hinge);
  // ======== TELLER CAGE + COUNTER (left side), wall clock, oil lamps, desk + chairs (right side)
  const counterG = new THREE.Group(); g.add(counterG);
  { const cm = std({ map: T.planks, color: "#b07848" }); const c = mesh(roundedBox(0.75, 1.08, 4.6, 0.04, 3), cm); c.position.set(-3.2, 0.54, 4.2); counterG.add(c);
    const top = mesh(roundedBox(0.9, 0.08, 4.8, 0.03, 3), std({ map: T.wood, color: "#6a3e22", roughness: 0.55 })); top.position.set(-3.2, 1.12, 4.2); counterG.add(top);
    for (let i = 0; i < 4; i++) { const pn = mesh(roundedBox(0.04, 0.7, 0.9, 0.02, 2), std({ map: B.panel, color: "#ffffff" })); pn.position.set(-2.81, 0.56, 2.6 + i * 1.08); counterG.add(pn); }
    // brass teller bars above the counter
    const br = brass();
    const rails = [1.85, 2.5]; for (const y of rails) { const r = mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.6, 10), br); r.rotation.x = Math.PI / 2; r.position.set(-3.0, y, 4.2); counterG.add(r); }
    for (let i = 0; i < 26; i++) { const z = 2.0 + i * 0.176; if (Math.abs(z - 4.2) < 0.3) continue; const b = mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.3, 8), br); b.position.set(-3.0, 1.81, z); counterG.add(b); }
    const arch = mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 20, Math.PI), br); arch.position.set(-3.0, 1.55, 4.2); arch.rotation.y = Math.PI / 2; counterG.add(arch);
    const sign = mesh(new THREE.PlaneGeometry(0.7, 0.18), std({ map: woodSign(["TELLER"], { w: 0.7, h: 0.18, bg: "#2e4a3a", fg: "#f2d890" }) }), false); sign.position.set(-2.96, 2.25, 4.2); sign.rotation.y = Math.PI / 2; counterG.add(sign);
    // brass bell + an open ledger on the counter
    const bell = new THREE.Group(); const bb = mesh(lathe([[0, 0], [0.07, 0], [0.07, 0.01], [0.06, 0.04], [0.035, 0.07], [0, 0.08]], 18), br); bell.add(bb); const bk = mesh(new THREE.SphereGeometry(0.012, 8, 6), br); bk.position.y = 0.09; bell.add(bk); bell.position.set(-2.95, 1.16, 3.4); counterG.add(bell);
    const ledT = signTex(512, 360, (x, w, h) => { x.fillStyle = "#f4ead2"; x.fillRect(0, 0, w, h); x.fillStyle = "#c8b898"; x.fillRect(w / 2 - 3, 0, 6, h); x.strokeStyle = "rgba(90,120,170,0.45)"; x.lineWidth = 2; for (let y = 50; y < h; y += 26) { x.beginPath(); x.moveTo(12, y); x.lineTo(w - 12, y); x.stroke(); }
      x.fillStyle = "#3a2a1a"; x.font = "22px serif"; for (let y = 72; y < h - 20; y += 26) { x.fillText("~~~~~~~ ~~~", 20, y); x.fillText("~~ ~~~~~", w / 2 + 20, y); } });
    const led = mesh(new THREE.PlaneGeometry(0.5, 0.35), std({ map: ledT, roughness: 0.9 }), false); led.rotation.x = -Math.PI / 2; led.rotation.z = 0.2; led.position.set(-3.25, 1.17, 3.0); counterG.add(led);
    const ledB = mesh(roundedBox(0.52, 0.025, 0.37, 0.01, 2), std({ color: "#5a2a1a" })); ledB.position.set(-3.25, 1.155, 3.0); ledB.rotation.y = -0.2; counterG.add(ledB); }
  // wall clock (back wall, left of the vault)
  const clock = new THREE.Group(); clock.position.set(-2.9, 2.6, 0.24); g.add(clock);
  { const case_ = mesh(roundedBox(0.62, 1.2, 0.16, 0.06, 3), std({ map: T.wood, color: "#7a4a28" })); case_.position.y = -0.2; clock.add(case_);
    const fT = signTex(256, 256, (x, w, h) => { x.fillStyle = "#f6ecd4"; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.fill(); x.strokeStyle = "#3a2410"; x.lineWidth = 6; x.stroke();
      x.fillStyle = "#3a2410"; x.font = "bold 30px serif"; x.textAlign = "center"; const N = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"]; N.forEach((n, i) => { const a = i / 12 * 6.283 - Math.PI / 2; x.fillText(n, w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * h * 0.36 + 10); }); });
    const face = mesh(new THREE.CircleGeometry(0.24, 40), std({ map: fT, roughness: 0.6 }), false); face.position.set(0, 0.06, 0.085); clock.add(face);
    const bez = mesh(new THREE.TorusGeometry(0.245, 0.025, 8, 40), brass()); bez.position.set(0, 0.06, 0.09); clock.add(bez);
    const hm = std({ color: "#1e1610" }); const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.set(0, 0.06, 0.1); mh.position.set(0, 0.06, 0.105); clock.add(hh, mh);
    const h1 = mesh(new THREE.BoxGeometry(0.022, 0.13, 0.008), hm); h1.position.y = 0.055; hh.add(h1); const m1 = mesh(new THREE.BoxGeometry(0.016, 0.19, 0.008), hm); m1.position.y = 0.085; mh.add(m1);
    const pend = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.012, 20), brass()); pend.rotation.x = Math.PI / 2; pend.position.set(0, -0.55, 0.09); clock.add(pend);
    clock.userData = { hh, mh, pend }; }
  // oil lamps on the side walls (OFF by day)
  const lampsG: THREE.Object3D[] = [];
  for (const [x, z, ry] of [[-L.w / 2 + 0.2, 1.6, Math.PI / 2], [L.w / 2 - 0.2, 1.6, -Math.PI / 2], [L.w / 2 - 0.2, 5.6, -Math.PI / 2], [-1.9, 0.32, 0], [1.9, 0.32, 0]] as number[][]) {
    const l = makeLantern(0.9); l.position.set(x, 2.35, z); l.rotation.y = ry; g.add(l); lampsG.push(l);
    const br2 = mesh(roundedBox(0.06, 0.06, 0.3, 0.015, 2), std({ color: "#2a2420" })); br2.position.set(x, 2.95, z); br2.rotation.y = ry; g.add(br2); }
  // right side: a banker's desk with a green lamp, chairs, a potted fern, a tall cabinet
  { const dk = std({ map: T.wood, color: "#8a5432" }); const desk = mesh(roundedBox(1.6, 0.78, 0.8, 0.04, 3), dk); desk.position.set(3.2, 0.39, 5.8); g.add(desk);
    const dt = mesh(roundedBox(1.7, 0.06, 0.9, 0.02, 2), std({ color: "#2e5a3e", roughness: 0.8 })); dt.position.set(3.2, 0.81, 5.8); g.add(dt);
    const cab = mesh(roundedBox(1.0, 2.2, 0.5, 0.04, 3), dk); cab.position.set(4.6, 1.1, 1.2); g.add(cab);
    for (let i = 0; i < 4; i++) { const dr = mesh(roundedBox(0.86, 0.42, 0.04, 0.015, 2), std({ map: T.wood, color: "#a06a40" })); dr.position.set(4.6, 0.3 + i * 0.5, 1.47); g.add(dr); const k = mesh(new THREE.SphereGeometry(0.03, 8, 6), brass()); k.position.set(4.6, 0.3 + i * 0.5, 1.5); g.add(k); }
    const pot = mesh(lathe([[0, 0], [0.2, 0], [0.24, 0.35], [0, 0.35]], 18), std({ color: "#b0603a" })); pot.position.set(4.5, 0, 7.9); g.add(pot);
    for (let i = 0; i < 14; i++) { const lf2 = mesh(new THREE.SphereGeometry(0.16, 8, 6), std({ color: ["#4a7a3a", "#5a8a42", "#3e6a32"][i % 3] })); lf2.scale.set(0.5, 1.6, 0.25); const a = i / 14 * 6.28; lf2.position.set(4.5 + Math.cos(a) * 0.2, 0.6 + rnd(i) * 0.2, 7.9 + Math.sin(a) * 0.2); lf2.rotation.set(Math.sin(a) * 0.7, a, -Math.cos(a) * 0.7); g.add(lf2); }
    for (const [x, z] of [[2.6, 6.8], [3.8, 6.8]]) { const ch = new THREE.Group(); const seat = mesh(roundedBox(0.48, 0.06, 0.46, 0.02, 2), dk); seat.position.y = 0.47; ch.add(seat); const bk = mesh(roundedBox(0.46, 0.55, 0.05, 0.02, 2), dk); bk.position.set(0, 0.76, 0.2); ch.add(bk);
      for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const lg = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.47, 6), dk); lg.position.set(lx, 0.235, lz); ch.add(lg); } ch.position.set(x, 0, z); g.add(ch); }
    const sign = mesh(new THREE.PlaneGeometry(2.4, 0.5), std({ map: woodSign(["FIRST BANK", "OF COPPER CREEK"], { w: 2.4, h: 0.5, bg: "#2e4a3a", fg: "#f2d890" }) }), false); sign.position.set(0, 3.45, 0.22); g.add(sign); }

  // ======== THE VAULT ROOM (z from 0 to -VA.d)
  const vault = new THREE.Group(); g.add(vault);
  const brickM = (rx: number, ry: number) => { const t = B.brick.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return std({ map: t }); };
  { const back = mesh(new THREE.PlaneGeometry(VA.w, VA.h), brickM(VA.w / 2.4, VA.h / 2.4), false); back.position.set(0, VA.h / 2, -VA.d); vault.add(back);
    for (const sd of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(VA.d, VA.h), brickM(VA.d / 2.4, VA.h / 2.4), false); w.rotation.y = -sd * Math.PI / 2; w.position.set(sd * VA.w / 2, VA.h / 2, -VA.d / 2); vault.add(w); }
    // the inside of the front (vault) wall, facing -z, with the round hole
    const s = new THREE.Shape(); s.moveTo(-VA.w / 2, 0); s.lineTo(VA.w / 2, 0); s.lineTo(VA.w / 2, VA.h); s.lineTo(-VA.w / 2, VA.h); s.closePath(); const p = new THREE.Path(); p.absarc(0, VY, VR, 0, Math.PI * 2, true); s.holes.push(p);
    const geo = new THREE.ShapeGeometry(s, 48); const uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / 2.4, uv.getY(i) / 2.4);
    const fw = mesh(geo, std({ map: B.brick, side: THREE.DoubleSide })); fw.position.z = -0.4; vault.add(fw);
    const vc = mesh(new THREE.PlaneGeometry(VA.w, VA.d), std({ map: T.planks, color: "#7a5434" }), false); vc.rotation.x = Math.PI / 2; vc.position.set(0, VA.h, -VA.d / 2); vault.add(vc);
    for (let i = 0; i < 3; i++) { const b = mesh(roundedBox(VA.w, 0.2, 0.2, 0.04, 2), std({ map: T.wood, color: "#5a3a22" })); b.position.set(0, VA.h - 0.1, -0.9 - i * 1.4); vault.add(b); } }
  // the PLANK FLOOR: every plank its own box (0.3 m wide, running front-to-back); the 4 trapdoor planks are the same boards
  const boardM = (seed: number) => { const t = B.board.clone(); t.needsUpdate = true; t.offset.set(rnd(seed), rnd(seed * 3)); t.repeat.set(1, 1.6); return std({ map: t, color: ["#e8c8a0", "#dcb890", "#f0d0a8", "#d4ae86"][seed % 4] }); };
  const fz0 = -0.4, fz1 = -VA.d, PT = 0.06;
  const nP = Math.round(VA.w / PW);
  for (let i = 0; i < nP; i++) { const x = -VA.w / 2 + PW / 2 + i * PW; const inTrap = x > TRAP.x0 + 0.01 && x < TRAP.x1 - 0.01; const m = boardM(i);
    const seg = (z0: number, z1: number) => { if (z0 - z1 < 0.02) return; const b = mesh(roundedBox(PW - 0.012, PT, z0 - z1, 0.008, 1), m); b.position.set(x, -PT / 2 + 0.001, (z0 + z1) / 2); vault.add(b); };
    if (inTrap) { seg(fz0, TRAP.z1); seg(TRAP.z0, fz1); } else seg(fz0, fz1); }
  // dark gaps under the boards (so the cracks read as wood joints, not light) - except under the trapdoor
  for (const [x0, x1, z0, z1] of [[-VA.w / 2, VA.w / 2, fz0, TRAP.z1], [-VA.w / 2, VA.w / 2, TRAP.z0, fz1], [-VA.w / 2, TRAP.x0, TRAP.z1, TRAP.z0], [TRAP.x1, VA.w / 2, TRAP.z1, TRAP.z0]]) {
    const u = mesh(new THREE.PlaneGeometry(x1 - x0, z0 - z1), std({ color: "#2a1a10" }), false); u.rotation.x = -Math.PI / 2; u.position.set((x0 + x1) / 2, -PT - 0.002, (z0 + z1) / 2); vault.add(u); }
  // the TRAPDOOR: 4 identical planks on two hidden battens (lifts, then slides aside)
  const trap = new THREE.Group(); trap.position.set((TRAP.x0 + TRAP.x1) / 2, 0, (TRAP.z0 + TRAP.z1) / 2); vault.add(trap);
  for (let i = 0; i < 4; i++) { const x = TRAP.x0 + PW / 2 + i * PW; const b = mesh(roundedBox(PW - 0.012, PT, TRAP.z1 - TRAP.z0 - 0.008, 0.008, 1), boardM(Math.round((x + VA.w / 2 - PW / 2) / PW))); b.position.set(x - trap.position.x, -PT / 2 + 0.001, 0); trap.add(b); }
  for (const dz of [-0.55, 0.55]) { const bt = mesh(roundedBox(1.15, 0.06, 0.12, 0.01, 1), std({ map: T.wood, color: "#5a3a22" })); bt.position.set(0, -PT - 0.03, dz); trap.add(bt); }
  // light leaking up through the trapdoor seams (visible only once the gang is under it)
  const seamM = new THREE.MeshBasicMaterial({ color: "#ffc070", transparent: true, opacity: 0, toneMapped: false, depthWrite: false });
  const seams: THREE.Mesh[] = [];
  for (const [w, d, x, z] of [[TRAP.x1 - TRAP.x0, 0.02, (TRAP.x0 + TRAP.x1) / 2, TRAP.z1], [TRAP.x1 - TRAP.x0, 0.02, (TRAP.x0 + TRAP.x1) / 2, TRAP.z0], [0.02, TRAP.z1 - TRAP.z0, TRAP.x0, (TRAP.z0 + TRAP.z1) / 2], [0.02, TRAP.z1 - TRAP.z0, TRAP.x1, (TRAP.z0 + TRAP.z1) / 2],
    ...[1, 2, 3].map((i) => [0.012, TRAP.z1 - TRAP.z0, TRAP.x0 + i * PW, (TRAP.z0 + TRAP.z1) / 2])] as number[][]) {
    const s = mesh(new THREE.PlaneGeometry(w, d), seamM, false); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.004, z); vault.add(s); seams.push(s); }
  // the PIT under the trapdoor + the tunnel running off under the back wall, lit by the gang's lanterns
  const pit = new THREE.Group(); vault.add(pit);
  { const em = (rx: number, ry: number) => { const t = B.earth.clone(); t.needsUpdate = true; t.repeat.set(rx, ry); return std({ map: t, color: "#d8b890", side: THREE.DoubleSide }); };
    const PD = 2.3, cx = (TRAP.x0 + TRAP.x1) / 2, cz = (TRAP.z0 + TRAP.z1) / 2, w = TRAP.x1 - TRAP.x0, d = TRAP.z1 - TRAP.z0;
    for (const sd of [-1, 1]) { const s = mesh(new THREE.PlaneGeometry(d, PD), em(d, PD), false); s.rotation.y = Math.PI / 2; s.position.set(cx + sd * w / 2, -PD / 2 - PT, cz); pit.add(s); }
    const fr = mesh(new THREE.PlaneGeometry(w, PD), em(w, PD), false); fr.position.set(cx, -PD / 2 - PT, TRAP.z1); pit.add(fr);
    // back side opens into the tunnel (an arch) going -z
    const bs = new THREE.Shape(); bs.moveTo(-w / 2, 0); bs.lineTo(w / 2, 0); bs.lineTo(w / 2, PD); bs.lineTo(-w / 2, PD); bs.closePath(); const ar = new THREE.Path(); ar.moveTo(-0.45, 0); ar.lineTo(0.45, 0); ar.lineTo(0.45, 1.0); ar.absarc(0, 1.0, 0.45, 0, Math.PI, false); ar.lineTo(-0.45, 0); bs.holes.push(ar);
    const bk = mesh(new THREE.ShapeGeometry(bs, 16), em(w, PD), false); bk.position.set(cx, -PD - PT, TRAP.z0); pit.add(bk);
    const bot = mesh(new THREE.PlaneGeometry(w, d), em(w, d), false); bot.rotation.x = -Math.PI / 2; bot.position.set(cx, -PD - PT, cz); pit.add(bot);
    // the tunnel: a half-cylinder going back into the dark, timber props
    const tn = mesh(new THREE.CylinderGeometry(0.5, 0.5, 3.5, 16, 1, true, -Math.PI / 2, Math.PI), em(2, 3)); tn.rotation.x = Math.PI / 2; tn.rotation.y = 0; tn.position.set(cx, -PD - PT + 1.0, TRAP.z0 - 1.75); pit.add(tn);
    const tf = mesh(new THREE.PlaneGeometry(1.0, 3.5), em(1, 3), false); tf.rotation.x = -Math.PI / 2; tf.position.set(cx, -PD - PT + 0.005, TRAP.z0 - 1.75); pit.add(tf);
    for (const sd of [-1, 1]) { const tw = mesh(new THREE.PlaneGeometry(3.5, 1.0), em(3, 1), false); tw.rotation.y = Math.PI / 2; tw.position.set(cx + sd * 0.5, -PD - PT + 0.5, TRAP.z0 - 1.75); pit.add(tw); }
    const tim = std({ map: T.wood, color: "#7a5434" });
    for (const z of [TRAP.z0 - 0.4, TRAP.z0 - 1.6]) { for (const sd of [-1, 1]) { const p2 = mesh(roundedBox(0.1, 1.1, 0.1, 0.02, 2), tim); p2.position.set(cx + sd * 0.42, -PD - PT + 0.55, z); pit.add(p2); } const tb = mesh(roundedBox(0.95, 0.1, 0.12, 0.02, 2), tim); tb.position.set(cx, -PD - PT + 1.12, z); pit.add(tb); }
    // timber cribbing round the top of the shaft + a ladder
    for (const sd of [-1, 1]) { const c = mesh(roundedBox(0.08, 0.5, d, 0.02, 2), tim); c.position.set(cx + sd * (w / 2 - 0.04), -PT - 0.25, cz); pit.add(c); }
    const lad = new THREE.Group(); for (const sd of [-1, 1]) { const r = mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.5, 8), tim); r.position.set(sd * 0.22, 0, 0); lad.add(r); }
    for (let i = 0; i < 7; i++) { const rg = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.44, 6), tim); rg.rotation.z = Math.PI / 2; rg.position.y = -1.05 + i * 0.33; lad.add(rg); }
    lad.position.set(cx + 0.22, -PD / 2 - PT - 0.32, TRAP.z1 - 0.14); pit.add(lad);
    // the gang's lanterns down there (+ real warm light)
    for (const [x, y, z] of [[cx - 0.35, -PD - PT, cz + 0.4], [cx + 0.1, -PD - PT, TRAP.z0 - 1.2]]) { const l = makeLantern(0.9); l.position.set(x, y, z); pit.add(l); }
    const pl = new THREE.PointLight("#ffaa50", 0, 5, 1.2); pl.position.set(cx, -1.2, cz); pit.add(pl); lights.push(pl);
    const pl2 = new THREE.PointLight("#ffb060", 0, 4, 1.3); pl2.position.set(cx, -1.9, TRAP.z0 - 1.0); pit.add(pl2); lights.push(pl2);
    const hot = pool(1.1, "#ffb050", 0.75); hot.rotation.x = -Math.PI / 2; hot.position.set(cx, -PD - PT + 0.02, cz); pit.add(hot); const hot2 = glow("#ffb050", 1.6, 0.55); hot2.position.set(cx - 0.3, -PD - PT + 0.4, cz + 0.4); pit.add(hot2);
    pit.userData = { pl, pl2 }; }
  // a warm shaft of light pouring up out of the hole (soft additive glow, visible once the trapdoor moves)
  const upGlow = glow("#ffb85a", 1.3, 0); upGlow.position.set((TRAP.x0 + TRAP.x1) / 2, 0.08, (TRAP.z0 + TRAP.z1) / 2); vault.add(upGlow);
  const shaftT = signTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, "rgba(255,200,120,0.85)"); gr.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const sg = x.createLinearGradient(0, 0, w, 0); sg.addColorStop(0, "rgba(0,0,0,1)"); sg.addColorStop(0.3, "rgba(0,0,0,0)"); sg.addColorStop(0.7, "rgba(0,0,0,0)"); sg.addColorStop(1, "rgba(0,0,0,1)"); x.globalCompositeOperation = "destination-out"; x.fillStyle = sg; x.fillRect(0, 0, w, h); });
  const shaftM = new THREE.MeshBasicMaterial({ map: shaftT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  const shafts = [0, 1, 2].map((i) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.0), shaftM); s.position.set((TRAP.x0 + TRAP.x1) / 2, 0.5, (TRAP.z0 + TRAP.z1) / 2); s.rotation.y = i * Math.PI / 3; vault.add(s); return s; });
  // SHELVES: iron-strapped wooden shelves on the back + left walls, packed with gold bar stacks and coin bags
  const golds: { gl: ReturnType<typeof makeGlints> }[] = [];
  const shelfM = std({ map: T.wood, color: "#8a5a34" }), strapM = std({ color: "#3a3634", metalness: 0.25, roughness: 0.6 });
  const shelfUnit = (len: number, x: number, z: number, ry: number, seed: number) => { const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; vault.add(s);
    for (const y of [0.45, 1.15, 1.85]) { const b = mesh(roundedBox(len, 0.06, 0.5, 0.015, 2), shelfM); b.position.set(0, y, 0); s.add(b); const st = mesh(roundedBox(len + 0.02, 0.025, 0.04, 0.006, 1), strapM); st.position.set(0, y + 0.005, 0.25); s.add(st); }
    for (const px of [-len / 2, 0, len / 2]) { const p = mesh(roundedBox(0.08, 2.3, 0.5, 0.02, 2), shelfM); p.position.set(px, 1.15, 0); s.add(p); for (const y of [0.3, 1.0, 1.7]) { const bd = mesh(roundedBox(0.1, 0.04, 0.52, 0.006, 1), strapM); bd.position.set(px, y, 0); s.add(bd); } }
    let k = 0; for (const y of [0.48, 1.18, 1.88]) for (let x2 = -len / 2 + 0.35; x2 < len / 2 - 0.2; x2 += 0.62) { const pick = rnd(seed + k * 7);
      if (pick < 0.6) { const st = makeBarStack(3, 3, seed + k); st.position.set(x2 + 0.05, y + 0.03, 0.02); st.scale.setScalar(0.95); s.add(st); }
      else { const bag = makeCoinBag(T, 0.55); bag.position.set(x2 + 0.05, y + 0.03, 0.02); s.add(bag); const cs = makeCoinStack(6, k); cs.position.set(x2 + 0.28, y + 0.03, 0.15); s.add(cs); }
      k++; }
    const gl = makeGlints(14, V(len, 1.8, 0.4), 0.075, seed, V(0, 1.2, 0.3)); s.add(gl.g); golds.push({ gl });
    const halo = glow("#ffbe50", 1.4, 0.1); halo.position.set(0, 1.2, 0.3); s.add(halo); return s; };
  shelfUnit(3.6, 0, -VA.d + 0.3, 0, 11); shelfUnit(2.6, -VA.w / 2 + 0.3, -2.6, Math.PI / 2, 21);
  // a small barred window high in the right wall: blue morning sky by day, the starry navy night + moon at midnight
  const winDay = signTex(256, 200, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7eb4e2"); gr.addColorStop(1, "#d8e6ee"); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(255,255,255,0.8)"; x.beginPath(); x.ellipse(80, 120, 60, 22, 0, 0, 7); x.fill(); });
  const winNight = signTex(256, 200, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0a1230"); gr.addColorStop(1, "#22305a"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,244,214,${0.5 + rnd(i * 5) * 0.5})`; x.beginPath(); x.arc(rnd(i) * w, rnd(i * 3) * h, 0.7 + rnd(i * 7) * 1.6, 0, 7); x.fill(); }
    const mg = x.createRadialGradient(180, 60, 4, 180, 60, 60); mg.addColorStop(0, "rgba(255,248,220,1)"); mg.addColorStop(0.3, "rgba(255,240,200,0.9)"); mg.addColorStop(0.35, "rgba(200,210,255,0.25)"); mg.addColorStop(1, "rgba(200,210,255,0)"); x.fillStyle = mg; x.fillRect(0, 0, w, h); });
  const winM = new THREE.MeshBasicMaterial({ map: winDay, toneMapped: false });
  const win = mesh(new THREE.PlaneGeometry(0.9, 0.7), winM, false); win.rotation.y = -Math.PI / 2; win.position.set(VA.w / 2 - 0.02, 2.2, -2.2); vault.add(win);
  for (let i = 0; i < 4; i++) { const b = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 8), strapM); b.position.set(VA.w / 2 - 0.06, 2.2, -2.2 - 0.33 + i * 0.22); vault.add(b); }
  for (const [y, h2] of [[1.82, 0.08], [2.58, 0.08]]) { const b = mesh(roundedBox(0.14, h2, 1.06, 0.02, 2), std({ map: T.wood, color: "#5a3a22" })); b.position.set(VA.w / 2 - 0.05, y, -2.2); vault.add(b); }
  const moonL = new THREE.SpotLight("#9aaee8", 0, 9, 0.5, 0.6, 1.2); moonL.position.set(VA.w / 2 + 0.4, 2.6, -2.2); moonL.target.position.set(0.2, 0, -2.9); vault.add(moonL, moonL.target); lights.push(moonL);
  // two iron strongboxes + a stool on the right
  const sbox = (x: number, z: number, ry: number) => { const b = new THREE.Group(); const body = mesh(roundedBox(0.7, 0.45, 0.48, 0.03, 3), std({ color: "#3e4a44", metalness: 0.25, roughness: 0.55 })); body.position.y = 0.225; b.add(body);
    for (const dx of [-0.25, 0.25]) { const st = mesh(roundedBox(0.06, 0.47, 0.5, 0.01, 1), strapM); st.position.set(dx, 0.235, 0); b.add(st); }
    const lk = mesh(roundedBox(0.1, 0.12, 0.04, 0.01, 1), brass()); lk.position.set(0, 0.32, 0.25); b.add(lk); b.position.set(x, 0, z); b.rotation.y = ry; vault.add(b); return b; };
  sbox(1.75, -1.2, -0.3); sbox(2.0, -2.95, -0.15);
  const stool = new THREE.Group(); { const seat = mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 18), std({ map: T.wood, color: "#9a6a40" })); seat.position.y = 0.6; stool.add(seat);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const lg = mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.62, 6), std({ map: T.wood, color: "#7a4a2a" })); lg.position.set(Math.cos(a) * 0.13, 0.3, Math.sin(a) * 0.13); lg.rotation.set(Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18); stool.add(lg); } }
  stool.position.set(1.7, 0, -3.8); vault.add(stool);
  // the sheriff's brass lantern (on the stool by night) + its real light
  const sLantern = makeLantern(0.75); sLantern.position.set(2.0, 0.46, -2.95); vault.add(sLantern);
  const sLight = new THREE.PointLight("#ffb060", 0, 7, 1.3); sLight.position.set(1.9, 0.95, -2.85); vault.add(sLight); lights.push(sLight);
  // the vault's own soft warm fill by day (light from the lobby through the door)
  const vFill = new THREE.PointLight("#ffd8a0", 0, 7, 1.5); vFill.position.set(0, 1.8, -1.6); vault.add(vFill); lights.push(vFill);
  // the heap of extra gold right behind the door (spills out at frame 0) + glow pools
  const heap = makeGoldHeap(0.75, 7, 9); heap.g.position.set(0, 0.0, -0.95); vault.add(heap.g);
  const vPool = pool(0.8, "#ffb050", 0.0); vPool.position.set(2.0, 0.01, -2.95); vPool.rotation.x = -Math.PI / 2; vault.add(vPool);
  // a small wall clock INSIDE the vault, above the door (midnight close-up)
  const vClock = new THREE.Group(); vClock.position.set(-1.65, 2.25, -0.43); vClock.rotation.y = Math.PI; vault.add(vClock);
  { const cs = mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.08, 40), std({ map: T.wood, color: "#7a4a28" })); cs.rotation.x = Math.PI / 2; vClock.add(cs);
    const fT = signTex(256, 256, (x, w, h) => { x.fillStyle = "#f6ecd4"; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 4, 0, 7); x.fill(); x.fillStyle = "#3a2410"; x.font = "bold 34px serif"; x.textAlign = "center";
      ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"].forEach((n, i) => { const a = i / 12 * 6.283 - Math.PI / 2; x.fillText(n, w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * h * 0.36 + 12); }); });
    const face = mesh(new THREE.CircleGeometry(0.23, 40), std({ map: fT, roughness: 0.6, emissive: "#3a2a1a", emissiveIntensity: 0.15 }), false); face.position.z = 0.045; vClock.add(face);
    const bz = mesh(new THREE.TorusGeometry(0.235, 0.022, 8, 40), brass()); bz.position.z = 0.05; vClock.add(bz);
    const hm = std({ color: "#1e1610" }); const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = 0.055; mh.position.z = 0.06; vClock.add(hh, mh);
    const h1 = mesh(new THREE.BoxGeometry(0.024, 0.12, 0.008), hm); h1.position.y = 0.05; hh.add(h1); const m1 = mesh(new THREE.BoxGeometry(0.016, 0.18, 0.008), hm); m1.position.y = 0.08; mh.add(m1);
    const hub = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12), brass()); hub.rotation.x = Math.PI / 2; hub.position.z = 0.065; vClock.add(hub);
    vClock.userData = { hh, mh }; }
  // MUDDY BOOT PRINTS on the vault floor: a wandering trail that starts AND ends in the middle of the floor (on the trapdoor)
  const bootT = signTex(128, 320, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "rgba(70,42,20,0.92)";
    x.beginPath(); x.moveTo(w * 0.5, h * 0.02); x.bezierCurveTo(w * 0.95, h * 0.04, w * 0.95, h * 0.5, w * 0.72, h * 0.6); x.lineTo(w * 0.3, h * 0.6); x.bezierCurveTo(w * 0.05, h * 0.5, w * 0.08, h * 0.04, w * 0.5, h * 0.02); x.fill();
    x.beginPath(); x.roundRect(w * 0.26, h * 0.7, w * 0.48, h * 0.27, 14); x.fill();
    x.strokeStyle = "rgba(160,110,64,0.55)"; x.lineWidth = 5; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(w * 0.24, h * (0.12 + i * 0.09)); x.lineTo(w * 0.76, h * (0.12 + i * 0.09)); x.stroke(); }
    for (let i = 0; i < 2; i++) { x.beginPath(); x.moveTo(w * 0.32, h * (0.78 + i * 0.09)); x.lineTo(w * 0.68, h * (0.78 + i * 0.09)); x.stroke(); } });
  const bootM = new THREE.MeshStandardMaterial({ map: bootT, transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const prints = new THREE.Group(); vault.add(prints);
  { const path = new THREE.CatmullRomCurve3([V(0.4, 0, -2.7), V(-0.4, 0, -2.0), V(-1.3, 0, -1.6), V(-1.55, 0, -2.6), V(-0.9, 0, -3.6), V(0.3, 0, -3.75), V(1.2, 0, -3.3), V(1.3, 0, -2.0), V(0.75, 0, -2.4)]);
    const n = 30; for (let i = 0; i < n; i++) { const u = i / (n - 1), p = path.getPointAt(u), tg = path.getTangentAt(u); const side = i % 2 ? 1 : -1; const nx = -tg.z, nz = tg.x;
      const m = mesh(new THREE.PlaneGeometry(0.14, 0.33), bootM, false); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(-tg.x, -tg.z) * 1; m.position.set(p.x + nx * 0.09 * side, 0.004, p.z + nz * 0.09 * side); prints.add(m); }
    // dried mud crumbs scattered round the middle (where the trail starts and ends)
    for (let i = 0; i < 18; i++) { const c = mesh(new THREE.SphereGeometry(0.012 + rnd(i) * 0.015, 6, 4), std({ color: "#5a3a1e" }), false); c.position.set(0.45 + (rnd(i * 3) - 0.5) * 0.9, 0.006, -2.65 + (rnd(i * 5) - 0.5) * 1.1); c.scale.y = 0.4; prints.add(c); } }
  return { g, vClock, prints, winM, winDay, winNight, moonL, vd, clock, lampsG, counterG, vault, trap, seams, seamM, pit, upGlow, shafts, shaftM, golds, heap, stool, sLantern, sLight, vFill, vPool, lights };
};
export type Bank = ReturnType<typeof makeBank>;

// ---------------- the coin + bar AVALANCHE (frame 0): deterministic arcs out of the vault mouth toward the camera, landing on the floor
export const makeSpill = (n: number, nb: number) => {
  const g = new THREE.Group();
  const coins = new THREE.InstancedMesh(coinGeo(), coinMats()[1], n); coins.castShadow = true; g.add(coins);
  const bars = Array.from({ length: nb }, () => { const b = makeBar(); g.add(b); return b; });
  const gl = makeGlints(22, V(1.8, 1.0, 2.2), 0.09, 3, V(0.2, 0.5, 1.3)); g.add(gl.g);
  const halo = glow("#ffbe50", 2.6, 0.18); halo.position.set(0.1, 0.6, 0.8); g.add(halo);
  const P = Array.from({ length: n + nb }, (_, i) => ({ t0: -0.7 + rnd(i * 3 + 1) * 1.6, x: (rnd(i * 5 + 2) - 0.5) * 1.3, y: VY - 0.55 + rnd(i * 7 + 3) * 0.6,
    vx: (rnd(i * 11 + 4) - 0.25) * 1.4, vy: 0.6 + rnd(i * 13 + 5) * 1.6, vz: 1.6 + rnd(i * 17 + 6) * 2.6, spin: V(rnd(i) * 14 - 7, rnd(i + 1) * 14 - 7, rnd(i + 2) * 14 - 7) }));
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s1 = new THREE.Vector3(1.3, 1.3, 1.3), pos = new THREE.Vector3();
  const at = (i: number, t: number) => { const p = P[i]; const u = Math.max(0, t - p.t0); const G = 9.8;
    // fly, then lie on the floor (slide to a stop)
    const tl = (p.vy + Math.sqrt(p.vy * p.vy + 2 * G * (p.y - 0.01))) / G;
    if (u < tl) { pos.set(p.x + p.vx * u, p.y + p.vy * u - 0.5 * G * u * u, 0.25 + p.vz * u); e.set(p.spin.x * u, p.spin.y * u, p.spin.z * u); }
    else { const sl = Math.min(u - tl, 0.35); const k = sl - sl * sl / 0.7; pos.set(p.x + p.vx * (tl + k * 0.5), i < n ? 0.006 + (i % 4) * 0.004 : 0.04, 0.25 + p.vz * (tl + k * 0.5)); e.set(i < n ? ((i % 3) ? 0.05 : 0.22) : 0, p.spin.y * tl, 0); }
    return u > 0; };
  const tick = (t: number, k = 1) => {
    for (let i = 0; i < n; i++) { const vis = at(i, t); q.setFromEuler(e); m4.compose(vis ? pos : V(0, -50, 0), q, s1); coins.setMatrixAt(i, m4); }
    coins.instanceMatrix.needsUpdate = true;
    bars.forEach((b, j) => { const vis = at(n + j, t); b.visible = vis; b.position.copy(pos); b.rotation.copy(e); });
    gl.tick(t, k); };
  return { g, tick, coins, bars, gl, halo };
};

// ---------------- the wall CALENDAR (lobby): a page tears up and over to the next day
export const makeCalendar = () => { const g = new THREE.Group();
  const page = (day: string, num: string) => signTex(256, 320, (x, w, h) => { x.fillStyle = "#f6eedc"; x.fillRect(0, 0, w, h); x.fillStyle = "#9a2a22"; x.fillRect(0, 0, w, 70);
    x.fillStyle = "#fff4e0"; x.font = "38px Rye, serif"; x.textAlign = "center"; x.fillText("MAY 1881", w / 2, 50); x.fillStyle = "#2a1a10"; x.font = "bold 150px serif"; x.fillText(num, w / 2, 220); x.font = "34px Rye, serif"; x.fillText(day, w / 2, 290); });
  const back = mesh(roundedBox(0.5, 0.64, 0.03, 0.01, 2), std({ color: "#5a3a22" })); g.add(back);
  const p2 = mesh(new THREE.PlaneGeometry(0.46, 0.58), std({ map: page("TUESDAY", "15"), roughness: 0.9 }), false); p2.position.z = 0.02; g.add(p2);
  const pivot = new THREE.Group(); pivot.position.set(0, 0.29, 0.03); g.add(pivot);
  const p1 = mesh(new THREE.PlaneGeometry(0.46, 0.58), std({ map: page("MONDAY", "14"), roughness: 0.9, side: THREE.DoubleSide }), false); p1.position.y = -0.29; pivot.add(p1);
  const ring = mesh(roundedBox(0.4, 0.04, 0.05, 0.01, 2), std({ color: "#2a2420", metalness: 0.3 })); ring.position.set(0, 0.3, 0.03); g.add(ring);
  return { g, pivot, p1 }; };

// ---------------- the six SACKS from six different banks (stencilled names, gold showing)
export const BANKS = ["DODGE CITY\nBANK", "TOMBSTONE\nSAVINGS", "DEADWOOD\nBANK & TRUST", "CARSON CITY\nBANK", "SILVER CREEK\nBANK", "LAREDO\nBANK"];
export const makeBankSack = (T: Tex, label: string) => { const g = makeGoldSack(T, 1.15, "", true);
  const lt = signTex(512, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = "rgba(240,228,200,0.92)"; x.beginPath(); x.roundRect(16, 22, w - 32, h - 44, 18); x.fill(); x.strokeStyle = "rgba(90,40,20,0.9)"; x.lineWidth = 6; x.stroke();
    x.fillStyle = "#6a1e14"; x.textAlign = "center"; x.textBaseline = "middle"; const L = label.split("\n"); L.forEach((l, k) => { x.font = (k ? "50px" : "60px") + " Rye, serif"; x.fillText(l, w / 2, h / 2 + (k - (L.length - 1) / 2) * 66); }); });
  const l = mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.22, 24, 1, true, -0.85, 1.7), new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }), false); l.position.y = 0.2; g.add(l);
  return g; };

// ---------------- a lever-action rifle model (on the gun rack)
export const makeRifle3D = (T: Tex) => { const g = new THREE.Group(); const wood = std({ map: T.wood, color: "#b06a36" }), steel = std({ color: "#3a3634", metalness: 0.3, roughness: 0.5 });
  const stock = mesh(roundedBox(0.05, 0.36, 0.11, 0.015, 2), wood); stock.position.y = 0.18; g.add(stock);
  const rec = mesh(roundedBox(0.045, 0.16, 0.07, 0.01, 2), steel); rec.position.y = 0.43; g.add(rec);
  const bar = mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.62, 10), steel); bar.position.set(0, 0.82, 0.012); g.add(bar);
  const mag = mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.5, 10), steel); mag.position.set(0, 0.76, -0.014); g.add(mag);
  const fore = mesh(roundedBox(0.04, 0.2, 0.05, 0.01, 2), wood); fore.position.set(0, 0.62, -0.006); g.add(fore);
  const lev = mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 14, Math.PI * 1.3), steel); lev.position.set(0, 0.4, -0.06); lev.rotation.y = Math.PI / 2; g.add(lev);
  return g; };

// ---------------- the WANTED poster: the 4 gang faces drawn in our cast style (sepia ink), the 6 banks listed
export const posterTex = (gang: Outfit[]) => signTex(640, 900, (x, w, h) => {
  x.fillStyle = "#efdcae"; x.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(150,110,60,${0.05 + rnd(i) * 0.08})`; x.beginPath(); x.arc(rnd(i * 3) * w, rnd(i * 5) * h, 20 + rnd(i * 7) * 60, 0, 7); x.fill(); }
  x.strokeStyle = "#5a3418"; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28);
  x.fillStyle = "#3a1c0c"; x.textAlign = "center"; x.font = "112px Rye, serif"; x.fillText("WANTED", w / 2, 128);
  x.font = "44px Rye, serif"; x.fillStyle = "#8a2014"; x.fillText("THE RED CANYON GANG", w / 2, 186);
  // portraits: draw each cast card off-screen and paste the head + shoulders in sepia
  gang.forEach((o, i) => { const c = document.createElement("canvas"); c.width = 600; c.height = 1000; const g2 = c.getContext("2d")!; g2.setTransform(1, 0, 0, 1, 0, 0);
    try { bodyFront(new Pen(g2), o, { mode: "stand", expr: i === 0 ? "sly" : "stern", seed: 11 + i * 7 } as never); } catch (e) { void e; }
    const px = 40 + (i % 2) * 290, py = 210 + Math.floor(i / 2) * 250, pw = 270, ph = 230;
    x.fillStyle = "#e6cf9a"; x.fillRect(px, py, pw, ph); x.strokeStyle = "#5a3418"; x.lineWidth = 4; x.strokeRect(px, py, pw, ph);
    x.save(); x.beginPath(); x.rect(px + 2, py + 2, pw - 4, ph - 4); x.clip(); x.filter = "sepia(1) contrast(1.15) brightness(0.92)"; x.drawImage(c, 60, 250, 480, 410, px - 4, py + 2, pw + 8, ph + 8); x.restore(); x.filter = "none"; });
  x.fillStyle = "#3a1c0c"; x.font = "40px Rye, serif"; x.fillText("6 BANKS ROBBED", w / 2, 750); x.fillStyle = "#8a2014"; x.font = "34px Rye, serif"; x.fillText("LOOT NEVER FOUND", w / 2, 792);
  x.fillStyle = "#3a1c0c"; x.font = "22px AlfaSlab, serif"; const B = BANKS.map((b) => b.replace("\n", " "));
  B.forEach((b, i) => x.fillText(b, w / 4 + (i % 2) * w / 2, 828 + Math.floor(i / 2) * 26));
});

// ---------------- the SHERIFF'S OFFICE (afternoon sun): desk + papers, gun rack, cork board of wanted posters, jail cell
export const makeOffice = (T: Tex, B: Tex, poster: THREE.Texture) => { const g = new THREE.Group(); const W = 6, D = 5, H = 3.4;
  const fl = mesh(new THREE.PlaneGeometry(W, D), std({ map: T.planks, color: "#d0a070" }), false); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -D / 2); g.add(fl);
  const wm = (rx: number) => { const t = T.vboard.clone(); t.needsUpdate = true; t.repeat.set(rx, 1.2); return std({ map: t, color: "#d8a878" }); };
  const back = mesh(new THREE.PlaneGeometry(W, H), wm(3), false); back.position.set(0, H / 2, -D); g.add(back);
  for (const sd of [-1, 1]) { const w = mesh(new THREE.PlaneGeometry(D, H), wm(2.5), false); w.rotation.y = -sd * Math.PI / 2; w.position.set(sd * W / 2, H / 2, -D / 2); g.add(w); }
  const ce = mesh(new THREE.PlaneGeometry(W, D), std({ map: T.planks, color: "#7a5434" }), false); ce.rotation.x = Math.PI / 2; ce.position.set(0, H, -D / 2); g.add(ce);
  // window on the right wall: blue afternoon sky + a sun patch
  const wt = signTex(256, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#7eb0e0"); gr.addColorStop(1, "#f2dcb0"); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = "#c8946a"; x.fillRect(0, h * 0.7, w, h * 0.3); });
  const win = mesh(new THREE.PlaneGeometry(1.4, 1.2), new THREE.MeshBasicMaterial({ map: wt, toneMapped: false }), false); win.rotation.y = -Math.PI / 2; win.position.set(W / 2 - 0.01, 1.8, -1.6); g.add(win);
  for (const [w2, h2, y, z] of [[0.08, 1.3, 1.8, -0.9], [0.08, 1.3, 1.8, -2.3], [1.5, 0.08, 2.45, -1.6], [1.5, 0.1, 1.15, -1.6], [0.05, 1.2, 1.8, -1.6]] as number[][]) { const b = mesh(roundedBox(0.08, h2, w2, 0.02, 2), std({ map: T.wood, color: "#5a3a22" })); b.position.set(W / 2 - 0.04, y, z); g.add(b); }
  // desk + chair + papers + a coffee pot
  const dk = std({ map: T.wood, color: "#8a5432" });
  const desk = mesh(roundedBox(1.8, 0.78, 0.85, 0.04, 3), dk); desk.position.set(0, 0.39, -2.6); g.add(desk);
  const top = mesh(roundedBox(1.9, 0.06, 0.95, 0.02, 2), std({ map: T.wood, color: "#6a3e22" })); top.position.set(0, 0.81, -2.6); g.add(top);
  const stack = new THREE.Group(); stack.position.set(-0.5, 0.84, -2.55); g.add(stack);
  const pT = signTex(128, 170, (x, w, h) => { x.fillStyle = "#ecd8aa"; x.fillRect(0, 0, w, h); x.fillStyle = "#3a1c0c"; x.font = "26px Rye, serif"; x.textAlign = "center"; x.fillText("WANTED", w / 2, 34); x.fillStyle = "#c8b080"; x.fillRect(24, 50, 80, 70); });
  const flyers: THREE.Mesh[] = []; for (let i = 0; i < 6; i++) { const p = mesh(new THREE.PlaneGeometry(0.34, 0.46), std({ map: pT, side: THREE.DoubleSide, roughness: 0.9 }), false); p.rotation.x = -Math.PI / 2; p.rotation.z = (rnd(i) - 0.5) * 0.3; p.position.y = 0.003 + i * 0.004; stack.add(p); flyers.push(p); }
  const hero = mesh(new THREE.PlaneGeometry(0.42, 0.59), std({ map: poster, roughness: 0.9, side: THREE.DoubleSide }), false); hero.rotation.x = -Math.PI / 2; g.add(hero); hero.visible = false;
  const pot = mesh(lathe([[0, 0], [0.08, 0], [0.09, 0.12], [0.05, 0.2], [0.03, 0.24], [0, 0.24]], 16), std({ color: "#4a5a6a", metalness: 0.3, roughness: 0.5 })); pot.position.set(0.65, 0.84, -2.75); g.add(pot);
  const ch = new THREE.Group(); { const seat = mesh(roundedBox(0.5, 0.06, 0.48, 0.02, 2), dk); seat.position.y = 0.47; ch.add(seat); const bk = mesh(roundedBox(0.48, 0.6, 0.05, 0.02, 2), dk); bk.position.set(0, 0.8, -0.22); ch.add(bk);
    for (const [lx, lz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) { const lg = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.47, 6), dk); lg.position.set(lx, 0.235, lz); ch.add(lg); } } ch.position.set(0.2, 0, -3.4); g.add(ch);
  // gun rack on the left wall with 3 rifles
  const rack = new THREE.Group(); rack.position.set(-W / 2 + 0.06, 0, -2.2); rack.rotation.y = Math.PI / 2; g.add(rack);
  for (const y of [0.9, 1.75]) { const r = mesh(roundedBox(1.3, 0.1, 0.12, 0.02, 2), dk); r.position.set(0, y, 0.06); rack.add(r); }
  const rifles: THREE.Group[] = []; for (let i = 0; i < 3; i++) { const rf = makeRifle3D(T); rf.position.set(-0.4 + i * 0.4, 0.75, 0.14); rack.add(rf); rifles.push(rf); }
  // cork board with posters on the back wall
  const cork = mesh(roundedBox(1.7, 1.0, 0.04, 0.02, 2), std({ color: "#b8875a", roughness: 1 })); cork.position.set(-1.5, 1.8, -D + 0.04); g.add(cork);
  for (let i = 0; i < 5; i++) { const p = mesh(new THREE.PlaneGeometry(0.34, 0.46), std({ map: pT, roughness: 0.9 }), false); p.position.set(-2.1 + i * 0.3, 1.8 + (rnd(i) - 0.5) * 0.25, -D + 0.07); p.rotation.z = (rnd(i + 3) - 0.5) * 0.2; g.add(p); }
  // the jail cell in the back right: iron bars + a cot
  for (let i = 0; i < 9; i++) { const b = mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.6, 8), std({ color: "#3a3634", metalness: 0.3, roughness: 0.5 })); b.position.set(1.0 + i * 0.22, 1.3, -4.0); g.add(b); }
  for (const y of [0.1, 2.55, 1.3]) { const b = mesh(roundedBox(1.95, 0.06, 0.06, 0.01, 1), std({ color: "#3a3634", metalness: 0.3 })); b.position.set(1.9, y, -4.0); g.add(b); }
  const cot = mesh(roundedBox(1.6, 0.35, 0.7, 0.05, 2), std({ color: "#8a8270" })); cot.position.set(1.9, 0.3, -4.55); g.add(cot);
  // hat rack + a brass lamp (off by day)
  const sun = new THREE.PointLight("#ffd8a0", 6, 8, 1.4); sun.position.set(2.2, 2.4, -1.6); g.add(sun);
  return { g, stack, flyers, hero, rifles, rack, sun, desk: V(0, 0.84, -2.6) }; };
