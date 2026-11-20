// Two Plates - the sets (new kit set "two_plates"): GRANDPA'S HOUSE with a real see-through front window into his
// KITCHEN (re-dressed Grid Down kitchen: warm wood cabinets, cream tiles, round table with a lace-edged cloth, four
// chairs, brass pendant lamp, wall clock, wedding photo), opening front doors with a lit vestibule, the dusk suburb
// street (Renting From the Government houses, pickets, lawns, trees) with porch lights + street lamps, the place
// settings, the dinner dishes, two folding chairs and the kid's blue bicycle with a bell.
// World frame (house-local = world for Grandpa's house at the origin): front +z, house front wall z 3.5, porch
// x -2.3..1.1 z 3.5..5.3 (deck top y 0.55), front lawn to z 9, pickets z 9, sidewalk z 9..11, road z 11..18.
// Kitchen floor y 0.55, x 0.05..4.4, z -3.2..3.42; table centre T.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rep, planksHD } from "../../common/paint";
import { std, rbox, canvasTex, House } from "./world";

const R = Math.PI / 2;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const FL = 0.55;                          // kitchen floor height
export const T = V(2.45, FL, 1.0);               // table centre (floor level)
export const TOP = FL + 0.78;                    // table top height
export const SEATS = {                           // chair spots (floor level), the way each chair faces = toward T
  W: V(1.72, FL, 1.0), E: V(3.18, FL, 1.0), N: V(2.45, FL, 0.27), S: V(2.45, FL, 1.73),
  NW: V(1.86, FL, 0.42), NE: V(3.04, FL, 0.42),
};
/** the LONG dinner table for the ending (along x, centre LT, 2.3 x 0.95); seats: 4 on the far long side + 1 at each end */
export const LT = V(2.45, FL, -1.25);
export const LSEATS = { dad: V(1.0, FL, -1.97), mom: V(1.72, FL, -1.97), grandpa: V(2.45, FL, -1.97), kid: V(3.15, FL, -1.97), guy: V(3.9, FL, -1.97), worker: V(3.2, FL, -2.5) };
export const STANDING = new Set(["worker"]);
export const PHOTO = V(4.38, FL + 1.55, 1.0);    // wedding photo centre on the east wall (faces -x)
export const CLOCK = V(2.45, FL + 2.2, -3.17);   // wall clock on the back wall (faces +z)
export const WIN = { x0: 1.65, x1: 3.45, y0: 0.95, y1: 2.35 };   // front window hole (house-local)
export const DOOR = { x: -0.6, w: 1.0, h: 2.05 };

const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 24) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const lathe = (p: THREE.Object3D, pts: number[][], m: THREE.Material, x: number, y: number, z: number, seg = 32) => {
  const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};

// ------------------------------------------------------------------ painted textures (soft, low contrast: no shimmer)
const wallTex = (col: string) => ctex("tpwall" + col, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1200; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,250,240" : "120,100,80"},${0.025 + r() * 0.03})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 5); }
});
const softPlanks = () => ctex("tpPlanks", 512, 512, (g) => { const img = planksHD().image as HTMLCanvasElement; g.filter = "blur(3px)"; g.drawImage(img, 0, 0, 512, 512); g.filter = "none"; g.globalAlpha = 0.5; g.fillStyle = "#b07a48"; g.fillRect(0, 0, 512, 512); });
const woodM = (col: string, rx = 1, ry = 1) => new THREE.MeshStandardMaterial({ map: rep(softPlanks(), rx, ry), color: col, roughness: 0.55 });
/** big cream subway tiles with THICK soft grout (never shimmers) */
const tileT = () => ctex("tpTiles", 512, 256, (g) => { g.fillStyle = "#d9cfbc"; g.fillRect(0, 0, 512, 256); for (let y = 0; y < 3; y++) for (let x = -1; x < 4; x++) { g.fillStyle = (x + y) % 3 ? "#f3ecdc" : "#efe6d2"; g.fillRect(x * 170 + (y % 2) * 85 + 7, y * 85 + 7, 156, 71); } });
/** dusky orange-pink evening sky seen through a window (painted; MeshBasic, never an envMap) */
export const duskSky = (key = "a") => ctex("tpDusk" + key, 512, 384, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#7d8fb0"); gr.addColorStop(0.35, "#c9a3b0"); gr.addColorStop(0.7, "#f1b88f"); gr.addColorStop(1, "#f6cf9a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "250,200,190" : "240,170,150"},0.45)`; g.beginPath(); g.ellipse(r() * 512, 50 + r() * 150, 60 + r() * 70, 12 + r() * 10, 0, 0, 7); g.fill(); }
  g.fillStyle = "#7a6a62"; g.beginPath(); g.moveTo(230, 300); g.lineTo(330, 236); g.lineTo(430, 300); g.fill(); g.fillStyle = "#a08878"; g.fillRect(244, 298, 172, 86);
  g.fillStyle = "#ffd58a"; g.fillRect(280, 318, 30, 30); g.fillRect(350, 318, 30, 30);
  for (let i = 0; i < 8; i++) { const x = i * 70 + r() * 30, h = 120 + r() * 80; g.fillStyle = i % 2 ? "#5a6a50" : "#66785a"; g.beginPath(); g.ellipse(x, 384 - h * 0.45, 46, h * 0.55, 0, 0, 7); g.fill(); }
  g.fillStyle = "#6e8458"; g.fillRect(0, 356, 512, 28);
});
/** lace-edged tablecloth: cream linen with a soft scalloped border (big shapes, no fine pattern) */
const clothT = () => ctex("tpCloth", 512, 512, (g) => {
  g.fillStyle = "#f6efe0"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(200,180,150,0.35)"; g.lineWidth = 10; g.beginPath(); g.arc(256, 256, 170, 0, 7); g.stroke();
  for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; g.fillStyle = "rgba(225,210,185,0.55)"; g.beginPath(); g.arc(256 + Math.cos(a) * 205, 256 + Math.sin(a) * 205, 22, 0, 7); g.fill(); }
});

// ------------------------------------------------------------------ open house front (window hole + door hole + vestibule)
/** replace a makeHouse front face with a real wall that has holes for the door and (optionally) the right window, a
 *  hinged front door (`hinge.rotation.y = -1.6*k` opens inward), a warm-lit vestibule behind the door, and (option) a
 *  see-through window into whatever is built behind it. Returns the hinge + the vestibule light. */
