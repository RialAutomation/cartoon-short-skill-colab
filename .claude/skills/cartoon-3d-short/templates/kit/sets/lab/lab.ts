// SET #6: ODOR-TESTING LAB, v2 REBUILD (Deodorant Tester, 2026-11-11, after the user rejected the white v1).
// A warm, rich, lived-in testing lab: soft sage plaster walls over warm wood wainscot, a honey wood-plank floor, oak base
// cabinets with a speckled warm-stone top and real clutter (beakers, a scale, folded towels, a test-tube rack, a plant,
// paper sniffing cones, clipboards, a wood tray of realistic deodorants), open wood shelves, a wood-framed window with warm
// daylight, soft glowing pendant and recessed lights, realistic upholstered chairs, a rolling lab stool, cardboard boxes.
// One call: `const lab = await loadLab(url, env)`; add `lab.root`; `lab.setCutaway(true)` for the high whole-room view.
// Room frame: floor y 0, x -5..5, z -3 (back wall) .. 5.8 (front, seen from inside only), ceiling 3.0.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cloudHD } from "../../common/paint";

export const PACKS = { HI: "quaternius_house_interior/" };
const { HI } = PACKS;
const R = Math.PI / 2, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const ROOM = { x0: -5, x1: 5, z0: -3, z1: 8.0, h: 3.0 };
export type Piece = { file: string; pos: [number, number, number]; rotY?: number; scale?: number };
/** the counter along the back wall: x CX0..CX1, front edge at z = CZ, top at CH */
const CX0 = -2.6, CX1 = 2.6, CZ = -2.35, CH = 0.92;
/** the volunteer chairs: seat centres (x) in a row at z = CHZ, facing +z */
export const CHAIR_X = [-1.75, -0.6, 0.6, 1.75];
const CHZ = -0.9;
export const SEAT_Y = 0.48;
export const PIECES: Piece[] = [
  { file: HI + "Houseplant_3.glb", pos: [-4.55, 0, -2.55], scale: 1.3 }, { file: HI + "Houseplant_4.glb", pos: [4.5, 0, 2.6], scale: 1.3 },
  { file: HI + "Houseplant_1.glb", pos: [1.55, CH, CZ - 0.32], scale: 0.42 },
];
export const SPOTS = {
  /** a seated card in chair i (card a little in front of the seat centre; use uPull ~0.5) */
  seats: CHAIR_X.map((x) => V(x, 0, CHZ + 0.16)),
  /** the sniffer's rolling stool beside chair i, on its screen-LEFT (her ponytail falls away from the volunteer) */
  sniff: (i: number) => V(CHAIR_X[i] - 1.1, 0, CHZ + 0.35),
  counter: V(0.4, 0, CZ + 0.6),
  counterTop: V(-0.6, CH, CZ - 0.28),
  tray: V(-0.6, CH, CZ - 0.26),               // the wood tray of deodorants on the counter
  sign: V(0, 2.32, ROOM.z0 + 0.06),
  clock: V(-2.4, 2.48, ROOM.z0 + 0.06),     // beside the ARMPITS TESTED board
  board: V(-3.55, 2.2, ROOM.z0 + 0.06),
  calendar: V(-3.55, 1.35, ROOM.z0 + 0.04),
};
export const VIEWS = {
  eye: { pos: V(0.0, 1.72, 4.2), look: V(0.0, 0.5, -3.0), fov: 52 },
  wide: { pos: V(3.2, 9.4, 8.4), look: V(-0.1, 0, -0.6), fov: 58 },
  /** hero close-up of the deodorant tray */
  deo: { pos: V(-0.71, 1.36, -1.86), look: V(-0.73, 1.03, -2.62), fov: 31 },
};

const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const box = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
let SEED = 11; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat = true) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** wood grain lines across a rect (horizontal grain) */
const grain = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, base: string, dark: string, n = 14) => {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < n; i++) { g.strokeStyle = dark; g.globalAlpha = 0.12 + rnd() * 0.18; g.lineWidth = 1.5 + rnd() * 3; g.beginPath(); let yy = y + rnd() * h; g.moveTo(x, yy);
    for (let k = 1; k <= 8; k++) { yy += (rnd() - 0.5) * h * 0.08; g.lineTo(x + (w * k) / 8, yy); } g.stroke(); }
  if (rnd() < 0.5) { g.globalAlpha = 0.25; g.strokeStyle = dark; g.lineWidth = 2; g.beginPath(); g.ellipse(x + rnd() * w, y + h / 2, 10 + rnd() * 14, h * 0.18, 0, 0, 7); g.stroke(); }
  g.globalAlpha = 1;
};
/** honey wood planks running front-to-back (v), staggered ends, soft wide seams (no shimmer) */
const floorTex = () => ctex(1024, 1024, (g) => {
  const n = 6, pw = 1024 / n, tones = ["#8f6a4a", "#83603f", "#987255", "#8a6646", "#7e5c40"];
  for (let i = 0; i < n; i++) { let y = -rnd() * 400; while (y < 1024) { const L = 380 + rnd() * 420;
      g.save(); g.translate(i * pw + pw, y); g.rotate(R); grain(g, 0, 0, L, pw, tones[Math.floor(rnd() * 5)], "#4a2e18", 10); g.restore();
      g.fillStyle = "rgba(70,40,18,0.55)"; g.fillRect(i * pw, y - 3, pw, 6); y += L; } }
  g.fillStyle = "rgba(50,30,15,0.55)"; for (let i = 0; i <= n; i++) g.fillRect(i * pw - 3, 0, 6, 1024);
  for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(255,230,190,${0.02 + rnd() * 0.03})`; g.fillRect(rnd() * 1024, rnd() * 1024, 2, 6); }
});
/** wall: soft sage plaster (mottled) above a warm wood wainscot with panels and a cap rail */
const wallTex = () => ctex(1024, 512, (g) => {
  g.fillStyle = "#9eab98"; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 260; k++) { const r = 20 + rnd() * 50; const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); const l = rnd() < 0.5;
    gr.addColorStop(0, l ? "rgba(214,222,206,0.06)" : "rgba(100,115,95,0.04)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.save(); g.translate(80 + rnd() * 864, 60 + rnd() * 220); g.scale(1, 0.42); g.fillStyle = gr; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); }
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(80,90,60,${0.03 + rnd() * 0.04})`; g.fillRect(rnd() * 1024, rnd() * 330, 2, 2); }
  grain(g, 0, 340, 1024, 172, "#8f5e33", "#5a3618", 26);
  for (let x = 0; x < 1024; x += 256) { g.fillStyle = "rgba(60,35,15,0.35)"; g.fillRect(x + 20, 362, 216, 6); g.fillRect(x + 20, 362, 6, 128); g.fillStyle = "rgba(255,220,170,0.18)"; g.fillRect(x + 20, 486, 216, 5); g.fillRect(x + 230, 362, 6, 128); }
  g.fillStyle = "#6e4524"; g.fillRect(0, 330, 1024, 14); g.fillStyle = "rgba(255,220,170,0.25)"; g.fillRect(0, 330, 1024, 3); g.fillStyle = "#4f3018"; g.fillRect(0, 498, 1024, 14);
});
/** speckled warm stone (counter tops) */
const stoneTex = () => ctex(512, 512, (g) => { g.fillStyle = "#8c8174"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 7000; k++) { const v = rnd(); g.fillStyle = v < 0.4 ? `rgba(60,50,40,${0.2 + rnd() * 0.3})` : v < 0.8 ? `rgba(200,185,165,${0.2 + rnd() * 0.3})` : `rgba(150,110,80,${0.3})`; g.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 3, 1 + rnd() * 3); } });
const oakTex = () => ctex(512, 512, (g) => grain(g, 0, 0, 512, 512, "#a26b3a", "#5e3a1a", 40));
const brass = () => std("#b8924a", { metalness: 0.7, roughness: 0.32 });
const steel = () => std("#b9bdc0", { metalness: 0.75, roughness: 0.28 });
const glassM = (c = "#dfe9e6", o = 0.32) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.06, metalness: 0, transparent: true, opacity: o, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });

