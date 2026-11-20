// How to Stop a Bank Robber (Bank Vault) - ONE ROOM that keeps getting built up (REALISTIC WORLD: real CC0 photo PBR
// textures from bank.ts, physical light, soft shadows, no scenery outlines).
//   BEDROOM (0-5 s): bed (wood frame, box spring, mattress that lifts, quilt, pillow), nightstand + warm lamp, rug, wood
//                    floor, cream plaster walls with wood wainscot, a night window. It sinks away at 5.1 s.
//   BASEMENT: concrete floor + walls, brick left wall, bare bulbs, a work light, workbench, crates, an open door (right).
//   THE FIXES, all at the vault spot VS: steel lockbox + padlock, hand truck, 4 floor bolts, the vault wall + thick
//   steel door (layer cutaway: steel / carbide chips / copper / steel), dial + handle, glass relocker pane + wires +
//   spring bolts, brass time lock, wall clock, and the final round bank vault door.
// Room frame: floor y 0, x -3.4..3.4, back wall z -3.4, open front (camera side) z +3, ceiling 2.9.
import * as THREE from "three";
import { ctex } from "../../common/paint";
import { pbr, std, BRASS, rbox, cyl, tbox, glowTex, billTex } from "./bank_helpers";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const ROOM = { x0: -3.4, x1: 3.4, z0: -3.4, h: 2.9 };
/** the vault spot: the lockbox sits here; the vault wall is built at WALL_Z in front of it */
export const VS = V(0, 0, -1.9);
export const WALL_Z = -1.15;
export const DOOR = { w: 1.0, h: 1.85, t: 0.26, x: 0, y: 0.08 };
export const EXIT = { x: 3.4, z: 0.6, w: 0.95, h: 2.05 };
export const BED = { x: 0, z: -1.65, w: 1.5, l: 2.05, top: 0.6 };

const add = <T extends THREE.Object3D>(p: THREE.Object3D, o: T) => { p.add(o); return o; };
const box = (p: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};