export const openFront = (h: House, o: { window?: boolean; vestCol?: string } = {}) => {
  const W = 9, Hh = 5.3, fz = h.fz - 0.01;
  const mats = h.body.material as THREE.Material[];
  mats[4] = new THREE.MeshBasicMaterial({ visible: false });
  const sh = new THREE.Shape([V(-W / 2, 0.25, 0), V(W / 2, 0.25, 0), V(W / 2, Hh + 0.25, 0), V(-W / 2, Hh + 0.25, 0)].map((v) => new THREE.Vector2(v.x, v.y)));
  const hole = (x0: number, x1: number, y0: number, y1: number) => sh.holes.push(new THREE.Path([new THREE.Vector2(x0, y0), new THREE.Vector2(x0, y1), new THREE.Vector2(x1, y1), new THREE.Vector2(x1, y0)]));
  hole(DOOR.x - DOOR.w / 2, DOOR.x + DOOR.w / 2, FL, FL + DOOR.h);
  if (o.window) hole(WIN.x0, WIN.x1, WIN.y0, WIN.y1);
  const geo = new THREE.ShapeGeometry(sh);
  const sm = h.wallM.clone(); sm.map = h.wallM.map!.clone(); sm.map.repeat.set(0.5, 0.5); sm.map.needsUpdate = true;
  const wall = new THREE.Mesh(geo, sm); wall.position.z = fz; wall.castShadow = wall.receiveShadow = true; h.g.add(wall);
  const inner = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rep(wallTex("#ecdcc0"), 1, 1), side: THREE.BackSide, roughness: 0.9 }));
  (inner.material as THREE.MeshStandardMaterial).map!.repeat.set(0.5, 0.5); inner.position.z = fz - 0.14; h.g.add(inner);
  // reveals (wall thickness) around the holes
  const rev = std("#f4efe4", { roughness: 0.6 });
  const reveal = (x0: number, x1: number, y0: number, y1: number) => {
    rbox(h.g, x1 - x0, 0.02, 0.14, 0.005, rev, (x0 + x1) / 2, y0 + 0.01, fz - 0.07); rbox(h.g, x1 - x0, 0.02, 0.14, 0.005, rev, (x0 + x1) / 2, y1 - 0.01, fz - 0.07);
    for (const x of [x0 + 0.01, x1 - 0.01]) rbox(h.g, 0.02, y1 - y0, 0.14, 0.005, rev, x, (y0 + y1) / 2, fz - 0.07);
  };
  reveal(DOOR.x - DOOR.w / 2, DOOR.x + DOOR.w / 2, FL, FL + DOOR.h);
  if (o.window) {
    reveal(WIN.x0, WIN.x1, WIN.y0, WIN.y1);
    const wg = h.wins[1]; wg.children[0].visible = false;          // the painted glass -> a real see-through opening
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(WIN.x1 - WIN.x0, WIN.y1 - WIN.y0), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0.2, depthWrite: false }));
    gl.position.set((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, fz - 0.03); h.g.add(gl);
    // move the window trim to the new hole size (frame group was built for 1.6 x 1.4 at x 2.6)
    wg.position.set((WIN.x0 + WIN.x1) / 2, (WIN.y0 + WIN.y1) / 2, h.fz); wg.scale.set((WIN.x1 - WIN.x0) / 1.6, (WIN.y1 - WIN.y0) / 1.4, 1);
    // hide the thin cross mullions (they would cut across Grandpa's face): children 6,7 of winOn = vertical + horizontal bar
    wg.children.forEach((c, i) => { if (i === 5 || i === 6) c.visible = false; });
  }
  // the door: re-parent slab + panels + knob into a hinge at the left edge
  const dg = h.doorG, hinge = new THREE.Group(); hinge.position.set(-DOOR.w / 2, 0, 0); dg.add(hinge);
  const parts = dg.children.slice(0, 8); for (const c of parts) { dg.remove(c); c.position.x += DOOR.w / 2; hinge.add(c); }
  // vestibule behind the door: small warm hall (walls, floor, ceiling light, a coat hook + picture)
  const vest = new THREE.Group(); h.g.add(vest);
  const vx = DOOR.x, vz0 = fz - 2.2, vz1 = fz - 0.1, vw = 1.2, vh = 2.6;
  const vm = new THREE.MeshStandardMaterial({ map: rep(wallTex(o.vestCol ?? "#efdcb8"), 1, 1), roughness: 0.9, side: THREE.DoubleSide });
  const pl = (w: number, hh: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; vest.add(p); return p; };
  pl(vw, vh, vm, vx, FL + vh / 2, vz0);
  pl(vz1 - vz0, vh, vm, vx - vw / 2, FL + vh / 2, (vz0 + vz1) / 2, R); pl(vz1 - vz0, vh, vm, vx + vw / 2, FL + vh / 2, (vz0 + vz1) / 2, -R);
  pl(vw, vz1 - vz0, woodM("#c8935a", 1, 1), vx, FL + 0.003, (vz0 + vz1) / 2, 0, -R);
  pl(vw, vz1 - vz0, std("#f3eee4"), vx, FL + vh, (vz0 + vz1) / 2, 0, R);
  rbox(vest, 0.5, 0.4, 0.03, 0.01, std("#8a5a32"), vx - 0.35, FL + 1.55, vz0 + 0.02); rbox(vest, 0.42, 0.32, 0.01, 0.005, std("#9cb88a"), vx - 0.35, FL + 1.55, vz0 + 0.04);
  rbox(vest, 0.7, 0.85, 0.32, 0.03, woodM("#a8743e"), vx + 0.5, FL + 0.425, vz0 + 0.2);
  const vl = new THREE.PointLight("#ffd29a", 2.2, 4.5, 1.5); vl.position.set(vx, FL + 2.2, (vz0 + vz1) / 2); vest.add(vl);
  return { hinge, vestLight: vl, vest };
};