// ---------------------------------------------------------------- deodorants (made-up brands only)
export const BRANDS = [
  { name: "FRESHLINE", sub: "COOL SPORT", col: "#2f5f8f", acc: "#9ec7e0", cap: "#2f5f8f" },
  { name: "SUMMIT", sub: "ALPINE", col: "#3d6b4a", acc: "#c9dcb2", cap: "#3d6b4a" },
  { name: "VELVET", sub: "SOFT ROSE", col: "#a8556a", acc: "#f0cdd3", cap: "#a8556a" },
  { name: "BLAZE", sub: "CEDAR", col: "#3a3f47", acc: "#e0a24a", cap: "#c8742c" },
  { name: "MEADOW", sub: "PURE", col: "#e8e2d4", acc: "#7fa8c8", cap: "#7fa8c8" },
];
type Brand = typeof BRANDS[number];
/** printed label: wraps the body; the design repeats at u = 0 and u = 0.5 so it reads from either side */
const labelTex = (b: Brand, kind: "stick" | "spray") => ctex(1024, 512, (g) => {
  g.fillStyle = b.col; g.fillRect(0, 0, 1024, 512);
  const dark = b.name === "MEADOW" ? "#2f3a48" : "#fbf8f0";
  for (const cx of [0, 512, 1024]) {
    g.save(); g.beginPath(); g.rect(cx - 256, 0, 512, 512); g.clip();
    g.fillStyle = b.acc; g.beginPath(); g.moveTo(cx - 256, 380); g.bezierCurveTo(cx - 80, 300, cx + 80, 460, cx + 256, 330); g.lineTo(cx + 256, 400); g.bezierCurveTo(cx + 80, 520, cx - 80, 360, cx - 256, 450); g.fill();
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(cx - 256, 410); g.bezierCurveTo(cx - 80, 340, cx + 80, 500, cx + 256, 370); g.lineTo(cx + 256, 384); g.bezierCurveTo(cx + 80, 514, cx - 80, 354, cx - 256, 424); g.fill();
    g.fillStyle = dark; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `900 ${kind === "spray" ? 92 : 104}px "Arial Black", Arial, sans-serif`; g.fillText(b.name, cx, kind === "spray" ? 190 : 200, 230);
    g.font = "700 40px Arial, sans-serif"; g.fillText(b.sub, cx, kind === "spray" ? 262 : 280, 220);
    g.font = "800 34px Arial, sans-serif"; g.fillText("48H", cx, kind === "spray" ? 120 : 110);
    g.restore(); }
  g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 0, 1024, 10); g.fillRect(0, 502, 1024, 10);
}, false);
const shine = (c: string, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, ...o });
let CONTACT: THREE.Texture | null = null;
/** a soft round contact shadow decal (lies on the surface the object stands on) */
export const contactShadow = (w: number, d: number, o = 0.5) => {
  CONTACT ??= ctex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.55, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }, false);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: CONTACT, color: "#000000", transparent: true, opacity: o, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  m.rotation.x = -R; m.position.y = 0.0015; return m;
};
/** a twist-up stick: oval printed body, a coloured shoulder collar, a clear oval cap showing the white product dome,
 *  a twist dial underneath. Height ~0.15 m. Label faces +z. */
export const makeStick = (b: Brand = BRANDS[0]) => {
  const g = new THREE.Group(), sx = 1.75, r = 0.02, BH = 0.135, top = 0.012 + BH;
  const oval = (geo: THREE.BufferGeometry) => { geo.scale(sx, 1, 1); return geo; };
  g.add(contactShadow(r * sx * 3.2, r * 3.4, 0.55));
  const dial = new THREE.Mesh(oval(new THREE.CylinderGeometry(r * 0.9, r * 0.9, 0.012, 36)), shine(b.cap)); dial.position.y = 0.006; g.add(dial);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, rib = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.012, 0.002), shine(b.cap)); rib.position.set(Math.cos(a) * r * 0.9 * sx, 0.006, Math.sin(a) * r * 0.9); g.add(rib); }
  const body = new THREE.Mesh(oval(new THREE.CylinderGeometry(r, r * 0.97, BH, 48, 1, true)), shine("#ffffff", { map: labelTex(b, "stick") }));
  body.rotation.y = Math.PI; body.position.y = 0.012 + BH / 2; body.castShadow = true; g.add(body);
  const bottom = new THREE.Mesh(oval(new THREE.CircleGeometry(r * 0.97, 36)), shine(b.col)); bottom.rotation.x = R; bottom.position.y = 0.012; g.add(bottom);
  const collar = new THREE.Mesh(oval(new THREE.CylinderGeometry(r * 1.05, r * 1.05, 0.01, 36)), shine(b.cap)); collar.position.y = top + 0.003; g.add(collar);
  const product = new THREE.Mesh(oval(new THREE.SphereGeometry(r * 0.86, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2)), std("#f2eee6", { roughness: 0.75 })); product.scale.y = 0.35; product.position.y = top + 0.006; g.add(product);
  const cap = new THREE.Mesh(oval(new THREE.CapsuleGeometry(r * 1.02, 0.03, 6, 36)), glassM("#e9f0f2", 0.28)); cap.scale.y = 0.75; cap.position.y = top + 0.022; cap.renderOrder = 4; g.add(cap);
  const capRim = new THREE.Mesh(oval(new THREE.TorusGeometry(r * 1.03, 0.0016, 6, 40)), glassM("#ffffff", 0.6)); capRim.rotation.x = R; capRim.position.y = top + 0.009; g.add(capRim);
  return g;
};
/** an aerosol can: lathe-turned steel can (rounded shoulder, rolled rims) with a printed label, a coloured actuator cap
 *  with a nozzle. Height ~0.22 m. Label faces +z. */
