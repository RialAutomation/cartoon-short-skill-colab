// SET #5: BANK INSIDE (a small-town branch). Library first (Quaternius house interior: plants, clock-free pieces;
// furniture pack lamps), hand-built rounded pieces where the library has none: the teller counter with glass partitions
// and brass-framed teller windows, the round steel vault door (open a crack, warm glow inside), padded lobby chairs,
// deposit-slip stand, brass rope stanchions, bank sign, clock, security camera, glass entrance doors with daylight.
// One call: `const bk = await loadBank(url, env)`; add `bk.root`; `bk.setCutaway(true)` for the high whole-room view.
// Room frame: floor y 0, x -5.5..5.5, z -3.2 (back wall) .. 3.2 (front, seen from inside only), ceiling 3.3.
// The entrance (glass doors, daylight outside) is in the right wall (x = 5.5).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cloudHD } from "../../common/paint";

export const PACKS = { HI: "quaternius_house_interior/" };
const { HI } = PACKS;
const R = Math.PI / 2, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), K = 0.52;
export const ROOM = { x0: -5.5, x1: 5.5, z0: -3.2, z1: 2.4, h: 3.3 };
export type Piece = { file: string; pos: [number, number, number]; rotY?: number; scale?: number };
/** the teller line: counter along x from CX0 to CX1 at z = CZ (customers on the +z side, tellers behind at -z) */
const CX0 = 0.4, CX1 = 4.6, CZ = -1.15, CH = 0.8;
/** teller windows (centre x) */
export const WINDOWS = [1.1, 2.4, 3.75];
export const PIECES: Piece[] = [
  { file: HI + "Houseplant_3.glb", pos: [-5.05, 0, 2.0], scale: 1.4 }, { file: HI + "Houseplant_4.glb", pos: [5.05, 0, -2.75], scale: 1.4 },
  { file: HI + "Houseplant_3.glb", pos: [-2.6, 0, -2.75], scale: 1.3 }, { file: HI + "Houseplant_3.glb", pos: [4.3, 0, -0.55], scale: 1.1 },
];
export const SPOTS = {
  teller: V(2.42, 0, -1.75),      // behind the glass at teller window 2
  customer: V(0.98, 0, -0.62),    // at the counter, left of window 2, sliding a paper note to the teller
  sitting: V(-0.62, 0, -1.02),    // in the middle lobby chair (card at the seat front)
  note: V(1.6, CH + 0.012, -0.95), // the paper note on the counter, sliding toward window 2
};
export const VIEWS = {
  eye: { pos: V(0.88, 2.45, 6.0), look: V(0.88, 0.55, -3.2), fov: 54 },
  wide: { pos: V(-3.0, 10.6, 9.4), look: V(0.15, 0, -0.35), fov: 60 },
};