// ------------------------------------------------------------------ the kitchen (inside Grandpa's house)
export type Kitchen = {
  g: THREE.Group; plateE: THREE.Group; settingE: THREE.Group; napkinE: THREE.Mesh; forkE: THREE.Mesh; secHand: THREE.Mesh; minHand: THREE.Mesh;
  pendant: THREE.PointLight; under: THREE.PointLight; chairs: Record<string, THREE.Group>; folding: THREE.Group[]; feast: THREE.Group; stewPot: THREE.Group; steam: THREE.Mesh[];
  plateW: THREE.Group; foodW: THREE.Mesh; photo: THREE.Group; round: THREE.Object3D[]; lampG: THREE.Group;
};
export const plateMesh = () => {
  const g = new THREE.Group();
  lathe(g, [[0, 0.004], [0.08, 0.004], [0.115, 0.016], [0.13, 0.022], [0.127, 0.024], [0.11, 0.019], [0.075, 0.009], [0, 0.009]], std("#fbfaf6", { roughness: 0.25 }), 0, 0, 0, 40);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.124, 0.0035, 6, 48), std("#3c6fb4", { roughness: 0.3 })); rim.rotation.x = R; rim.position.y = 0.0235; g.add(rim);
  return g;
};
const forkKnife = (p: THREE.Object3D, x: number, z: number, side: number) => {
  const st = std("#d8dce0", { metalness: 0.8, roughness: 0.22 });
  const f = rbox(p, 0.022, 0.006, 0.17, 0.003, st, x, 0.006, z); f.castShadow = false;
  const k = rbox(p, 0.02, 0.006, 0.19, 0.003, st, x + side * 0.0, 0.006, z); k.castShadow = false;
  return { f, k };
};
const napkin = (col: string) => { const n = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.012, 0.17, 2, 0.004), std(col, { roughness: 0.95 })); n.castShadow = true; return n; };
const glass = () => { const g = new THREE.Group(); lathe(g, [[0, 0], [0.035, 0], [0.04, 0.12], [0.037, 0.12], [0.032, 0.006], [0, 0.006]], new THREE.MeshPhysicalMaterial({ color: "#e8f2f6", roughness: 0.08, transparent: true, opacity: 0.45, depthWrite: false }), 0, 0, 0, 24);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.031, 0.07, 20), std("#cfe6ee", { transparent: true, opacity: 0.5, roughness: 0.05 })); water.position.y = 0.04; g.add(water); return g; };
/** one place setting (plate, fork left, knife right, folded napkin under the fork, glass) facing +x of its group */
export const setting = (napCol = "#b8463c") => {
  const g = new THREE.Group(), p = plateMesh(); g.add(p);
  const nap = napkin(napCol); nap.position.set(0, 0.006, -0.2); g.add(nap);
  const st = std("#d8dce0", { metalness: 0.8, roughness: 0.22 });
  const fork = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.006, 0.17, 2, 0.003), st); fork.position.set(0, 0.016, -0.2); g.add(fork);
  for (let i = 0; i < 3; i++) { const tine = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.005, 0.04), st); tine.position.set(-0.007 + i * 0.007, 0.016, -0.3); g.add(tine); }
  const knife = new THREE.Mesh(new RoundedBoxGeometry(0.018, 0.006, 0.19, 2, 0.003), st); knife.position.set(0, 0.006, 0.19); g.add(knife);
  const gl = glass(); gl.position.set(-0.17, 0, 0.17); g.add(gl);
  void forkKnife;
  return { g, plate: p, nap, fork };
};
/** cooking pot (stew / soup) with lid knob, handles; `steam` = soft rising wisps */
export const potMesh = (col: string, food: string) => {
  const g = new THREE.Group(), m = std(col, { roughness: 0.35, metalness: 0.2 });
  lathe(g, [[0, 0], [0.12, 0], [0.13, 0.01], [0.13, 0.14], [0.135, 0.15], [0.12, 0.15], [0.12, 0.012], [0, 0.012]], m, 0, 0, 0);
  const s = new THREE.Mesh(new THREE.CircleGeometry(0.12, 28), std(food, { roughness: 0.6 })); s.rotation.x = -R; s.position.y = 0.125; g.add(s);
  for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), std(i % 2 ? "#e0a050" : "#c86a3a")); b.position.set(Math.cos(i * 1.1) * 0.06, 0.128, Math.sin(i * 1.1) * 0.06); b.scale.y = 0.5; g.add(b); }
  for (const s2 of [-1, 1]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 16, Math.PI), std("#2a2a2a")); hd.position.set(s2 * 0.15, 0.12, 0); hd.rotation.set(0, s2 > 0 ? 0 : Math.PI, R); g.add(hd); }
  return g;
};
const steamWisp = () => { const t = ctex("tpSteam", 64, 128, (c) => { const gr = c.createRadialGradient(32, 64, 2, 32, 64, 30); gr.addColorStop(0, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.beginPath(); c.ellipse(32, 64, 26, 60, 0, 0, 7); c.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.22), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0.5 })); return m; };
const breadBasket = () => { const g = new THREE.Group();
  lathe(g, [[0, 0], [0.11, 0], [0.14, 0.07], [0.135, 0.075], [0.105, 0.01], [0, 0.01]], std("#b88a52", { roughness: 0.9 }), 0, 0, 0);
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), std("#d9a35a", { roughness: 0.7 })); b.scale.set(1.2, 0.7, 0.9); b.position.set(Math.cos(i * 1.6) * 0.05, 0.07, Math.sin(i * 1.6) * 0.05); b.castShadow = true; g.add(b); }
  const cl = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.01, 0.12, 2, 0.004), std("#e8d6b0")); cl.position.set(0.04, 0.09, 0.04); cl.rotation.set(0.3, 0.4, 0.2); g.add(cl); return g; };
export const pieMesh = () => { const g = new THREE.Group();
  lathe(g, [[0, 0], [0.12, 0], [0.14, 0.04], [0.15, 0.045], [0.145, 0.05], [0, 0.05]], std("#d9a35a", { roughness: 0.7 }), 0, 0, 0);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(0.135, 28), std("#a8302a", { roughness: 0.5 })); fill.rotation.x = -R; fill.position.y = 0.046; g.add(fill);
  for (let i = -2; i <= 2; i++) for (const r of [0, R]) { const s = rbox(g, 0.26 * Math.cos(Math.asin(Math.min(0.95, Math.abs(i * 0.05) / 0.13))), 0.008, 0.022, 0.004, std("#e2b06a", { roughness: 0.7 }), 0, 0.053, 0); s.rotation.y = r; s.position.set(r ? i * 0.05 : 0, 0.053, r ? 0 : i * 0.05); }
  return g; };
export const loafMesh = () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.16, 6, 14), std("#d79a4a", { roughness: 0.65 })); b.rotation.z = R; b.scale.set(1, 1, 0.9); b.position.y = 0.05; b.castShadow = true; g.add(b);
  for (let i = 0; i < 3; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.01, 0.07), std("#f0d09a")); c.position.set(-0.06 + i * 0.06, 0.1, 0); c.rotation.y = 0.5; g.add(c); }
  const bd = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.015, 0.16, 2, 0.005), woodM("#b07a46")); bd.position.y = 0.0075; g.add(bd); return g; };
export const casseroleMesh = () => { const g = new THREE.Group();
  const gl = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.07, 0.2, 3, 0.02), new THREE.MeshPhysicalMaterial({ color: "#e6f0f2", roughness: 0.1, transparent: true, opacity: 0.55 })); gl.position.y = 0.035; g.add(gl);
  const food = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.06, 0.18, 2, 0.015), std("#e0a43c", { roughness: 0.7 })); food.position.y = 0.035; g.add(food);
  for (let i = 0; i < 8; i++) { const sp = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), std("#b8642a")); sp.position.set(-0.11 + (i % 4) * 0.07, 0.066, i < 4 ? -0.04 : 0.04); sp.scale.y = 0.5; g.add(sp); }
  return g; };
export const saladMesh = () => { const g = new THREE.Group();
  lathe(g, [[0, 0], [0.06, 0], [0.13, 0.05], [0.14, 0.09], [0.13, 0.092], [0.12, 0.055], [0.055, 0.012], [0, 0.012]], std("#f4f1ea", { roughness: 0.3 }), 0, 0, 0);
  for (let i = 0; i < 14; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), std(["#5fae3e", "#7cc24c", "#4a9a36"][i % 3], { roughness: 0.8 })); l.scale.set(1, 0.5, 1.2); l.position.set(Math.cos(i * 2.4) * 0.07 * (i % 2 ? 1 : 0.5), 0.085 + (i % 3) * 0.008, Math.sin(i * 2.4) * 0.07 * (i % 2 ? 1 : 0.5)); l.rotation.y = i; g.add(l); }
  for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), std("#e0402a", { roughness: 0.4 })); t.position.set(Math.cos(i * 1.7) * 0.05, 0.1, Math.sin(i * 1.7) * 0.05); g.add(t); }
  return g; };

const chair = (wood: THREE.Material) => {
  const ch = new THREE.Group(), leg = std("#7a4a28", { roughness: 0.6 });
  rbox(ch, 0.42, 0.05, 0.42, 0.02, wood, 0, 0.46, 0);
  for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) { const l = cyl(ch, 0.02, 0.016, 0.46, leg, x, 0.23, z, 10); void l; }
  for (const x of [-0.17, 0.17]) cyl(ch, 0.018, 0.018, 0.5, leg, x, 0.72, -0.19, 10);
  rbox(ch, 0.4, 0.09, 0.03, 0.012, wood, 0, 0.92, -0.19); rbox(ch, 0.4, 0.06, 0.025, 0.01, wood, 0, 0.72, -0.19);
  return ch;   // the seat faces +z
};
const foldingChair = () => {
  const ch = new THREE.Group(), met = std("#7c8288", { metalness: 0.6, roughness: 0.35 }), pad = std("#5a5f66", { roughness: 0.6 });
  rbox(ch, 0.4, 0.04, 0.38, 0.015, pad, 0, 0.46, 0);
  for (const s of [-1, 1]) { const a = cyl(ch, 0.012, 0.012, 0.62, met, s * 0.18, 0.3, 0.02, 8); a.rotation.x = 0.35; const b = cyl(ch, 0.012, 0.012, 0.62, met, s * 0.18, 0.3, -0.02, 8); b.rotation.x = -0.35;
    cyl(ch, 0.012, 0.012, 0.5, met, s * 0.18, 0.72, -0.19, 8); }
  rbox(ch, 0.4, 0.16, 0.025, 0.01, pad, 0, 0.86, -0.19);
  return ch;
};