export const makeSpray = (b: Brand = BRANDS[0]) => {
  const g = new THREE.Group(), r = 0.027;
  const prof = [[0, 0], [r * 0.85, 0], [r, 0.004], [r, 0.006], [r * 0.98, 0.009], [r * 0.99, 0.012], [r, 0.016], [r, 0.158], [r * 0.95, 0.168], [r * 0.78, 0.178], [r * 0.5, 0.184], [r * 0.42, 0.186], [r * 0.43, 0.19], [r * 0.38, 0.192]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(contactShadow(r * 3.6, r * 3.6, 0.55));
  const can = new THREE.Mesh(new THREE.LatheGeometry(prof, 56), steel()); can.castShadow = true; g.add(can);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.004, r * 1.004, 0.135, 56, 1, true), shine("#ffffff", { map: labelTex(b, "spray") })); lab.rotation.y = Math.PI; lab.position.y = 0.0875; g.add(lab);
  const act = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.7, 0.03, 32), shine(b.cap)); act.position.y = 0.205; g.add(act);
  const top = new THREE.Mesh(new THREE.SphereGeometry(r * 0.62, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), shine(b.cap)); top.scale.y = 0.4; top.position.y = 0.22; g.add(top);
  const nz = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.006, 10).rotateX(R), std("#1d1f22")); nz.position.set(0, 0.212, r * 0.62); g.add(nz);
  return g;
};
/** a paper sniffing cone (cream paper, open wide end) */
export const makeCone = () => {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.012, 0.2, 24, 1, true), std("#efe6d2", { roughness: 0.95, side: THREE.DoubleSide }));
  m.castShadow = true; return m;
};
/** the clipboard score sheet */
export const clipTex = () => ctex(256, 352, (g) => {
  grain(g, 0, 0, 256, 352, "#b98352", "#6b4220", 12); g.fillStyle = "#f3eee2"; g.fillRect(18, 40, 220, 296);
  g.fillStyle = "#2f4f5f"; g.font = "900 26px Arial, sans-serif"; g.textAlign = "left"; g.fillText("ODOR SCORE", 32, 80);
  g.strokeStyle = "rgba(60,80,100,0.45)"; g.lineWidth = 3; for (let y = 110; y < 330; y += 30) { g.beginPath(); g.moveTo(32, y); g.lineTo(224, y); g.stroke(); }
  g.fillStyle = "#8f959a"; g.fillRect(88, 12, 80, 30);
}, false);
const makeClipboard = () => { const g = new THREE.Group(); const m = std("#b98352"); box(g, 0.23, 0.012, 0.31, [m, m, std("#ffffff", { map: clipTex(), roughness: 0.75 }), m, m, m], 0, 0.006, 0); return g; };

// ---------------------------------------------------------------- counter clutter
const makeBeaker = (h: number, r: number, liquid: string, level: number) => {
  const g = new THREE.Group();
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 28, 1, true), glassM()); gl.position.y = h / 2; gl.renderOrder = 4; g.add(gl);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.003, 6, 28), glassM("#ffffff", 0.6)); rim.rotation.x = R; rim.position.y = h; g.add(rim);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.94, r * 0.94, h * level, 28), new THREE.MeshPhysicalMaterial({ color: liquid, roughness: 0.15, transparent: true, opacity: 0.7 })); liq.position.y = (h * level) / 2 + 0.002; g.add(liq);
  for (let i = 1; i <= 3; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.0015, 0.001), std("#f4f4f0")); t.position.set(0, (h * i) / 4, r + 0.001); g.add(t); }
  return g;
};
const makeScale = () => {
  const g = new THREE.Group();
  rbox(g, 0.24, 0.05, 0.26, 0.02, std("#e6dfd2", { roughness: 0.45 }), 0, 0.025, 0);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.008, 32), steel()); pan.position.set(0, 0.056, -0.03); g.add(pan);
  rbox(g, 0.12, 0.03, 0.035, 0.008, std("#2f3336"), 0, 0.03, 0.12);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.018), new THREE.MeshStandardMaterial({ color: "#20302a", emissive: "#7fd09a", emissiveIntensity: 0.25, emissiveMap: ctex(128, 32, (c) => { c.fillStyle = "#000"; c.fillRect(0, 0, 128, 32); c.fillStyle = "#fff"; c.font = "700 26px monospace"; c.textAlign = "center"; c.fillText("0.00g", 64, 26); }, false) }));
  disp.position.set(0, 0.035, 0.138); disp.rotation.x = -0.3; g.add(disp);
  return g;
};
const makeTowels = () => {
  const g = new THREE.Group(), cols = ["#c9b99a", "#8fa08a", "#d8ccb4"];
  cols.forEach((c, i) => { const t = rbox(g, 0.3, 0.045, 0.22, 0.02, std(c, { roughness: 1 }), 0, 0.023 + i * 0.046, 0); t.rotation.y = (i - 1) * 0.06;
    const st = rbox(g, 0.302, 0.008, 0.222, 0.004, std(i === 1 ? "#d8ccb4" : "#7d8f7a", { roughness: 1 }), 0, 0.03 + i * 0.046, 0); st.rotation.y = t.rotation.y; });
  return g;
};
const makeTubeRack = () => {
  const g = new THREE.Group(), wood = std("#9a6436");
  rbox(g, 0.3, 0.015, 0.09, 0.005, wood, 0, 0.0075, 0); rbox(g, 0.3, 0.015, 0.09, 0.005, wood, 0, 0.09, 0);
  for (const x of [-0.14, 0.14]) rbox(g, 0.015, 0.1, 0.09, 0.005, wood, x, 0.05, 0);
  ["#d9b25a", "#9cc49a", "#e3a3a3", "#a8c4dc", "#e6d6a8"].forEach((c, i) => { const x = -0.1 + i * 0.05;
    const tb = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.1, 4, 12), glassM()); tb.position.set(x, 0.075, 0); g.add(tb);
    const lq = new THREE.Mesh(new THREE.CapsuleGeometry(0.0075, 0.04, 4, 10), new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.2, transparent: true, opacity: 0.85 })); lq.position.set(x, 0.045, 0); g.add(lq); });
  return g;
};
/** wood tray of deodorants: two rows (sticks behind, aerosols in front), labels to the room */
const makeDeoTray = () => {
  const g = new THREE.Group(), wood = std("#9a6436", { roughness: 0.5 });
  rbox(g, 0.92, 0.018, 0.34, 0.006, wood, 0, 0.009, 0);
  for (const [w, d, x, z] of [[0.92, 0.012, 0, 0.165], [0.92, 0.012, 0, -0.165], [0.012, 0.34, 0.455, 0], [0.012, 0.34, -0.455, 0]] as number[][]) rbox(g, w, 0.04, d, 0.004, wood, x, 0.02, z);
  BRANDS.forEach((b, i) => { const s = makeStick(b); s.position.set(-0.36 + i * 0.18, 0.018, -0.07); s.rotation.y = (rnd() - 0.5) * 0.25; g.add(s); });
  BRANDS.slice(0, 4).forEach((b, i) => { const s = makeSpray(b); s.position.set(-0.27 + i * 0.18, 0.018, 0.075); s.rotation.y = (rnd() - 0.5) * 0.25; g.add(s); });
  return g;
};