// ------------------------------------------------------------------ painted helper textures (non-photo details)
/** quilt: soft patchwork squares + stitching (fabric) */
const quiltTex = () => ctex("bv_quilt", 512, 512, (g, r) => {
  const cols = ["#b8553f", "#e0c08a", "#6f8a6a", "#d9d2c0", "#a36a4a", "#c99a5a"];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = cols[(i * 3 + j * 5 + ((i * j) % 3)) % cols.length]; g.fillRect(i * 64, j * 64, 64, 64);
    for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "0,0,0"},${0.04 + r() * 0.05})`; g.fillRect(i * 64 + r() * 64, j * 64 + r() * 64, 2, 2); } }
  g.strokeStyle = "rgba(60,40,30,0.35)"; g.lineWidth = 2; g.setLineDash([5, 4]);
  for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(512, i * 64); g.stroke(); }
});
/** mattress ticking: off-white with faint stripes and quilted tufts */
const tickTex = () => ctex("bv_tick", 256, 256, (g, r) => {
  g.fillStyle = "#ece6da"; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 16) { g.fillStyle = "rgba(150,160,180,0.22)"; g.fillRect(x, 0, 5, 256); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const gr = g.createRadialGradient(32 + i * 64, 32 + j * 64, 0, 32 + i * 64, 32 + j * 64, 14); gr.addColorStop(0, "rgba(90,80,70,0.35)"); gr.addColorStop(1, "rgba(90,80,70,0)"); g.fillStyle = gr; g.fillRect(i * 64, j * 64, 64, 64); }
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
});
/** a night window: deep blue-grey sky with a soft moon glow, a few far house lights (never pitch black) */
const nightTex = () => ctex("bv_night", 256, 384, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#2a3550"); gr.addColorStop(0.7, "#4a5470"); gr.addColorStop(1, "#5d5a66"); g.fillStyle = gr; g.fillRect(0, 0, 256, 384);
  const m = g.createRadialGradient(180, 90, 0, 180, 90, 90); m.addColorStop(0, "rgba(255,246,220,0.95)"); m.addColorStop(0.12, "rgba(255,240,210,0.8)"); m.addColorStop(0.2, "rgba(220,220,230,0.25)"); m.addColorStop(1, "rgba(200,210,230,0)"); g.fillStyle = m; g.fillRect(0, 0, 256, 384);
  g.fillStyle = "#1e2232"; for (let i = 0; i < 9; i++) { const x = i * 30 - 10, h = 50 + r() * 60; g.fillRect(x, 384 - h, 34, h); }
  for (let i = 0; i < 10; i++) { g.fillStyle = "rgba(255,200,120,0.9)"; g.fillRect(r() * 250, 384 - 20 - r() * 60, 5, 6); }
});
/** carbide chip layer: near-black with dense bright glittering chips */
const chipTex = () => ctex("bv_chips", 512, 512, (g, r) => {
  g.fillStyle = "#26272b"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 2600; k++) { const x = r() * 512, y = r() * 512, s = 5 + r() * 9, c = 70 + r() * 120; g.fillStyle = `rgb(${c},${c + 4},${c + 12})`; g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s * 0.8, y); g.lineTo(x, y + s * 0.7); g.lineTo(x - s * 0.9, y + 0.1 * s); g.fill(); }
  for (let k = 0; k < 120; k++) { g.fillStyle = "rgba(255,255,255,0.55)"; g.fillRect(r() * 512, r() * 512, 4, 4); }
});
const chipGlint = () => ctex("bv_chipglint", 512, 512, (g, r) => {
  g.fillStyle = "#000"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 420; k++) { const x = r() * 512, y = r() * 512; g.fillStyle = `rgba(255,${210 + r() * 40},${150 + r() * 80},${0.5 + r() * 0.5})`; g.fillRect(x, y, 5 + r() * 3, 5 + r() * 3); }
});
/** heat ripple on the copper: bright core + rings (animated by moving the texture scale) */
export const heatTex = () => ctex("bv_heat", 256, 256, (g) => {
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, "rgba(255,240,180,1)"); gr.addColorStop(0.15, "rgba(255,170,60,0.95)"); gr.addColorStop(0.35, "rgba(255,110,30,0.6)"); gr.addColorStop(0.5, "rgba(255,150,60,0.45)"); gr.addColorStop(0.62, "rgba(255,90,20,0.25)"); gr.addColorStop(0.8, "rgba(255,120,40,0.15)"); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
});
/** glass crack overlay (white fracture lines from a centre point) */
const crackTex = () => ctex("bv_crack", 512, 512, (g, r) => {
  g.clearRect(0, 0, 512, 512); g.strokeStyle = "rgba(255,255,255,0.95)"; g.lineCap = "round";
  for (let i = 0; i < 16; i++) { let x = 256, y = 256, a = (i / 16) * Math.PI * 2 + r() * 0.3; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 9; s++) { a += (r() - 0.5) * 0.6; x += Math.cos(a) * (20 + r() * 18); y += Math.sin(a) * (20 + r() * 18); g.lineTo(x, y); } g.stroke(); }
  for (let ring = 1; ring <= 3; ring++) { g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2, rr = ring * 55 + (r() - 0.5) * 18; i ? g.lineTo(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr) : g.moveTo(256 + Math.cos(a) * rr, 256 + Math.sin(a) * rr); } g.stroke(); }
});
/** dial face: black with white ticks (no numbers) */
const dialTex = () => ctex("bv_dial", 256, 256, (g) => {
  g.fillStyle = "#16161a"; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = "#f2efe6"; for (let i = 0; i < 100; i++) { const a = (i / 100) * Math.PI * 2, L = i % 10 === 0 ? 26 : 12; g.lineWidth = i % 10 === 0 ? 5 : 2.5; g.beginPath(); g.moveTo(128 + Math.cos(a) * 118, 128 + Math.sin(a) * 118); g.lineTo(128 + Math.cos(a) * (118 - L), 128 + Math.sin(a) * (118 - L)); g.stroke(); }
  g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(128, 128, 64, 0, 7); g.fill();
});
/** clock face with numbers 1-12 (the one readable text allowed) */
export const clockFace = (key: string, bg = "#f4efe2", ink = "#1e1c1a") => ctex("bv_clock" + key, 256, 256, (g) => {
  g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.fillStyle = ink; g.font = "bold 34px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle";
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; g.fillText(String(i), 128 + Math.cos(a) * 96, 130 + Math.sin(a) * 96); }
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; g.fillRect(128 + Math.cos(a) * 118 - 1.5, 128 + Math.sin(a) * 118 - 1.5, i % 5 ? 3 : 5, i % 5 ? 3 : 5); }
});
const label9 = () => ctex("bv_9", 256, 96, (g) => { g.fillStyle = "#1a1612"; g.fillRect(0, 0, 256, 96); g.fillStyle = "#ffd88a"; g.font = "bold 64px Georgia, serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("9:00", 128, 52); });

export type Glow = { s: THREE.Sprite; set: (k: number) => void };
const glowSprite = (p: THREE.Object3D, size: number, col = "rgba(255,214,120,0.95)", col2 = "rgba(255,160,50,0.35)"): Glow => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("g" + col + col2, col, col2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  s.scale.set(size, size, 1); s.renderOrder = 8; s.visible = false; p.add(s);
  return { s, set: (k: number) => { s.visible = k > 0.01; (s.material as THREE.SpriteMaterial).opacity = Math.min(1, k); } };
};

// ------------------------------------------------------------------ the set
export type VaultSet = {
  g: THREE.Group; bedroom: THREE.Group; basement: THREE.Group; mattress: THREE.Group; stash: THREE.Group; lampLight: THREE.PointLight;
  lockbox: THREE.Group; lid: THREE.Group; shackle: THREE.Object3D; padlock: THREE.Group; boxCash: THREE.Group; flap: THREE.Group; cutLine: THREE.Mesh;
  dolly: THREE.Group; bolts: THREE.Group[]; flanges: THREE.Group;
  wall: THREE.Group; door: THREE.Group; doorLayers: { outer: THREE.Mesh[]; chips: THREE.Mesh[]; copper: THREE.Mesh[]; inner: THREE.Mesh[] }; copperGlow: THREE.MeshBasicMaterial; heatSpot: THREE.Mesh;
  frontHeat: THREE.Mesh; chipGlint: THREE.MeshBasicMaterial; dial: THREE.Group; handle: THREE.Group; glass: THREE.Group; crack: THREE.Mesh; springBolts: THREE.Group[];
  timeLock: THREE.Group; tlHands: THREE.Object3D[]; wallClock: THREE.Group; clockHour: THREE.Object3D; clockMin: THREE.Object3D;
  roundDoor: THREE.Group; roundWheel: THREE.Group; roundBolts: THREE.Group;
  glows: Record<string, Glow>; clipX: THREE.Plane[]; brass: THREE.Material; steel: THREE.Material; bulbs: THREE.PointLight[];
};

export const makeVault = (env: THREE.Texture): VaultSet => {
  const g = new THREE.Group();
  const brass = BRASS(); (brass as THREE.MeshPhysicalMaterial).envMap = env;
  const steel = pbr("Metal063", 1.5, 1.5, "#dfe2e6", { metalness: 0.55, roughness: 0.38, nrm: 0.4, envMap: env, envMapIntensity: 1.2 });
  const darkSteel = pbr("Metal063", 1, 1, "#9a9ea4", { metalness: 0.6, roughness: 0.5, nrm: 0.5, envMap: env });
  const concrete = pbr("Concrete034", 2.2, 2.2, "#b9b4ab", { nrm: 0.9 });
  const concreteW = pbr("Concrete034", 2.6, 1.6, "#cfc9bf", { nrm: 0.7 });
  const brick = pbr("Bricks105", 2.2, 1.4, "#c8b8a8", { nrm: 1 });
  const wood = pbr("Wood095", 1, 1, "#d8b08a", { roughness: 0.55 });
  const woodDark = pbr("Wood095", 1, 1, "#8a5a3a", { roughness: 0.5 });

  // ---------------- BASEMENT shell (always there; the bedroom sits on top of it until it sinks away)
  const basement = add(g, new THREE.Group());
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), concrete); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -0.4); floor.receiveShadow = true; basement.add(floor);
  tbox(basement, 6.8, ROOM.h, 0.2, concreteW, 0, ROOM.h / 2, ROOM.z0 - 0.1, 1.6);                       // back wall
  tbox(basement, 0.2, ROOM.h, 7, brick, ROOM.x0 - 0.1, ROOM.h / 2, -0.1, 1.4);                          // left wall: bricks
  // right wall with the open exit doorway
  const rw = (z0: number, z1: number, y0 = 0, y1 = ROOM.h) => tbox(basement, 0.2, y1 - y0, z1 - z0, concreteW, ROOM.x1 + 0.1, (y0 + y1) / 2, (z0 + z1) / 2, 1.6);
  rw(ROOM.z0, EXIT.z - EXIT.w / 2); rw(EXIT.z + EXIT.w / 2, 3.4); rw(EXIT.z - EXIT.w / 2, EXIT.z + EXIT.w / 2, EXIT.h, ROOM.h);
  { const fr = woodDark; box(basement, 0.26, 0.08, EXIT.w + 0.16, fr, ROOM.x1 + 0.02, EXIT.h + 0.04, EXIT.z); for (const s of [-1, 1]) box(basement, 0.26, EXIT.h, 0.08, fr, ROOM.x1 + 0.02, EXIT.h / 2, EXIT.z + s * (EXIT.w / 2 + 0.04));
    const leaf = new THREE.Group(); leaf.position.set(ROOM.x1 + 0.05, 0, EXIT.z + EXIT.w / 2); leaf.rotation.y = -1.25; basement.add(leaf);   // door hangs open (he came in this way)
    rbox(leaf, 0.045, EXIT.h - 0.04, EXIT.w - 0.04, 0.01, wood, -0.0, EXIT.h / 2, -(EXIT.w - 0.04) / 2);
    const kn = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), brass); kn.position.set(-0.05, 1.0, -EXIT.w + 0.12); leaf.add(kn);
    // the hallway beyond: warm-lit stairs going up
    const hall = add(basement, new THREE.Group()); hall.position.set(ROOM.x1 + 1.1, 0, EXIT.z);
    tbox(hall, 2.0, 0.02, 1.6, concrete, 0, 0.0, 0, 1.6); tbox(hall, 0.2, ROOM.h, 1.8, concreteW, 1.0, ROOM.h / 2, 0, 1.6);
    for (let i = 0; i < 7; i++) box(hall, 0.28, 0.18 * (i + 1), 1.2, wood, -0.1 + i * 0.26, 0.09 * (i + 1), 0.1);
    const hl = new THREE.PointLight("#ffcf8a", 2.2, 5, 1.6); hl.position.set(0.3, 2.3, 0); hall.add(hl); }
  // ceiling joists + a thin ceiling (mostly out of frame)
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), std("#8a7a66", { roughness: 0.9 })); c.rotation.x = Math.PI / 2; c.position.set(0, ROOM.h, -0.2); basement.add(c);
    for (let i = 0; i < 9; i++) box(basement, 6.8, 0.2, 0.08, wood, 0, ROOM.h - 0.1, -3.2 + i * 0.75).castShadow = false; }
  // bare bulbs (warm) + their cords
  const bulbs: THREE.PointLight[] = [];
  const bulbM = new THREE.MeshStandardMaterial({ color: "#fff3d6", emissive: "#ffd890", emissiveIntensity: 2.4 });
  for (const [x, z] of [[-1.3, -0.4], [1.4, -0.6], [0.0, 1.3]] as [number, number][]) {
    const cord = cyl(basement, 0.006, 0.006, 0.5, std("#222"), x, ROOM.h - 0.25, z, 6); cord.castShadow = false;
    const sock = cyl(basement, 0.025, 0.03, 0.06, std("#3a3530", { metalness: 0.4 }), x, ROOM.h - 0.53, z, 16); sock.castShadow = false;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), bulbM); b.position.set(x, ROOM.h - 0.6, z); basement.add(b);
    const l = new THREE.PointLight("#ffd29a", 3.2, 7, 1.5); l.position.set(x, ROOM.h - 0.66, z); basement.add(l); bulbs.push(l);
    const gs = glowSprite(basement, 0.5); gs.s.position.copy(b.position); gs.set(0.7);
  }
  // workbench + tools on the left wall, crates + shelves
  { const wb = add(basement, new THREE.Group()); wb.position.set(-2.75, 0, 0.2);
    rbox(wb, 0.75, 0.07, 1.9, 0.01, wood, 0, 0.92, 0); for (const z of [-0.85, 0.85]) for (const x of [-0.3, 0.3]) box(wb, 0.07, 0.9, 0.07, woodDark, x, 0.45, z);
    rbox(wb, 0.7, 0.04, 1.8, 0.01, wood, 0, 0.3, 0);
    const pg = rbox(wb, 0.03, 0.9, 1.7, 0.005, pbr("Wood095", 1, 1, "#b48a62"), -0.36, 1.55, 0); pg.castShadow = false;
    // hanging tools: hammer, wrench, saw silhouettes in real materials
    const hm = add(wb, new THREE.Group()); hm.position.set(-0.32, 1.6, -0.5); box(hm, 0.03, 0.34, 0.035, woodDark, 0, 0, 0); box(hm, 0.04, 0.05, 0.14, darkSteel, 0, 0.17, 0.02);
    const wr = add(wb, new THREE.Group()); wr.position.set(-0.32, 1.62, -0.1); box(wr, 0.02, 0.32, 0.035, steel, 0, 0, 0); cyl(wr, 0.035, 0.035, 0.02, steel, 0, 0.17, 0).rotation.z = Math.PI / 2;
    const pl = add(wb, new THREE.Group()); pl.position.set(-0.32, 1.55, 0.35); box(pl, 0.02, 0.26, 0.04, std("#c0392b", { roughness: 0.5 }), 0, -0.05, -0.03); box(pl, 0.02, 0.26, 0.04, std("#c0392b", { roughness: 0.5 }), 0, -0.05, 0.03);
    // paint cans + a toolbox on the bench
    for (let i = 0; i < 3; i++) { const c = cyl(wb, 0.08, 0.08, 0.17, pbr("Metal063", 1, 1, ["#b0b4b8", "#c4a35a", "#8a9aa8"][i], { metalness: 0.7, roughness: 0.4 }), 0.05 + (i % 2) * 0.12, 1.04, 0.45 + i * 0.17); c.receiveShadow = true; }
    rbox(wb, 0.3, 0.16, 0.5, 0.02, std("#b22a22", { roughness: 0.4, metalness: 0.3 }), 0.05, 1.04, -0.5); }
  { const cr = pbr("Wood095", 1, 1, "#c9a27a"); rbox(basement, 0.6, 0.5, 0.6, 0.01, cr, -2.7, 0.25, -2.6); rbox(basement, 0.5, 0.42, 0.5, 0.01, cr, -2.65, 0.71, -2.6).rotation.y = 0.2;
    rbox(basement, 0.7, 0.55, 0.55, 0.01, cr, 2.6, 0.275, -2.75); }
  // a tripod work light (warm) aimed at the vault spot
  {
    const sl = new THREE.SpotLight("#ffe0b0", 9, 7, 0.75, 0.6, 1.4); sl.position.set(1.95, 1.45, -0.35); sl.target.position.set(0, 0.6, -1.4); basement.add(sl); basement.add(sl.target); }

  // ---------------- BEDROOM (on top of the basement; sinks away at the first "So")
  const bedroom = add(g, new THREE.Group());
  { const wf = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 6.4), pbr("WoodFloor051", 3, 3, "#e8cfb0", { roughness: 0.55 })); wf.rotation.x = -Math.PI / 2; wf.position.set(0, 0.004, -0.2); wf.receiveShadow = true; bedroom.add(wf);
    const plaster = pbr("Concrete034", 3, 2, "#f1e3cc", { nrm: 0.25, roughness: 0.9 });
    // back wall plaster with a window cut, left wall plaster; wood wainscot below
    const bz = ROOM.z0 + 0.02;
    tbox(bedroom, 6.8, 1.0, 0.04, plaster, 0, 0.5 + 0.0, bz + 0.03, 1.6).visible = false;
    const WX = -1.45; for (const [x0, x1] of [[-3.4, WX - 0.65], [WX + 0.65, 3.4]]) tbox(bedroom, x1 - x0, ROOM.h, 0.04, plaster, (x0 + x1) / 2, ROOM.h / 2, bz, 1.6);
    tbox(bedroom, 1.3, 0.9, 0.04, plaster, WX, 0.45, bz, 1.6); tbox(bedroom, 1.3, ROOM.h - 2.2, 0.04, plaster, WX, (ROOM.h + 2.2) / 2, bz, 1.6);
    tbox(bedroom, 0.04, ROOM.h, 6.8, plaster, ROOM.x0 + 0.02, ROOM.h / 2, -0.1, 1.6);
    const wains = pbr("Wood095", 2, 1, "#c79a6e", { roughness: 0.5 });
    tbox(bedroom, 6.8, 0.9, 0.05, wains, 0, 0.45, bz + 0.03, 0.8); tbox(bedroom, 0.05, 0.9, 6.8, wains, ROOM.x0 + 0.05, 0.45, -0.1, 0.8);
    tbox(bedroom, 6.8, 0.05, 0.08, woodDark, 0, 0.92, bz + 0.05, 0.8); tbox(bedroom, 0.08, 0.05, 6.8, woodDark, ROOM.x0 + 0.06, 0.92, -0.1, 0.8);
    // window: night sky, wood frame + muntins, curtains
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: nightTex() })); win.position.set(WX, 1.55, bz - 0.01); bedroom.add(win);
    const wfm = wood; box(bedroom, 1.42, 0.07, 0.1, wfm, WX, 0.9, bz + 0.04); box(bedroom, 1.42, 0.07, 0.1, wfm, WX, 2.2, bz + 0.04); for (const s of [-1, 0, 1]) box(bedroom, s ? 0.07 : 0.04, 1.3, 0.08, wfm, WX + s * 0.68, 1.55, bz + 0.04); box(bedroom, 1.3, 0.04, 0.08, wfm, WX, 1.55, bz + 0.04);
    const cur = pbr("Concrete034", 1, 2, "#a8443a", { nrm: 0.2, roughness: 1 });
    for (const s of [-1, 1]) { const cg = new THREE.PlaneGeometry(0.55, 1.75, 24, 1); const pa = cg.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.045 * Math.sin(pa.getX(i) * 40)); cg.computeVertexNormals();
      const c = new THREE.Mesh(cg, cur); (c.material as THREE.Material).side = THREE.DoubleSide; c.position.set(WX + s * 0.98, 1.38, bz + 0.12); c.castShadow = true; bedroom.add(c); }
    // rug
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), new THREE.MeshStandardMaterial({ map: quiltTex(), roughness: 1, color: "#d9c3a8" })); rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.008, 0.2); rug.receiveShadow = true; bedroom.add(rug);
  }
  // bed: frame, headboard, box spring (with the cash stash), the mattress (hinged on its left edge), quilt, pillow
  const bed = add(bedroom, new THREE.Group()); bed.position.set(BED.x, 0, BED.z);
  rbox(bed, BED.w + 0.1, 0.18, BED.l + 0.06, 0.03, wood, 0, 0.22, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) rbox(bed, 0.08, 0.2, 0.08, 0.02, wood, sx * (BED.w / 2), 0.1, sz * (BED.l / 2));
  rbox(bed, BED.w + 0.16, 1.15, 0.08, 0.03, wood, 0, 0.6, -BED.l / 2 - 0.04);
  for (let i = 0; i < 5; i++) rbox(bed, 0.06, 0.55, 0.04, 0.015, woodDark, -0.5 + i * 0.25, 0.75, -BED.l / 2 - 0.0);
  rbox(bed, BED.w + 0.16, 0.08, 0.1, 0.03, woodDark, 0, 1.2, -BED.l / 2 - 0.04);
  rbox(bed, BED.w, 0.12, BED.l, 0.03, std("#d8d0c0", { roughness: 0.9 }), 0, 0.37, 0);   // box spring
  const stash = add(bed, new THREE.Group());   // cash bundles on the box spring under the mattress
  { const bm = new THREE.MeshStandardMaterial({ map: billTex(), roughness: 0.8 }), side = new THREE.MeshStandardMaterial({ color: "#b9c6ac", roughness: 0.9 }), band = new THREE.MeshStandardMaterial({ color: "#e8d9a8", roughness: 0.7 });
    for (let i = 0; i < 10; i++) { const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.075), [side, side, bm, side, side, side])); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.037, 0.077), band));
      b.position.set(-0.3 + (i % 3) * 0.24, 0.45 + Math.floor(i / 6) * 0.036, -0.88 + Math.floor(i / 3) * 0.12 + (i % 2) * 0.03); b.rotation.y = Math.sin(i * 3.1) * 0.5; b.userData.p0 = b.position.clone(); b.userData.r0 = b.rotation.clone(); stash.add(b); } }
  const mattress = add(bed, new THREE.Group()); mattress.position.set(0, 0.43, BED.l / 2);   // hinge = the foot edge (he lifts the head end)
  rbox(mattress, BED.w, 0.2, BED.l, 0.07, new THREE.MeshStandardMaterial({ map: tickTex(), roughness: 0.95 }), 0, 0.1, -BED.l / 2);
  { const q = rbox(mattress, BED.w + 0.08, 0.07, BED.l * 0.62, 0.035, new THREE.MeshStandardMaterial({ map: quiltTex(), roughness: 1 }), 0, 0.22, -BED.l * 0.36); q.castShadow = true;
    const pil = rbox(mattress, 0.62, 0.13, 0.36, 0.06, std("#f4efe6", { roughness: 1 }), 0, 0.26, -BED.l + 0.25); pil.rotation.x = -0.15; }
  // nightstand + lamp (warm)
  const ns = add(bedroom, new THREE.Group()); ns.position.set(-1.15, 0, -2.95);
  rbox(ns, 0.5, 0.55, 0.4, 0.02, wood, 0, 0.275, 0); rbox(ns, 0.44, 0.02, 0.02, 0.005, woodDark, 0, 0.42, 0.205);
  cyl(ns, 0.07, 0.09, 0.05, brass, 0, 0.58, 0); cyl(ns, 0.012, 0.012, 0.3, brass, 0, 0.75, 0);
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.2, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#f3dfb8", emissive: "#ffbe6a", emissiveIntensity: 0.9, side: THREE.DoubleSide, roughness: 1 })); shade.position.set(0, 0.95, 0); ns.add(shade);
  const lampLight = new THREE.PointLight("#ffc27a", 3.2, 5, 1.4); lampLight.position.set(-1.15, 0.95, -2.85); lampLight.castShadow = false; bedroom.add(lampLight);
  { const gs = glowSprite(ns, 0.7); gs.s.position.set(0, 0.95, 0.02); gs.set(0.7); }

  // ---------------- THE FIXES at the vault spot
  // 1. steel lockbox with a hinged lid, hasp + padlock; cash inside; a side flap the hacksaw cuts open
  const lockbox = add(g, new THREE.Group()); lockbox.position.copy(VS);
  const LB = { w: 0.62, h: 0.38, d: 0.42 };
  const boxM = pbr("Metal063", 1, 1, "#c4c9ce", { metalness: 0.5, roughness: 0.42, nrm: 0.5, envMap: env, envMapIntensity: 1.2 });
  rbox(lockbox, LB.w, 0.02, LB.d, 0.005, boxM, 0, 0.01, 0);                                        // floor of the box
  rbox(lockbox, LB.w, LB.h, 0.02, 0.005, boxM, 0, LB.h / 2, -LB.d / 2 + 0.01);                     // back
  rbox(lockbox, 0.02, LB.h, LB.d, 0.005, boxM, -LB.w / 2 + 0.01, LB.h / 2, 0);                     // left
  rbox(lockbox, 0.02, LB.h, LB.d, 0.005, boxM, LB.w / 2 - 0.01, LB.h / 2, 0);                      // right
  const flap = add(lockbox, new THREE.Group()); flap.position.set(-LB.w / 2, 0.02, LB.d / 2);       // the front panel: the saw cuts it, it bends down
  rbox(flap, LB.w, LB.h - 0.02, 0.02, 0.005, boxM, LB.w / 2, (LB.h - 0.02) / 2, -0.01);
  const cutLine = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.012), new THREE.MeshBasicMaterial({ color: "#ffb050" })); cutLine.position.set(0, 0, 0.003); flap.add(cutLine); cutLine.visible = false;
  for (const x of [-0.22, 0.22]) rbox(lockbox, 0.06, 0.03, 0.03, 0.01, darkSteel, x, LB.h - 0.03, LB.d / 2 + 0.01);   // handles
  const lid = add(lockbox, new THREE.Group()); lid.position.set(0, LB.h, -LB.d / 2);                 // hinge at the back edge
  rbox(lid, LB.w + 0.02, 0.03, LB.d + 0.02, 0.008, boxM, 0, 0.015, LB.d / 2);
  rbox(lid, 0.05, 0.1, 0.012, 0.004, darkSteel, 0, -0.03, LB.d + 0.012);                            // hasp
  const padlock = add(lockbox, new THREE.Group()); padlock.position.set(0, LB.h - 0.1, LB.d / 2 + 0.03);
  rbox(padlock, 0.1, 0.09, 0.04, 0.012, brass, 0, -0.03, 0);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 10, 20, Math.PI), new THREE.MeshPhysicalMaterial({ color: "#d8dbe0", metalness: 1, roughness: 0.25 })); shackle.position.set(0, 0.015, 0); padlock.add(shackle);
  const boxCash = add(lockbox, new THREE.Group());
  { const bm = new THREE.MeshStandardMaterial({ map: billTex(), roughness: 0.8 }), side = new THREE.MeshStandardMaterial({ color: "#b9c6ac", roughness: 0.9 }), band = new THREE.MeshStandardMaterial({ color: "#e8d9a8", roughness: 0.7 });
    for (let i = 0; i < 9; i++) { const b = new THREE.Group(); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.035, 0.075), [side, side, bm, side, side, side])); b.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.037, 0.077), band));
      b.position.set(-0.18 + (i % 3) * 0.18, 0.04 + Math.floor(i / 3) * 0.04, -0.08 + (i % 2) * 0.12); b.rotation.y = Math.sin(i * 2.3) * 0.25; boxCash.add(b); } }
  // floor flanges + 4 chunky bolts (they spin down into the concrete)
  const flanges = add(g, new THREE.Group()); flanges.position.copy(VS);
  const bolts: THREE.Group[] = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as [number, number][]) {
    const fl = rbox(flanges, 0.14, 0.02, 0.14, 0.005, darkSteel, sx * (LB.w / 2 + 0.05), 0.01, sz * (LB.d / 2 + 0.03)); fl.castShadow = false;
    const b = add(g, new THREE.Group()); b.position.set(VS.x + sx * (LB.w / 2 + 0.05), 0, VS.z + sz * (LB.d / 2 + 0.03));
    const hx = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.045, 6), steel); hx.position.y = 0.045; hx.castShadow = true; b.add(hx);
    const wsh = cyl(b, 0.055, 0.055, 0.01, steel, 0, 0.022, 0, 24); wsh.castShadow = false;
    const shaft = cyl(b, 0.02, 0.02, 0.32, darkSteel, 0, -0.14, 0, 12); for (let k = 0; k < 8; k++) { const th = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.004, 6, 14), darkSteel); th.rotation.x = Math.PI / 2; th.position.y = -0.02 - k * 0.035; b.add(th); }
    void shaft; bolts.push(b);
  }

  // 2. hand truck (dolly): two wheels, an L frame, handles
  const dolly = add(g, new THREE.Group()); dolly.rotation.order = "YXZ";
  { const fm = std("#c02a20", { roughness: 0.35, metalness: 0.4 }), tyre = std("#1b1b1d", { roughness: 0.85 });
    for (const s of [-1, 1]) { const rail = cyl(dolly, 0.016, 0.016, 1.25, fm, s * 0.2, 0.68, -0.05, 10); rail.rotation.x = 0; }
    for (const y of [0.4, 0.8, 1.15]) cyl(dolly, 0.012, 0.012, 0.4, fm, 0, y, -0.05, 8).rotation.z = Math.PI / 2;
    const handle = cyl(dolly, 0.016, 0.016, 0.5, fm, 0, 1.32, -0.05, 10); handle.rotation.z = Math.PI / 2;
    rbox(dolly, 0.48, 0.015, 0.22, 0.004, darkSteel, 0, 0.06, 0.07);   // toe plate
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.032, 12, 28), tyre); w.rotation.y = Math.PI / 2; w.position.set(s * 0.29, 0.105, -0.12); w.castShadow = true; dolly.add(w);
      const hub = cyl(dolly, 0.045, 0.045, 0.05, std("#bfc3c8", { metalness: 0.8, roughness: 0.3 }), s * 0.29, 0.105, -0.12, 16); hub.rotation.z = Math.PI / 2; }
    const axle = cyl(dolly, 0.012, 0.012, 0.6, darkSteel, 0, 0.105, -0.12, 8); axle.rotation.z = Math.PI / 2; }
  dolly.visible = false;

  // 3. the vault WALL (concrete, built up around a steel frame) + the thick steel DOOR (layered) + dial + handle
  const wall = add(g, new THREE.Group()); wall.position.set(0, 0, WALL_Z);
  const vwc = pbr("Concrete034", 2, 1.4, "#c4beb4", { nrm: 0.9 });
  { const W = 6.8, hw = DOOR.w / 2 + 0.14;
    tbox(wall, W / 2 - hw, ROOM.h, 0.4, vwc, -(hw + (W / 2 - hw) / 2), ROOM.h / 2, 0, 1.4); tbox(wall, W / 2 - hw, ROOM.h, 0.4, vwc, hw + (W / 2 - hw) / 2, ROOM.h / 2, 0, 1.4);
    tbox(wall, 2 * hw, ROOM.h - DOOR.h - DOOR.y - 0.14, 0.4, vwc, 0, (ROOM.h + DOOR.h + DOOR.y + 0.14) / 2, 0, 1.4);
    // steel frame around the opening
    const fr = steel; rbox(wall, DOOR.w + 0.28, 0.14, 0.44, 0.02, fr, 0, DOOR.y + DOOR.h + 0.07, 0); rbox(wall, DOOR.w + 0.28, DOOR.y + 0.0, 0.44, 0.01, fr, 0, DOOR.y / 2, 0);
    for (const s of [-1, 1]) rbox(wall, 0.14, DOOR.h + DOOR.y + 0.14, 0.44, 0.02, fr, s * (DOOR.w / 2 + 0.07), (DOOR.h + DOOR.y + 0.14) / 2, 0);
    // rivets on the frame face
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), steel); rv.position.set(s * (DOOR.w / 2 + 0.07), 0.2 + i * 0.22, 0.225); wall.add(rv); } }
  // the door: 4 layers stacked along its thickness (z), each built from 4 pieces (a staircase cutaway hides pieces)
  const door = add(wall, new THREE.Group()); door.position.set(-DOOR.w / 2, DOOR.y, 0.0);            // hinge at the left edge
  const chipM = new THREE.MeshPhysicalMaterial({ map: chipTex(), roughness: 0.35, metalness: 0.6, envMap: env, envMapIntensity: 1.2, clearcoat: 0.5 });
  const copperM = new THREE.MeshPhysicalMaterial({ color: "#d07a48", metalness: 1, roughness: 0.28, envMap: env, envMapIntensity: 1.3, clearcoat: 0.3 });
  const doorSteel = pbr("Metal063", 1.2, 2, "#e4e7ea", { metalness: 0.55, roughness: 0.3, nrm: 0.35, envMap: env, envMapIntensity: 1.3, clearcoat: 0.3 });
  const L = [{ k: "inner", z0: -0.13, z1: -0.07, m: doorSteel }, { k: "copper", z0: -0.07, z1: -0.03, m: copperM }, { k: "chips", z0: -0.03, z1: 0.06, m: chipM }, { k: "outer", z0: 0.06, z1: 0.13, m: doorSteel }] as const;
  const doorLayers = { outer: [] as THREE.Mesh[], chips: [] as THREE.Mesh[], copper: [] as THREE.Mesh[], inner: [] as THREE.Mesh[] };
  const clipX = L.map(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 99));   // per layer: keep x < constant (world)
  L.forEach((l, i) => {
    const mm = (l.m as THREE.Material).clone() as THREE.MeshPhysicalMaterial; mm.clippingPlanes = [clipX[i]]; mm.clipShadows = true; mm.side = THREE.DoubleSide;
    const m = rbox(door, DOOR.w - i * 0.004, DOOR.h - i * 0.004, l.z1 - l.z0 - 0.006, 0.012, mm, DOOR.w / 2, DOOR.h / 2, (l.z0 + l.z1) / 2);   // 6 mm gaps: no coplanar faces (doorLayers[l.k] as THREE.Mesh[]).push(m);
  });
  const chipGlintM = new THREE.MeshBasicMaterial({ map: chipGlint(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [clipX[2]] });
  { const gl = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.w - 0.02, DOOR.h - 0.02), chipGlintM); gl.position.set(DOOR.w / 2, DOOR.h / 2, 0.06); door.add(gl); }
  // the copper face glow (heat spreading): an additive plane on the copper's front face, clipped like the copper
  const copperGlow = new THREE.MeshBasicMaterial({ map: heatTex(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [clipX[1]] });
  const heatSpot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), copperGlow); heatSpot.position.set(DOOR.w / 2, DOOR.h * 0.55, -0.0299); door.add(heatSpot);
  // the hot spot on the FRONT plate (stays small: the copper pulls the heat away)
  const frontHeat = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: heatTex(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [clipX[3]] }));
  frontHeat.position.set(DOOR.w * 0.32, DOOR.h * 0.55, 0.1315); door.add(frontHeat);
  // dial + handle on the outer face
  const dial = add(door, new THREE.Group()); dial.position.set(DOOR.w * 0.68, DOOR.h * 0.55, 0.13);
  { const base = cyl(dial, 0.13, 0.135, 0.02, steel, 0, 0, 0.01, 40); base.rotation.x = Math.PI / 2;
    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.045, 48), [steel, new THREE.MeshStandardMaterial({ map: dialTex(), roughness: 0.4, metalness: 0.3 }), steel]); face.rotation.x = Math.PI / 2; face.position.z = 0.04; face.name = "face"; dial.add(face);
    const knob = cyl(dial, 0.035, 0.04, 0.05, darkSteel, 0, 0, 0.085, 24); knob.rotation.x = Math.PI / 2;
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.03, 0.01), std("#e8c45a", { metalness: 0.6 })); mark.position.set(0, 0.135, 0.022); dial.add(mark); }
  const handle = add(door, new THREE.Group()); handle.position.set(DOOR.w * 0.68, DOOR.h * 0.3, 0.14);
  { const hub = cyl(handle, 0.045, 0.05, 0.05, steel, 0, 0, 0.02, 24); hub.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) { const sp = new THREE.Group(); sp.rotation.z = (i / 3) * Math.PI * 2; handle.add(sp); const arm = cyl(sp, 0.014, 0.014, 0.2, steel, 0, 0.1, 0.03, 10); void arm; const ball = new THREE.Mesh(new THREE.SphereGeometry(0.026, 14, 10), steel); ball.position.set(0, 0.2, 0.03); sp.add(ball); } }
  // the GLASS relocker pane (inside the door, behind the lock) + wires to 4 spring bolts at the door edges
  const glass = add(door, new THREE.Group()); glass.position.set(DOOR.w * 0.68, DOOR.h * 0.55, -0.05);
  { const gm = new THREE.MeshPhysicalMaterial({ color: "#d8f0f4", transmission: 0.6, transparent: true, opacity: 0.55, roughness: 0.05, metalness: 0, clearcoat: 1, envMap: env, envMapIntensity: 1.5, thickness: 0.01 });
    const pane = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.012), gm); glass.add(pane);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.008), new THREE.MeshPhysicalMaterial({ color: "#9fd8e0", transparent: true, opacity: 0.25, metalness: 0, roughness: 0.1 })); edge.position.z = -0.012; glass.add(edge);
    const clamps = std("#3a3d42", { metalness: 0.7, roughness: 0.4 }); for (const [x, y] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) rbox(glass, 0.06, 0.06, 0.03, 0.008, clamps, x, y, 0);
  }
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: crackTex(), transparent: true, opacity: 0, depthWrite: false })); crack.position.set(0, 0, 0.008); glass.add(crack);
  const springBolts: THREE.Group[] = [];
  { const wireM = new THREE.MeshStandardMaterial({ color: "#d8c070", metalness: 0.8, roughness: 0.3, emissive: "#000" });
    const ends: [number, number, number][] = [[DOOR.w * 0.3, DOOR.h + 0.0, 0], [DOOR.w * 0.7, DOOR.h, 0], [DOOR.w, DOOR.h * 0.8, 1], [DOOR.w, DOOR.h * 0.3, 1], [DOOR.w * 0.5, 0, 2], [DOOR.w * 0.15, 0, 2]];
    ends.forEach(([x, y, side], i) => {
      const a = V(DOOR.w * 0.68, DOOR.h * 0.55, -0.05), b = V(x + (side === 1 ? -0.12 : 0), y + (side === 0 ? -0.12 : side === 2 ? 0.12 : 0), -0.05);
      const d = b.clone().sub(a), w = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, d.length(), 6), wireM); w.position.copy(a).addScaledVector(d, 0.5); w.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); w.name = "wire"; door.add(w);
      const sb = add(door, new THREE.Group()); sb.position.set(x, y, -0.05); sb.userData.side = side; sb.userData.i = i; sb.userData.x0 = x; sb.userData.y0 = y;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 20), new THREE.MeshPhysicalMaterial({ color: "#e4e6ea", metalness: 1, roughness: 0.22, envMap: env })); rod.castShadow = true;
      if (side === 1) rod.rotation.z = Math.PI / 2; sb.add(rod);
      const spring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 16), wireM); spring.rotation.x = side === 1 ? 0 : Math.PI / 2; sb.add(spring);
      springBolts.push(sb);
    }); }
  // the TIME LOCK: a brass box with two clock movements inside the door, behind the dial
  const timeLock = add(door, new THREE.Group()); timeLock.position.set(DOOR.w * 0.3, DOOR.h * 0.62, -0.02);
  const tlHands: THREE.Object3D[] = [];
  { rbox(timeLock, 0.38, 0.22, 0.05, 0.01, brass, 0, 0, 0);
    for (const x of [-0.09, 0.09]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.075, 40), new THREE.MeshStandardMaterial({ map: clockFace("tl", "#f6efdc", "#2a2018"), roughness: 0.5 })); f.position.set(x, 0.0, 0.027); timeLock.add(f);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.077, 0.008, 8, 32), brass); rim.position.set(x, 0, 0.028); timeLock.add(rim);
      const hh = new THREE.Group(); hh.position.set(x, 0, 0.032); timeLock.add(hh); const hm = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.045, 0.003), std("#1a1612")); hm.position.y = 0.02; hh.add(hm); tlHands.push(hh);
      const mm = new THREE.Group(); mm.position.set(x, 0, 0.034); timeLock.add(mm); const mn = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.064, 0.003), std("#1a1612")); mn.position.y = 0.03; mm.add(mn); tlHands.push(mm); }
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.06), new THREE.MeshBasicMaterial({ map: label9() })); lab.position.set(0, -0.145, 0.0); timeLock.add(lab);
    rbox(timeLock, 0.2, 0.08, 0.04, 0.008, brass, 0, -0.145, -0.012);
    for (let i = 0; i < 5; i++) { const gear = new THREE.Mesh(new THREE.CylinderGeometry(0.025 + (i % 2) * 0.01, 0.025 + (i % 2) * 0.01, 0.008, 12), brass); gear.rotation.x = Math.PI / 2; gear.position.set(-0.16 + i * 0.08, 0.13, 0.0); gear.name = "gear"; timeLock.add(gear); } }
  // the WALL CLOCK on the vault wall (shows 2:00 at night)
  const wallClock = add(wall, new THREE.Group()); wallClock.position.set(-1.35, 2.05, 0.22);
  const clockMin = new THREE.Group(), clockHour = new THREE.Group();
  { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 12, 40), woodDark); wallClock.add(rim);
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), new THREE.MeshStandardMaterial({ map: clockFace("wall"), roughness: 0.5 })); f.position.z = 0.005; wallClock.add(f);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), new THREE.MeshPhysicalMaterial({ transparent: true, opacity: 0.12, roughness: 0.05, clearcoat: 1, color: "#fff" })); gl.position.z = 0.03; wallClock.add(gl);
    clockHour.position.z = 0.012; clockMin.position.z = 0.016; wallClock.add(clockHour); wallClock.add(clockMin);
    const hm = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.1, 0.004), std("#1a1816")); hm.position.y = 0.05; clockHour.add(hm);
    const mm = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.15, 0.004), std("#1a1816")); mm.position.y = 0.075; clockMin.add(mm);
    const pin = new THREE.Mesh(new THREE.CircleGeometry(0.012, 16), std("#c8a050")); pin.position.z = 0.02; wallClock.add(pin); }

  // 4. the final ROUND BANK VAULT DOOR (replaces the flat door at "Congratulations")
  const roundDoor = add(g, new THREE.Group()); roundDoor.position.set(0, 1.12, WALL_Z + 0.21); roundDoor.scale.setScalar(0.8);
  const roundWheel = new THREE.Group(), roundBolts = new THREE.Group();
  { const R = 1.12, poli = new THREE.MeshPhysicalMaterial({ color: "#d9dce0", metalness: 1, roughness: 0.2, envMap: env, envMapIntensity: 1.2, clearcoat: 0.4 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(R + 0.12, 0.12, 24, 72), steel); ring.castShadow = true; roundDoor.add(ring);
    const disk = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.34, 72), [doorSteel, doorSteel, doorSteel]); disk.rotation.x = Math.PI / 2; disk.position.z = 0.04; disk.castShadow = true; roundDoor.add(disk);
    for (const rr of [0.95, 0.62]) { const g2 = new THREE.Mesh(new THREE.TorusGeometry(rr, 0.03, 12, 64), poli); g2.position.z = 0.22; roundDoor.add(g2); }
    for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), poli); b.position.set(Math.cos(a) * 1.04, Math.sin(a) * 1.04, 0.22); roundDoor.add(b); }
    roundBolts.position.z = 0.04; roundDoor.add(roundBolts);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, rod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.34, 20), poli); rod.position.set(Math.cos(a) * (R + 0.02), Math.sin(a) * (R + 0.02), 0); rod.rotation.z = a - Math.PI / 2; rod.castShadow = true; roundBolts.add(rod); }
    roundWheel.position.z = 0.26; roundDoor.add(roundWheel);
    const hub = cyl(roundWheel, 0.12, 0.14, 0.12, poli, 0, 0, 0.04, 40); hub.rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) { const sp = new THREE.Group(); sp.rotation.z = (i / 5) * Math.PI * 2; roundWheel.add(sp); cyl(sp, 0.025, 0.025, 0.55, poli, 0, 0.3, 0.1, 12); const k = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), brass); k.position.set(0, 0.58, 0.1); sp.add(k); }
    const hinge = rbox(roundDoor, 0.24, 0.9, 0.3, 0.05, steel, -R - 0.3, 0, 0.05); void hinge;
    const dl = add(roundDoor, new THREE.Group()); dl.position.set(0.55, 0.55, 0.24); const df = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 40), [steel, new THREE.MeshStandardMaterial({ map: dialTex(), roughness: 0.4 }), steel]); df.rotation.x = Math.PI / 2; dl.add(df); }
  roundDoor.visible = false;

  // glows for the hero parts (warm gold)
  const glows: Record<string, Glow> = {};
  glows.box = glowSprite(g, 1.4); glows.box.s.position.set(VS.x, 0.3, VS.z + 0.3);
  glows.bolts = glowSprite(g, 1.3); glows.bolts.s.position.set(VS.x, 0.08, VS.z + 0.25);
  glows.door = glowSprite(g, 2.6); glows.door.s.position.set(0, 1.0, WALL_Z + 0.4);
  glows.chips = glowSprite(g, 1.6, "rgba(255,236,190,0.9)", "rgba(255,190,90,0.25)"); glows.chips.s.position.set(0, 1.0, WALL_Z + 0.25);
  glows.copper = glowSprite(g, 2.0, "rgba(255,190,110,0.95)", "rgba(255,120,40,0.35)"); glows.copper.s.position.set(0, 1.0, WALL_Z + 0.2);
  glows.glass = glowSprite(g, 1.0, "rgba(220,250,255,0.9)", "rgba(140,220,255,0.3)"); glows.glass.s.position.set(DOOR.w * 0.18, DOOR.y + DOOR.h * 0.55, WALL_Z + 0.1);
  glows.time = glowSprite(g, 0.6, "rgba(255,214,140,0.55)", "rgba(255,170,60,0.18)"); glows.time.s.position.set(-DOOR.w * 0.2, DOOR.y + DOOR.h * 0.62, WALL_Z + 0.12);
  glows.round = glowSprite(g, 4.0, "rgba(255,226,160,0.7)", "rgba(255,180,80,0.2)"); glows.round.s.position.set(0, 1.12, WALL_Z + 0.6);
  glows.stash = glowSprite(g, 1.2); glows.stash.s.position.set(BED.x, 0.55, BED.z - 0.6);

  return { g, bedroom, basement, mattress, stash, lampLight, lockbox, lid, shackle, padlock, boxCash, flap, cutLine, dolly, bolts, flanges, wall, door, doorLayers, copperGlow, heatSpot, frontHeat, chipGlint: chipGlintM, dial, handle, glass, crack, springBolts,
    timeLock, tlHands, wallClock, clockHour, clockMin, roundDoor, roundWheel, roundBolts, glows, clipX, brass, steel, bulbs };
};

// ------------------------------------------------------------------ hand-held 3D tools (the robber's), origin = grip
export type Tool = { g: THREE.Group; bit?: THREE.Mesh; tip?: THREE.Object3D; flame?: THREE.Group; blade?: THREE.Mesh };
export const makeDrill = (env: THREE.Texture): Tool => {
  const g = new THREE.Group(); const body = std("#d8a020", { roughness: 0.35, metalness: 0.1 }), blk = std("#1f1f22", { roughness: 0.6 });
  rbox(g, 0.06, 0.15, 0.06, 0.02, blk, 0, 0.0, 0);                            // grip (origin)
  rbox(g, 0.075, 0.08, 0.24, 0.03, body, 0, 0.1, 0.05);                       // motor body (points +z)
  rbox(g, 0.09, 0.05, 0.1, 0.015, blk, 0, -0.095, 0.0);                       // battery
  const chuck = cyl(g, 0.022, 0.028, 0.05, blk, 0, 0.1, 0.19, 16); chuck.rotation.x = Math.PI / 2;
  const bit = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.13, 10), new THREE.MeshPhysicalMaterial({ color: "#c8ccd2", metalness: 1, roughness: 0.25, envMap: env })); bit.rotation.x = Math.PI / 2; bit.position.set(0, 0.1, 0.28); g.add(bit);
  const tip = new THREE.Object3D(); tip.position.set(0, 0.1, 0.345); g.add(tip);
  return { g, bit, tip };
};
export const makeHacksaw = (env: THREE.Texture): Tool => {
  const g = new THREE.Group(); const fr = std("#2a6ab8", { roughness: 0.35, metalness: 0.5 });
  rbox(g, 0.04, 0.12, 0.05, 0.015, std("#1f1f22"), 0, 0, 0);                                    // handle (origin)
  rbox(g, 0.018, 0.018, 0.42, 0.006, fr, 0, 0.13, 0.2); for (const z of [0.0, 0.4]) rbox(g, 0.018, 0.14, 0.018, 0.006, fr, 0, 0.065, z);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.022, 0.4), new THREE.MeshPhysicalMaterial({ color: "#d6d9de", metalness: 1, roughness: 0.3, envMap: env })); blade.position.set(0, 0.012, 0.2); g.add(blade);
  const tip = new THREE.Object3D(); tip.position.set(0, 0.0, 0.2); g.add(tip);
  return { g, blade, tip };
};
export const makeTorch = (env: THREE.Texture): Tool => {
  const g = new THREE.Group(); const brassM = BRASS(); (brassM as THREE.MeshPhysicalMaterial).envMap = env;
  const h = cyl(g, 0.022, 0.022, 0.2, brassM, 0, 0, 0.0, 16); h.rotation.x = Math.PI / 2;
  for (const s of [-1, 1]) { const v = cyl(g, 0.012, 0.012, 0.04, std(s < 0 ? "#2a7a3a" : "#b8302a"), s * 0.03, 0.0, -0.02, 10); v.rotation.z = Math.PI / 2; }
  const neck = cyl(g, 0.009, 0.009, 0.18, brassM, 0, 0.04, 0.17, 10); neck.rotation.x = Math.PI / 2 - 0.4;
  const noz = cyl(g, 0.008, 0.012, 0.04, std("#6a4a2a", { metalness: 0.8, roughness: 0.3 }), 0, 0.075, 0.26, 10); noz.rotation.x = Math.PI / 2 - 0.4;
  const hose = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, -0.1), V(0.02, -0.15, -0.2), V(-0.05, -0.5, -0.15), V(0.0, -0.9, -0.05)]), 20, 0.012, 8), std("#2a2a2c", { roughness: 0.7 })); g.add(hose);
  const tip = new THREE.Object3D(); tip.position.set(0, 0.085, 0.285); g.add(tip);
  const flame = new THREE.Group(); flame.position.copy(tip.position); flame.rotation.x = -0.4; g.add(flame);
  const fm = (c: string, o: number) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.2, 16, 1, true), fm("#5aa8ff", 0.55)); outer.rotation.x = -Math.PI / 2; outer.position.z = 0.1; flame.add(outer);
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.08, 12, 1, true), fm("#e8f4ff", 0.9)); inner.rotation.x = -Math.PI / 2; inner.position.z = 0.04; flame.add(inner);
  const gs = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("torch", "rgba(170,210,255,0.9)", "rgba(80,140,255,0.25)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); gs.scale.set(0.22, 0.22, 1); gs.position.z = 0.06; flame.add(gs);
  return { g, tip, flame };
};