export const makeKitchen = (env?: THREE.Texture): Kitchen => {
  const g = new THREE.Group(); g.position.y = FL;
  const X0 = 0.05, X1 = 4.4, Z0 = -3.2, Z1 = 3.38, H = 2.6;
  const wm = (w: number, h: number) => new THREE.MeshStandardMaterial({ map: rep(wallTex("#efdcbc"), w / 2, h / 2), roughness: 0.92 });
  const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; g.add(p); return p; };
  const W = X1 - X0, D = Z1 - Z0, cx = (X0 + X1) / 2, cz = (Z0 + Z1) / 2;
  const floor = plane(W, D, new THREE.MeshStandardMaterial({ map: rep(softPlanks(), W / 2.2, D / 2.2), color: "#c48a52", roughness: 0.75 }), cx, 0.002, cz, 0, -R);
  void floor;
  plane(W, H, wm(W, H), cx, H / 2, Z0);
  plane(D, H, wm(D, H), X0, H / 2, cz, R);
  plane(D, H, wm(D, H), X1, H / 2, cz, -R);
  plane(W, D, std("#f5efe2", { roughness: 0.95 }), cx, H, cz, 0, R);
  const base = std("#f6f1e6", { roughness: 0.5 });
  rbox(g, W, 0.1, 0.03, 0.01, base, cx, 0.05, Z0 + 0.016); rbox(g, 0.03, 0.1, D, 0.01, base, X0 + 0.016, 0.05, cz); rbox(g, 0.03, 0.1, D, 0.01, base, X1 - 0.016, 0.05, cz);
  // warm wood cabinets along the back wall (doors, knobs, a wood top), sink under the window, range
  const cab = woodM("#b9783e", 1, 1), cabDoor = woodM("#c98a4c", 1, 1), top = std("#efe6d4", { roughness: 0.45 }), knob = std("#b8903a", { metalness: 0.7, roughness: 0.3 });
  const run = (x0: number, x1: number) => { const w = x1 - x0, c = (x0 + x1) / 2;
    rbox(g, w, 0.86, 0.6, 0.02, cab, c, 0.45, Z0 + 0.3); rbox(g, w + 0.04, 0.05, 0.66, 0.015, top, c, 0.905, Z0 + 0.33); rbox(g, w, 0.1, 0.55, 0.01, std("#4a3524"), c, 0.05, Z0 + 0.27);
    const n = Math.max(1, Math.round(w / 0.5)); for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (w / n);
      rbox(g, w / n - 0.04, 0.54, 0.025, 0.012, cabDoor, x, 0.42, Z0 + 0.612); rbox(g, w / n - 0.04, 0.16, 0.025, 0.012, cabDoor, x, 0.79, Z0 + 0.612);
      const k = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), knob); k.position.set(x + (i % 2 ? -1 : 1) * (w / n / 2 - 0.07), 0.6, Z0 + 0.635); g.add(k);
      const k2 = k.clone(); k2.position.set(x, 0.79, Z0 + 0.635); g.add(k2); } };
  run(0.1, 2.4); run(3.15, 4.35);
  // uppers (warm wood) with a warm under-cabinet light strip
  for (const x of [0.4, 0.9, 3.5, 4.0]) { rbox(g, 0.48, 0.72, 0.34, 0.02, cab, x, 1.98, Z0 + 0.17); rbox(g, 0.42, 0.62, 0.02, 0.01, cabDoor, x, 1.98, Z0 + 0.345); const k = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), knob); k.position.set(x + 0.15, 1.72, Z0 + 0.365); g.add(k); }
  for (const x of [0.65, 3.75]) { const strip = rbox(g, 0.9, 0.02, 0.04, 0.008, new THREE.MeshStandardMaterial({ color: "#fff1cc", emissive: "#ffd890", emissiveIntensity: 1.2 }), x, 1.605, Z0 + 0.28); strip.castShadow = false; }
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.1, 0.68), new THREE.MeshStandardMaterial({ map: rep(tileT(), (W - 0.1) / 0.9, 1), roughness: 0.4 })); tiles.position.set(cx, 1.27, Z0 + 0.008); g.add(tiles);
  // sink + faucet under the window, window with a dusk view, curtains, potted plant on the sill
  const sinkX = 1.45;
  rbox(g, 0.66, 0.03, 0.44, 0.02, std("#9da2a8", { metalness: 0.6, roughness: 0.25 }), sinkX, 0.918, Z0 + 0.33); rbox(g, 0.58, 0.02, 0.36, 0.02, std("#6e7378", { metalness: 0.6, roughness: 0.3 }), sinkX, 0.924, Z0 + 0.33);
  const chrome = std("#dfe3e6", { metalness: 0.9, roughness: 0.12 }); if (env) chrome.envMap = env;
  cyl(g, 0.025, 0.03, 0.06, chrome, sinkX, 0.96, Z0 + 0.1, 16);
  const sp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(sinkX, 0.96, Z0 + 0.1), V(sinkX, 1.26, Z0 + 0.1), V(sinkX, 1.28, Z0 + 0.2), V(sinkX, 1.18, Z0 + 0.3)]), 24, 0.016, 10), chrome); g.add(sp);
  const wy = 1.95, ww = 1.2, wh = 0.85;
  const view = new THREE.Mesh(new THREE.PlaneGeometry(ww + 0.1, wh + 0.1), new THREE.MeshBasicMaterial({ map: duskSky("k"), toneMapped: false, color: "#e6dcd6", fog: false })); view.position.set(sinkX, wy, Z0 + 0.004); g.add(view);
  const wf = std("#f7f4ec", { roughness: 0.45 });
  rbox(g, ww + 0.16, 0.08, 0.1, 0.02, wf, sinkX, wy + wh / 2 + 0.04, Z0 + 0.04); rbox(g, ww + 0.3, 0.06, 0.2, 0.02, wf, sinkX, wy - wh / 2 - 0.03, Z0 + 0.09);
  for (const s of [-1, 1]) rbox(g, 0.08, wh + 0.12, 0.1, 0.02, wf, sinkX + s * (ww / 2 + 0.03), wy, Z0 + 0.04);
  rbox(g, 0.05, wh, 0.05, 0.015, wf, sinkX, wy, Z0 + 0.03);
  const cm = std("#f3e2c4", { roughness: 0.95, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const geo = new THREE.PlaneGeometry(0.36, wh + 0.3, 10, 1), pos = geo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.022 * Math.sin(pos.getX(i) * 36)); geo.computeVertexNormals();
    const c = new THREE.Mesh(geo, cm); c.position.set(sinkX + s * (ww / 2 + 0.1), wy - 0.02, Z0 + 0.12); g.add(c); }
  const plant = new THREE.Group(); plant.position.set(sinkX + 0.38, wy - wh / 2 - 0.0, Z0 + 0.12); g.add(plant);
  lathe(plant, [[0, 0], [0.06, 0], [0.075, 0.11], [0, 0.11]], std("#c86a3a", { roughness: 0.7 }), 0, 0, 0);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, l = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), std(i % 2 ? "#4f8a3a" : "#68a648", { roughness: 0.8 })); l.scale.set(0.5, 1.3, 0.35); l.position.set(Math.cos(a) * 0.05, 0.18 + (i % 3) * 0.03, Math.sin(a) * 0.05); l.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); plant.add(l); }
  // range between the runs (cream, old-fashioned)
  const ov = new THREE.Group(); ov.position.set(2.78, 0, Z0 + 0.32); g.add(ov);
  rbox(ov, 0.7, 0.9, 0.62, 0.03, std("#efe8d8", { roughness: 0.35 }), 0, 0.45, 0); rbox(ov, 0.58, 0.4, 0.02, 0.02, std("#3a3530", { roughness: 0.15 }), 0, 0.42, 0.31);
  cyl(ov, 0.012, 0.012, 0.5, knob, 0, 0.68, 0.34, 8).rotation.z = R; rbox(ov, 0.7, 0.02, 0.62, 0.01, std("#2a2624"), 0, 0.91, 0);
  for (const [x, z] of [[-0.17, -0.13], [0.17, -0.13], [-0.17, 0.13], [0.17, 0.13]]) cyl(ov, 0.1, 0.1, 0.012, std("#3a3c40", { roughness: 0.5 }), x, 0.925, z, 20);
  rbox(ov, 0.7, 0.14, 0.06, 0.02, std("#efe8d8"), 0, 1.02, -0.28); for (let i = 0; i < 4; i++) cyl(ov, 0.022, 0.022, 0.02, std("#2a2a2a"), -0.24 + i * 0.16, 1.02, -0.24, 12).rotation.x = R;
  const kettle = new THREE.Group(); kettle.position.set(-0.17, 0.93, 0.13); ov.add(kettle); lathe(kettle, [[0, 0], [0.09, 0], [0.1, 0.06], [0.08, 0.14], [0.03, 0.16], [0, 0.16]], std("#c8463c", { roughness: 0.3 }), 0, 0, 0);
  // counter things: bread box, jars, fruit bowl
  rbox(g, 0.4, 0.22, 0.26, 0.04, woodM("#9a6436"), 0.45, 1.04, Z0 + 0.32);
  for (let i = 0; i < 3; i++) { lathe(g, [[0, 0], [0.055, 0], [0.055, 0.17 - i * 0.03], [0.045, 0.18 - i * 0.03], [0, 0.18 - i * 0.03]], new THREE.MeshPhysicalMaterial({ color: ["#f0d890", "#e8dcc0", "#d89a5a"][i], roughness: 0.25 }), 3.45 + i * 0.14, 0.93, Z0 + 0.25, 20); }
  const fb = new THREE.Group(); fb.position.set(4.0, 0.93, Z0 + 0.33); g.add(fb); lathe(fb, [[0, 0], [0.06, 0], [0.13, 0.06], [0.12, 0.065], [0.055, 0.01], [0, 0.01]], std("#e8e0cc"), 0, 0, 0);
  for (let i = 0; i < 5; i++) { const a = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), std(i % 2 ? "#d8402a" : "#e8a030")); a.position.set(Math.cos(i * 1.3) * 0.05, 0.07, Math.sin(i * 1.3) * 0.05); fb.add(a); }
  // fridge (cream, rounded, old style) at the east end? -> a tall pantry cupboard on the west wall instead
  rbox(g, 0.6, 2.1, 0.55, 0.03, cab, X0 + 0.3, 1.05, -1.5); for (const y of [0.55, 1.55]) rbox(g, 0.025, 0.9, 0.5, 0.01, cabDoor, X0 + 0.6, y, -1.5);
  // a framed picture (landscape) on the west wall + a calendar
  rbox(g, 0.03, 0.5, 0.7, 0.01, woodM("#7a4a28"), X0 + 0.02, 1.6, 0.6); const land = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshStandardMaterial({ map: duskSky("p"), roughness: 0.7 })); land.rotation.y = R; land.position.set(X0 + 0.04, 1.6, 0.6); g.add(land);
  // braided rug under the table (big soft rings)
  const rugT = ctex("tpRug", 256, 256, (c) => { c.fillStyle = "#e8dcc0"; c.fillRect(0, 0, 256, 256); const cols = ["#b5563a", "#d9a35a", "#6f8a6a", "#c88a5a", "#9a5a3a"]; for (let i = 0; i < 9; i++) { c.strokeStyle = cols[i % 5]; c.lineWidth = 14; c.beginPath(); c.arc(128, 128, 120 - i * 13, 0, 7); c.stroke(); } });
  const rug = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.012, 48), std("#ffffff", { map: rugT, roughness: 0.95 })); rug.position.set(T.x, 0.008, T.z); rug.receiveShadow = true; g.add(rug);
  // ROUND TABLE + lace-edged cloth
  const tw = woodM("#a8683a", 0.6, 0.6), tg = new THREE.Group(); tg.position.set(T.x, 0, T.z); g.add(tg);
  cyl(tg, 0.6, 0.6, 0.05, tw, 0, 0.755, 0, 48);
  lathe(tg, [[0, 0.02], [0.3, 0.02], [0.3, 0.05], [0.08, 0.1], [0.06, 0.4], [0.08, 0.7], [0.15, 0.73], [0, 0.73]], std("#8a5430", { roughness: 0.55 }), 0, 0, 0, 28);
  const clothM = new THREE.MeshStandardMaterial({ map: clothT(), roughness: 0.9, side: THREE.DoubleSide });
  const cloth = lathe(tg, [[0, 0.783], [0.6, 0.783], [0.635, 0.77], [0.66, 0.7], [0.668, 0.62]], clothM, 0, 0, 0, 64); cloth.castShadow = true;
  // scalloped lace hem: soft cream bumps (big, no fine holes)
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, s = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), std("#fbf6ea", { roughness: 0.9 })); s.scale.set(1, 0.6, 0.35); s.position.set(Math.cos(a) * 0.672, 0.61, Math.sin(a) * 0.672); s.rotation.y = -a + R; tg.add(s); }
  // pendant lamp (warm brass dome) over the table
  const lampG = new THREE.Group(); lampG.position.set(T.x, H, T.z); g.add(lampG);
  cyl(lampG, 0.006, 0.006, 0.7, std("#3a3a3a"), 0, -0.35, 0, 6);
  const brass = std("#c9a24a", { metalness: 0.75, roughness: 0.3 }); if (env) brass.envMap = env;
  const dome = lathe(lampG, [[0.02, 0], [0.06, -0.03], [0.17, -0.18], [0.2, -0.24], [0.19, -0.245], [0.16, -0.19], [0.055, -0.04], [0.02, -0.012]], brass, 0, -0.7, 0, 32); dome.castShadow = false;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffd890", emissiveIntensity: 1.6 })); bulb.position.y = -0.88; lampG.add(bulb);
  const pendant = new THREE.PointLight("#ffcf8a", 5.5, 6.5, 1.5); pendant.position.set(T.x, H - 0.98, T.z); g.add(pendant);
  const under = new THREE.PointLight("#ffd79a", 1.6, 3.2, 1.6); under.position.set(2.0, 1.45, Z0 + 0.6); g.add(under);
  const fill = new THREE.PointLight("#ffe2b8", 1.2, 7, 1.2); fill.position.set(1.0, 2.2, 2.6); g.add(fill);
  // chairs (W, E, N, S) facing the table
  const chairs: Record<string, THREE.Group> = {};
  const seatW = woodM("#b9783e", 0.4, 0.4);
  for (const [k, p] of Object.entries({ W: SEATS.W, E: SEATS.E, N: SEATS.N, S: SEATS.S })) {
    const c = chair(seatW); const d = V(T.x - p.x, 0, T.z - p.z).normalize(); c.position.set(p.x - d.x * 0.08, 0, p.z - d.z * 0.08); c.rotation.y = Math.atan2(d.x, d.z); g.add(c); chairs[k] = c; }
  // the EMPTY chair is pushed in neatly
  { const c = chairs.E; c.position.x = T.x + 0.62; }
  const folding = [foldingChair(), foldingChair()]; folding.forEach((c) => { c.visible = false; g.add(c); });
  // place settings: W (Grandpa) and E (the second plate, blue rim) facing each other
  const sW = setting("#b8463c"); sW.g.position.set(T.x - 0.38, 0.785, T.z); sW.g.rotation.y = 0; g.add(sW.g);
  const sE = setting("#b8463c"); sE.g.position.set(T.x + 0.38, 0.785, T.z); sE.g.rotation.y = Math.PI; g.add(sE.g);
  // food on Grandpa's plate (stew) + stew pot + bread basket in the middle
  const foodW = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 10, 0, Math.PI * 2, 0, R), std("#b8642a", { roughness: 0.6 })); foodW.scale.y = 0.35; foodW.position.set(0, 0.012, 0); sW.plate.add(foodW);
  const stewPot = potMesh("#c8463c", "#a85a2a"); stewPot.position.set(T.x - 0.02, 0.785, T.z - 0.2); stewPot.scale.setScalar(0.8); g.add(stewPot);
  const bb = breadBasket(); bb.position.set(T.x + 0.02, 0.785, T.z + 0.22); bb.scale.setScalar(0.85); g.add(bb);
  const steam: THREE.Mesh[] = []; for (let i = 0; i < 3; i++) { const s = steamWisp(); g.add(s); steam.push(s); }
  // the FEAST (beat 9): the neighbours' dishes + more plates, hidden until then
  const feast = new THREE.Group(); feast.visible = false; feast.position.set(LT.x, 0, LT.z); g.add(feast);
  { const lw = 2.3, ld = 0.95, tw2 = woodM("#a8683a", 1.2, 0.5);
    rbox(feast, lw, 0.05, ld, 0.02, tw2, 0, 0.755, 0);
    for (const [x, z] of [[-1.05, -0.38], [1.05, -0.38], [-1.05, 0.38], [1.05, 0.38]]) rbox(feast, 0.07, 0.73, 0.07, 0.02, std("#8a5430"), x, 0.365, z);
    const cl = rbox(feast, lw + 0.12, 0.02, ld + 0.12, 0.01, new THREE.MeshStandardMaterial({ map: clothT(), roughness: 0.9 }), 0, 0.79, 0); cl.castShadow = true;
    const lace = std("#fbf6ea", { roughness: 0.9 });
    for (let i = 0; i < 30; i++) for (const sz of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), lace); b.scale.set(1, 0.7, 0.4); b.position.set(-lw / 2 - 0.02 + (i + 0.5) * (lw + 0.04) / 30, 0.75, sz * (ld / 2 + 0.065)); feast.add(b); }
    for (let i = 0; i < 12; i++) for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), lace); b.scale.set(0.4, 0.7, 1); b.position.set(sx * (lw / 2 + 0.065), 0.75, -ld / 2 - 0.02 + (i + 0.5) * (ld + 0.04) / 12); feast.add(b); } }
  // second table pushed end-to-end toward the camera (x 1.5 wide, z from the long table's near edge +2.0), floor-length drape at its end
  { const ew = 1.5, el = 3.2, z0 = 0.475, zc = z0 + el / 2, tw3 = woodM("#a8683a", 0.6, 1.0);
    rbox(feast, ew, 0.05, el, 0.02, tw3, 0, 0.755, zc);
    const cl2 = rbox(feast, ew + 0.12, 0.02, el + 0.06, 0.01, new THREE.MeshStandardMaterial({ map: clothT(), roughness: 0.9 }), 0, 0.788, zc); cl2.castShadow = true;
    const drapeM = new THREE.MeshStandardMaterial({ map: clothT(), roughness: 0.95, side: THREE.DoubleSide });
    const dg = new THREE.PlaneGeometry(ew + 0.14, 0.8, 24, 1), dp = dg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < dp.count; i++) dp.setZ(i, 0.015 * Math.sin(dp.getX(i) * 30));
    dg.computeVertexNormals(); const drape = new THREE.Mesh(dg, drapeM); drape.position.set(0, 0.4, z0 + el + 0.04); feast.add(drape);
    for (const sx of [-1, 1]) { const sd = new THREE.Mesh(new THREE.PlaneGeometry(el + 0.06, 0.8), drapeM); sd.rotation.y = Math.PI / 2; sd.position.set(sx * (ew / 2 + 0.07), 0.4, zc); feast.add(sd); }
    const lace2 = std("#fbf6ea", { roughness: 0.9 });
    for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), lace2); b.scale.set(1, 0.7, 0.4); b.position.set(-ew / 2 + (i + 0.5) * ew / 14, 0.02, z0 + el + 0.05); feast.add(b); }
    const put2 = (o: THREE.Object3D, x: number, z: number, sc = 1, ry = 0) => { o.position.set(x, 0.80, z); o.scale.setScalar(sc); o.rotation.y = ry; feast.add(o); };
    put2(breadBasket(), -0.35, 0.95, 0.85); put2(saladMesh(), 0.38, 1.05, 0.8); put2(pieMesh(), 0.05, 1.55, 0.85); put2(potMesh("#c8463c", "#a85a2a"), -0.4, 1.75, 0.7);
    put2(loafMesh(), 0.4, 1.8, 0.8, 0.3); put2(casseroleMesh(), 0.0, 2.15, 0.8); put2(saladMesh(), -0.3, 2.7, 0.8); put2(pieMesh(), 0.35, 2.85, 0.85); put2(breadBasket(), -0.05, 3.3, 0.8);
    for (const [x, z] of [[-0.55, 1.35], [0.55, 1.35], [-0.55, 2.1], [0.55, 2.1], [-0.55, 2.9], [0.55, 2.9], [-0.55, 3.45], [0.55, 3.45]] as const) { const st = setting("#b8463c"); st.g.position.set(x, 0.80, z); st.g.rotation.y = x < 0 ? 0 : Math.PI; st.g.scale.setScalar(0.85); feast.add(st.g); } }
  const put = (o: THREE.Object3D, x: number, z: number, s = 1, ry = 0) => { o.position.set(x, 0.80, z); o.scale.setScalar(s); o.rotation.y = ry; feast.add(o); return o; };
  put(pieMesh(), 0.62, 0.12, 0.9); put(loafMesh(), -0.62, 0.12, 0.85, 0.1); put(casseroleMesh(), 0.0, 0.18, 0.9, 0.0); put(saladMesh(), -0.95, 0.05, 0.8);
  put(potMesh("#3f6ea8", "#e0b860"), 0.95, 0.05, 0.75); put(potMesh("#c8463c", "#a85a2a"), -0.3, 0.2, 0.7); put(breadBasket(), 0.3, 0.25, 0.8);
  for (const [x, col] of [[-0.93, "#3f6ea8"], [-0.31, "#b8463c"], [0.31, "#b8463c"], [0.93, "#6f8a6a"]] as const) { const st = setting(col); st.g.position.set(x, 0.80, -0.3); st.g.rotation.y = -Math.PI / 2; st.g.scale.setScalar(0.9); feast.add(st.g); }
  for (const [x, col] of [[-1.0, "#d9a35a"], [1.0, "#3f6ea8"]] as const) { const st = setting(col); st.g.position.set(x, 0.80, -0.02); st.g.rotation.y = x < 0 ? 0 : Math.PI; st.g.scale.setScalar(0.85); feast.add(st.g); }
  // wall clock (back wall, big readable face, ticking second hand)
  const clock = new THREE.Group(); clock.position.copy(CLOCK).sub(V(0, FL, 0)); g.add(clock);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 12, 40), woodM("#7a4a28")); clock.add(ring);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.2, 40), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (c) => { c.fillStyle = "#fbf6ea"; c.fillRect(0, 0, 256, 256); c.fillStyle = "#3a3a3a"; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.beginPath(); c.arc(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100, i % 3 ? 5 : 9, 0, 7); c.fill(); } }), roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -1 }));
  face.position.z = 0.004; clock.add(face);
  const hand = (l: number, w: number, col: string, z: number) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, l, 0.006), std(col)); m.geometry.translate(0, l / 2 - 0.02, 0); m.position.z = z; clock.add(m); return m; };
  const hr = hand(0.1, 0.018, "#2a2a2a", 0.012); hr.rotation.z = -2.1; const minHand = hand(0.15, 0.012, "#2a2a2a", 0.018); const secHand = hand(0.17, 0.006, "#c8302a", 0.024);
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 12), std("#c8302a")); pin.rotation.x = R; pin.position.z = 0.03; clock.add(pin);
  // the WEDDING PHOTO (east wall, behind the empty chair, faces -x), drawn in our cast style
  const photo = new THREE.Group(); photo.position.copy(PHOTO).sub(V(0, FL, 0)); photo.rotation.y = -R; g.add(photo);
  rbox(photo, 0.5, 0.62, 0.04, 0.015, woodM("#8a5430"), 0, 0, 0);
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.52), new THREE.MeshStandardMaterial({ map: weddingTex(), roughness: 0.55 })); pic.position.z = 0.022; photo.add(pic);
  const photoLight = new THREE.SpotLight("#ffe0b0", 3, 3, 0.6, 0.6, 1.5); photoLight.position.set(3.4, 2.4, 1.0); photoLight.target.position.copy(PHOTO).sub(V(0, FL, 0)); g.add(photoLight, photoLight.target);
  g.traverse((m) => { (m as THREE.Mesh).receiveShadow = false; });
  return { round: [tg, rug, bb, stewPot, sW.g, sE.g, ...steam], lampG, g, plateE: sE.plate, settingE: sE.g, napkinE: sE.nap, forkE: sE.fork, secHand, minHand, pendant, under, chairs, folding, feast, stewPot, steam, plateW: sW.g, foodW, photo };
};