// ---------------------------------------------------------------- furniture
/** oak base cabinets (drawers + doors, brass pulls) under a speckled warm-stone top; a sink at the right end */
const makeCounter = () => {
  const g = new THREE.Group(), L = CX1 - CX0, cx = (CX0 + CX1) / 2, D = 0.62, cz = CZ - D / 2;
  const ot = oakTex(); ot.repeat.set(L / 1.2, 1);
  const oak = std("#ffffff", { map: ot, roughness: 0.55 }), front = std("#b07a46", { roughness: 0.5 });
  box(g, L, CH - 0.12, D - 0.04, oak, cx, (CH - 0.12) / 2 + 0.08, cz);
  box(g, L - 0.04, 0.08, D - 0.12, std("#3d2a1c"), cx, 0.04, cz + 0.02);
  const st = stoneTex(); st.repeat.set(L / 0.8, 1);
  rbox(g, L + 0.06, 0.045, D + 0.05, 0.012, std("#ffffff", { map: st, roughness: 0.35 }), cx, CH - 0.022, cz);
  const n = 8, dw = L / n;
  for (let i = 0; i < n; i++) { const x = CX0 + dw * (i + 0.5), drawerCol = i % 3 === 1;
    if (drawerCol) for (let k = 0; k < 3; k++) { rbox(g, dw - 0.04, 0.22, 0.03, 0.012, front, x, 0.2 + k * 0.245, CZ - 0.005); rbox(g, 0.12, 0.018, 0.025, 0.008, brass(), x, 0.26 + k * 0.245, CZ + 0.02); }
    else { rbox(g, dw - 0.04, CH - 0.26, 0.03, 0.012, front, x, (CH - 0.26) / 2 + 0.1, CZ - 0.005); rbox(g, dw - 0.16, CH - 0.42, 0.012, 0.006, std("#a3703f"), x, (CH - 0.26) / 2 + 0.1, CZ + 0.012);
      rbox(g, 0.018, 0.12, 0.025, 0.008, brass(), x + (i % 2 ? -1 : 1) * (dw / 2 - 0.07), CH - 0.3, CZ + 0.025); } }
  // deep steel sink with a gooseneck tap
  const sx = CX1 - 0.45;
  rbox(g, 0.55, 0.012, 0.42, 0.04, std("#8f9498", { metalness: 0.75, roughness: 0.3 }), sx, CH + 0.002, cz);
  const tap = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.014, 10, 24, Math.PI), steel()); tap.position.set(sx, CH + 0.22, cz - 0.17); tap.rotation.y = R; g.add(tap);
  const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.22, 12), steel()); tp.position.set(sx, CH + 0.11, cz - 0.29); g.add(tp);
  // clutter (left -> right): towels, beakers, the deodorant tray, clipboards + cones, scale, tube rack, plant (library), soap
  const tw = makeTowels(); tw.position.set(-2.2, CH, cz + 0.02); tw.rotation.y = 0.15; g.add(tw);
  [[-1.72, 0.14, 0.045, "#d9b25a", 0.55], [-1.6, 0.1, 0.035, "#9cc49a", 0.4], [-1.5, 0.17, 0.05, "#e9e2cf", 0.3]].forEach(([x, h, r, c, l]) => { const b = makeBeaker(h as number, r as number, c as string, l as number); b.position.set(x as number, CH, cz + 0.06); g.add(b); });
  const tray = makeDeoTray(); tray.position.set(SPOTS.tray.x, CH, cz + 0.05); g.add(tray);
  for (let i = 0; i < 2; i++) { const cb = makeClipboard(); cb.position.set(0.25 + i * 0.3, CH + 0.003 + i * 0.013, cz + 0.08 - i * 0.03); cb.rotation.y = 0.22 - i * 0.4; g.add(cb); }
  for (let i = 0; i < 5; i++) { const c = makeCone(); c.position.set(0.78, CH + 0.1 + i * 0.028, cz - 0.08); g.add(c); }
  const sc = makeScale(); sc.position.set(1.12, CH, cz + 0.04); sc.rotation.y = -0.15; g.add(sc);
  const tr = makeTubeRack(); tr.position.set(1.15, CH, cz - 0.2); g.add(tr);
  const soap = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 18), new THREE.MeshPhysicalMaterial({ color: "#c9d8b8", roughness: 0.15, transparent: true, opacity: 0.85 })); soap.position.set(sx - 0.38, CH + 0.08, cz - 0.15); g.add(soap);
  const pump = rbox(g, 0.025, 0.05, 0.025, 0.008, std("#3a3f44"), sx - 0.38, CH + 0.18, cz - 0.15); void pump;
  return g;
};
/** open oak shelves on brass brackets above the counter ends, with jars, boxes, books */
const makeShelves = () => {
  const g = new THREE.Group(), ot = oakTex(), oak = std("#ffffff", { map: ot, roughness: 0.55 });
  for (const [x0, x1] of [[-2.55, -1.1], [1.1, 2.55]]) for (const y of [1.55, 1.95]) {
    const w = x1 - x0, x = (x0 + x1) / 2; rbox(g, w, 0.035, 0.26, 0.01, oak, x, y, ROOM.z0 + 0.14);
    for (const bx of [x0 + 0.12, x1 - 0.12]) { const br = rbox(g, 0.02, 0.12, 0.2, 0.006, brass(), bx, y - 0.075, ROOM.z0 + 0.11); br.rotation.x = 0; }
    let xx = x0 + 0.1; while (xx < x1 - 0.15) { const k = Math.floor(rnd() * 3);
      if (k === 0) { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 20), glassM("#e9efe6", 0.45)); j.position.set(xx + 0.05, y + 0.088, ROOM.z0 + 0.14); g.add(j);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.025, 20), std(["#8a5a34", "#5f7a5a", "#b8924a"][Math.floor(rnd() * 3)])); lid.position.set(xx + 0.05, y + 0.17, ROOM.z0 + 0.14); g.add(lid);
        const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 18), std(["#e0c58a", "#c9d8b8", "#e8d6c8"][Math.floor(rnd() * 3)], { roughness: 0.9 })); fill.position.set(xx + 0.05, y + 0.055, ROOM.z0 + 0.14); g.add(fill); xx += 0.14; }
      else if (k === 1) { for (let b = 0; b < 4; b++) { const bh = 0.17 + rnd() * 0.06; rbox(g, 0.035, bh, 0.16, 0.006, std(["#7a3f2e", "#3f5a4a", "#c9a46a", "#5a4a6a", "#2f4a5f"][Math.floor(rnd() * 5)], { roughness: 0.8 }), xx + b * 0.04, y + 0.018 + bh / 2, ROOM.z0 + 0.15); } xx += 0.2; }
      else { rbox(g, 0.18, 0.11, 0.15, 0.01, std(["#d8c8a8", "#c9b48f", "#e2d6bc"][Math.floor(rnd() * 3)], { roughness: 0.9 }), xx + 0.09, y + 0.073, ROOM.z0 + 0.15); xx += 0.22; } } }
  return g;
};
/** a realistic upholstered chair: padded seat cushion on a wood frame, a curved bent-ply back with a padded front,
 *  4 tapered splayed oak legs with felt glides. Seat top at SEAT_Y, centre at the origin, facing +z. */