const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
let SEED = 9; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** light cream marble: big tiles, soft grey veins, thin warm grout (no shimmer: wide soft lines) */
const marbleTex = () => ctex(1024, 1024, (g) => {
  const n = 2, s = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = ["#efe8dc", "#e9e1d3", "#f2ece2", "#ebe4d7"][(i + j * 2) % 4]; g.fillRect(i * s, j * s, s, s);
    for (let v = 0; v < 6; v++) { g.strokeStyle = `rgba(150,140,130,${0.12 + rnd() * 0.12})`; g.lineWidth = 2 + rnd() * 3; g.beginPath(); let x = i * s + rnd() * s, y = j * s; g.moveTo(x, y);
      for (let k = 0; k < 8; k++) { x += (rnd() - 0.4) * 70; y += s / 8; g.lineTo(x, y); } g.stroke(); } }
  g.fillStyle = "rgba(180,160,130,0.8)"; for (let i = 0; i <= n; i++) { g.fillRect(i * s - 4, 0, 8, 1024); g.fillRect(0, i * s - 4, 1024, 8); }
});
/** wall: warm wood panelling below a brass rail, cream plaster above */
const wallTex = () => ctex(1024, 512, (g) => {
  g.fillStyle = "#f2e8d6"; g.fillRect(0, 0, 1024, 512); for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(160,130,90,${0.02 + rnd() * 0.03})`; g.fillRect(rnd() * 1024, rnd() * 300, 3, 3); }
  g.fillStyle = "#8a5a34"; g.fillRect(0, 330, 1024, 182);
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = "#9a6a40"; g.fillRect(x + 12, 350, 104, 140); g.fillStyle = "rgba(60,35,15,0.35)"; g.fillRect(x + 12, 486, 104, 4); g.fillStyle = "rgba(255,230,190,0.15)"; g.fillRect(x + 12, 350, 104, 4); }
  g.fillStyle = "#c9a24a"; g.fillRect(0, 322, 1024, 10); g.fillStyle = "#6a4428"; g.fillRect(0, 496, 1024, 16);
});
const brass = () => std("#c9a24a", { metalness: 0.6, roughness: 0.3 });
/** the teller counter: rounded wood front with panels, cream stone top, glass partitions in brass frames with a
 *  teller window at each station (an open slot at counter height + a little brass deal tray), name plates */
const makeCounter = () => {
  const g = new THREE.Group(), wood = std("#8a5a34", { roughness: 0.5 }), top = std("#efe6d4", { roughness: 0.3 }), br = brass();
  const L = CX1 - CX0, cx = (CX0 + CX1) / 2;
  rbox(g, L, CH, 0.7, 0.05, wood, cx, CH / 2, CZ); rbox(g, L + 0.1, 0.05, 0.8, 0.02, top, cx, CH + 0.025, CZ);
  for (let x = CX0 + 0.35; x < CX1 - 0.2; x += 0.6) rbox(g, 0.48, 0.5, 0.03, 0.02, std("#9a6a40"), x, CH / 2, CZ + 0.36);
  rbox(g, L, 0.06, 0.04, 0.02, br, cx, CH - 0.08, CZ + 0.37);
  const glass = new THREE.MeshPhysicalMaterial({ color: "#e4f2f8", transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const gy0 = CH + 0.36, gy1 = 2.05, gz = CZ - 0.05;
  // brass posts between windows + top rail + the glass panes (above the open slot)
  const posts = [CX0, ...WINDOWS.slice(0, -1).map((x, i) => (x + WINDOWS[i + 1]) / 2), CX1];
  for (const x of posts) rbox(g, 0.06, gy1 - CH, 0.06, 0.025, br, x, (CH + gy1) / 2, gz);
  rbox(g, L + 0.06, 0.07, 0.07, 0.03, br, cx, gy1, gz); rbox(g, L + 0.06, 0.04, 0.05, 0.02, br, cx, gy0, gz);
  for (let i = 0; i < posts.length - 1; i++) { const w = posts[i + 1] - posts[i] - 0.06, x = (posts[i] + posts[i + 1]) / 2;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, gy1 - gy0 - 0.04), glass); p.position.set(x, (gy0 + gy1) / 2, gz); p.renderOrder = 3; g.add(p);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.3, 0.3), glass); sp.position.set(x - w * 0.35, CH + 0.2, gz); sp.renderOrder = 3; g.add(sp);   // low glass beside the slot
    const sp2 = sp.clone(); sp2.position.x = x + w * 0.35; g.add(sp2); }
  // deal trays + window numbers + name plates
  WINDOWS.forEach((x, i) => {
    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 24, 1, false, 0, Math.PI), br); tray.position.set(x, CH + 0.05, gz + 0.06); tray.rotation.y = -R; g.add(tray);
    const t = ctex(128, 128, (c) => { c.fillStyle = "#24503c"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.strokeStyle = "#c9a24a"; c.lineWidth = 8; c.stroke(); c.fillStyle = "#f4ead2"; c.font = '900 72px Georgia, serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1), 64, 70); });
    const n = new THREE.Mesh(new THREE.CircleGeometry(0.11, 24), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); n.position.set(x, gy1 + 0.18, gz + 0.04); g.add(n);
  });
  // back counter (teller side): a low desk run with computers' backs + a cash drawer
  rbox(g, L, 0.75, 0.55, 0.04, std("#7a4e2c", { roughness: 0.55 }), cx, 0.375, CZ - 1.3);
  return g;
};
/** the round steel vault door in the back wall, opened a crack: thick ring frame, bolts, a spoked wheel, warm glow */
const makeVault = (r = 1.15) => {
  const g = new THREE.Group(), steel = std("#a7adb4", { metalness: 0.7, roughness: 0.3 }), dark = std("#5a6068", { metalness: 0.6, roughness: 0.4 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.12, 0.14, 16, 48), steel); ring.castShadow = true; g.add(ring);
  const glow = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#ffcf7a", emissiveIntensity: 0.9 })); glow.position.z = -0.02; g.add(glow);
  // gold bars stacked inside, seen through the gap
  for (let i = 0; i < 6; i++) rbox(g, 0.28, 0.1, 0.12, 0.02, std("#e0b440", { metalness: 0.8, roughness: 0.25, emissive: "#5a4010", emissiveIntensity: 0.3 }), -0.1 + (i % 3) * 0.3, -0.75 + Math.floor(i / 3) * 0.11, -0.05);
  const door = new THREE.Group(); door.position.set(r, 0, 0.05); door.rotation.y = 0.32; g.add(door);   // hinge on the right, open a crack
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 48).rotateX(R), steel); disc.position.set(-r, 0, 0.0); disc.castShadow = true; door.add(disc);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.78, r * 0.82, 0.06, 48).rotateX(R), dark); face.position.set(-r, 0, 0.17); door.add(face);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), steel); b.position.set(-r + Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9, 0.16); door.add(b); }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.12, 24).rotateX(R), steel); hub.position.set(-r, 0, 0.24); door.add(hub);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4, sp = rbox(door, 0.06, 0.62, 0.06, 0.025, steel, -r + Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.28); sp.rotation.z = a - R;
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), steel); knob.position.set(-r + Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.28); door.add(knob); }
  for (const y of [0.55, -0.55]) rbox(g, 0.18, 0.24, 0.2, 0.04, dark, r + 0.15, y, 0.05);   // hinges
  const L = new THREE.PointLight("#ffc870", 4, 3.5, 1.6); L.position.set(0.2, 0, 0.6); g.add(L);
  return g;
};
/** a row of 3 padded lobby chairs on a shared wood/brass frame */
const SEAT_Y = 0.46;
const makeChairs = () => {
  const g = new THREE.Group(), pad = std("#2f6e5a", { roughness: 0.85 }), wood = std("#8a5a34", { roughness: 0.5 }), br = brass();
  rbox(g, 2.1, 0.05, 0.5, 0.02, br, 0, 0.32, 0);
  for (const x of [-0.95, 0.95]) { rbox(g, 0.05, 0.32, 0.05, 0.02, br, x, 0.16, 0.18); rbox(g, 0.05, 0.32, 0.05, 0.02, br, x, 0.16, -0.18); }
  for (const x of [-0.7, 0, 0.7]) { rbox(g, 0.62, 0.13, 0.52, 0.06, pad, x, SEAT_Y - 0.065, 0); rbox(g, 0.62, 0.52, 0.12, 0.06, pad, x, SEAT_Y + 0.27, -0.24); }
  for (const x of [-1.03, -0.35, 0.35, 1.03]) rbox(g, 0.06, 0.24, 0.5, 0.03, wood, x, SEAT_Y + 0.12, 0);
  return g;
};
/** deposit-slip stand: round wood post, angled stone writing top, slips + a pen on a brass chain */
const makeSlipStand = () => {
  const g = new THREE.Group(), wood = std("#8a5a34", { roughness: 0.5 });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.0, 20), wood); post.position.y = 0.5; post.castShadow = true; g.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.06, 28), wood); base.position.y = 0.03; g.add(base);
  const top = rbox(g, 0.85, 0.05, 0.55, 0.02, std("#efe6d4", { roughness: 0.3 }), 0, 1.03, 0); top.rotation.x = 0.2;
  for (let i = 0; i < 3; i++) { const sl = rbox(g, 0.16, 0.012, 0.22, 0.004, std(["#f6f2e6", "#e8f0f6", "#f6eed8"][i]), -0.25 + i * 0.2, 1.07 + i * 0.003, 0.02); sl.rotation.x = 0.2; }
  const pen = rbox(g, 0.13, 0.015, 0.015, 0.006, std("#2a2c30"), 0.3, 1.09, 0.1); pen.rotation.x = 0.2;
  return g;
};
/** brass stanchion with a red rope swag to the next */
const stanchion = (p: THREE.Object3D, a: THREE.Vector3, b?: THREE.Vector3) => {
  const br = brass();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.92, 12), br); post.position.set(a.x, 0.46, a.z); post.castShadow = true; p.add(post);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.04, 20), br); base.position.set(a.x, 0.02, a.z); p.add(base);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 10), br); ball.position.set(a.x, 0.95, a.z); p.add(ball);
  if (b) { const mid = a.clone().lerp(b, 0.5); mid.y = 0.62; const c = new THREE.CatmullRomCurve3([V(a.x, 0.88, a.z), mid, V(b.x, 0.88, b.z)]);
    const rope = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.022, 8), std("#a02a2e", { roughness: 0.8 })); rope.castShadow = true; p.add(rope); }
};

export type Bank = { root: THREE.Group; spots: typeof SPOTS; views: typeof VIEWS; seatY: number; lights: THREE.Light[]; setCutaway: (on: boolean) => void };
export const loadBank = async (url: (file: string) => string, env?: THREE.Texture, o: { name?: string } = {}): Promise<Bank> => {
  SEED = 9;
  const ld = new GLTFLoader(), files = [...new Set(PIECES.map((p) => p.file))], lib = new Map<string, THREE.Group>();
  await Promise.all(files.map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene))));
  const root = new THREE.Group(), name = o.name ?? "FIRST TOWN BANK";
  for (const p of PIECES) { const src = lib.get(p.file); if (!src) continue; const ob = src.clone(true); ob.position.set(...p.pos); ob.rotation.y = p.rotY ?? 0; ob.scale.setScalar(p.scale ?? 1);
    ob.traverse((m) => { const mm = m as THREE.Mesh; if (mm.isMesh) { mm.castShadow = mm.receiveShadow = true; } }); root.add(ob); }
  const W = ROOM.x1 - ROOM.x0, D = ROOM.z1 - ROOM.z0, zc = (ROOM.z0 + ROOM.z1) / 2, H = ROOM.h;
  // ---- room shell
  const mt = marbleTex(); mt.repeat.set(W / 1.6, (D + 1.2) / 1.6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 1.2), std("#ffffff", { map: mt, roughness: 0.25, envMap: env, envMapIntensity: 0.3 })); floor.rotation.x = -R; floor.position.z = zc + 0.6; floor.receiveShadow = true; root.add(floor);
  const wm = (rx: number) => { const t = wallTex(); t.repeat.set(rx, 1); return std("#ffffff", { map: t, roughness: 0.8 }); };
  const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry: number) => { const ob = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); ob.position.set(x, y, z); ob.rotation.y = ry; ob.receiveShadow = true; root.add(ob); return ob; };
  plane(W, H, wm(W / 3), 0, H / 2, ROOM.z0, 0); plane(D, H, wm(D / 3), ROOM.x0, H / 2, zc, R); plane(W, H, wm(W / 3), 0, H / 2, ROOM.z1, Math.PI);
  const dz0 = 0.2, dz1 = 2.2, dh = 2.5;   // entrance opening in the right wall
  plane(dz0 - ROOM.z0, H, wm((dz0 - ROOM.z0) / 3), ROOM.x1, H / 2, (ROOM.z0 + dz0) / 2, -R); plane(ROOM.z1 - dz1, H, wm((ROOM.z1 - dz1) / 3), ROOM.x1, H / 2, (dz1 + ROOM.z1) / 2, -R);
  plane(dz1 - dz0, H - dh, std("#f2e8d6", { roughness: 0.8 }), ROOM.x1, (H + dh) / 2, (dz0 + dz1) / 2, -R);
  // glass double doors (brass frames + push bars), one standing open, daylight outside
  { const br = brass(), glass = new THREE.MeshPhysicalMaterial({ color: "#d8ecf6", transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
    const w = (dz1 - dz0) / 2;
    for (const [z0, open] of [[dz0, 0], [dz0 + w, 1]] as [number, number][]) { const leaf = new THREE.Group(); leaf.position.set(ROOM.x1, 0, open ? z0 + w : z0); leaf.rotation.y = open ? -1.1 : 0; root.add(leaf);
      const sz = open ? -1 : 1;
      rbox(leaf, 0.06, dh, 0.06, 0.02, br, 0, dh / 2, sz * 0.03); rbox(leaf, 0.06, dh, 0.06, 0.02, br, 0, dh / 2, sz * (w - 0.03)); rbox(leaf, 0.06, 0.08, w, 0.02, br, 0, 0.05, sz * w / 2); rbox(leaf, 0.06, 0.08, w, 0.02, br, 0, dh - 0.04, sz * w / 2);
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, dh - 0.12), glass); p.rotation.y = R; p.position.set(0, dh / 2, sz * w / 2); p.renderOrder = 3; leaf.add(p);
      rbox(leaf, 0.06, 0.05, w * 0.7, 0.02, br, -0.06, 1.05, sz * w / 2); }
    const outT = ctex(1024, 512, (g) => { const sk = g.createLinearGradient(0, 0, 0, 300); sk.addColorStop(0, "#6f9fd2"); sk.addColorStop(1, "#d8e8f2"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 300);
      for (const [i, x, y, ww] of [[3, 60, 30, 380], [5, 560, 60, 380]] as [number, number, number, number][]) g.drawImage(cloudHD(i).image as HTMLCanvasElement, x, y, ww, ww / 2);
      g.fillStyle = "#c9b8a0"; g.fillRect(0, 230, 1024, 90); g.fillStyle = "#a8553f"; for (let x = 0; x < 1024; x += 170) g.fillRect(x + 20, 160, 130, 160); g.fillStyle = "#e9e2d2"; for (let x = 0; x < 1024; x += 170) { g.fillRect(x + 40, 190, 36, 46); g.fillRect(x + 95, 190, 36, 46); }
      g.fillStyle = "#c7c3ba"; g.fillRect(0, 320, 1024, 192); g.fillStyle = "#5e8a4a"; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(60 + i * 130, 300, 34, 0, 7); g.fill(); } });
    const out = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.5), new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: outT, side: THREE.DoubleSide })); out.position.set(ROOM.x1 + 4, 2.2, 1.2); out.rotation.y = -R; out.name = "outside"; root.add(out);
    const step = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), std("#c9c6bf", { roughness: 0.9 })); step.rotation.x = -R; step.position.set(ROOM.x1 + 2, -0.01, 1.4); root.add(step);
    const L = new THREE.DirectionalLight("#fff6e6", 1.2); L.position.set(ROOM.x1 + 5, 4, 1.4); L.target.position.set(ROOM.x1 - 2, 0, 1.4); root.add(L, L.target); }
  // ---- the teller line, the tellers' back wall: bank sign, clock; the vault behind the lobby chairs
  root.add(makeCounter());
  const sT = ctex(2048, 300, (g) => { g.fillStyle = "#6a4428"; g.fillRect(0, 0, 2048, 300); g.strokeStyle = "#c9a24a"; g.lineWidth = 14; g.strokeRect(14, 14, 2020, 272);
    g.fillStyle = "#e8c66a"; g.font = '900 170px Georgia, "Times New Roman", serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(name, 1024, 160); });
  rbox(root, 3.2, 0.56, 0.08, 0.03, std("#5a3820"), 1.75, 2.75, ROOM.z0 + 0.05);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 0.46), new THREE.MeshStandardMaterial({ map: sT, roughness: 0.4, metalness: 0.2 })); sign.position.set(1.75, 2.75, ROOM.z0 + 0.095); root.add(sign);
  { const clock = new THREE.Group(); clock.position.set(4.95, 2.2, ROOM.z0 + 0.06); root.add(clock);
    clock.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 32).rotateX(R), std("#fbf8f0")));
    clock.add(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 8, 32), brass()));
    for (const [l, a] of [[0.15, 0.5], [0.21, -2.1]] as [number, number][]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.016, l, 0.01), std("#1a1a1a")); hd.position.set(Math.sin(a) * l / 2, Math.cos(a) * l / 2, 0.035); hd.rotation.z = -a; clock.add(hd); } }
  const vault = makeVault(); vault.position.set(-0.9, 1.45, ROOM.z0 + 0.16); root.add(vault);
  rbox(root, 3.3, 0.22, 0.16, 0.04, brass(), -0.9, 2.95, ROOM.z0 + 0.08);
  const chairs = makeChairs(); chairs.position.set(-0.62, 0, -1.3); root.add(chairs);
  const ss = makeSlipStand(); ss.position.set(-2.6, 0, 1.1); ss.rotation.y = 0.3; root.add(ss);
  // brass stanchions + rope guiding the queue to the counter
  const qs = [V(0.55, 0, 0.35), V(1.55, 0, 0.35), V(2.55, 0, 0.35), V(3.55, 0, 0.35)];
  qs.forEach((p, i) => stanchion(root, p, qs[i + 1]));
  // a carpet runner from the doors to the counter (burgundy with a gold border)
  { const rt = ctex(1024, 256, (g) => { g.fillStyle = "#8a2a2e"; g.fillRect(0, 0, 1024, 256); g.strokeStyle = "#d4ac4c"; g.lineWidth = 14; g.strokeRect(18, 18, 988, 220);
      g.strokeStyle = "rgba(212,172,76,0.5)"; g.lineWidth = 4; g.strokeRect(40, 40, 944, 176); for (let k = 0; k < 2000; k++) { g.fillStyle = `rgba(40,10,10,${0.05 + rnd() * 0.06})`; g.fillRect(rnd() * 1024, rnd() * 256, 2, 2); } });
    const run = new THREE.Mesh(new RoundedBoxGeometry(3.2, 0.012, 1.25, 2, 0.005), [std("#8a2a2e"), std("#8a2a2e"), std("#ffffff", { map: rt, roughness: 0.95 }), std("#8a2a2e"), std("#8a2a2e"), std("#8a2a2e")]); run.position.set(3.85, 0.007, 1.35); run.receiveShadow = true; root.add(run); }
  // an inlaid floor medallion in the lobby: brass ring, dark-green and cream stone star, the bank's initials
  { const mt2 = ctex(1024, 1024, (g) => { g.clearRect(0, 0, 1024, 1024); g.fillStyle = "#c9a24a"; g.beginPath(); g.arc(512, 512, 500, 0, 7); g.fill();
      g.fillStyle = "#24503c"; g.beginPath(); g.arc(512, 512, 470, 0, 7); g.fill(); g.fillStyle = "#efe6d4"; g.beginPath(); g.arc(512, 512, 400, 0, 7); g.fill();
      g.fillStyle = "#c9a24a"; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 150 : 390; g.lineTo(512 + r * Math.cos(a), 512 + r * Math.sin(a)); } g.fill();
      g.fillStyle = "#24503c"; g.beginPath(); g.arc(512, 512, 140, 0, 7); g.fill(); g.fillStyle = "#f4ead2"; g.font = '900 120px Georgia, serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FTB", 512, 520); });
    const med = new THREE.Mesh(new THREE.CircleGeometry(1.0, 64), new THREE.MeshStandardMaterial({ map: mt2, transparent: true, roughness: 0.25, polygonOffset: true, polygonOffsetFactor: -2 })); med.rotation.x = -R; med.position.set(0.95, 0.004, 1.35); med.receiveShadow = true; root.add(med); }
  // a lobby corner at the front left: two padded armchairs, a round brass-edged table with brochures, a tall plant
  { const pad = std("#2f6e5a", { roughness: 0.85 }), wood = std("#8a5a34", { roughness: 0.5 });
    for (const [x, z, ry] of [[-4.5, 0.7, 0.9], [-3.1, 1.75, 2.6]] as [number, number, number][]) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = ry; root.add(c);
      rbox(c, 0.7, 0.18, 0.66, 0.07, pad, 0, SEAT_Y - 0.09, 0); rbox(c, 0.7, 0.55, 0.15, 0.07, pad, 0, SEAT_Y + 0.25, -0.27); for (const sx of [-1, 1]) rbox(c, 0.12, 0.3, 0.66, 0.05, wood, sx * 0.38, SEAT_Y + 0.05, 0);
      for (const [lx, lz] of [[-0.3, -0.26], [0.3, -0.26], [-0.3, 0.26], [0.3, 0.26]]) rbox(c, 0.05, SEAT_Y - 0.18, 0.05, 0.02, wood, lx, (SEAT_Y - 0.18) / 2, lz); }
    const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 32), std("#efe6d4", { roughness: 0.3 })); tb.position.set(-4.0, 0.55, 1.45); tb.castShadow = true; root.add(tb);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 8, 32), brass()); rim.rotation.x = R; rim.position.set(-4.0, 0.55, 1.45); root.add(rim);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.55, 14), wood); leg.position.set(-4.0, 0.275, 1.45); root.add(leg);
    for (let i = 0; i < 3; i++) { const b = rbox(root, 0.2, 0.012, 0.28, 0.004, std(["#24503c", "#c9a24a", "#f4ead2"][i]), -4.05 + i * 0.08, 0.585 + i * 0.012, 1.45 - i * 0.04); b.rotation.y = i * 0.4; } }
  // security camera (dome on an arm) high in the back-right corner
  { const cam = new THREE.Group(); cam.position.set(ROOM.x1 - 0.12, H - 0.25, ROOM.z0 + 0.12); root.add(cam);
    rbox(cam, 0.12, 0.06, 0.12, 0.02, std("#e8e8e4"), 0, 0.1, 0); const arm = rbox(cam, 0.05, 0.05, 0.35, 0.02, std("#e8e8e4"), -0.1, 0.05, 0.15); arm.rotation.y = 0.8;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.11, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), std("#2a2c30", { roughness: 0.2, metalness: 0.4 })); dome.rotation.x = Math.PI; dome.position.set(-0.25, -0.02, 0.3); cam.add(dome);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 6), new THREE.MeshStandardMaterial({ color: "#c00", emissive: "#f22", emissiveIntensity: 1 })); led.position.set(-0.25, -0.06, 0.4); cam.add(led); }
  // the paper note on the counter under window 2
  { const n = rbox(root, 0.2, 0.006, 0.14, 0.002, std("#f8f4e6"), SPOTS.note.x, SPOTS.note.y, SPOTS.note.z); n.rotation.y = 0.2; }
  // ---- ceiling: coffered panels with warm recessed lights + a brass chandelier over the lobby
  const ceilG = new THREE.Group(); root.add(ceilG);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 8), std("#f6efe2", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(0, H, zc + 4); ceilG.add(ceil);
  for (let x = -4.4; x <= 4.5; x += 2.2) for (let z = -2.2; z <= 2.3; z += 2.2) rbox(ceilG, 2.0, 0.08, 2.0, 0.03, std("#efe4d0", { roughness: 0.9 }), x, H - 0.04, z);
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(8, H), std("#f2e8d6", { roughness: 0.85 })); side.position.set(s * (W / 2), H / 2, ROOM.z1 + 4); side.rotation.y = -s * R; ceilG.add(side); }
  const lights: THREE.Light[] = [];
  for (const [x, z] of [[-3.3, -1.1], [-0.4, 1.0], [2.3, -1.6], [2.3, 1.0]] as [number, number][]) {
    const can = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshStandardMaterial({ color: "#fff8e8", emissive: "#ffe8c0", emissiveIntensity: 0.9 })); can.rotation.x = R; can.position.set(x, H - 0.09, z); ceilG.add(can);
    const L = new THREE.PointLight("#ffe2b8", 5.5, 8, 1.5); L.position.set(x, H - 0.4, z); root.add(L); lights.push(L); }
  const setCutaway = (on: boolean) => { ceilG.visible = !on; const out = root.getObjectByName("outside"); if (out) out.visible = !on; };
  return { root, spots: SPOTS, views: VIEWS, seatY: SEAT_Y, lights, setCutaway };
};