/** the wedding photo: young Grandpa (brown hair, dark suit) + young Grandma (brown hair, white veil), both smiling, in
 *  our cast style (big uneven heads, bold outlines, peach skin, dot eyes, simple smile lines). Warm sepia-cream back. */
const weddingTex = () => canvasTex(400, 520, (c) => {
  const gr = c.createLinearGradient(0, 0, 0, 520); gr.addColorStop(0, "#f2e2c4"); gr.addColorStop(1, "#dcc49c"); c.fillStyle = gr; c.fillRect(0, 0, 400, 520);
  c.fillStyle = "rgba(255,240,210,0.6)"; c.beginPath(); c.ellipse(200, 230, 170, 200, 0, 0, 7); c.fill();
  const INK = "#1a1410", SK = "#f2c4a0", lw = 6;
  const blob = (x: number, y: number, rx: number, ry: number, fill: string) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); };
  // bodies
  c.lineJoin = "round";
  c.beginPath(); c.moveTo(60, 520); c.quadraticCurveTo(70, 330, 140, 320); c.quadraticCurveTo(205, 330, 215, 520); c.closePath(); c.fillStyle = "#2c2c34"; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();   // his suit
  c.beginPath(); c.moveTo(128, 330); c.lineTo(140, 400); c.lineTo(152, 330); c.closePath(); c.fillStyle = "#fbfaf6"; c.fill(); c.lineWidth = 3; c.stroke();
  c.beginPath(); c.moveTo(134, 336); c.lineTo(146, 336); c.lineTo(140, 352); c.closePath(); c.fillStyle = "#b8302a"; c.fill();   // tie
  c.beginPath(); c.moveTo(190, 520); c.quadraticCurveTo(195, 340, 265, 328); c.quadraticCurveTo(335, 340, 345, 520); c.closePath(); c.fillStyle = "#fbfaf6"; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke();   // her dress
  // veil behind her head
  c.beginPath(); c.moveTo(225, 150); c.quadraticCurveTo(330, 140, 350, 330); c.lineTo(330, 420); c.quadraticCurveTo(300, 300, 265, 300); c.quadraticCurveTo(225, 300, 200, 420); c.lineTo(185, 330); c.quadraticCurveTo(195, 150, 225, 150); c.fillStyle = "rgba(255,255,255,0.85)"; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
  // heads (big, slightly uneven)
  blob(138, 225, 78, 84, SK); blob(266, 232, 74, 80, SK);
  // his brown hair: soft fringe locks
  c.beginPath(); c.moveTo(62, 220); c.quadraticCurveTo(58, 140, 138, 135); c.quadraticCurveTo(220, 140, 214, 215); c.quadraticCurveTo(196, 180, 176, 186); c.quadraticCurveTo(160, 168, 140, 182); c.quadraticCurveTo(118, 166, 100, 184); c.quadraticCurveTo(80, 180, 62, 220);
  c.fillStyle = "#7a4524"; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = "#5a3018"; c.beginPath(); c.moveTo(110, 150); c.quadraticCurveTo(130, 160, 128, 175); c.moveTo(160, 148); c.quadraticCurveTo(172, 160, 168, 176); c.stroke();
  // her brown hair framing the face + tiara line of the veil
  c.beginPath(); c.moveTo(194, 250); c.quadraticCurveTo(186, 150, 266, 148); c.quadraticCurveTo(346, 150, 338, 250); c.quadraticCurveTo(330, 200, 300, 190); c.quadraticCurveTo(270, 178, 250, 192); c.quadraticCurveTo(220, 196, 194, 250);
  c.fillStyle = "#8a4e28"; c.fill(); c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); c.lineWidth = 3; c.strokeStyle = "#5e3218"; c.beginPath(); c.moveTo(232, 168); c.quadraticCurveTo(246, 178, 244, 190); c.moveTo(290, 166); c.quadraticCurveTo(300, 176, 296, 188); c.stroke();
  c.fillStyle = "#ffffff"; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(236 + i * 15, 158 - Math.sin((i / 4) * Math.PI) * 6, 6, 0, 7); c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); }
  // faces: dot eyes, arched brows, smile lines, blush
  const face = (x: number, y: number, lash: boolean) => { c.fillStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 24, y, 7, 9, 0, 0, 7); c.fill(); if (lash) { c.lineWidth = 3; c.beginPath(); c.moveTo(x + s * 24 + s * 6, y - 6); c.lineTo(x + s * 24 + s * 13, y - 11); c.stroke(); } }
    c.lineWidth = 4; c.strokeStyle = INK; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 24, y - 12, 11, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    c.beginPath(); c.arc(x, y + 22, 22, 0.2 * Math.PI, 0.8 * Math.PI); c.lineWidth = 5; c.stroke();
    c.fillStyle = "rgba(240,120,110,0.35)"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * 40, y + 20, 12, 7, 0, 0, 7); c.fill(); } };
  face(138, 236, false); face(266, 244, true);
  // her bouquet
  for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(250 + (i % 3) * 18, 430 + Math.floor(i / 3) * 16, 12, 0, 7); c.fillStyle = ["#f08aa0", "#f6c0c8", "#e86a80"][i % 3]; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  // soft vignette
  const vg = c.createRadialGradient(200, 260, 150, 200, 260, 330); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(90,60,30,0.35)"); c.fillStyle = vg; c.fillRect(0, 0, 400, 520);
});