const fabricTex = (c: string) => ctex(256, 256, (g) => { g.fillStyle = c; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4) { g.fillStyle = "rgba(0,0,0,0.07)"; g.fillRect(0, y, 256, 2); } for (let x = 0; x < 256; x += 4) { g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(x, 0, 2, 256); }
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${0.03 + rnd() * 0.05})`; g.fillRect(rnd() * 256, rnd() * 256, 2, 2); } });
export const makeChair = (fabric = "#a85a3a") => {
  const g = new THREE.Group(), oak = std("#9a6436", { roughness: 0.5 }), ft = fabricTex(fabric), fab = std("#ffffff", { map: ft, roughness: 0.92 });
  const legH = SEAT_Y - 0.12, SW = 0.8, SD = 0.56;
  for (const [lx, lz] of [[-SW / 2 + 0.05, -0.23], [SW / 2 - 0.05, -0.23], [-SW / 2 + 0.05, 0.23], [SW / 2 - 0.05, 0.23]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.015, legH + 0.03, 14), oak); l.position.set(lx * 1.03, legH / 2, lz * 1.04); l.rotation.set(lz * 0.22, 0, -Math.sign(lx) * 0.06); l.castShadow = true; g.add(l);
    const fg = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.01, 10), std("#2f2a26")); fg.position.set(lx * 1.06, 0.005, lz * 1.1); g.add(fg); }
  rbox(g, SW, 0.06, SD, 0.02, oak, 0, legH + 0.03, 0);                                          // seat frame
  rbox(g, SW - 0.16, 0.09, SD - 0.02, 0.04, fab, 0, SEAT_Y - 0.045, 0.01);                       // padded seat cushion
  // padded arms on oak sides, both sides of the sitter
  for (const sx of [-1, 1]) { rbox(g, 0.08, 0.26, SD - 0.04, 0.025, oak, sx * (SW / 2 - 0.04), legH + 0.16, 0);
    rbox(g, 0.12, 0.07, SD, 0.03, fab, sx * (SW / 2 - 0.04), legH + 0.31, 0.0); }
  // curved back: an arc ring segment extruded upward (bent ply) with a padded front, rising above the sitter's shoulders
  const arc = (ro: number, ri: number, a0: number, a1: number) => { const sh = new THREE.Shape(); sh.absarc(0, 0, ro, a0, a1, false); sh.absarc(0, 0, ri, a1, a0, true); return sh; };
  const a0 = Math.PI / 2 - 0.68, a1 = Math.PI / 2 + 0.68, BH = 0.62;
  const ply = new THREE.ExtrudeGeometry(arc(0.6, 0.575, a0, a1), { depth: BH, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 24 });
  ply.rotateX(-R); const back = new THREE.Mesh(ply, oak); back.position.set(0, legH + 0.06, 0.33); back.castShadow = true; g.add(back);
  const pad = new THREE.ExtrudeGeometry(arc(0.575, 0.54, a0 + 0.07, a1 - 0.07), { depth: BH - 0.12, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 24 });
  pad.rotateX(-R); const bp = new THREE.Mesh(pad, fab); bp.position.set(0, SEAT_Y + 0.02, 0.33); bp.castShadow = true; g.add(bp);
  return g;
};
/** a rolling lab stool: stitched round padded seat, black gas-lift column, chrome foot ring, 5-star base on casters */
export const STOOL_Y = 0.52;
export const makeStool = () => {
  const g = new THREE.Group(), chrome = std("#c4c8cc", { metalness: 0.8, roughness: 0.22 }), black = std("#26282b", { roughness: 0.45 });
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.19, 0.075, 36), std("#ffffff", { map: fabricTex("#4d5a52"), roughness: 0.85 })); seat.position.y = STOOL_Y - 0.0375; seat.castShadow = true; g.add(seat);
  const top = new THREE.Mesh(new THREE.SphereGeometry(0.2, 36, 8, 0, Math.PI * 2, 0, Math.PI / 2), std("#ffffff", { map: fabricTex("#4d5a52"), roughness: 0.85 })); top.scale.y = 0.12; top.position.y = STOOL_Y; g.add(top);
  const st = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.003, 6, 40), std("#39433c")); st.rotation.x = R; st.position.y = STOOL_Y + 0.012; g.add(st);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.03, 24), black); pan.position.y = STOOL_Y - 0.09; g.add(pan);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, STOOL_Y - 0.2, 16), black); col.position.y = (STOOL_Y - 0.2) / 2 + 0.1; g.add(col);
  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.16, 16), chrome); sleeve.position.y = 0.17; g.add(sleeve);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.009, 8, 40), chrome); ring.rotation.x = R; ring.position.y = 0.24; g.add(ring);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, sp = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.15, 6).rotateZ(R), chrome); sp.position.set(Math.cos(a) * 0.09, 0.24, Math.sin(a) * 0.09); sp.rotation.y = -a; g.add(sp); }
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + 0.3, leg = rbox(g, 0.27, 0.03, 0.045, 0.012, chrome, Math.cos(a) * 0.14, 0.085, Math.sin(a) * 0.14); leg.rotation.y = -a;
    const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 8), black); fork.position.set(Math.cos(a) * 0.27, 0.063, Math.sin(a) * 0.27); g.add(fork);
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.024, 16).rotateX(R), black); w.position.set(Math.cos(a) * 0.27, 0.027, Math.sin(a) * 0.27); w.rotation.y = -a; g.add(w); }
  return g;
};
/** a realistic open cardboard box: kraft board with flutes, a printed logo + arrows, a barcode sticker, brown packing
 *  tape, darker inside walls and inside flap faces, standing deodorants inside */
const kraftTex = (front: boolean) => ctex(512, 256, (g) => {
  g.fillStyle = "#b98a56"; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 6) { g.fillStyle = "rgba(90,60,30,0.07)"; g.fillRect(x, 0, 2, 256); }
  for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(80,50,20,${0.04 + rnd() * 0.06})`; g.fillRect(rnd() * 512, rnd() * 256, 2, 2); }
  g.fillStyle = "rgba(150,110,60,0.55)"; g.fillRect(232, 0, 48, 256);                                   // tape down the middle
  g.fillStyle = "rgba(255,230,180,0.18)"; g.fillRect(232, 0, 48, 6);
  if (front) {
    g.strokeStyle = "#4a3422"; g.fillStyle = "#4a3422"; g.lineWidth = 6; g.font = "900 38px Arial, sans-serif"; g.textAlign = "left";
    g.fillText("FRESHLINE", 34, 72); g.font = "700 22px Arial, sans-serif"; g.fillText("TEST SAMPLES  x24", 36, 104);
    for (const x of [60, 100]) { g.beginPath(); g.moveTo(x, 210); g.lineTo(x, 150); g.stroke(); g.beginPath(); g.moveTo(x - 14, 166); g.lineTo(x, 148); g.lineTo(x + 14, 166); g.stroke(); }
    g.fillStyle = "#efe9dc"; g.fillRect(330, 140, 150, 86); g.fillStyle = "#222"; for (let i = 0; i < 26; i++) { const w = 2 + (i * 7) % 4; g.fillRect(342 + i * 5, 150, w, 44); }
    g.font = "700 16px Arial, sans-serif"; g.fillText("LOT 2209", 352, 216);
  }
}, false);
export const makeBox = (kind: "stick" | "spray", n = 6, seed = 0) => {
  const g = new THREE.Group(), w = 0.6, d = 0.42, h = 0.32, t = 0.012;
  const out = std("#ffffff", { map: kraftTex(false), roughness: 0.95 }), outF = std("#ffffff", { map: kraftTex(true), roughness: 0.95 }), inn = std("#8a643c", { roughness: 1 }), edge = std("#a87c4a", { roughness: 1 });
  box(g, w, t, d, inn, 0, t / 2, 0);
  box(g, w, h, t, [edge, edge, edge, edge, outF, inn], 0, h / 2, d / 2);
  box(g, w, h, t, [edge, edge, edge, edge, inn, out], 0, h / 2, -d / 2);
  box(g, t, h, d, [out, inn, edge, edge, edge, edge], w / 2, h / 2, 0);
  box(g, t, h, d, [inn, out, edge, edge, edge, edge], -w / 2, h / 2, 0);
  // flaps folded open outward, inside (darker) face up
  const flapM = [edge, edge, inn, out, edge, edge];
  for (const [px, pz, rx, rz, ox, oz, fw, fd] of [[0, d / 2, 0.95, 0, 0, 0.1, w, 0.2], [0, -d / 2, -0.95, 0, 0, -0.1, w, 0.2], [w / 2, 0, 0, -0.95, 0.1, 0, 0.2, d], [-w / 2, 0, 0, 0.95, -0.1, 0, 0.2, d]]) {
    const p = new THREE.Group(); p.position.set(px, h, pz); p.rotation.set(rx, 0, rz); g.add(p); box(p, fw, 0.008, fd, flapM, ox, 0, oz); }
  for (let i = 0; i < n; i++) { const b = BRANDS[(i + seed) % BRANDS.length], it = kind === "stick" ? makeStick(b) : makeSpray(b);
    it.position.set(-0.18 + (i % 3) * 0.18, h - (kind === "stick" ? 0.13 : 0.2), -0.08 + Math.floor(i / 3) * 0.16); it.rotation.y = (rnd() - 0.5) * 0.4; g.add(it); }
  return g;
};

