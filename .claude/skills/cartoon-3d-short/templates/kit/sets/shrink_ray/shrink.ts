// The Shrink Ray sets + props (hand-built, warm storybook look; Teleport Heist build helpers):
// the golden-hour BANK STREET (stone bank with columns + brass sign, brick shops with awnings, sidewalk, lamp posts, trees,
// mailbox), the ARMORED TRUCK (full size + the same model scaled to a toy, rear doors that open, cash inside), the SHRINK
// RAY (brass + copper ray gun, glass bulb with a glowing coil, taped wires, blinking light), the retro chrome TOASTER,
// a SUGAR CUBE, the SHRINK ORB (the Teleport portal look as a glowing sparkling orb + collapse sparkle burst), GARY'S
// KITCHEN at dusk (table + chairs, pendant lamp, counter, fridge, window to the street, the old teleporter on a shelf),
// the APARTMENT BUILDING at dusk (3-storey red brick, glowing windows, stoop, street lamps) with a pre-split kitchen WALL
// that blasts out (brick chunks + window frame pieces on ballistic arcs), and warm DUST puffs.
import * as THREE from "three";
import { V, std, mesh, roundedBox, signTex, glow, pool, rnd, lathe, tube } from "./world";
import { makePortal, makeBills, makeCashStack, type TT } from "./teleport";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const R = (s: number) => { let st = s * 9301 + 49297; return () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; }; };
const tex = (w: number, h: number, rep: [number, number], draw: (x: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void, seed = 1) => {
  const r = R(seed); const t = signTex(w, h, (x, ww, hh) => draw(x, ww, hh, r)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const noise = (x: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, a: number, light = "255,240,215", dark = "60,40,25") => {
  for (let i = 0; i < n; i++) { const rr = 6 + r() * 60, px = r() * w, py = r() * h; const g = x.createRadialGradient(px, py, 0, px, py, rr); const c = r() > 0.5 ? light : dark;
    g.addColorStop(0, `rgba(${c},${a * (0.4 + r() * 0.6)})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } };
const rep = (t: THREE.Texture, a: number, b: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(a, b); c.needsUpdate = true; return c; };
const rr2 = (x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
/** rounded blocks in offset rows (bricks, stone) with thick soft mortar (no shimmer) */
const blocks = (x: CanvasRenderingContext2D, r: () => number, w: number, h: number, rows: number, cols: number, grout: string, pal: string[], round = 0.2) => {
  x.fillStyle = grout; x.fillRect(0, 0, w, h); const rh = h / rows, cw = w / cols;
  for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) { const sx = i * cw + (j % 2) * cw * 0.5, sy = j * rh, ww = cw * 0.9, hh = rh * 0.84;
    x.fillStyle = pal[Math.floor(r() * pal.length)]; rr2(x, sx + cw * 0.05, sy + rh * 0.08, ww, hh, Math.min(ww, hh) * round); x.fill();
    x.fillStyle = "rgba(255,236,210,0.16)"; rr2(x, sx + cw * 0.1, sy + rh * 0.12, ww * 0.7, hh * 0.28, hh * 0.14); x.fill();
    x.fillStyle = "rgba(40,24,14,0.12)"; rr2(x, sx + cw * 0.05, sy + rh * 0.08 + hh * 0.7, ww, hh * 0.3, hh * 0.14); x.fill(); } };

// ================================================================== textures
export type ST = ReturnType<typeof shrinkTex>;
export const shrinkTex = () => ({
  asphalt: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#857868"; x.fillRect(0, 0, w, h); noise(x, w, h, r, 90, 0.14, "230,205,175", "60,46,36");
    for (let i = 0; i < 2200; i++) { x.fillStyle = r() > 0.5 ? "rgba(190,180,165,0.35)" : "rgba(30,26,22,0.35)"; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 1.8, 0, 7); x.fill(); }
    for (let i = 0; i < 5; i++) { x.strokeStyle = "rgba(40,34,30,0.5)"; x.lineWidth = 3; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 70; py += (r() - 0.5) * 70; x.lineTo(px, py); } x.stroke(); } }, 41),
  // concrete sidewalk slabs (1.5 m), soft thick joints
  walk: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#c4b8a4"; x.fillRect(0, 0, w, h); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = ["#c8bca8", "#beb29e", "#c6baa4", "#bab09c"][i * 2 + j]; x.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); }
    noise(x, w, h, r, 70, 0.12); for (let i = 0; i < 900; i++) { x.fillStyle = r() > 0.5 ? "rgba(255,248,232,0.2)" : "rgba(80,66,52,0.15)"; x.fillRect(r() * w, r() * h, 2, 2); }
    x.fillStyle = "rgba(80,66,52,0.5)"; for (const p of [0, w / 2]) { x.fillRect(p - 3, 0, 6, h); x.fillRect(0, p - 3, w, 6); } }, 43),
  // warm limestone blocks (bank)
  stone: tex(512, 512, [1, 1], (x, w, h, r) => { blocks(x, r, w, h, 6, 3, "#a8987c", ["#e6d8bc", "#ddcfb0", "#eadcc2", "#d6c6a6", "#e2d2b4"], 0.06); noise(x, w, h, r, 40, 0.1); }, 45),
  // red brick (apartment + shops): 8 rows x 4 bricks per texture (1 m)
  brick: tex(512, 512, [1, 1], (x, w, h, r) => { blocks(x, r, w, h, 12, 4, "#8a7464", ["#a8523a", "#b45e44", "#9a4a34", "#ac6448", "#94503c", "#b86a4c"], 0.12); noise(x, w, h, r, 30, 0.1); }, 47),
  brickCream: tex(512, 512, [1, 1], (x, w, h, r) => { blocks(x, r, w, h, 12, 4, "#9a8a76", ["#e0c89a", "#d8bc8c", "#e6d0a6", "#ccb084"], 0.12); noise(x, w, h, r, 30, 0.1); }, 49),
  // checker kitchen floor (warm cream + terracotta, 30 cm tiles)
  checker: tex(256, 256, [1, 1], (x, w, h, r) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? "#b8643e" : "#ead8b4"; x.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); }
    noise(x, w, h, r, 30, 0.12); x.fillStyle = "rgba(70,50,36,0.35)"; for (const p of [0, w / 2]) { x.fillRect(p - 2, 0, 4, h); x.fillRect(0, p - 2, w, 4); } }, 51),
  // kitchen wallpaper: warm sage with little cream flowers
  kpaper: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#b8b48a"; x.fillRect(0, 0, w, h); noise(x, w, h, r, 40, 0.1);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const cx = (i + (j % 2) * 0.5) * w / 6 + w / 12, cy = j * h / 6 + h / 12; x.fillStyle = "rgba(250,240,214,0.55)"; for (let k = 0; k < 5; k++) { const a = k * 1.2566; x.beginPath(); x.ellipse(cx + Math.cos(a) * 7, cy + Math.sin(a) * 7, 5, 5, 0, 0, 7); x.fill(); }
      x.fillStyle = "rgba(200,140,70,0.7)"; x.beginPath(); x.arc(cx, cy, 3.5, 0, 7); x.fill(); }
    for (let i = 0; i < w; i += w / 12) { x.fillStyle = "rgba(120,110,70,0.12)"; x.fillRect(i, 0, 3, h); } }, 53),
});

// ================================================================== small helpers
const box = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number, cast = true) => { const o = mesh(roundedBox(w, h, d, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3), 3), m, cast); o.position.set(x, y, z); p.add(o); return o; };
const plane = (p: THREE.Object3D, w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry = 0) => { const o = mesh(new THREE.PlaneGeometry(w, h), m, false); o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o; };
const texM = (t: THREE.Texture, w: number, h: number, s: number, o: THREE.MeshStandardMaterialParameters = {}) => std({ map: rep(t, w / s, h / s), roughness: 0.85, ...o });

/** a daylight / dusk shop-window pane: warm reflections of the street (day) or a lit interior with shelves (night) */
const paneTex = (night: boolean, seed: number) => signTex(256, 256, (x, w, h) => { const r = R(seed);
  if (night) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffd890"); g.addColorStop(1, "#e89a50"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) { x.fillStyle = "rgba(140,80,40,0.35)"; x.fillRect(0, h * (0.2 + i * 0.22), w, 6); } x.fillStyle = "rgba(120,60,30,0.3)"; x.fillRect(w * 0.6, h * 0.3, w * 0.3, h * 0.7);
    x.fillStyle = "rgba(255,250,230,0.5)"; x.beginPath(); x.ellipse(w * 0.3, h * 0.15, 30, 14, 0, 0, 7); x.fill(); }
  else { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#f0d0a0"); g.addColorStop(0.45, "#a8b8b8"); g.addColorStop(1, "#6a7470"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 3; i++) { x.fillStyle = "rgba(255,236,200,0.22)"; x.beginPath(); const a = r() * w; x.moveTo(a, 0); x.lineTo(a + 40, 0); x.lineTo(a - 60, h); x.lineTo(a - 100, h); x.fill(); }
    x.fillStyle = "rgba(255,220,160,0.25)"; x.fillRect(0, h * 0.75, w, h * 0.25); } });

// ================================================================== STREET LAMP (black iron, round glass globe; lit at dusk only)
export const makeStreetLamp = () => {
  const g = new THREE.Group(); const iron = std({ color: "#26282a", roughness: 0.5, metalness: 0.3 });
  g.add(mesh(lathe([[0, 0], [0.17, 0], [0.17, 0.1], [0.11, 0.2], [0.07, 0.45], [0.055, 0.6], [0.05, 3.3], [0.08, 3.38], [0, 3.42]], 18), iron));
  const globeM = std({ color: "#f4ead8", emissive: "#ffb860", emissiveIntensity: 0, roughness: 0.35 });
  const globe = mesh(new THREE.SphereGeometry(0.22, 20, 14), globeM, false); globe.position.y = 3.62; g.add(globe);
  const cap = mesh(lathe([[0.2, 0], [0.12, 0.08], [0, 0.14]], 18), iron); cap.position.y = 3.8; g.add(cap);
  const halo = glow("#ffbe6a", 2.4, 0); halo.position.y = 3.62; g.add(halo);
  const L = new THREE.PointLight("#ffb25e", 0, 10, 1.6); L.position.y = 3.5; g.add(L);
  const pl = pool(2.6, "#ffaa55", 0.45); pl.visible = false; g.add(pl);
  const setLit = (k: number) => { globeM.emissiveIntensity = 2.4 * k; halo.material.opacity = 0.8 * k; L.intensity = 8 * k; pl.visible = k > 0.05; };
  return { g, setLit };
};
/** a rounded street tree in a sidewalk pit (lumpy layered leaf clusters, tapered trunk) */
export const makeStreetTree = (seed: number, s = 1) => {
  const g = new THREE.Group(); const bark = std({ color: "#6a4a32" });
  g.add(mesh(lathe([[0, 0], [0.2 * s, 0], [0.15 * s, 0.4 * s], [0.12 * s, 2.4 * s], [0, 2.5 * s]], 12), bark));
  for (const a of [0.6, 2.4, 4.2]) { const br = tube([V(0, 1.9 * s, 0), V(Math.cos(a) * 0.35 * s, 2.4 * s, Math.sin(a) * 0.35 * s), V(Math.cos(a) * 0.6 * s, 2.8 * s, Math.sin(a) * 0.6 * s)], 0.05 * s, bark, 8, 6); g.add(br); }
  const cols = ["#5a7a36", "#6a8a3e", "#4e6e30", "#7a9846"];
  for (let i = 0; i < 11; i++) { const a = rnd(seed + i) * Math.PI * 2, r = (0.3 + rnd(seed + i * 3) * 0.7) * s; const b = mesh(new THREE.IcosahedronGeometry((0.55 + rnd(seed + i * 5) * 0.35) * s, 2), std({ color: cols[i % 4] }));
    b.position.set(Math.cos(a) * r, (2.9 + rnd(seed + i * 7) * 1.0) * s, Math.sin(a) * r); b.scale.set(1, 0.85, 1); g.add(b); }
  const grate = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.03, 20), std({ color: "#3a3430", metalness: 0.4 }), false); grate.position.y = 0.012; g.add(grate);
  return g;
};
/** a blue US-style MAILBOX on legs (rounded top) */
export const makeMailbox = () => { const g = new THREE.Group(); const blue = std({ color: "#2e4a8a", roughness: 0.5, metalness: 0.2 });
  const b = box(g, 0.5, 0.75, 0.48, 0.05, blue, 0, 0.75, 0); void b;
  const top = mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.5, 20, 1, false, 0, Math.PI), blue); top.rotation.z = Math.PI / 2; top.rotation.y = Math.PI / 2; top.position.y = 1.12; g.add(top);
  for (const x of [-0.2, 0.2]) for (const z of [-0.18, 0.18]) box(g, 0.05, 0.4, 0.05, 0.01, std({ color: "#1e2e5a" }), x, 0.2, z);
  box(g, 0.32, 0.05, 0.03, 0.01, std({ color: "#a8a8a8", metalness: 0.6 }), 0, 1.0, 0.25);
  const lab = plane(g, 0.3, 0.1, std({ map: signTex(128, 40, (x, w, h) => { x.fillStyle = "#2e4a8a"; x.fillRect(0, 0, w, h); x.fillStyle = "#f2f2f2"; x.font = "bold 22px sans-serif"; x.fillText("US MAIL", 14, 28); }) }), 0, 0.82, 0.245); void lab;
  return g; };
/** a red fire hydrant */
export const makeHydrant = () => { const g = new THREE.Group(); const red = std({ color: "#c0342a", roughness: 0.5, metalness: 0.15 });
  g.add(mesh(lathe([[0, 0], [0.16, 0], [0.16, 0.06], [0.12, 0.08], [0.12, 0.5], [0.14, 0.52], [0.14, 0.56], [0.1, 0.6], [0.06, 0.7], [0, 0.72]], 18), red));
  for (const s of [-1, 1]) { const n = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), red); n.rotation.z = Math.PI / 2; n.position.set(s * 0.15, 0.4, 0); g.add(n); }
  return g; };
/** a bench (wood slats, iron ends) */
const makeBench = () => { const g = new THREE.Group(); const wood = std({ color: "#9a6a3e" }), iron = std({ color: "#2a2a2c", metalness: 0.3 });
  for (let i = 0; i < 3; i++) box(g, 1.6, 0.04, 0.12, 0.015, wood, 0, 0.45, -0.15 + i * 0.14);
  for (let i = 0; i < 2; i++) box(g, 1.6, 0.11, 0.04, 0.015, wood, 0, 0.62 + i * 0.15, -0.27);
  for (const x of [-0.72, 0.72]) { box(g, 0.05, 0.45, 0.42, 0.01, iron, x, 0.225, -0.05); box(g, 0.05, 0.5, 0.05, 0.01, iron, x, 0.7, -0.27); }
  return g; };

// ================================================================== the BANK (stone front, 4 columns, pediment, brass CITY TRUST sign, bronze + glass doors)
const makeBank = (S: ST, night: boolean) => {
  const g = new THREE.Group(); const W = 10, H = 7.4;
  const stoneM = (w: number, h: number) => texM(S.stone, w, h, 2.4, { color: "#fff6e8" });
  box(g, W, H, 0.6, 0.04, stoneM(W, H), 0, H / 2, -0.3);
  // steps across the front
  for (let i = 0; i < 3; i++) box(g, W - 1 - i * 0.2, 0.16, 0.5 + (2 - i) * 0.32, 0.03, stoneM(W, 0.5), 0, 0.08 + i * 0.16, 0.3 + (2 - i) * 0.16);
  // columns (fluted look: lathe + base + capital)
  const colM = std({ color: "#f2e6d0", roughness: 0.8 });
  for (const x of [-3.3, -1.1, 1.1, 3.3]) { const c = new THREE.Group(); c.position.set(x, 0.48, 0.65); g.add(c);
    c.add(mesh(lathe([[0, 0], [0.42, 0], [0.42, 0.14], [0.36, 0.2], [0.33, 0.3], [0.29, 4.6], [0.36, 4.7], [0.44, 4.8], [0.44, 4.95], [0, 4.95]], 28), colM));
    for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; const f = mesh(new THREE.CylinderGeometry(0.035, 0.035, 4.2, 6), std({ color: "#ddd0b8" }), false); f.position.set(Math.cos(a) * 0.295, 2.45, Math.sin(a) * 0.295); c.add(f); } }
  // entablature + pediment
  box(g, W + 0.3, 0.55, 1.5, 0.04, stoneM(W, 0.6), 0, 5.72, 0.45);
  box(g, W + 0.5, 0.18, 1.6, 0.03, std({ color: "#e8dac0" }), 0, 6.06, 0.48);
  { const sh = new THREE.Shape(); sh.moveTo(-5.3, 0); sh.lineTo(5.3, 0); sh.lineTo(0, 1.25); sh.closePath(); const ped = mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), std({ color: "#eadcc4" })); ped.position.set(0, 6.15, -0.2); g.add(ped); }
  // brass sign on the frieze: CITY TRUST BANK
  const sign = signTex(1024, 128, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#f0d088"); gr.addColorStop(0.5, "#c8963e"); gr.addColorStop(1, "#8a5e22"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#5a3a12"; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = "#3a2408"; x.font = "bold 84px serif"; x.textAlign = "center"; x.fillText("CITY  TRUST  BANK", w / 2, 96); });
  plane(g, 6.4, 0.8, std({ map: sign, roughness: 0.4, metalness: 0.35, emissive: "#ffcc70", emissiveIntensity: 0.12 }), 0, 5.72, 1.21);
  // doors (bronze frame, glass) + tall windows between the columns
  const bronze = std({ color: "#8a5a2e", metalness: 0.5, roughness: 0.4 });
  box(g, 2.0, 3.2, 0.12, 0.03, bronze, 0, 2.08, 0.05);
  for (const s of [-1, 1]) { const gl = plane(g, 0.82, 2.9, std({ map: paneTex(night, 3 + s), roughness: 0.2, emissive: night ? "#ffb860" : "#000000", emissiveIntensity: night ? 0.9 : 0 }), s * 0.45, 2.05, 0.12); void gl;
    box(g, 0.05, 0.4, 0.05, 0.02, std({ color: "#e0b860", metalness: 0.7, roughness: 0.3 }), s * 0.12, 2.0, 0.16); }
  box(g, 2.3, 0.35, 0.2, 0.03, stoneM(2.3, 0.35), 0, 3.85, 0.1);
  for (const x of [-4.4, -2.2, 2.2, 4.4]) { const wn = new THREE.Group(); wn.position.set(x, 2.6, 0.02); g.add(wn);
    plane(wn, 1.1, 2.4, std({ map: paneTex(night, 11 + x), roughness: 0.25, emissive: night ? "#ffb860" : "#000000", emissiveIntensity: night ? 0.9 : 0 }), 0, 0, 0.03);
    for (const [w, h, xx, yy] of [[1.3, 0.12, 0, 1.26], [1.4, 0.16, 0, -1.28], [0.1, 2.5, -0.6, 0], [0.1, 2.5, 0.6, 0], [0.06, 2.4, 0, 0], [1.1, 0.06, 0, 0.5]] as number[][]) box(wn, w, h, 0.1, 0.02, bronze, xx, yy, 0.06); }
  // brass lanterns by the door + planters
  for (const s of [-1, 1]) { const lp = new THREE.Group(); lp.position.set(s * 1.4, 2.6, 0.25); g.add(lp); box(lp, 0.2, 0.34, 0.2, 0.04, std({ color: "#3a2a1a", metalness: 0.4 }), 0, 0, 0);
    const pn = box(lp, 0.15, 0.26, 0.21, 0.03, std({ color: "#f4e0b0", emissive: "#ffb860", emissiveIntensity: night ? 2 : 0.05 }), 0, 0, 0); void pn;
    const pt = new THREE.Group(); pt.position.set(s * 4.9, 0.48, 1.1); g.add(pt); pt.add(mesh(lathe([[0, 0], [0.3, 0], [0.36, 0.5], [0, 0.5]], 18), std({ color: "#7a5a3e" })));
    for (let i = 0; i < 6; i++) { const b = mesh(new THREE.IcosahedronGeometry(0.2, 1), std({ color: ["#4e6e30", "#5e7e3a"][i % 2] })); b.position.set((rnd(i + s * 9) - 0.5) * 0.4, 0.65 + rnd(i * 3) * 0.2, (rnd(i * 5) - 0.5) * 0.3); pt.add(b); } }
  return g;
};

// ================================================================== a BRICK SHOP (2-3 storeys, awning, display window, upper windows, cornice)
const makeShop = (S: ST, o: { w: number; h: number; brick: "red" | "cream"; awning: string; sign: string; signCol: string; seed: number; night: boolean }) => {
  const g = new THREE.Group(); const { w, h } = o;
  const bm = texM(o.brick === "red" ? S.brick : S.brickCream, w, h, 1.2, { color: "#ffffff" });
  box(g, w, h, 0.5, 0.03, bm, 0, h / 2, -0.25);
  box(g, w + 0.3, 0.35, 0.7, 0.04, std({ color: o.brick === "red" ? "#e8dcc4" : "#7a4a32" }), 0, h - 0.1, -0.15);
  // shop front: wood frame + display glass + door
  const wood = std({ color: o.awning === "#2e5a3e" ? "#2e4a36" : "#5a3a24", roughness: 0.6 });
  box(g, w - 0.4, 3.0, 0.14, 0.03, wood, 0, 1.5, 0.05);
  plane(g, w - 1.9, 2.0, std({ map: paneTex(o.night, o.seed), roughness: 0.2, emissive: o.night ? "#ffb860" : "#000", emissiveIntensity: o.night ? 1.0 : 0 }), -0.5, 1.45, 0.13);
  plane(g, 0.9, 2.3, std({ map: paneTex(o.night, o.seed + 1), roughness: 0.3, emissive: o.night ? "#ffb860" : "#000", emissiveIntensity: o.night ? 0.8 : 0 }), w / 2 - 0.85, 1.25, 0.13);
  box(g, w - 0.3, 0.45, 0.2, 0.03, wood, 0, 2.85, 0.1);
  plane(g, w - 1.2, 0.36, std({ map: signTex(512, 64, (x, ww, hh) => { x.fillStyle = "#f4e6c8"; x.fillRect(0, 0, ww, hh); x.fillStyle = o.signCol; x.font = "bold 44px serif"; x.textAlign = "center"; x.fillText(o.sign, ww / 2, 48); }) }), 0, 2.85, 0.21);
  // striped awning (rounded drop front)
  const aw = new THREE.Group(); aw.position.set(0, 3.25, 0.2); g.add(aw);
  const stripes = signTex(256, 64, (x, ww, hh) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#f2e8d4" : o.awning; x.fillRect(i * ww / 8, 0, ww / 8, hh); } });
  const ag = new THREE.CylinderGeometry(0.9, 0.9, w - 0.6, 24, 1, true, 0, Math.PI / 2); const am = mesh(ag, std({ map: stripes, side: THREE.DoubleSide, roughness: 0.85 })); am.rotation.z = Math.PI / 2; am.rotation.y = 0; am.position.set(0, -0.6, -0.15); aw.add(am);
  // upper windows
  const floors = Math.max(1, Math.floor((h - 3.6) / 2.4));
  for (let f = 0; f < floors; f++) for (let i = 0; i < Math.max(2, Math.round(w / 2.2)); i++) { const n = Math.max(2, Math.round(w / 2.2)); const x = -w / 2 + (i + 0.5) * w / n, y = 4.7 + f * 2.4;
    const lit = o.night && rnd(o.seed * 7 + i + f * 3) > 0.35;
    plane(g, 0.9, 1.4, std({ map: paneTex(lit, o.seed + i * 5 + f), roughness: 0.25, emissive: lit ? "#ffb860" : "#000", emissiveIntensity: lit ? 1.1 : 0 }), x, y, 0.02);
    box(g, 1.15, 0.14, 0.2, 0.03, std({ color: "#ece0c8" }), x, y - 0.78, 0.08); box(g, 1.1, 0.12, 0.12, 0.03, std({ color: "#ece0c8" }), x, y + 0.76, 0.04);
    box(g, 0.05, 1.4, 0.06, 0.01, std({ color: "#f2e8d4" }), x, y, 0.05); }
  return g;
};

// ================================================================== THE BANK STREET (golden hour). x along the street; sidewalk z -6..-2.4 (y 0); road z -2.4..7 (y -0.16)
export const STREET = { curb: -2.4, front: -6.0, park: -1.25, road: -0.16 };
export const makeStreet = (S: ST) => {
  const g = new THREE.Group();
  const road = mesh(new THREE.PlaneGeometry(90, 14), std({ map: rep(S.asphalt, 90 / 4, 14 / 4), roughness: 0.9 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, -0.16, 4.6); g.add(road);
  // lane markings (thick, painted, soft): yellow centre dashes + white parking line
  for (let x = -44; x < 44; x += 4) { const d = mesh(new THREE.PlaneGeometry(2.0, 0.16), std({ color: "#e8c050", roughness: 0.8 }), false); d.rotation.x = -Math.PI / 2; d.position.set(x, -0.155, 3.0); g.add(d); }
  { const l = mesh(new THREE.PlaneGeometry(90, 0.12), std({ color: "#ece6d8" }), false); l.rotation.x = -Math.PI / 2; l.position.set(0, -0.155, 0.2); g.add(l); }
  const walk = mesh(new THREE.PlaneGeometry(90, 3.6), std({ map: rep(S.walk, 90 / 3, 3.6 / 3), roughness: 0.85 }), false); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0, -4.2); g.add(walk);
  box(g, 90, 0.2, 0.25, 0.05, std({ color: "#b8ae9c" }), 0, -0.07, STREET.curb + 0.05);
  // far side: a low row of shops across the road (seen in reverse shots)
  const far = mesh(new THREE.PlaneGeometry(90, 3.6), std({ map: rep(S.walk, 90 / 3, 3.6 / 3) }), false); far.rotation.x = -Math.PI / 2; far.position.set(0, 0, 13.4); g.add(far);
  box(g, 90, 0.2, 0.25, 0.05, std({ color: "#b8ae9c" }), 0, -0.07, 11.6);
  // buildings on the near side (facing +z at z = front)
  const bank = makeBank(S, false); bank.position.set(0, 0, STREET.front); g.add(bank);
  const shops: [number, number, number, "red" | "cream", string, string, string][] = [[-8.4, 6.4, 8.6, "red", "#2e5a3e", "HARDWARE", "#2e5a3e"], [-15.0, 6.6, 7.2, "cream", "#a83a2e", "BAKERY", "#a83a2e"], [-21.6, 6.4, 9.8, "red", "#2e4a7a", "BOOKS", "#2e4a7a"],
    [8.4, 6.4, 7.6, "cream", "#c8862e", "DINER", "#a8402e"], [15.0, 6.6, 9.4, "red", "#6a3a5a", "FLOWERS", "#6a3a5a"], [21.6, 6.4, 7.0, "cream", "#2e5a3e", "BARBER", "#2e4a7a"]];
  shops.forEach(([x, w, h, b, aw, sg, sc], i) => { const s = makeShop(S, { w, h, brick: b, awning: aw, sign: sg, signCol: sc, seed: 60 + i * 9, night: false }); s.position.set(x, 0, STREET.front); g.add(s); });
  // far side shops (facing -z)
  [-14, -7, 0, 7, 14].forEach((x, i) => { const s = makeShop(S, { w: 6.6, h: 7 + (i % 2) * 2.2, brick: i % 2 ? "red" : "cream", awning: ["#a83a2e", "#2e5a3e", "#c8862e"][i % 3], sign: ["GROCER", "CAFE", "TAILOR", "PHARMACY", "BAKERY"][i], signCol: "#5a3a24", seed: 120 + i * 7, night: false });
    s.position.set(x, 0, 15.2); s.rotation.y = Math.PI; g.add(s); });
  // street furniture: lamps (off by day), trees, mailbox, hydrant, bench
  const lamps = [-19, -4.6, 9, 19].map((x) => { const l = makeStreetLamp(); l.g.position.set(x, 0, -2.85); g.add(l.g); return l; });
  for (const [x, sd] of [[-12.4, 1], [6.4, 2], [-18.5, 3], [18.5, 4]] as number[][]) { const t = makeStreetTree(sd * 11, 1.05); t.position.set(x, 0, -3.0); g.add(t); }
  const mailbox = makeMailbox(); mailbox.position.set(3.45, 0, -3.0); g.add(mailbox);
  const hyd = makeHydrant(); hyd.position.set(-10.8, 0, -2.85); g.add(hyd);
  const bench = makeBench(); bench.position.set(-9.6, 0, -4.8); g.add(bench);
  return { g, lamps, mailbox, tree: V(-6.2, 0, -3.0) };
};

// ================================================================== the ARMORED TRUCK (local: front = +x, ground y = 0, curb side = -z). L 5.6, W 2.3, H 2.9
export const TRUCK = { L: 5.6, W: 2.3, H: 2.9 };
export const makeTruck = (T: TT) => {
  const g = new THREE.Group();
  const white = std({ color: "#ece8e0", roughness: 0.42, metalness: 0.08 }), steel = std({ color: "#3e4246", roughness: 0.5, metalness: 0.45 }), dark = std({ color: "#26282a", roughness: 0.6 });
  const tyreM = std({ color: "#2a2a2c", roughness: 0.9 }), hubM = std({ color: "#b8b8b4", metalness: 0.7, roughness: 0.3 }), glassM = std({ color: "#3e5260", roughness: 0.1, metalness: 0.3 });
  const body = new THREE.Group(); g.add(body);
  // chassis + bumpers
  box(body, 5.4, 0.35, 2.0, 0.08, dark, 0, 0.62, 0);
  box(body, 0.32, 0.38, 2.36, 0.1, steel, 2.82, 0.62, 0); box(body, 0.3, 0.36, 2.36, 0.1, steel, -2.82, 0.62, 0);
  // the armored box (rear 3.7 m), rounded edges; the logo panel each side
  // the armored box: solid front part + a HOLLOW cargo hold at the back (walls, roof, floor) so the open rear doors show the cash
  box(body, 1.85, 2.15, 2.3, 0.16, white, 0.0, 1.86, 0);
  { const inner = std({ color: "#5e5a54", roughness: 0.8 });
    // dark steel liner inside the hold (the white is only the outside skin)
    box(body, 1.9, 0.02, 2.15, 0.005, inner, -1.85, 2.83, 0); for (const s of [-1, 1]) box(body, 1.9, 2.0, 0.02, 0.005, inner, -1.85, 1.86, s * 1.045);
    box(body, 1.95, 0.1, 2.3, 0.04, white, -1.85, 2.885, 0); box(body, 1.95, 0.1, 2.3, 0.04, inner, -1.85, 0.835, 0);
    for (const s of [-1, 1]) box(body, 1.95, 2.15, 0.1, 0.04, white, -1.85, 1.86, s * 1.1);
    box(body, 0.05, 2.0, 2.15, 0.02, inner, -0.93, 1.86, 0); }
  const logo = (side: number) => signTex(1024, 512, (x, w, h) => { x.fillStyle = "#ece8e0"; x.fillRect(0, 0, w, h);
    x.fillStyle = "#2e4a7a"; x.fillRect(0, h * 0.72, w, h * 0.1); x.fillStyle = "#c8963e"; x.fillRect(0, h * 0.84, w, h * 0.03);
    x.fillStyle = "#2e4a7a"; x.beginPath(); x.arc(w * 0.2, h * 0.38, h * 0.2, 0, 7); x.fill(); x.fillStyle = "#e8c060"; x.font = "bold 150px serif"; x.textAlign = "center"; x.fillText("$", w * 0.2, h * 0.47);
    x.fillStyle = "#2e4a7a"; x.font = "bold 120px sans-serif"; x.textAlign = "left"; x.fillText("CITY TRUST", w * 0.36, h * 0.42); x.font = "bold 58px sans-serif"; x.fillStyle = "#5a6a7a"; x.fillText("ARMORED TRANSPORT", w * 0.37, h * 0.6); void side; });
  for (const s of [-1, 1]) { const p = plane(body, 3.4, 1.7, std({ map: logo(s), roughness: 0.45 }), -0.95, 1.92, s * 1.152, s > 0 ? 0 : Math.PI); void p; }
  // rivet strips + small thick side windows (gun ports) on the box
  for (const s of [-1, 1]) { for (const x of [-2.6, 0.7]) box(body, 0.06, 2.0, 0.04, 0.02, std({ color: "#cfcac0" }), x, 1.86, s * 1.16);
    box(body, 0.42, 0.26, 0.06, 0.06, glassM, 0.35, 2.5, s * 1.155); box(body, 0.5, 0.34, 0.05, 0.06, dark, 0.35, 2.5, s * 1.15); }
  // cab (front 1.7 m): lower nose + rounded cab with windscreen + side windows
  box(body, 1.25, 1.05, 2.2, 0.22, white, 2.2, 1.28, 0);
  for (const s of [-1, 1]) { box(body, 1.55, 0.4, 0.08, 0.03, white, 1.6, 1.8, s * 1.08); box(body, 0.38, 1.1, 0.08, 0.03, white, 1.0, 2.15, s * 1.08); box(body, 0.28, 1.1, 0.08, 0.03, white, 2.24, 2.15, s * 1.08); } box(body, 1.55, 0.12, 2.24, 0.05, white, 1.6, 2.66, 0); box(body, 0.1, 1.1, 2.24, 0.04, white, 0.88, 2.15, 0);
  { const ws = mesh(roundedBox(0.08, 0.72, 1.9, 0.05, 3), std({ color: "#a8c0cc", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35, depthWrite: false })); ws.position.set(2.37, 2.28, 0); ws.rotation.z = -0.18; body.add(ws); }
  const cabGlass = std({ color: "#a8c0cc", roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.28, depthWrite: false });
  for (const s of [-1, 1]) box(body, 0.9, 0.62, 0.05, 0.08, cabGlass, 1.65, 2.3, s * 1.115);
  box(body, 1.3, 0.05, 2.0, 0.02, dark, 1.75, 1.62, 0);   // cab floor / dash shelf
  for (const s of [-0.5, 0.5]) { box(body, 0.5, 0.14, 0.62, 0.06, std({ color: "#5a4a3e" }), 1.45, 1.82, s); box(body, 0.14, 0.7, 0.6, 0.06, std({ color: "#5a4a3e" }), 1.15, 2.2, s); }
  box(body, 0.3, 0.4, 2.0, 0.05, dark, 2.25, 1.85, 0);
  { const wh = mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 24), dark); wh.position.set(2.0, 2.1, 0.5); wh.rotation.y = Math.PI / 2; wh.rotation.x = 0.5; body.add(wh); }
  // headlights (round, chrome rings), grille, mirrors, beacon on the roof
  for (const s of [-1, 1]) { const hl = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 24), std({ color: "#fff4d8", emissive: "#ffe0a0", emissiveIntensity: 0.25, roughness: 0.2 })); hl.rotation.z = Math.PI / 2; hl.position.set(2.86, 1.25, s * 0.78); body.add(hl);
    const rg = mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 24), hubM); rg.rotation.y = Math.PI / 2; rg.position.set(2.88, 1.25, s * 0.78); body.add(rg);
    const mr = box(body, 0.08, 0.3, 0.16, 0.04, dark, 2.15, 2.35, s * 1.32); void mr; body.add(tube([V(2.2, 2.2, s * 1.1), V(2.2, 2.25, s * 1.3)], 0.02, dark)); }
  box(body, 0.08, 0.5, 1.1, 0.04, dark, 2.86, 1.35, 0);
  for (let i = 0; i < 4; i++) box(body, 0.1, 0.05, 1.0, 0.02, steel, 2.9, 1.17 + i * 0.12, 0);
  // rear: heavy double doors on hinges (+ cash stacks inside), tail lights, step
  const rearX = -2.84;
  box(body, 0.1, 2.0, 2.2, 0.04, dark, rearX + 3.0, 1.86, 0);   // the cargo bulkhead (behind the cash shelves)
  { const cl2 = new THREE.PointLight("#ffcc70", 0, 3.2, 1.5); cl2.position.set(rearX + 1.2, 1.9, 0); body.add(cl2); body.userData.cashLight = cl2; }
  const inside = new THREE.Group(); inside.position.set(rearX + 0.9, 0.8, 0); body.add(inside);
  for (const [z, y] of [[-0.55, 0], [0.5, 0], [-0.55, 0.62], [0.5, 0.62]] as number[][]) { const s2 = makeCashStack(T, 4, 4, 4, (z + 2) * 7 + y * 3); s2.position.set(0, y, z); s2.scale.setScalar(1.6); inside.add(s2);
    const shelf = mesh(roundedBox(1.4, 0.05, 0.7, 0.01, 2), steel); shelf.position.set(0, y - 0.03, z); inside.add(shelf); }
  const cashGlow = glow("#ffd890", 2.8, 0); cashGlow.position.set(rearX + 0.6, 1.9, 0); body.add(cashGlow);
  const doors = [-1, 1].map((s) => { const hinge = new THREE.Group(); hinge.position.set(rearX - 0.04, 1.86, s * 1.1); body.add(hinge);
    const d = box(hinge, 0.1, 2.0, 1.08, 0.05, white, -0.05, 0, -s * 0.54); void d;
    box(hinge, 0.04, 0.3, 0.42, 0.04, glassM, -0.11, 0.5, -s * 0.54); box(hinge, 0.06, 0.12, 0.3, 0.03, steel, -0.12, -0.1, -s * 0.85);
    for (const y of [-0.7, 0.7]) box(hinge, 0.12, 0.14, 0.12, 0.03, steel, -0.04, y, -s * 0.03);
    return { hinge, s }; });
  for (const s of [-1, 1]) { box(body, 0.06, 0.32, 0.14, 0.03, std({ color: "#c8302a", emissive: "#a02018", emissiveIntensity: 0.3 }), rearX - 0.06, 1.0, s * 1.0); }
  box(body, 0.4, 0.06, 1.4, 0.02, steel, rearX - 0.15, 0.48, 0);
  // wheels: chunky tyres + hubs (2 axles, rear dual look)
  const wheels: THREE.Group[] = [];
  for (const x of [1.95, -1.75]) for (const s of [-1, 1]) { const wg = new THREE.Group(); wg.position.set(x, 0.52, s * 1.02); g.add(wg); wheels.push(wg);
    const ty = mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.42, 32), tyreM); ty.rotation.x = Math.PI / 2; wg.add(ty);
    for (const k of [-1, 1]) { const tr = mesh(new THREE.TorusGeometry(0.42, 0.1, 10, 32), tyreM); tr.position.z = k * 0.15; wg.add(tr); }
    const hub = mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.44, 24), hubM); hub.rotation.x = Math.PI / 2; wg.add(hub);
    const cap = mesh(new THREE.SphereGeometry(0.12, 16, 10), hubM); cap.position.z = s * 0.22; cap.scale.z = 0.5; wg.add(cap);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const nut = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.05, 6), dark); nut.rotation.x = Math.PI / 2; nut.position.set(Math.cos(a) * 0.19, Math.sin(a) * 0.19, s * 0.22); wg.add(nut); }
    // wheel arch (dark, rounded) over each wheel
    const arch = mesh(new THREE.TorusGeometry(0.62, 0.09, 8, 24, Math.PI), dark); arch.position.set(x, 0.62, s * 1.12); g.add(arch); }
  /** k 0..1: the rear doors swing open */
  const setDoors = (k: number) => { doors.forEach(({ hinge, s }) => (hinge.rotation.y = s * 1.9 * k)); cashGlow.material.opacity = 0.04 * k; inside.visible = k > 0.01; (body.userData.cashLight as THREE.PointLight).intensity = 0.12 * k; };
  setDoors(0);
  return { g, body, setDoors, wheels };
};

// ================================================================== the SHRINK RAY (3D, for close-ups + the table). local: barrel along +x, grip down; origin = grip top
export const makeRay = () => {
  const g = new THREE.Group();
  const brass = std({ color: "#e8bc60", metalness: 0.35, roughness: 0.4 }), copper = std({ color: "#c87444", metalness: 0.3, roughness: 0.42 }), dark = std({ color: "#3a2a20", roughness: 0.6 });
  // body: fat brass cylinder with copper rings, a fin, the grip (wood) + red trigger
  const bd = mesh(lathe([[0, -0.12], [0.05, -0.12], [0.06, -0.1], [0.06, 0.1], [0.045, 0.14], [0.03, 0.17], [0, 0.17]], 24), brass); bd.rotation.z = -Math.PI / 2; bd.position.set(0.05, 0.06, 0); g.add(bd);
  for (const x of [-0.04, 0.05, 0.13]) { const rg = mesh(new THREE.TorusGeometry(0.061, 0.009, 8, 24), copper); rg.rotation.y = Math.PI / 2; rg.position.set(x, 0.06, 0); g.add(rg); }
  const fin = box(g, 0.12, 0.05, 0.012, 0.01, copper, 0.02, 0.12, 0); void fin;
  const grip = box(g, 0.05, 0.13, 0.045, 0.018, std({ color: "#7a4a2a", roughness: 0.6 }), -0.03, -0.04, 0); grip.rotation.z = 0.25;
  const trig = box(g, 0.018, 0.04, 0.016, 0.006, std({ color: "#d02a22", roughness: 0.4 }), 0.025, -0.01, 0); trig.rotation.z = 0.3;
  g.add(tube([V(0.0, 0.0, 0), V(0.04, -0.035, 0), V(0.07, 0.0, 0)], 0.004, brass));
  // nozzle cone + the glass bulb with a glowing coil inside
  const cone = mesh(lathe([[0.03, 0], [0.045, 0.06], [0.05, 0.07], [0, 0.07]], 20), copper); cone.rotation.z = -Math.PI / 2; cone.position.set(0.21, 0.06, 0); g.add(cone);
  const bulbM = std({ color: "#f8f0e0", transparent: true, opacity: 0.45, roughness: 0.05, emissive: "#ffd080", emissiveIntensity: 0.1 });
  const bulb = mesh(new THREE.SphereGeometry(0.045, 20, 14), bulbM, false); bulb.position.set(0.31, 0.06, 0); g.add(bulb);
  const coilM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 0.7, 0.3), toneMapped: false });
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 22 }, (_, i) => V(0.285 + i * 0.0025, 0.06 + 0.018 * Math.cos(i * 1.4), 0.018 * Math.sin(i * 1.4)))), 60, 0.0028, 5), coilM); g.add(coil);
  const halo = glow("#ffc060", 0.3, 0); halo.position.copy(bulb.position); g.add(halo);
  // taped wires + the top light that blinks with the beeps
  for (const [c, z, k] of [["#c03028", 0.04, 1], ["#2c5a9a", -0.04, 1.2], ["#d8b030", 0.0, 0.8]] as [string, number, number][]) g.add(tube([V(-0.06, 0.08, z * 0.5), V(-0.02, 0.15 * k, z), V(0.12, 0.13, z * 1.2), V(0.2, 0.09, z * 0.6)], 0.004, std({ color: c, roughness: 0.6 }), 16, 5));
  for (const x of [-0.06, 0.12]) box(g, 0.03, 0.13, 0.13, 0.012, std({ color: "#8e9294", roughness: 0.85 }), x, 0.06, 0);
  const ledM = std({ color: "#ff4030", emissive: "#ff2010", emissiveIntensity: 0.1, roughness: 0.3 });
  const led = mesh(new THREE.SphereGeometry(0.026, 14, 10), ledM, false); led.position.set(0.06, 0.13, 0); g.add(led);
  box(g, 0.05, 0.02, 0.05, 0.008, dark, 0.06, 0.115, 0);
  const ledHalo = glow("#ff6040", 0.3, 0); ledHalo.position.copy(led.position); g.add(ledHalo);
  const light = new THREE.PointLight("#ffb050", 0, 1.8, 1.6); light.position.set(0.35, 0.06, 0.05); g.add(light);
  // a toggle switch on the body (flipped by the thumb)
  box(g, 0.05, 0.016, 0.04, 0.006, dark, -0.02, 0.122, 0);
  const swPivot = new THREE.Group(); swPivot.position.set(-0.02, 0.13, 0); g.add(swPivot);
  const lever = box(swPivot, 0.008, 0.045, 0.008, 0.003, std({ color: "#d8d4cc", metalness: 0.5, roughness: 0.3 }), 0, 0.02, 0); void lever;
  const knob = mesh(new THREE.SphereGeometry(0.008, 10, 8), std({ color: "#d02a22" })); knob.position.y = 0.043; swPivot.add(knob);
  const setSwitch = (k: number) => { swPivot.rotation.z = 0.55 - 1.1 * k; };
  setSwitch(0);
  /** lit 0..1 = bulb + coil glow; blink 0..1 = the top light */
  const set = (lit: number, blink = 0) => { coilM.color.setRGB(1.2 + 2.2 * lit, 0.7 + 1.4 * lit, 0.3 + 0.5 * lit); bulbM.emissiveIntensity = 0.1 + 1.6 * lit; halo.material.opacity = 0.8 * lit; halo.scale.setScalar(0.15 + 0.3 * lit); light.intensity = 1.5 * lit;
    ledM.emissiveIntensity = 0.1 + 3.5 * blink; ledHalo.material.opacity = 0.9 * blink; };
  set(0, 0);
  return { g, set, setSwitch, muzzle: V(0.36, 0.06, 0) };
};

// ================================================================== the retro chrome TOASTER (two slots, black lever). origin = bottom centre; front = +z. 0.32 x 0.22 x 0.18
export const makeToaster = () => {
  const g = new THREE.Group(); const chrome = std({ color: "#e4dcd0", metalness: 0.62, roughness: 0.2 }), black = std({ color: "#1e1c1c", roughness: 0.5 });
  const b = mesh(roundedBox(0.32, 0.2, 0.18, 0.07, 5), chrome); b.position.y = 0.11; g.add(b);
  box(g, 0.34, 0.02, 0.2, 0.01, black, 0, 0.012, 0);
  for (const x of [-0.065, 0.065]) { box(g, 0.035, 0.012, 0.13, 0.006, black, x, 0.212, 0);
    const toast = box(g, 0.03, 0.06, 0.11, 0.012, std({ color: "#d8a060", roughness: 0.9 }), x, 0.2, 0); toast.userData.toast = true; }
  box(g, 0.025, 0.05, 0.04, 0.01, black, 0.17, 0.15, 0);
  const knob = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.015, 16), black); knob.rotation.x = Math.PI / 2; knob.position.set(0.09, 0.07, 0.093); g.add(knob);
  const stripe = box(g, 0.28, 0.012, 0.005, 0.004, std({ color: "#c8a060", metalness: 0.4 }), 0, 0.06, 0.09); void stripe;
  for (const x of [-0.12, 0.12]) for (const z of [-0.06, 0.06]) { const f = mesh(new THREE.SphereGeometry(0.014, 8, 6), black); f.position.set(x, 0.006, z); g.add(f); }
  return g;
};
/** a sugar cube (rounded, sparkly white) */
export const makeSugar = () => { const g = new THREE.Group(); const m = std({ map: signTex(64, 64, (x, w, h) => { x.fillStyle = "#f6f2ea"; x.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { x.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.9)" : "rgba(200,190,170,0.5)"; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }), roughness: 0.7 });
  const c = mesh(roundedBox(0.016, 0.016, 0.016, 0.002, 2), m); c.position.y = 0.008; g.add(c); return g; };

// ================================================================== the SHRINK ORB: the Teleport portal disc turned to face the camera (reads as a glowing orb) + a sparkle burst
export const makeOrb = () => {
  const p = makePortal(); const g = new THREE.Group(); g.add(p.g);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.62, 0.25), transparent: true, opacity: 0.14, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide }));
  g.add(shell);
  const spM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.25, 0.55), toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const stars = Array.from({ length: 26 }, () => { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.02, 0), spM); s.scale.set(1, 3, 1); g.add(s); return s; });
  const pop = glow("#ffe0a0", 1, 0); g.add(pop);
  /** k = orb size 0..1, r = radius (m), burst = seconds since the collapse (sparkle burst; <0 none), cam: the disc faces it */
  const fxMeshes: THREE.Object3D[] = []; p.g.traverse((o) => { if ((o as THREE.Mesh).isMesh && o !== p.g.children[0]) fxMeshes.push(o); });
  const fxMats: [THREE.MeshBasicMaterial, THREE.Color][] = []; p.g.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial; if ((o as THREE.Mesh).isMesh && m && m.isMeshBasicMaterial && !fxMats.some((e) => e[0] === m)) fxMats.push([m, m.color.clone()]); });
  const tick = (t: number, k: number, r: number, cam: THREE.Camera, burst = -1, gain = 0.5) => {
    fxMats.forEach(([m, c]) => m.color.copy(c).multiplyScalar(Math.min(1, gain * 1.2)));
    const small = r < 0.3;
    p.g.lookAt(cam.position); p.tick(t, k, r); fxMeshes.forEach((o) => (o.visible = !small)); p.light.intensity *= 0.6 * gain; p.mat.uniforms.uGain.value = gain; p.mat.uniforms.uAlpha.value = gain < 0.6 ? 0.45 : 1; p.mat.blending = gain < 0.6 ? THREE.AdditiveBlending : THREE.NormalBlending;
    p.g.children.forEach((c) => { const m = (c as THREE.Sprite).material as THREE.SpriteMaterial; if ((c as THREE.Sprite).isSprite) m.opacity *= gain * 0.8; });
    // keep the disc see-through enough that the object inside reads (glow never hides the shape)
    p.mat.uniforms.uOpen.value = 0.92; (p.g.children[0] as THREE.Mesh).renderOrder = 5;
    shell.visible = k > 0.01; shell.scale.setScalar(r * k * 1.02);
    const bOn = burst >= 0 && burst < 0.6; stars.forEach((s, i) => { s.visible = bOn; if (!bOn) return; const a = rnd(i * 3) * Math.PI * 2, e = (rnd(i * 5) - 0.5) * 2.4, sp = (0.6 + rnd(i * 7)) * r * 1.6 + 0.12;
      const d = V(Math.cos(a) * Math.cos(e), Math.sin(e) + 0.3, Math.sin(a) * Math.cos(e)); s.position.copy(d.multiplyScalar(sp * (1 - Math.exp(-burst * 6)))); s.position.y -= 0.6 * burst * burst; const sc = (1 - burst / 0.6) * Math.max(0.4, r * 1.2); s.scale.set(sc, sc * 3, sc); s.rotation.set(t * 9 + i, t * 7, 0); });
    pop.material.opacity = bOn ? 0.8 * gain * Math.exp(-burst * 7) : 0; pop.material.color.set("#ffb860"); pop.scale.setScalar(Math.max(0.3, r * 2.2) * (0.6 + burst)); };
  return { g, tick };
};

// ================================================================== GARY'S KITCHEN at dusk (origin = floor centre; window wall = +z street side, at z1)
export const KIT = { x0: -2.6, x1: 2.6, z0: -2.4, z1: 2.4, h: 2.7 };
export const TABLE = V(0.0, 0.76, 0.6);   // table-top centre
export const makeKitchen = (T: TT, S: ST) => {
  const g = new THREE.Group(); const K = KIT, W = K.x1 - K.x0, D = K.z1 - K.z0;
  const fl = mesh(new THREE.PlaneGeometry(W, D), std({ map: rep(S.checker, W / 0.6, D / 0.6), roughness: 0.6 }), false); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const wm = (w: number) => std({ map: rep(S.kpaper, w / 1.4, K.h / 1.4), roughness: 0.9 });
  plane(g, W, K.h, wm(W), 0, K.h / 2, K.z0); plane(g, D, K.h, wm(D), K.x0, K.h / 2, 0, Math.PI / 2); plane(g, D, K.h, wm(D), K.x1, K.h / 2, 0, -Math.PI / 2);
  const ceil = mesh(new THREE.PlaneGeometry(W, D), std({ color: "#e8dcc0" }), false); ceil.rotation.x = Math.PI / 2; ceil.position.y = K.h; g.add(ceil);
  const woodM = std({ map: T.oak, color: "#c89060", roughness: 0.55 }), dark = std({ map: T.oak, color: "#7a4a2a", roughness: 0.55 });
  // the street-side wall (+z) with the window: built of 4 pieces around the opening so the camera can look out
  const ww = std({ map: rep(S.kpaper, 1, 1), roughness: 0.9 });
  const WIN = { x: 0.0, y: 1.45, w: 1.5, h: 1.2 };
  for (const [w, h, x, y] of [[W / 2 - WIN.w / 2 + WIN.x, K.h, (K.x0 + WIN.x - WIN.w / 2) / 2, K.h / 2], [K.x1 - WIN.x - WIN.w / 2, K.h, (K.x1 + WIN.x + WIN.w / 2) / 2, K.h / 2], [WIN.w, WIN.y - WIN.h / 2, WIN.x, (WIN.y - WIN.h / 2) / 2], [WIN.w, K.h - WIN.y - WIN.h / 2, WIN.x, (K.h + WIN.y + WIN.h / 2) / 2]] as number[][]) {
    const m = ww.clone(); m.map = rep(S.kpaper, w / 1.4, h / 1.4); plane(g, w, h, m, x, y, K.z1, Math.PI); }
  const view = signTex(512, 400, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2a3466"); gr.addColorStop(0.3, "#7a5a78"); gr.addColorStop(0.42, "#e0905a"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    // the buildings across the street: their upper floors at our eye level (we're on the 2nd floor), roofline against the dusk sky
    const r = R(31); let px = -10; while (px < w) { const bw = 70 + r() * 80, top = 70 + r() * 70; x.fillStyle = ["#6a3a2e", "#7a4634", "#5e3a30"][Math.floor(r() * 3)]; x.fillRect(px, top, bw, 230 - top);
      x.fillStyle = "rgba(230,200,160,0.5)"; x.fillRect(px, top, bw, 6);
      for (let yy = top + 18; yy < 215; yy += 40) for (let xx = px + 10; xx < px + bw - 18; xx += 26) { x.fillStyle = r() < 0.6 ? "#ffc870" : "#5a4048"; x.fillRect(xx, yy, 13, 20); } px += bw + 4; }
    // the street far below: sidewalk, road, lamp globes + their pools, a parked car roof
    x.fillStyle = "#8a7a6a"; x.fillRect(0, 230, w, 40); x.fillStyle = "#4a4240"; x.fillRect(0, 270, w, h - 270); x.fillStyle = "#e8c050"; for (let xx = 10; xx < w; xx += 70) x.fillRect(xx, 330, 36, 5);
    for (const lx of [90, 330]) { x.fillStyle = "#26282a"; x.fillRect(lx - 2, 200, 4, 70); const g2 = x.createRadialGradient(lx, 200, 0, lx, 200, 34); g2.addColorStop(0, "rgba(255,226,160,1)"); g2.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = g2; x.fillRect(lx - 34, 166, 68, 68);
      const g3 = x.createRadialGradient(lx, 280, 0, lx, 280, 60); g3.addColorStop(0, "rgba(255,190,110,0.45)"); g3.addColorStop(1, "rgba(255,190,110,0)"); x.fillStyle = g3; x.fillRect(lx - 60, 250, 120, 70); }
    x.fillStyle = "#3a5a7a"; x.beginPath(); x.ellipse(220, 300, 60, 18, 0, 0, 7); x.fill(); x.fillStyle = "rgba(255,255,255,0.25)"; x.fillRect(190, 294, 40, 6); });
  plane(g, 3.4, 2.4, new THREE.MeshBasicMaterial({ map: view }), WIN.x, WIN.y, K.z1 + 0.9, Math.PI);
  const fm = std({ color: "#f0e6d4", roughness: 0.6 });
  for (const [w, h, x, y] of [[WIN.w + 0.16, 0.08, WIN.x, WIN.y + WIN.h / 2 + 0.02], [WIN.w + 0.3, 0.1, WIN.x, WIN.y - WIN.h / 2 - 0.03], [0.08, WIN.h + 0.1, WIN.x - WIN.w / 2 - 0.02, WIN.y], [0.08, WIN.h + 0.1, WIN.x + WIN.w / 2 + 0.02, WIN.y], [0.05, WIN.h, WIN.x, WIN.y], [WIN.w, 0.04, WIN.x, WIN.y]] as number[][])
    box(g, w, h, 0.1, 0.015, fm, x, y, K.z1 - 0.03);
  box(g, WIN.w + 0.4, 0.04, 0.2, 0.01, fm, WIN.x, WIN.y - WIN.h / 2 - 0.08, K.z1 - 0.1);
  const curtM = std({ color: "#c86a3a", roughness: 0.95, side: THREE.DoubleSide }); for (const s of [-1, 1]) { const c = mesh(new THREE.CylinderGeometry(0.14, 0.18, 1.7, 14, 1, true), curtM); c.scale.set(1, 1, 0.35); c.position.set(WIN.x + s * (WIN.w / 2 + 0.2), 1.6, K.z1 - 0.12); g.add(c); }
  box(g, WIN.w + 0.8, 0.03, 0.03, 0.01, std({ color: "#8a5a2e", metalness: 0.4 }), WIN.x, 2.5, K.z1 - 0.12);
  // wainscot
  for (const [w, x, z, ry] of [[W, 0, K.z0 + 0.02, 0], [D, K.x0 + 0.02, 0, Math.PI / 2], [D, K.x1 - 0.02, 0, Math.PI / 2]] as number[][]) { const wa = mesh(new THREE.BoxGeometry(w, 0.85, 0.03), dark); wa.position.set(x, 0.425, z); wa.rotation.y = ry; g.add(wa);
    const cap = mesh(roundedBox(w, 0.05, 0.06, 0.015, 2), woodM); cap.position.set(x, 0.87, z); cap.rotation.y = ry; g.add(cap); }
  // counter + cabinets + sink + stove along the back wall, upper cabinets, fridge in the corner
  const cab = std({ color: "#5e7e6a", roughness: 0.6 }), top = std({ color: "#ece4d4", roughness: 0.4 });
  box(g, 3.2, 0.88, 0.62, 0.03, cab, -0.4, 0.44, K.z0 + 0.33); box(g, 3.3, 0.05, 0.68, 0.02, top, -0.4, 0.905, K.z0 + 0.34);
  for (let i = 0; i < 5; i++) { box(g, 0.58, 0.7, 0.02, 0.02, std({ color: "#6e8e7a", roughness: 0.6 }), -1.68 + i * 0.64, 0.44, K.z0 + 0.645); const kn = mesh(new THREE.SphereGeometry(0.02, 8, 6), std({ color: "#d8a850", metalness: 0.6 })); kn.position.set(-1.45 + i * 0.64, 0.7, K.z0 + 0.66); g.add(kn); }
  for (let i = 0; i < 4; i++) box(g, 0.66, 0.62, 0.36, 0.03, cab, -1.55 + i * 0.7, 1.95, K.z0 + 0.2);
  box(g, 0.6, 0.04, 0.42, 0.01, std({ color: "#b8bcc0", metalness: 0.6, roughness: 0.3 }), -0.9, 0.93, K.z0 + 0.34);
  g.add(tube([V(-0.9, 0.93, K.z0 + 0.1), V(-0.9, 1.22, K.z0 + 0.1), V(-0.9, 1.2, K.z0 + 0.3)], 0.015, std({ color: "#c8ccd0", metalness: 0.8, roughness: 0.2 })));
  { const pot = mesh(lathe([[0, 0], [0.14, 0], [0.15, 0.16], [0.16, 0.17], [0, 0.17]], 20), std({ color: "#c8382a", roughness: 0.4 })); pot.position.set(0.4, 0.93, K.z0 + 0.36); g.add(pot);
    for (const x of [0.25, 0.6]) { const b = mesh(new THREE.TorusGeometry(0.09, 0.012, 6, 20), std({ color: "#2a2a2a" })); b.rotation.x = Math.PI / 2; b.position.set(x, 0.935, K.z0 + 0.36); g.add(b); } }
  { const fr = new THREE.Group(); fr.position.set(K.x1 - 0.45, 0, K.z0 + 0.4); g.add(fr); box(fr, 0.8, 1.9, 0.7, 0.1, std({ color: "#ece4d0", roughness: 0.35 }), 0, 0.95, 0); box(fr, 0.76, 0.02, 0.02, 0.01, std({ color: "#b8b0a0" }), 0, 1.25, 0.355);
    for (const y of [0.8, 1.55]) box(fr, 0.04, 0.3, 0.05, 0.02, std({ color: "#c8c0b0", metalness: 0.5 }), -0.3, y, 0.38);
    for (const [x, y, c] of [[0.1, 1.6, "#d84a3a"], [0.2, 1.45, "#3a7ac8"], [-0.05, 1.0, "#e8c040"]] as [number, number, string][]) box(fr, 0.1, 0.1, 0.01, 0.02, std({ color: c }), x, y, 0.36); }
  // a shelf on the side wall: the OLD TELEPORTER sits there (set by the scene), jars, a little plant
  const shelf = new THREE.Group(); shelf.position.set(K.x0 + 0.15, 1.55, -0.6); shelf.rotation.y = Math.PI / 2; g.add(shelf);
  box(shelf, 1.2, 0.04, 0.26, 0.01, woodM, 0, 0, 0);
  for (const [x, c] of [[-0.45, "#e8c070"], [-0.3, "#c86a3a"], [0.45, "#8aa060"]] as [number, string][]) { const j = mesh(lathe([[0, 0], [0.05, 0], [0.055, 0.14], [0.04, 0.16], [0, 0.16]], 16), std({ color: c, roughness: 0.4 })); j.position.set(x, 0.02, 0); shelf.add(j); }
  // the table (round-cornered, warm wood) + two chairs; a pendant lamp over it (warm light pool)
  const table = new THREE.Group(); table.position.set(TABLE.x, 0, TABLE.z); g.add(table);
  box(table, 1.4, 0.06, 0.85, 0.03, woodM, 0, 0.73, 0);
  for (const x of [-0.6, 0.6]) for (const z of [-0.34, 0.34]) { const l = mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.72, 10), dark); l.position.set(x, 0.36, z); table.add(l); }
  const cloth = mesh(new THREE.PlaneGeometry(0.5, 0.85), std({ map: signTex(64, 128, (x, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { x.fillStyle = (i + j) % 2 ? "#c84a3a" : "#f2e6d0"; x.fillRect(i * 8, j * 8, 8, 8); } }), roughness: 0.95 }), false); cloth.rotation.x = -Math.PI / 2; cloth.position.set(-0.35, 0.762, 0); table.add(cloth);
  const mkChair = (x: number, z: number, ry: number) => { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; g.add(c);
    box(c, 0.46, 0.05, 0.44, 0.02, woodM, 0, 0.46, 0); for (const xx of [-0.19, 0.19]) for (const zz of [-0.18, 0.18]) { const l = mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.46, 8), dark); l.position.set(xx, 0.23, zz); c.add(l); }
    for (const xx of [-0.19, 0.19]) box(c, 0.04, 0.5, 0.04, 0.01, dark, xx, 0.72, -0.2); for (const y of [0.62, 0.88]) box(c, 0.42, 0.07, 0.03, 0.01, woodM, 0, y, -0.2); return c; };
  const chair = mkChair(TABLE.x + 0.05, TABLE.z - 0.75, 0);   // Gary's chair (the back toward -z, he faces +z / the window side... the camera sees him from the front)
  const chair2 = mkChair(TABLE.x + 1.05, TABLE.z + 0.1, -Math.PI / 2); void chair2;
  const lamp = new THREE.Group(); lamp.position.set(TABLE.x, K.h, TABLE.z); g.add(lamp);
  { const cord = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.8, 6), std({ color: "#2a2420" })); cord.position.y = -0.4; lamp.add(cord);
    const shade = mesh(lathe([[0.04, 0], [0.12, -0.06], [0.22, -0.2], [0.23, -0.21]], 28), std({ color: "#c8763a", side: THREE.DoubleSide, roughness: 0.5, emissive: "#ffb060", emissiveIntensity: 0.15 })); shade.position.y = -0.8; lamp.add(shade);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 1.0), toneMapped: false })); b.position.y = -0.98; lamp.add(b);
    const h = glow("#ffc070", 0.9, 0.55); h.position.y = -1.0; lamp.add(h); const L = new THREE.PointLight("#ffb870", 5, 6, 1.4); L.position.y = -1.05; lamp.add(L);
    const pl = pool(1.4, "#ffb060", 0.35); pl.position.set(0, -K.h + 0.012, 0); lamp.add(pl); }
  // a framed picture + a wall clock
  { const fr = box(g, 0.5, 0.4, 0.03, 0.01, std({ color: "#6a3e20" }), 1.5, 1.7, K.z0 + 0.02); void fr; plane(g, 0.42, 0.32, std({ map: signTex(128, 96, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#f0c080"); gr.addColorStop(1, "#5a7a6a"); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(60,40,30,0.5)"; x.beginPath(); x.moveTo(0, h); x.lineTo(w * 0.4, h * 0.5); x.lineTo(w, h); x.fill(); }) }), 1.5, 1.7, K.z0 + 0.04);
    const clock = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 28), std({ color: "#f4ead8" })); clock.rotation.x = Math.PI / 2; clock.position.set(K.x1 - 0.03, 2.0, 0.8); clock.rotation.z = Math.PI / 2; g.add(clock); }
  const ceilL = new THREE.PointLight("#ffb870", 1.6, 6, 1.5); ceilL.position.set(-1.0, 2.4, -1.0); g.add(ceilL);
  return { g, table, chair, lamp, shelf, WIN };
};

// ================================================================== the APARTMENT BUILDING at dusk (front faces +z; origin = front centre on the sidewalk)
// Gary's KITCHEN is on the SECOND floor (x = KX, floor at KY0). That wall section is pre-split into brick chunks: it BULGES,
// CRACKS race across it, the window glass SHATTERS, then it BURSTS: chunks on ballistic arcs (spin, gravity, a bounce on the
// sidewalk), the window frame tumbles out. Everything else stays standing, windows lit. No fire, no flash.
export const APT = { w: 12, h: 10.4, KX: -2.9, KW: 3.0, KY0: 3.4, KH: 3.1 };
export const makeApartment = (S: ST) => {
  const g = new THREE.Group(); const A = APT;
  const bm = (w: number, h: number) => texM(S.brick, w, h, 1.2, { color: "#ffffff" });
  const x0 = -A.w / 2, x1 = A.w / 2, kx0 = A.KX - A.KW / 2, kx1 = A.KX + A.KW / 2, ky1 = A.KY0 + A.KH;
  box(g, kx0 - x0, A.h, 0.5, 0.03, bm(kx0 - x0, A.h), (x0 + kx0) / 2, A.h / 2, -0.25);
  box(g, x1 - kx1, A.h, 0.5, 0.03, bm(x1 - kx1, A.h), (x1 + kx1) / 2, A.h / 2, -0.25);
  box(g, A.KW, A.KY0, 0.5, 0.03, bm(A.KW, A.KY0), A.KX, A.KY0 / 2, -0.25);
  box(g, A.KW, A.h - ky1, 0.5, 0.03, bm(A.KW, A.h - ky1), A.KX, ky1 + (A.h - ky1) / 2, -0.25);
  box(g, A.w + 0.4, 0.45, 0.8, 0.05, std({ color: "#e4d6bc" }), 0, A.h, -0.2);
  for (const y of [3.3, 6.6]) { box(g, kx0 - x0, 0.16, 0.6, 0.03, std({ color: "#e4d6bc" }), (x0 + kx0) / 2, y, -0.15); box(g, x1 - kx1, 0.16, 0.6, 0.03, std({ color: "#e4d6bc" }), (x1 + kx1) / 2, y, -0.15); }
  // the dark room behind the hole (seen once the wall is out): warm-lit kitchen interior
  const back = plane(g, A.KW - 0.2, A.KH - 0.1, new THREE.MeshBasicMaterial({ map: signTex(256, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#c89a5a"); gr.addColorStop(1, "#5a3a24"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.fillStyle = "#5e7e6a"; x.fillRect(0, h * 0.62, w, h * 0.38); x.fillStyle = "#ece4d4"; x.fillRect(0, h * 0.6, w, 8); const g2 = x.createRadialGradient(w / 2, h * 0.2, 0, w / 2, h * 0.2, 90); g2.addColorStop(0, "rgba(255,220,150,0.9)"); g2.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = g2; x.fillRect(0, 0, w, h); }) }), A.KX, A.KY0 + A.KH / 2, -1.6);
  void back;
  { const fl = mesh(new THREE.PlaneGeometry(A.KW, 1.6), std({ color: "#b8643e" }), false); fl.rotation.x = -Math.PI / 2; fl.position.set(A.KX, A.KY0 + 0.01, -0.8); g.add(fl); }
  const winM: THREE.MeshStandardMaterial[] = [];
  const mkWin = (x: number, y: number, w = 1.1, h = 1.5, lit = true, seed = 1) => { const wg = new THREE.Group(); wg.position.set(x, y, 0.01); g.add(wg);
    const m = std({ map: paneTex(lit, seed), roughness: 0.3, emissive: lit ? "#ffb060" : "#000", emissiveMap: lit ? paneTex(true, seed) : null, emissiveIntensity: lit ? 1.3 : 0 }); winM.push(m);
    plane(wg, w, h, m, 0, 0, 0.02);
    const fr = std({ color: "#ece2cc" }); for (const [ww, hh, xx, yy] of [[w + 0.2, 0.12, 0, h / 2 + 0.05], [w + 0.34, 0.16, 0, -h / 2 - 0.08], [0.1, h + 0.1, -w / 2 - 0.04, 0], [0.1, h + 0.1, w / 2 + 0.04, 0], [0.05, h, 0, 0], [w, 0.05, 0, 0.15]] as number[][]) box(wg, ww, hh, 0.14, 0.02, fr, xx, yy, 0.06);
    box(wg, w + 0.5, 0.22, 0.12, 0.03, std({ color: "#c8b898" }), 0, h / 2 + 0.26, 0.05);
    if (lit) { const gl = glow("#ffb868", Math.max(w, h) * 1.4, 0.18); gl.position.z = 0.25; wg.add(gl); }
    return wg; };
  for (const [x, y, s2] of [[-5.15, 1.75, 1], [3.6, 1.75, 2], [-5.15, 5.0, 3], [1.3, 5.0, 4], [4.4, 5.0, 5], [-4.5, 8.2, 6], [-1.5, 8.2, 7], [1.5, 8.2, 8], [4.5, 8.2, 9]] as number[][]) mkWin(x, y, x < -5 ? 0.9 : 1.2, 1.55, rnd(s2 * 7) > 0.2, 200 + s2);
  const doorX = 0.9;
  box(g, 1.3, 2.4, 0.1, 0.03, std({ color: "#2e4a3a", roughness: 0.5 }), doorX, 1.2 + 0.48, 0.02);
  box(g, 1.6, 0.18, 0.2, 0.03, std({ color: "#e4d6bc" }), doorX, 2.98, 0.08);
  plane(g, 0.9, 0.35, std({ map: paneTex(true, 240), emissive: "#ffb060", emissiveIntensity: 1.2 }), doorX, 2.65, 0.09);
  for (let i = 0; i < 3; i++) box(g, 1.8, 0.16, 0.42, 0.03, std({ color: "#c8bca8" }), doorX, 0.08 + i * 0.16, 0.95 - i * 0.32);
  for (const sd of [-1, 1]) g.add(tube([V(doorX + sd * 0.85, 0.48, 0.3), V(doorX + sd * 0.85, 1.4, 0.3), V(doorX + sd * 0.85, 0.9, 1.3), V(doorX + sd * 0.85, 0.1, 1.3)], 0.025, std({ color: "#1e1e20", metalness: 0.3 }), 20, 6));
  { const dl = new THREE.Group(); dl.position.set(doorX + 0.85, 2.3, 0.15); g.add(dl); box(dl, 0.18, 0.28, 0.18, 0.04, std({ color: "#f4e0b0", emissive: "#ffb860", emissiveIntensity: 2 }), 0, 0, 0); const gl = glow("#ffbe6a", 1.0, 0.6); dl.add(gl); }
  // ---- the 2nd-floor KITCHEN window (lit) in the chunk wall
  const WY = A.KY0 + 1.6;
  const kWin = new THREE.Group(); kWin.position.set(A.KX, WY, 0.01); g.add(kWin);
  const kPane = std({ map: paneTex(true, 250), emissive: "#ffb060", emissiveMap: paneTex(true, 250), emissiveIntensity: 1.4, roughness: 0.3, transparent: true });
  const paneMesh = plane(kWin, 1.4, 1.4, kPane, 0, 0, 0.02);
  const kFr = std({ color: "#ece2cc" });
  for (const [ww, hh, xx, yy] of [[1.6, 0.12, 0, 0.75], [1.74, 0.16, 0, -0.78], [0.1, 1.5, -0.74, 0], [0.1, 1.5, 0.74, 0], [0.05, 1.4, 0, 0]] as number[][]) box(kWin, ww, hh, 0.14, 0.02, kFr, xx, yy, 0.06);
  const kGlow = glow("#ffb868", 2.2, 0.2); kGlow.position.z = 0.25; kWin.add(kGlow);
  // glass shards (shatter outward + fall)
  const shardM = std({ color: "#f8e6c0", emissive: "#ffb060", emissiveIntensity: 0.6, roughness: 0.15, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
  const shards = Array.from({ length: 26 }, (_, i) => { const geo = new THREE.BufferGeometry(); const a = 0.06 + rnd(i * 3) * 0.12; geo.setAttribute("position", new THREE.Float32BufferAttribute([0, a, 0, -a * 0.7, -a * 0.6, 0, a * 0.8, -a * 0.4, 0], 3)); geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, shardM); m.visible = false; g.add(m); return { m, p0: V(A.KX + (rnd(i * 5) - 0.5) * 1.3, WY + (rnd(i * 7) - 0.5) * 1.3, 0.1), v: V((rnd(i * 11) - 0.5) * 2.4, 0.6 + rnd(i * 13) * 1.8, 2.0 + rnd(i * 17) * 2.5) }; });
  // CRACKS racing across the bricks (dark jagged lines grown over the section, drawn on a decal in front)
  const crackC = document.createElement("canvas"); crackC.width = 512; crackC.height = 512; const crackT = new THREE.CanvasTexture(crackC); crackT.colorSpace = THREE.SRGBColorSpace;
  const crackM = new THREE.MeshBasicMaterial({ map: crackT, transparent: true, depthWrite: false, toneMapped: false });
  const crack = plane(g, A.KW + 0.6, A.KH + 0.6, crackM, A.KX, A.KY0 + A.KH / 2, 0.04); crack.renderOrder = 3;
  const crackPaths: [number, number][][] = []; { const r = R(55); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + r() * 0.4; let x = 256 + Math.cos(a) * 60, y = 256 + Math.sin(a) * 60; const pts: [number, number][] = [[x, y]];
    for (let k = 0; k < 9; k++) { const aa = a + (r() - 0.5) * 0.9; x += Math.cos(aa) * (18 + r() * 14); y += Math.sin(aa) * (18 + r() * 14); pts.push([x, y]); } crackPaths.push(pts); } }
  let lastCrack = -1;
  const drawCracks = (k: number) => { const q2 = Math.round(k * 12) / 12; if (q2 === lastCrack) return; lastCrack = q2; const x = crackC.getContext("2d")!; x.clearRect(0, 0, 512, 512); if (q2 <= 0) { crackT.needsUpdate = true; return; }
    x.lineCap = "round"; x.lineJoin = "round"; for (const pts of crackPaths) { const n = Math.max(1, Math.round(pts.length * q2)); x.strokeStyle = "rgba(30,16,10,0.85)"; x.lineWidth = 6; x.beginPath(); pts.slice(0, n).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke();
      x.strokeStyle = "rgba(255,190,120,0.55)"; x.lineWidth = 2; x.stroke(); }
    crackT.needsUpdate = true; };
  // chunk wall: bricks in clusters (0.4 x 0.3) filling the section minus the window hole; each flies on its own arc
  const chunks: { m: THREE.Mesh; p0: THREE.Vector3; v: THREE.Vector3; w: THREE.Vector3; r: number; bulge: number }[] = [];
  const brickM = std({ map: rep(S.brick, 0.4, 0.3), color: "#ffffff", roughness: 0.85 });
  const r = R(77); const cw = 0.4, ch = 0.3; const cx0 = A.KX, cy0 = WY;
  for (let y = A.KY0 + ch / 2; y < ky1; y += ch) for (let x = kx0 + cw / 2 + ((Math.round(y / ch) % 2) ? cw / 2 : 0); x < kx1; x += cw) {
    if (Math.abs(x - A.KX) < 0.82 && Math.abs(y - WY) < 0.82) continue; const xx = Math.min(x, kx1 - cw / 2);
    const m = box(g, cw * 0.98, ch * 0.96, 0.46, 0.03, brickM, xx, y, -0.23); m.castShadow = true;
    const dx = xx - cx0, dy = y - cy0, dist = Math.hypot(dx / (A.KW / 2), dy / (A.KH / 2));
    const v = V(dx * (1.2 + r() * 1.2), 1.0 + r() * 2.2 + dy * 0.6, 2.4 + r() * 3.4); chunks.push({ m, p0: m.position.clone(), v, w: V(r() * 8 - 4, r() * 8 - 4, r() * 8 - 4), r: 0.15, bulge: Math.max(0, 1 - dist * dist) }); }
  const winV = V(0.4, 1.8, 3.2);
  const holeL = new THREE.PointLight("#ffb060", 0, 12, 1.4); holeL.position.set(A.KX, WY, 1.4); g.add(holeL);
  const fill = new THREE.PointLight("#ffd0a0", 5, 22, 1.2); fill.position.set(A.KX + 1, 4.0, 9.5); g.add(fill);
  // sidewalk / road / lamps / tree / neighbours
  const walk = mesh(new THREE.PlaneGeometry(60, 4), std({ map: rep(S.walk, 20, 4 / 3) }), false); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0, 2.0); g.add(walk);
  box(g, 60, 0.2, 0.25, 0.05, std({ color: "#b8ae9c" }), 0, -0.07, 4.0);
  const road = mesh(new THREE.PlaneGeometry(60, 12), std({ map: rep(S.asphalt, 15, 3), roughness: 0.9 }), false); road.rotation.x = -Math.PI / 2; road.position.set(0, -0.16, 10.0); g.add(road);
  for (let x = -28; x < 28; x += 4) { const d = mesh(new THREE.PlaneGeometry(2.0, 0.16), std({ color: "#e8c050" }), false); d.rotation.x = -Math.PI / 2; d.position.set(x, -0.155, 9.5); g.add(d); }
  const lamps = [-7.8, 6.5].map((x) => { const l = makeStreetLamp(); l.g.position.set(x, 0, 3.6); l.setLit(1); g.add(l.g); return l; });
  const tr = makeStreetTree(91, 1.0); tr.position.set(5.6, 0, 3.4); g.add(tr);
  for (const [x, w, h, b] of [[-12.5, 6.6, 8.4, "cream"], [12.4, 6.4, 11.2, "red"], [-19.4, 6.8, 9.8, "red"], [19.2, 6.8, 8.0, "cream"]] as [number, number, number, "red" | "cream"][]) { const s2 = makeShop(S, { w, h, brick: b, awning: b === "red" ? "#2e5a3e" : "#a83a2e", sign: b === "red" ? "LAUNDRY" : "CORNER STORE", signCol: "#5a3a24", seed: 300 + x, night: true }); s2.position.set(x, 0, -0.4); g.add(s2); }
  /** k = seconds since the BURST (k in [-0.45, 0): bulge + cracks + glass; < -0.45 intact) */
  const blast = (k: number) => { const bul = k < -0.45 ? 0 : k < 0 ? ss2((k + 0.45) / 0.45) : 1;
    drawCracks(k < -0.45 ? 0 : Math.min(1, (k + 0.45) / 0.35)); crack.visible = k < 0.05;
    chunks.forEach((c, i) => { if (k < 0) { const tr2 = k > -0.45 ? 0.012 * Math.sin(k * 90 + i) : 0; c.m.position.copy(c.p0); c.m.position.z += 0.38 * bul * c.bulge; c.m.position.x += tr2; c.m.rotation.set(-0.1 * bul * c.bulge * Math.sign(c.p0.y - cy0), 0.1 * bul * c.bulge * Math.sign(c.p0.x - cx0), 0); return; }
      const tt = Math.max(0, k - 0.015 * (i % 6)); const p0 = c.p0.clone(); p0.z += 0.38 * c.bulge; const vy = c.v.y; const tb = (vy + Math.sqrt(vy * vy + 2 * 9.8 * Math.max(0.01, p0.y - c.r))) / 9.8;
      const p = p0.clone().addScaledVector(c.v, Math.min(tt, tb)); p.y = p0.y + vy * Math.min(tt, tb) - 4.9 * Math.min(tt, tb) ** 2;
      if (tt > tb) { const a = tt - tb, vb = (9.8 * tb - vy) * 0.3; p.y = Math.max(c.r - 0.03, c.r + vb * a - 4.9 * a * a); const sl = Math.min(a, 0.4); p.x += c.v.x * 0.35 * sl; p.z += c.v.z * 0.35 * sl; }
      c.m.position.copy(p); const sp = Math.min(tt, tb + 0.3); c.m.rotation.set(c.w.x * sp, c.w.y * sp, c.w.z * sp); });
    // glass shatters at -0.15
    const gk = k + 0.15; paneMesh.visible = gk < 0; shards.forEach((s3) => { s3.m.visible = gk >= 0 && gk < 1.6; if (!s3.m.visible) return; const p = s3.p0.clone().addScaledVector(s3.v, gk); p.y -= 4.9 * gk * gk; if (p.y < 0.02) p.y = 0.02; s3.m.position.copy(p); s3.m.rotation.set(gk * 9, gk * 7, gk * 5); });
    holeL.intensity = k >= -0.15 ? 6 : 0;
    if (k < 0) { kWin.position.set(A.KX, WY, 0.01 + 0.38 * bul); kWin.rotation.set(0, 0, 0); }
    else { const p = V(A.KX, WY, 0.4).addScaledVector(winV, k); p.y -= 4.9 * k * k; if (p.y < 0.35) p.y = 0.35; kWin.position.copy(p); kWin.rotation.set(-1.3 * Math.min(k, 1.0), 0.4 * k, 0.7 * Math.min(k, 1.0)); } };
  blast(-1);
  return { g, blast, winM, lamps, kWin, kitchenAt: V(A.KX, A.KY0, 0), WY };
};
const ss2 = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u); };

/** warm dust puffs (soft, see-through, rolling out) */
export const makeDust = (n = 18) => {
  const g = new THREE.Group(); const t2 = signTex(128, 128, (x) => { for (let i = 0; i < 5; i++) { const cx = 40 + (i % 3) * 24, cy = 50 + Math.floor(i / 3) * 26; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 34); gr.addColorStop(0, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); } });
  const list = Array.from({ length: n }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t2, color: "#c89a78", transparent: true, depthWrite: false, opacity: 0 })); g.add(s); return s; });
  /** k = seconds since the burst; o = origin; dir = main push */
  const tick = (k: number, o: THREE.Vector3, dir: THREE.Vector3) => list.forEach((s, i) => { if (k < 0) { s.visible = false; return; } s.visible = true; const a = rnd(i * 3) * Math.PI * 2, sp = 0.6 + rnd(i * 5) * 1.6;
    const d = V(Math.cos(a) * 1.2 + dir.x, 0.25 + rnd(i * 7) * 0.8, Math.sin(a) * 0.6 + dir.z).normalize(); const e = 1 - Math.exp(-k * 2.2);
    s.position.copy(o).addScaledVector(d, sp * e * 3.2); s.position.y = Math.max(0.4, s.position.y - 1.2 * e * rnd(i * 9)); s.scale.setScalar(1.0 + 4.0 * e * (0.6 + rnd(i))); s.material.opacity = 0.6 * Math.min(1, k * 8) * Math.exp(-k * 0.45); });
  return { g, tick };
};
export { makeBills, cl };

/** a proper 3D CARTOON MITTEN HAND (the cast's black hand, readable): rounded palm, four short rounded fingers, a thumb.
 *  origin = palm centre, palm up (+y), fingers toward -z, thumb on the -x side. curl 0..1 bends the fingers up. */
export const makeHand3D = () => {
  const g = new THREE.Group(); const hm = std({ color: "#26262b", roughness: 0.4, metalness: 0.05 }); const rim = std({ color: "#3a3a42", roughness: 0.35 });
  const palm = mesh(new THREE.SphereGeometry(0.06, 28, 20), hm); palm.scale.set(1.2, 0.42, 1.25); g.add(palm);
  const cup = mesh(new THREE.TorusGeometry(0.058, 0.012, 10, 28), rim); cup.rotation.x = Math.PI / 2; cup.scale.set(1.18, 1.22, 1); cup.position.y = 0.012; g.add(cup);
  const fingers: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set(-0.045 + i * 0.03, 0.006, -0.065); g.add(f); fingers.push(f);
    const seg1 = mesh(new THREE.CapsuleGeometry(0.0145, 0.035 - Math.abs(i - 1.5) * 0.006, 6, 12), hm); seg1.rotation.x = Math.PI / 2; seg1.position.z = -0.02; f.add(seg1); }
  const th = new THREE.Group(); th.position.set(-0.07, 0.012, 0.0); g.add(th);
  const thm = mesh(new THREE.CapsuleGeometry(0.017, 0.04, 6, 12), hm); thm.position.set(-0.015, 0.025, 0.0); thm.rotation.z = 0.7; th.add(thm);
  const wrist = mesh(new THREE.CapsuleGeometry(0.022, 0.05, 6, 12), hm); wrist.rotation.x = Math.PI / 2; wrist.position.set(0, -0.004, 0.085); g.add(wrist);
  const curl = (k: number) => fingers.forEach((f) => (f.rotation.x = 0.9 * k));
  curl(0.25);
  return { g, curl, thumb: th };
};
/** a 3D SCREWDRIVER (yellow handle, steel shaft); origin = the tip; points along +y */
export const makeScrewdriver = () => { const g = new THREE.Group();
  const sh = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 10), std({ color: "#c8c8c4", metalness: 0.6, roughness: 0.3 })); sh.position.y = 0.045; g.add(sh);
  const hd = mesh(lathe([[0, 0], [0.012, 0.005], [0.014, 0.05], [0.011, 0.075], [0, 0.078]], 16), std({ color: "#e8b830", roughness: 0.5 })); hd.position.y = 0.09; g.add(hd);
  return g; };