// ------------------------------------------------------------------ street pieces
/** a warm street lamp (dark green post, lantern head with a glowing globe + a point light) */
export const makeStreetLamp = () => {
  const g = new THREE.Group(), post = std("#2f3a34", { roughness: 0.5, metalness: 0.4 });
  cyl(g, 0.07, 0.1, 0.3, post, 0, 0.15, 0, 16); cyl(g, 0.045, 0.055, 3.4, post, 0, 1.85, 0, 14);
  lathe(g, [[0, 0], [0.16, 0], [0.18, 0.05], [0.0, 0.18]], post, 0, 3.98, 0, 20);
  const glob = new THREE.Mesh(new THREE.SphereGeometry(0.15, 18, 12), new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffcf80", emissiveIntensity: 1.3, roughness: 0.3 })); glob.position.y = 3.75; glob.scale.y = 1.2; g.add(glob);
  lathe(g, [[0, 0], [0.12, 0], [0.09, -0.08], [0, -0.1]], post, 0, 3.58, 0, 16);
  const light = new THREE.PointLight("#ffc77a", 6, 9, 1.6); light.position.y = 3.6; g.add(light);
  return { g, light, glob };
};
/** a porch light: wall lantern with a warm glowing glass + point light (switch with `set(k)`) */
export const makePorchLight = () => {
  const g = new THREE.Group(), m = std("#2a2a2a", { metalness: 0.5, roughness: 0.4 });
  rbox(g, 0.1, 0.16, 0.04, 0.01, m, 0, 0, 0); rbox(g, 0.16, 0.03, 0.16, 0.01, m, 0, 0.13, 0.1);
  const glassM = new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffc878", emissiveIntensity: 1.4, roughness: 0.3 });
  const gl = new THREE.Mesh(new RoundedBoxGeometry(0.13, 0.2, 0.13, 2, 0.02), glassM); gl.position.set(0, 0.02, 0.1); g.add(gl);
  const light = new THREE.PointLight("#ffc77a", 3, 5, 1.6); light.position.set(0, 0, 0.35); g.add(light);
  return { g, light, glassM };
};
/** the kid's small BLUE BICYCLE with a bell (wheels spin with `roll(dist)`, cranks turn); seat + bars spots for the rider */
export const makeBike = () => {
  const g = new THREE.Group(), blue = std("#2f7ad0", { roughness: 0.35, metalness: 0.3 }), blk = std("#1e1f22", { roughness: 0.6 }), chr = std("#d8dce0", { metalness: 0.85, roughness: 0.2 });
  const tube = (a: number[], b: number[], r = 0.022, m: THREE.Material = blue) => { const A = V(a[0], a[1], 0), B = V(b[0], b[1], 0), L = A.distanceTo(B); const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 12), m); o.position.copy(A).add(B).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); o.castShadow = true; g.add(o); return o; };
  const wr = 0.25, rear = [-0.42, wr], front = [0.42, wr], bb = [-0.02, 0.24], seat = [-0.18, 0.66], head = [0.3, 0.68];
  const wheels: THREE.Group[] = [];
  for (const p of [rear, front]) { const w = new THREE.Group(); w.position.set(p[0], p[1], 0); g.add(w); wheels.push(w);
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(wr - 0.025, 0.028, 10, 36), blk); w.add(tyre); const rim = new THREE.Mesh(new THREE.TorusGeometry(wr - 0.05, 0.01, 6, 32), chr); w.add(rim);
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, (wr - 0.05) * 2, 6), chr); s.rotation.z = (i / 6) * Math.PI; w.add(s); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.06, 12), chr); hub.rotation.x = R; w.add(hub); }
  tube(rear, bb); tube(bb, seat); tube(seat, rear, 0.018); tube(bb, head, 0.026); tube(seat, [head[0] - 0.02, head[1] - 0.02]); tube(head, front, 0.022);
  tube([seat[0] - 0.02, seat[1] - 0.06], [seat[0] - 0.04, seat[1] + 0.04], 0.016, chr);
  const sd = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.12, 4, 10), blk); sd.rotation.z = R; sd.scale.set(1, 1, 0.8); sd.position.set(seat[0] - 0.03, seat[1] + 0.07, 0); g.add(sd);
  tube([head[0], head[1]], [head[0] - 0.04, head[1] + 0.16], 0.02, chr);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 10), chr); bar.rotation.x = R; bar.position.set(head[0] - 0.05, head[1] + 0.17, 0); g.add(bar);
  for (const s of [-1, 1]) { const gp = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10), std("#d8402a")); gp.rotation.x = R; gp.position.set(head[0] - 0.05, head[1] + 0.17, s * 0.2); g.add(gp); }
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 8, 0, Math.PI * 2, 0, R), std("#e8c040", { metalness: 0.7, roughness: 0.25 })); bell.position.set(head[0] - 0.05, head[1] + 0.19, -0.1); g.add(bell);
  const crank = new THREE.Group(); crank.position.set(bb[0], bb[1], 0); g.add(crank);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 20), chr); crank.add(ring);
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.015), blk); arm.geometry.translate(0, -0.07, 0); arm.rotation.z = s > 0 ? 0 : Math.PI; arm.position.z = s * 0.06; crank.add(arm);
    const ped = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.05), blk); ped.position.set(0, s * -0.14, s * 0.09); crank.add(ped); }
  const fender = new THREE.Mesh(new THREE.TorusGeometry(wr + 0.01, 0.02, 6, 20, Math.PI * 0.6), blue); fender.position.set(rear[0], rear[1], 0); fender.rotation.z = Math.PI * 0.25; g.add(fender);
  const roll = (dist: number) => { for (const w of wheels) w.rotation.z = -dist / wr; crank.rotation.z = -dist / wr * 0.6; };
  return { g, roll, seatY: seat[1] + 0.1, barPos: V(head[0] - 0.05, head[1] + 0.17, 0), seatPos: V(seat[0] - 0.03, seat[1] + 0.1, 0) };
};