// ---------------------------------------------------------------- wall pieces
const makeClock = () => {
  const g = new THREE.Group();
  const face = ctex(512, 512, (c) => { c.fillStyle = "#f1e9d8"; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.fillStyle = "#2b2622"; c.font = "900 64px Georgia, serif"; c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillText(String(i), 256 + Math.sin(a) * 188, 256 - Math.cos(a) * 188); }
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 230 : 218; c.strokeStyle = "#5a5048"; c.lineWidth = i % 5 ? 4 : 8; c.beginPath(); c.moveTo(256 + Math.sin(a) * r0, 256 - Math.cos(a) * r0); c.lineTo(256 + Math.sin(a) * 244, 256 - Math.cos(a) * 244); c.stroke(); } }, false);
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 40).rotateX(R), std("#7a4e2c")));
  const f = new THREE.Mesh(new THREE.CircleGeometry(0.29, 40), std("#ffffff", { map: face, roughness: 0.5 })); f.position.z = 0.027; g.add(f);
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.03, 10, 40), brass()));
  const hand = (l: number, w: number, c = "#1e1c1a") => { const p = new THREE.Group(); const m = rbox(p, w, l, 0.012, w / 2.2, std(c), 0, l / 2 - 0.03, 0); m.castShadow = false; p.position.z = 0.04; g.add(p); return p; };
  const hh = hand(0.17, 0.026), mh = hand(0.24, 0.018), sh = hand(0.25, 0.007, "#a8402e");
  const set = (min: number, hr: number, sec = 0) => { mh.rotation.z = -min; hh.rotation.z = -hr; sh.rotation.z = -sec; };
  set(Math.PI, Math.PI * 0.33, 0.6);
  return { g, set };
};
const makeBoard = () => {
  const c = document.createElement("canvas"); c.width = 640; c.height = 400; const g = c.getContext("2d")!;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const draw = (n: number) => { g.fillStyle = "#2f3d36"; g.fillRect(0, 0, 640, 400);
    g.fillStyle = "#e9dfc8"; g.font = "900 56px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("ARMPITS TESTED", 320, 70);
    g.fillStyle = "#1f2a25"; g.fillRect(150, 126, 340, 238); g.fillStyle = "#e8b25a"; g.font = "900 200px 'Courier New', monospace"; g.fillText(String(Math.max(0, Math.round(n))).padStart(2, "0"), 320, 254); tex.needsUpdate = true; };
  draw(0);
  const grp = new THREE.Group(); rbox(grp, 1.06, 0.68, 0.06, 0.03, std("#7a4e2c"), 0, 0, 0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.625), new THREE.MeshStandardMaterial({ map: tex, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0.12, roughness: 0.6 })); face.position.z = 0.032; grp.add(face);
  let last = -1; const set = (n: number) => { const k = Math.round(n); if (k !== last) { last = k; draw(k); } };
  return { g: grp, set };
};
export const calendarTex = (month = "JANUARY", year = "2009") => ctex(512, 640, (g) => {
  g.fillStyle = "#efe6d4"; g.fillRect(0, 0, 512, 640); g.fillStyle = "#9a4a34"; g.fillRect(0, 0, 512, 150);
  g.fillStyle = "#f4ead6"; g.font = "900 64px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(month, 256, 64); g.font = "700 40px Arial, sans-serif"; g.fillText(year, 256, 120);
  g.strokeStyle = "#b0a490"; g.lineWidth = 4; for (let i = 0; i <= 7; i++) { g.beginPath(); g.moveTo(26 + i * 65.7, 180); g.lineTo(26 + i * 65.7, 610); g.stroke(); }
  for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(26, 180 + j * 86); g.lineTo(486, 180 + j * 86); g.stroke(); }
  g.fillStyle = "#4a4038"; g.font = "700 30px Arial, sans-serif"; let d = 1; for (let j = 0; j < 5; j++) for (let i = 0; i < 7; i++) if (d <= 31 && !(j === 0 && i < 3)) g.fillText(String(d++), 26 + i * 65.7 + 33, 180 + j * 86 + 30);
}, false);
/** the sign: a dark green painted board in an oak frame, cream letters with a soft shadow */
const signTex = () => ctex(2048, 340, (g) => {
  grain(g, 0, 0, 2048, 340, "#7a4e2c", "#4a2c14", 30); g.fillStyle = "#2f4a3c"; g.fillRect(26, 26, 1996, 288);
  for (let k = 0; k < 4000; k++) { g.fillStyle = `rgba(255,255,255,${0.01 + rnd() * 0.02})`; g.fillRect(26 + rnd() * 1996, 26 + rnd() * 288, 2, 2); }
  g.font = "900 176px Georgia, 'Times New Roman', serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(0,0,0,0.35)"; g.fillText("ODOR TESTING LAB", 1030, 182); g.fillStyle = "#eadcb8"; g.fillText("ODOR TESTING LAB", 1024, 176);
}, false);

// ---------------------------------------------------------------- the set
export type Lab = { root: THREE.Group; spots: typeof SPOTS; views: typeof VIEWS; seatY: number; lights: THREE.Light[];
  setCutaway: (on: boolean) => void; setClock: (min: number, hr: number, sec?: number) => void; setCount: (n: number) => void; calendar: THREE.Object3D; chairs: THREE.Object3D[] };
export const loadLab = async (url: (file: string) => string, env?: THREE.Texture): Promise<Lab> => {
  SEED = 11;
  const ld = new GLTFLoader(), files = [...new Set(PIECES.map((p) => p.file))], lib = new Map<string, THREE.Group>();
  await Promise.all(files.map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene))));
  const root = new THREE.Group();
  for (const p of PIECES) { const src = lib.get(p.file); if (!src) continue; const ob = src.clone(true); ob.position.set(...p.pos); ob.rotation.y = p.rotY ?? 0; ob.scale.setScalar(p.scale ?? 1);
    ob.traverse((m) => { const mm = m as THREE.Mesh; if (mm.isMesh) { mm.castShadow = mm.receiveShadow = true; } }); root.add(ob); }
  const W = ROOM.x1 - ROOM.x0, D = ROOM.z1 - ROOM.z0, zc = (ROOM.z0 + ROOM.z1) / 2, H = ROOM.h;
  // ---- shell: wood floor, sage walls over wood wainscot, warm greige ceiling
  const ft = floorTex(); ft.repeat.set(W / 1.0, (D + 1.2) / 1.6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 1.2), std("#ffffff", { map: ft, roughness: 0.45, envMap: env, envMapIntensity: 0.2 })); floor.rotation.x = -R; floor.position.z = zc + 0.6; floor.receiveShadow = true; root.add(floor);
  const wm = (rx: number) => { const t = wallTex(); t.repeat.set(rx, 1); return std("#ffffff", { map: t, roughness: 0.9 }); };
  const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry: number) => { const ob = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); ob.position.set(x, y, z); ob.rotation.y = ry; ob.receiveShadow = true; root.add(ob); return ob; };
  plane(W, H, wm(W / 2.6), 0, H / 2, ROOM.z0, 0); plane(D, H, wm(D / 2.6), ROOM.x1, H / 2, zc, -R); plane(W, H, wm(W / 2.6), 0, H / 2, ROOM.z1, Math.PI);
  // skirting board all round
  rbox(root, W, 0.1, 0.03, 0.01, std("#4f3018"), 0, 0.05, ROOM.z0 + 0.015);
  // left wall with a wood-framed window: warm daylight, half-raised wood blinds, sky + trees outside
  const wz0 = -1.9, wz1 = 0.7, wy0 = 1.0, wy1 = 2.4;
  plane(wz0 - ROOM.z0, H, wm((wz0 - ROOM.z0) / 2.6), ROOM.x0, H / 2, (ROOM.z0 + wz0) / 2, R); plane(ROOM.z1 - wz1, H, wm((ROOM.z1 - wz1) / 2.6), ROOM.x0, H / 2, (wz1 + ROOM.z1) / 2, R);
  { const lw = std("#ffffff", { map: (() => { const t = wallTex(); t.repeat.set((wz1 - wz0) / 2.6, 1); t.offset.y = 0; return t; })(), roughness: 0.9 });
    plane(wz1 - wz0, wy0, std("#8f5e33", { roughness: 0.7 }), ROOM.x0, wy0 / 2, (wz0 + wz1) / 2, R); plane(wz1 - wz0, H - wy1, lw, ROOM.x0, (H + wy1) / 2, (wz0 + wz1) / 2, R);
    const fr = std("#8a5a34", { roughness: 0.5 }), wc = (wz0 + wz1) / 2, ww = wz1 - wz0, wh = wy1 - wy0;
    rbox(root, 0.12, 0.09, ww + 0.14, 0.03, fr, ROOM.x0 + 0.03, wy0, wc); rbox(root, 0.12, 0.09, ww + 0.14, 0.03, fr, ROOM.x0 + 0.03, wy1, wc);
    for (const z of [wz0, wc, wz1]) rbox(root, 0.12, wh, 0.08, 0.03, fr, ROOM.x0 + 0.03, (wy0 + wy1) / 2, z);
    rbox(root, 0.24, 0.045, ww + 0.24, 0.015, fr, ROOM.x0 + 0.1, wy0 - 0.03, wc);
    for (let y = wy1 - 0.1; y > wy0 + 0.72; y -= 0.09) { const sl = rbox(root, 0.05, 0.016, ww - 0.04, 0.006, std("#b98352", { roughness: 0.6 }), ROOM.x0 + 0.1, y, wc); sl.rotation.z = 0.45; sl.castShadow = false; }
    rbox(root, 0.07, 0.05, ww, 0.02, std("#8a5a34"), ROOM.x0 + 0.1, wy0 + 0.68, wc);
    const outT = ctex(1024, 512, (g) => { const sk = g.createLinearGradient(0, 0, 0, 340); sk.addColorStop(0, "#7ea6cc"); sk.addColorStop(1, "#f0dcb8"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 340);
      for (const [i, x, y, w2] of [[2, 40, 30, 420], [6, 520, 70, 400]] as [number, number, number, number][]) g.drawImage(cloudHD(i).image as HTMLCanvasElement, x, y, w2, w2 / 2);
      g.fillStyle = "#6f8a4a"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(i * 80 + 20, 330 + (i % 3) * 8, 52 + (i % 4) * 8, 0, 7); g.fill(); }
      g.fillStyle = "#4f6a34"; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(i * 80 + 50, 360, 40, 0, 7); g.fill(); } g.fillStyle = "#93a862"; g.fillRect(0, 380, 1024, 132); }, false);
    const out = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: outT, emissiveIntensity: 0.9, side: THREE.DoubleSide })); out.position.set(ROOM.x0 - 3, 1.7, wc); out.rotation.y = R; out.name = "outside"; root.add(out);
    const L = new THREE.DirectionalLight("#ffe2b8", 1.1); L.position.set(ROOM.x0 - 4, 4, wc); L.target.position.set(ROOM.x0 + 3, 0, wc); root.add(L, L.target); }
  // ---- counter, shelves, sign, clock, board, calendar, poster
  root.add(makeCounter()); root.add(makeShelves());
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.43), new THREE.MeshStandardMaterial({ map: signTex(), roughness: 0.55 })); sign.position.set(SPOTS.sign.x, SPOTS.sign.y, ROOM.z0 + 0.04); root.add(sign);
  rbox(root, 2.66, 0.49, 0.035, 0.015, std("#5a3820"), SPOTS.sign.x, SPOTS.sign.y, ROOM.z0 + 0.018);
  const clock = makeClock(); clock.g.position.copy(SPOTS.clock); clock.g.position.z += 0.025; root.add(clock.g);
  const board = makeBoard(); board.g.position.copy(SPOTS.board); board.g.position.z += 0.03; root.add(board.g);
  const cal = new THREE.Group(); cal.position.copy(SPOTS.calendar); root.add(cal);
  rbox(cal, 0.5, 0.64, 0.02, 0.01, std("#9a4a34"), 0, 0, 0.0);
  const calPage = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.6), std("#ffffff", { map: calendarTex(), roughness: 0.85 })); calPage.position.z = 0.012; calPage.name = "calPage"; cal.add(calPage);
  // tall oak supply cabinet with glass doors at the back right
  { const cab = new THREE.Group(); cab.position.set(3.55, 0, ROOM.z0 + 0.3); root.add(cab); const ot = oakTex();
    rbox(cab, 1.0, 2.0, 0.5, 0.03, std("#ffffff", { map: ot, roughness: 0.55 }), 0, 1.0, 0);
    for (let s = 0; s < 3; s++) { rbox(cab, 0.9, 0.025, 0.4, 0.008, std("#8a5a34"), 0, 0.62 + s * 0.46, 0.02);
      for (let k = 0; k < 4; k++) rbox(cab, 0.17, 0.2 - (k % 2) * 0.05, 0.22, 0.015, std(["#c9b48f", "#d8c8a8", "#8fa08a", "#b98a56"][(s + k) % 4], { roughness: 0.85 }), -0.32 + k * 0.215, 0.73 + s * 0.46 - (k % 2) * 0.025, 0.04); }
    for (const x of [-0.235, 0.235]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.45), glassM("#e9efe6", 0.18)); p.position.set(x, 1.22, 0.252); p.renderOrder = 3; cab.add(p);
      rbox(cab, 0.03, 0.15, 0.025, 0.01, brass(), x + (x < 0 ? 0.18 : -0.18), 1.15, 0.27); }
    rbox(cab, 0.96, 0.4, 0.025, 0.012, std("#b07a46"), 0, 0.23, 0.25); }
  // ---- volunteer chairs (realistic upholstered, rust fabric) + a little side table
  const chairs: THREE.Object3D[] = [];
  for (const x of CHAIR_X) { const c = makeChair(); c.position.set(x, 0, CHZ); root.add(c); chairs.push(c); }
  { const TX = -2.55, oak = std("#9a6436", { roughness: 0.5 });
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.035, 32), oak); top.position.set(TX, 0.56, CHZ - 0.05); top.castShadow = true; root.add(top);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2, l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.56, 10), oak); l.position.set(TX + Math.cos(a) * 0.16, 0.28, CHZ - 0.05 + Math.sin(a) * 0.16); l.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); root.add(l); }
    const tb = makeTowels(); tb.scale.setScalar(0.7); tb.position.set(TX, 0.578, CHZ - 0.05); root.add(tb); }
  // ---- a delivery of test samples on the floor in front of the chairs
  for (const [x, z, ry, k, n, sd] of [[-0.8, 1.15, 0.3, "stick", 6, 0], [0.85, 1.3, -0.35, "spray", 6, 2], [0.05, 2.05, 0.08, "stick", 6, 3]] as [number, number, number, "stick" | "spray", number, number][]) {
    const b = makeBox(k, n, sd); b.position.set(x, 0, z); b.rotation.y = ry; root.add(b); }
  { const b = makeBox("stick", 0, 0); b.position.set(-2.05, 0, 0.95); b.rotation.y = -0.2; root.add(b);
    const b2 = makeBox("stick", 0, 0); b2.scale.setScalar(0.85); b2.position.set(-2.05, 0.32, 0.95); b2.rotation.y = 0.15; root.add(b2); }
  // ---- ceiling: warm greige with recessed warm lights; two soft glowing dome pendants over the counter
  const ceilG = new THREE.Group(); root.add(ceilG);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 8), std("#cfc4b2", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(0, H, zc + 4); ceilG.add(ceil);
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(8, H), std("#9eab98", { roughness: 0.9 })); side.position.set(s * (W / 2), H / 2, ROOM.z1 + 4); side.rotation.y = -s * R; ceilG.add(side); }
  const lights: THREE.Light[] = [];
  for (const [x, z] of [[-3.0, -0.6], [-1.0, -0.4], [1.0, -0.4], [3.0, -0.6], [-1.0, 1.6], [1.0, 1.6]] as [number, number][]) {
    const can = new THREE.Mesh(new THREE.CircleGeometry(0.2, 28), new THREE.MeshStandardMaterial({ color: "#3a2c20", emissive: "#ffd79a", emissiveIntensity: 0.6 })); can.rotation.x = R; can.position.set(x, H - 0.006, z); ceilG.add(can);
    const trim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.018, 8, 32), brass()); trim.rotation.x = R; trim.position.set(x, H - 0.01, z); ceilG.add(trim);
    const L = new THREE.PointLight("#ffe0b8", 3.8, 8, 1.5); L.position.set(x, H - 0.4, z); root.add(L); lights.push(L); }
  const setCutaway = (on: boolean) => { ceilG.visible = !on; const out = root.getObjectByName("outside"); if (out) out.visible = !on; };
  return { root, spots: SPOTS, views: VIEWS, seatY: SEAT_Y, lights, setCutaway, setClock: clock.set, setCount: board.set, calendar: cal, chairs };
};
