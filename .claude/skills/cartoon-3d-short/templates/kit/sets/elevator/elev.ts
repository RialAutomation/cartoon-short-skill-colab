// Elevator Fall - the sets (all hand-built, rounded, painted textures; no scenery outlines).
//   MODERN: elevator car (brushed steel + warm wood, mirror, handrail, button panel, floor display, ceiling lights),
//           the shaft cut-away (6 braided cables, 2 guide rails, concrete walls with floor markings, counterweight),
//           the machine room on top (hoist motor + sheave, SPEED GOVERNOR with its own rope loop + trip arm),
//           the SAFETY BRAKES (clamp jaws on the car sides around the rails).
//   1945:   foggy Manhattan (period buildings with cornices + water towers) and the Empire State Building, the B-25,
//           the Art Deco car (walnut + brass, accordion gate, dial indicator, brass lever) in a brick shaft + pit.
// Saved to the kit as templates/kit/sets/elevator/.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rep, rng } from "../../common/paint";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
export const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material, x: number, y: number, z: number, shadow = true) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.max(0.002, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))), m);
  o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; p.add(o); return o;
};
export const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 24) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const plane = (p: THREE.Object3D, w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0) => {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); o.receiveShadow = true; p.add(o); return o;
};

// ------------------------------------------------------------------ painted textures
const steelTex = () => ctex("ef_steel", 512, 512, (g, r) => {
  g.fillStyle = "#b7bcc2"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { const y = r() * 512, h = 4 + r() * 14; g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "70,76,84"},${0.05 + r() * 0.06})`; g.fillRect(0, y, 512, h); }
  const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, "rgba(255,255,255,0.10)"); gr.addColorStop(0.5, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(40,50,60,0.10)"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
});
export const woodTex = (key: string, base: string, dark = "70,40,20") => ctex("ef_wood" + key, 256, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 46; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? "255,225,180" : dark},${0.08 + r() * 0.12})`; g.lineWidth = 1.5 + r() * 3; g.beginPath(); const x = r() * 256; g.moveTo(x, 0); g.bezierCurveTo(x + 10, 170, x - 10, 340, x + 5, 512); g.stroke(); }
  for (let i = 0; i < 4; i++) { g.strokeStyle = `rgba(${dark},0.25)`; g.lineWidth = 2.5; g.beginPath(); g.ellipse(r() * 256, r() * 512, 7, 18, 0, 0, 7); g.stroke(); }
});
const granite = () => ctex("ef_granite", 512, 512, (g, r) => {
  g.fillStyle = "#6f6a66"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${["230,225,215", "40,36,34", "150,120,100"][i % 3]},${0.15 + r() * 0.2})`; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 2.2, 0, 7); g.fill(); }
  g.fillStyle = "rgba(30,28,26,0.5)"; g.fillRect(0, 0, 512, 5); g.fillRect(0, 0, 5, 512);
});
const concreteTex = (key: string, base: string) => ctex("ef_conc" + key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,250" : "80,74,66"},0.07)`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 60 + r() * 120, 30 + r() * 80, r() * 3, 0, 7); g.fill(); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "60,55,50"},${0.05 + r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 2, 2 + r() * 2); }
  g.fillStyle = "rgba(90,84,76,0.35)"; for (let k = 0; k < 4; k++) g.fillRect(0, k * 128, 512, 4);   // board-form lines
  for (let i = 0; i < 6; i++) { const x = r() * 512; const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "rgba(90,80,70,0.12)"); gr.addColorStop(1, "rgba(90,80,70,0)"); g.fillStyle = gr; g.fillRect(x, 0, 6 + r() * 14, 300 + r() * 200); }
});
const brickTex = () => ctex("ef_brick", 512, 512, (g, r) => {
  g.fillStyle = "#9a6e56"; g.fillRect(0, 0, 512, 512);
  const bh = 64, bw = 160;
  for (let row = 0; row < 8; row++) for (let c = -1; c < 4; c++) {
    const x = c * bw + (row % 2) * bw / 2, y = row * bh; const v = 0.85 + r() * 0.25;
    g.fillStyle = `rgb(${Math.round(150 * v)},${Math.round(84 * v)},${Math.round(60 * v)})`; g.fillRect(x + 2, y + 2, bw - 4, bh - 4);
    g.fillStyle = "rgba(255,220,190,0.12)"; g.fillRect(x + 4, y + 4, bw - 8, 5);
  }
});
const braidTex = () => ctex("ef_braid", 64, 64, (g) => {
  g.fillStyle = "#9aa1a8"; g.fillRect(0, 0, 64, 64);
  for (let k = -2; k < 4; k++) { g.strokeStyle = "rgba(45,50,58,0.55)"; g.lineWidth = 6; g.beginPath(); g.moveTo(k * 22, 0); g.lineTo(k * 22 + 64, 64); g.stroke(); g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 4; g.beginPath(); g.moveTo(k * 22 + 9, 0); g.lineTo(k * 22 + 73, 64); g.stroke(); }
});
const hazard = () => ctex("ef_hazard", 256, 32, (g) => { g.fillStyle = "#f2c230"; g.fillRect(0, 0, 256, 32); g.fillStyle = "#2a2622"; for (let x = -32; x < 288; x += 48) { g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 24, 0); g.lineTo(x + 46, 0); g.lineTo(x + 22, 32); g.fill(); } });
const floorNum = (n: number, col = "#2a2622") => ctex("ef_fn" + n + col, 256, 128, (g) => { g.clearRect(0, 0, 256, 128); g.font = "900 104px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; g.fillText(String(n), 128, 68); });
export const glowTex = (key: string, inner: string, outer: string) => ctex("ef_glow" + key, 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, inner); gr.addColorStop(0.45, outer); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
export const puffTex = (key: string, col: string, seed = 1) => ctex("ef_puff" + key + seed, 256, 256, (g) => {
  const r = rng(seed * 7 + 3); g.clearRect(0, 0, 256, 256);
  for (let i = 0; i < 14; i++) { const x = 128 + (r() - 0.5) * 110, y = 128 + (r() - 0.5) * 90, rad = 40 + r() * 50; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = 0.5; g.fillStyle = gr; g.fillRect(0, 0, 256, 256); }
  g.globalAlpha = 1;
});

// ------------------------------------------------------------------ constants (world units; the cast stands ~1.7 tall at scale 1)
export const CAR = { w: 2.6, d: 2.1, h: 2.5 };          // modern car inside size (x, z, y); floor at the car group's y
export const SH = { x: 1.95, zb: -1.85, top: 60, pit: -3.5, floor: 3.6 };   // shaft half-width, back wall z, top, pit floor, floor height
export const RAIL_X = 1.62;
export const CABLE_X = [-0.3, -0.18, -0.06, 0.06, 0.18, 0.3];
export const SHEAVE = { z: -0.62, r: 0.62 };

// ------------------------------------------------------------------ cables (straight taut cylinders; snap = a whipping tube)
export class Cable {
  mesh: THREE.Mesh; whip: THREE.Mesh; mat: THREE.MeshStandardMaterial; r: number; private wg?: THREE.BufferGeometry;
  constructor(parent: THREE.Object3D, r = 0.032, col = "#a6adb4") {
    this.r = r;
    const t = braidTex().clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    this.mat = std(col, { map: t, metalness: 0.55, roughness: 0.38, emissive: new THREE.Color("#ffb040"), emissiveIntensity: 0 });
    this.mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10, 1, true), this.mat); this.mesh.castShadow = true; parent.add(this.mesh);
    this.whip = new THREE.Mesh(new THREE.BufferGeometry(), this.mat); this.whip.castShadow = true; parent.add(this.whip); this.whip.visible = false;
  }
  /** straight from a (bottom) to b (top) */
  taut(a: THREE.Vector3, b: THREE.Vector3) {
    const L = a.distanceTo(b); this.mesh.visible = true; this.whip.visible = false;
    this.mesh.position.copy(a).add(b).multiplyScalar(0.5); this.mesh.scale.set(1, L, 1);
    this.mesh.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
    (this.mat.map as THREE.Texture).repeat.set(1, L / 0.18);
  }
  /** snapped: the loose end hanging from a (car hitch), length L, whipping (k 0..1 = time since the snap, dir = side) */
  snapped(a: THREE.Vector3, L: number, k: number, dir: number, seed: number) {
    this.mesh.visible = false; this.whip.visible = true;
    const pts: THREE.Vector3[] = []; const n = 14, amp = 0.55 * Math.exp(-k * 2.2) + 0.05;
    for (let i = 0; i <= n; i++) {
      const u = i / n, y = u * L * (1 - 0.35 * Math.min(1, k * 1.5));
      const w = Math.sin(u * 5.5 - k * 16 + seed) * amp * u * u, w2 = Math.cos(u * 4 - k * 11 + seed * 2) * amp * 0.6 * u * u;
      pts.push(V(a.x + dir * w, a.y + y, a.z + w2));
    }
    this.wg?.dispose(); this.wg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, this.r, 8, false); this.whip.geometry = this.wg;
  }
  hide() { this.mesh.visible = false; this.whip.visible = false; }
}

// ------------------------------------------------------------------ the floor display (canvas, numbers only)
export class FloorDisplay {
  tex: THREE.CanvasTexture; private c: HTMLCanvasElement; private n = -1; mesh: THREE.Mesh;
  constructor(parent: THREE.Object3D, w = 0.5, h = 0.26) {
    this.c = document.createElement("canvas"); this.c.width = 256; this.c.height = 128;
    this.tex = new THREE.CanvasTexture(this.c); this.tex.colorSpace = THREE.SRGBColorSpace;
    const g = new THREE.Group(); parent.add(g);
    rbox(g, w + 0.06, h + 0.06, 0.04, 0.015, std("#2a2c30", { metalness: 0.5, roughness: 0.4 }), 0, 0, -0.02, false);
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: this.tex, toneMapped: false })); this.mesh.position.z = 0.002; g.add(this.mesh);
    this.mesh.userData.group = g; this.set(50);
  }
  get g() { return this.mesh.userData.group as THREE.Group; }
  set(n: number, arrow: -1 | 0 | 1 = 0) {
    const key = n * 10 + arrow; if (key === this.n) return; this.n = key;
    const g = this.c.getContext("2d")!; g.fillStyle = "#120c0a"; g.fillRect(0, 0, 256, 128);
    g.font = "900 96px Arial Black, Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = "rgba(255,90,30,0.9)"; g.shadowBlur = 10; g.fillStyle = "#ff7a2a"; g.fillText(String(n), 150, 68);
    if (arrow) { g.beginPath(); const y0 = 64, s = arrow; g.moveTo(30, y0 - 26 * s); g.lineTo(62, y0 - 26 * s); g.lineTo(46, y0 + 22 * s); g.closePath(); g.fill(); }
    g.shadowBlur = 0; this.tex.needsUpdate = true;
  }
}

// ------------------------------------------------------------------ MODERN elevator car (group origin = floor centre)
export type ModCar = { g: THREE.Group; front: THREE.Group; ceiling: THREE.Group; display: FloorDisplay; hitch: THREE.Vector3[]; jaws: { L: THREE.Group[]; R: THREE.Group[] }; govArm: THREE.Vector3; lights: THREE.PointLight[]; frame: THREE.Group; cutFront: THREE.Group };
export const makeModernCar = (env: THREE.Texture): ModCar => {
  const g = new THREE.Group(); const { w, d, h } = CAR, hw = w / 2, hd = d / 2;
  const steel = std("#c4c9cf", { map: rep(steelTex(), 1, 1), metalness: 0.65, roughness: 0.38, envMap: env, envMapIntensity: 0.6 });
  const wood = std("#a8693a", { map: rep(woodTex("mod", "#9a5f34"), 1, 1), roughness: 0.55, envMap: env, envMapIntensity: 0.25 });
  const trim = std("#d9dde2", { metalness: 0.85, roughness: 0.25, envMap: env, envMapIntensity: 0.9 });
  const darkSteel = std("#5a5f66", { metalness: 0.6, roughness: 0.45, envMap: env, envMapIntensity: 0.5 });
  // floor: granite tile with a steel border
  const fl = rbox(g, w, 0.08, d, 0.02, std("#77716b", { map: rep(granite(), 2, 1.6), roughness: 0.45, envMap: env, envMapIntensity: 0.3 }), 0, -0.04, 0); fl.castShadow = false;
  // back wall: steel lower band, wood panels, mirror above the handrail
  const back = new THREE.Group(); g.add(back);
  rbox(back, w, h, 0.06, 0.01, steel, 0, h / 2, -hd - 0.03);
  for (const x of [-0.86, 0, 0.86]) rbox(back, 0.78, 1.0, 0.03, 0.012, wood, x, 0.62, -hd + 0.015);
  const mirTex = ctex("ef_mirror", 256, 128, (c) => { const gr = c.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#efe6d6"); gr.addColorStop(0.55, "#d9cfc0"); gr.addColorStop(1, "#b89878"); c.fillStyle = gr; c.fillRect(0, 0, 256, 128);
    c.fillStyle = "rgba(255,255,255,0.35)"; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(20 + i * 60, 0); c.lineTo(60 + i * 60, 0); c.lineTo(10 + i * 60, 128); c.lineTo(-30 + i * 60, 128); c.fill(); } });
  const mirror = rbox(back, 2.2, 1.0, 0.02, 0.01, new THREE.MeshStandardMaterial({ map: mirTex, metalness: 0.3, roughness: 0.15, envMap: env, envMapIntensity: 0.25 }), 0, 1.72, -hd + 0.012, false);
  mirror.receiveShadow = false;
  rbox(back, 2.28, 1.08, 0.015, 0.008, trim, 0, 1.72, -hd + 0.004, false);
  // side walls: wood panels between steel pilasters
  for (const s of [-1, 1]) {
    const sw = new THREE.Group(); g.add(sw);
    rbox(sw, 0.06, h, d, 0.01, steel, s * (hw + 0.03), h / 2, 0);
    for (const z of [-0.5, 0.5]) { rbox(sw, 0.03, 1.55, 0.86, 0.012, wood, s * (hw - 0.015), 1.05, z); rbox(sw, 0.02, 1.63, 0.94, 0.01, trim, s * (hw - 0.004), 1.05, z); }
    // handrail (rounded brushed tube on two brackets)
    const rail = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, d - 0.4, 6, 12), trim); rail.rotation.x = Math.PI / 2; rail.position.set(s * (hw - 0.09), 0.92, 0); rail.castShadow = true; g.add(rail);
    for (const z of [-0.65, 0.65]) rbox(g, 0.08, 0.03, 0.03, 0.01, trim, s * (hw - 0.05), 0.92, z);
  }
  const brail = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, w - 0.4, 6, 12), trim); brail.rotation.z = Math.PI / 2; brail.position.set(0, 0.92, -hd + 0.09); brail.castShadow = true; g.add(brail);
  // button panel + the floor display (right side wall, near the doors)
  const panel = new THREE.Group(); panel.position.set(hw - 0.012, 0, hd - 0.32); panel.rotation.y = -Math.PI / 2; g.add(panel);
  rbox(panel, 0.34, 1.1, 0.02, 0.01, std("#2f3237", { metalness: 0.6, roughness: 0.35, envMap: env }), 0, 1.05, 0.0);
  const btnOn = std("#ffd9a0", { emissive: new THREE.Color("#ffb050"), emissiveIntensity: 1.2 }), btn = std("#c9ced4", { metalness: 0.8, roughness: 0.25, envMap: env });
  for (let r = 0; r < 7; r++) for (let c = 0; c < 2; c++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 18), r === 2 && c === 1 ? btnOn : btn); b.rotation.x = Math.PI / 2; b.position.set(-0.07 + c * 0.14, 0.72 + r * 0.1, 0.02); panel.add(b); }
  const display = new FloorDisplay(panel, 0.27, 0.15); display.g.position.set(0, 1.75, 0.02);
  // ceiling: steel frame + warm round downlights
  const ceiling = new THREE.Group(); g.add(ceiling);
  rbox(ceiling, w, 0.06, d, 0.01, std("#e9e6df", { roughness: 0.6 }), 0, h + 0.03, 0);
  const lampM = new THREE.MeshBasicMaterial({ color: "#fff1d6", toneMapped: false });
  for (const x of [-0.7, 0, 0.7]) for (const z of [-0.5, 0.5]) { const l = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), lampM); l.rotation.x = Math.PI / 2; l.position.set(x, h - 0.005, z); ceiling.add(l);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 24), trim); ring.rotation.x = Math.PI / 2; ring.position.set(x, h - 0.008, z); ceiling.add(ring); }
  const lights: THREE.PointLight[] = [];
  for (const x of [-0.6, 0.6]) { const L = new THREE.PointLight("#ffe2b8", 3.2, 7, 1.4); L.position.set(x, h - 0.25, 0); g.add(L); lights.push(L); }
  // front wall with closed doors (only when the camera is inside); the cut-away front is open
  const front = new THREE.Group(); g.add(front);
  rbox(front, 0.55, h, 0.06, 0.01, steel, -hw + 0.275, h / 2, hd + 0.03); rbox(front, 0.55, h, 0.06, 0.01, steel, hw - 0.275, h / 2, hd + 0.03);
  rbox(front, w, 0.3, 0.06, 0.01, steel, 0, h - 0.15, hd + 0.03);
  rbox(front, 0.74, h - 0.3, 0.04, 0.008, std("#cdd2d8", { map: rep(steelTex(), 0.6, 1), metalness: 0.7, roughness: 0.3, envMap: env }), -0.375, (h - 0.3) / 2, hd + 0.02);
  rbox(front, 0.74, h - 0.3, 0.04, 0.008, std("#cdd2d8", { map: rep(steelTex(), 0.6, 1), metalness: 0.7, roughness: 0.3, envMap: env }), 0.375, (h - 0.3) / 2, hd + 0.02);
  // cut-away front edge (a clean painted cross-section, shown in the shaft shots)
  const cutFront = new THREE.Group(); g.add(cutFront);
  const cutM = std("#3d4249", { roughness: 0.6 });
  rbox(cutFront, 0.08, h + 0.12, 0.08, 0.02, cutM, -hw - 0.04, h / 2, hd); rbox(cutFront, 0.08, h + 0.12, 0.08, 0.02, cutM, hw + 0.04, h / 2, hd);
  rbox(cutFront, w + 0.16, 0.12, 0.08, 0.02, cutM, 0, -0.06, hd); rbox(cutFront, w + 0.16, 0.12, 0.08, 0.02, cutM, 0, h + 0.06, hd);
  // the steel car FRAME outside: stiles, crosshead with the cable hitch, plank under the floor, guide shoes, SAFETY BRAKES
  const frame = new THREE.Group(); g.add(frame);
  const frameM = std("#3b4048", { metalness: 0.5, roughness: 0.45, envMap: env, envMapIntensity: 0.5 });
  const yellow = std("#e8b42a", { roughness: 0.5, envMap: env, envMapIntensity: 0.3 });
  for (const s of [-1, 1]) {
    rbox(frame, 0.1, h + 0.75, 0.16, 0.02, frameM, s * (hw + 0.13), (h + 0.75) / 2 - 0.3, 0);
    // guide shoes (top + bottom) reaching to the rail
    for (const y of [0.25, h + 0.3]) rbox(frame, 0.16, 0.14, 0.2, 0.03, frameM, s * (RAIL_X - 0.1), y, 0);
  }
  rbox(frame, w + 0.38, 0.2, 0.2, 0.04, frameM, 0, h + 0.45, 0);                 // crosshead
  rbox(frame, w + 0.38, 0.18, 0.24, 0.04, frameM, 0, -0.26, 0);                  // plank
  rbox(frame, 0.8, 0.1, 0.34, 0.03, yellow, 0, h + 0.6, 0);                       // hitch plate
  const hitch = CABLE_X.map((x) => V(x, h + 0.66, 0));
  for (const x of CABLE_X) { cyl(frame, 0.035, 0.035, 0.22, std("#8b9097", { metalness: 0.7, roughness: 0.3 }), x, h + 0.72, 0, 10); }
  // safety brake housings under the plank, around each rail; two jaws per side close on the rail blade
  const jaws = { L: [] as THREE.Group[], R: [] as THREE.Group[] };
  for (const s of [-1, 1]) {
    rbox(frame, 0.16, 0.34, 0.5, 0.04, yellow, s * (RAIL_X - 0.2), -0.3, 0);
    for (const k of [-1, 1]) { const j = new THREE.Group(); j.position.set(s * (RAIL_X + 0.02), -0.3, k * 0.1); frame.add(j);
      rbox(j, 0.2, 0.3, 0.08, 0.02, std("#c9d0d6", { metalness: 0.8, roughness: 0.25, envMap: env }), 0, 0, 0);
      for (let tt = 0; tt < 3; tt++) rbox(j, 0.15, 0.02, 0.01, 0.004, std("#50565c", { metalness: 0.6 }), 0, -0.08 + tt * 0.08, -k * 0.035, false);
      (s < 0 ? jaws.L : jaws.R).push(j); }
  }
  const govArm = V(RAIL_X - 0.22, h + 0.2, 0.9);
  rbox(frame, 0.12, 0.08, 0.5, 0.02, yellow, govArm.x, govArm.y, 0.68);              // governor rope linkage arm
  // exterior skin of the car (steel, behind/side), so from the shaft the car reads as a solid box
  const skin = std("#8f969e", { metalness: 0.5, roughness: 0.4, envMap: env, envMapIntensity: 0.4 });
  rbox(g, 0.02, h, d, 0.005, skin, -hw - 0.07, h / 2, 0); rbox(g, 0.02, h, d, 0.005, skin, hw + 0.07, h / 2, 0);
  rbox(g, w + 0.14, 0.04, d, 0.01, skin, 0, h + 0.1, 0);
  return { g, front, ceiling, display, hitch, jaws, govArm, lights, frame, cutFront };
};

// ------------------------------------------------------------------ MODERN shaft (cut-away front), counterweight, machine room
export type Shaft = { g: THREE.Group; cw: THREE.Group; sheave: THREE.Group; gov: THREE.Group; govArm: THREE.Group; flyL: THREE.Object3D; flyR: THREE.Object3D; govRope: { up: THREE.Mesh; down: THREE.Mesh }; mroom: THREE.Group; sparks?: THREE.Points };
export const makeShaft = (env: THREE.Texture, old = false): Shaft => {
  const g = new THREE.Group(); const H = SH.top - SH.pit;
  const wallTex = old ? brickTex() : concreteTex("shaft", "#c2bcb2");
  const wallM = (rx: number, ry: number) => std(old ? "#c49a7c" : "#c8c2b8", { map: rep(wallTex, rx, ry), roughness: 0.9 });
  plane(g, 2 * SH.x, H, wallM(2 * SH.x / 2.4, H / 2.4), 0, SH.pit + H / 2, SH.zb);
  for (const s of [-1, 1]) plane(g, -SH.zb + 1.05, H, wallM((-SH.zb + 1.05) / 2.4, H / 2.4), s * SH.x, SH.pit + H / 2, (SH.zb + 1.05) / 2, -s * Math.PI / 2);
  // pit floor
  plane(g, 2 * SH.x, -SH.zb + 1.05, std("#8d877e", { map: rep(concreteTex("pit", "#9a948a"), 2, 2), roughness: 0.95 }), 0, SH.pit, (SH.zb + 1.05) / 2, 0, -Math.PI / 2);
  // cut-away edges: a thick painted section along the open front (reads as a diagram cut)
  const cutM = std(old ? "#8a6a52" : "#9a948b", { roughness: 0.9 });
  for (const s of [-1, 1]) rbox(g, 0.3, H, 0.12, 0.03, cutM, s * (SH.x + 0.15), SH.pit + H / 2, 1.05, false);
  // building cross-section either side of the cut-away (floor slabs every floor, walls between), fills wide frames
  const secTex = ctex("ef_sec" + (old ? "o" : "m"), 256, 256, (c, r) => { c.fillStyle = old ? "#b8967a" : "#cfc8bc"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,255" : "70,60,50"},0.06)`; c.fillRect(r() * 256, r() * 256, 4, 4); }
    c.fillStyle = old ? "#6e5a4a" : "#8a847a"; c.fillRect(0, 226, 256, 30); c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(0, 226, 256, 4); });
  for (const s of [-1, 1]) { const m = std("#ffffff", { map: rep(secTex, 2, H / SH.floor), roughness: 0.95 }); m.map!.offset.set(0, (SH.pit + 1.0 - 0.45) / SH.floor);
    plane(g, 12, H, m, s * (SH.x + 0.3 + 6), SH.pit + H / 2, 1.08); }
  // guide rails: T-section blade + flange on each side wall, brackets every 2.4
  const railM = std("#9ea6ae", { metalness: 0.85, roughness: 0.28, envMap: env, envMapIntensity: 0.8 });
  for (const s of [-1, 1]) {
    rbox(g, 0.13, H, 0.035, 0.01, railM, s * (RAIL_X + 0.06), SH.pit + H / 2, 0, false);
    rbox(g, 0.035, H, 0.16, 0.01, railM, s * (RAIL_X + 0.1), SH.pit + H / 2, 0, false);
    for (let y = SH.pit + 1; y < SH.top; y += 2.4) rbox(g, SH.x - RAIL_X - 0.1, 0.1, 0.3, 0.02, std(old ? "#4a4440" : "#5d636a", { metalness: 0.5 }), s * (RAIL_X + 0.12 + (SH.x - RAIL_X - 0.1) / 2), y, 0, false);
  }
  // floor markings on the back wall: hazard sill stripe + stencilled floor number at every floor; cage work lamps
  const lampM = new THREE.MeshBasicMaterial({ color: "#ffe6b0", toneMapped: false }), cageM = std("#3a3a3a", { metalness: 0.4 });
  for (let i = 0; SH.pit + 1.0 + i * SH.floor < SH.top - 1; i++) {
    const y = SH.pit + 1.0 + i * SH.floor, n = (old ? 2 : 31) + i;
    const st = plane(g, 2 * SH.x - 0.4, 0.14, new THREE.MeshStandardMaterial({ map: rep(hazard(), 2.5, 1), roughness: 0.8, color: old ? "#d8c8a0" : "#ffffff" }), 0, y, SH.zb + 0.012); st.receiveShadow = false;
    const num = plane(g, 0.7, 0.35, new THREE.MeshStandardMaterial({ map: floorNum(n, old ? "#f2e6c8" : "#2a2622"), transparent: true, roughness: 0.9 }), -0.95, y + 0.55, SH.zb + 0.014);
    num.receiveShadow = false;
    if (i % 2 === 0) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), lampM); l.position.set(0.95, y + 1.6, SH.zb + 0.1); g.add(l); const c = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 4, 12), cageM); c.position.copy(l.position); g.add(c); }
  }
  // counterweight behind the car (moves opposite); its ropes go up to the sheave's back
  const cw = new THREE.Group(); g.add(cw);
  rbox(cw, 1.3, 2.2, 0.24, 0.03, std(old ? "#5a524a" : "#6b7078", { metalness: 0.4, roughness: 0.55 }), 0, 1.1, -1.5);
  for (let k = 0; k < 8; k++) rbox(cw, 1.24, 0.02, 0.25, 0.005, std("#2f3237"), 0, 0.25 + k * 0.25, -1.5, false);
  // pit buffers
  for (const x of [-0.6, 0.6]) { cyl(g, 0.16, 0.2, 0.9, std("#c8a030", { roughness: 0.5 }), x, SH.pit + 0.45, -0.1).userData.buffer = 1; cyl(g, 0.22, 0.22, 0.06, std("#2a2a2a"), x, SH.pit + 0.93, -0.1).userData.buffer = 1; }
  // ---------------- machine room on top (floor slab with the rope holes, back wall with a window, cut-away front)
  const mroom = new THREE.Group(); mroom.position.y = SH.top; g.add(mroom);
  const slab = std("#9b968e", { map: rep(concreteTex("slab", "#a49e94"), 3, 2), roughness: 0.9 });
  rbox(mroom, 8, 0.3, 4.2, 0.03, slab, 0, -0.15, -0.6);
  plane(mroom, 8, 3.6, std("#d9d2c4", { map: rep(concreteTex("mr", "#ddd6c8"), 4, 2), roughness: 0.9 }), 0, 1.8, -2.7);
  for (const s of [-1, 1]) plane(mroom, 4.2, 3.6, std("#d9d2c4", { map: rep(concreteTex("mr", "#ddd6c8"), 2, 2), roughness: 0.9 }), s * 4, 1.8, -0.6, -s * Math.PI / 2);
  rbox(mroom, 8, 0.6, 0.02, 0.005, std("#7b8f86", { roughness: 0.8 }), 0, 0.3, -2.68, false);    // painted dado
  const win = new THREE.Group(); win.position.set(-2.4, 1.9, -2.69); mroom.add(win);
  plane(win, 1.6, 1.2, new THREE.MeshBasicMaterial({ color: "#cfe0ee" }), 0, 0, 0.005);
  rbox(win, 1.72, 0.08, 0.08, 0.02, std("#6a7078"), 0, 0.64, 0.02); rbox(win, 1.72, 0.08, 0.08, 0.02, std("#6a7078"), 0, -0.64, 0.02);
  rbox(win, 0.08, 1.3, 0.08, 0.02, std("#6a7078"), -0.82, 0, 0.02); rbox(win, 0.08, 1.3, 0.08, 0.02, std("#6a7078"), 0.82, 0, 0.02); rbox(win, 0.05, 1.2, 0.05, 0.01, std("#6a7078"), 0, 0, 0.03);
  rbox(mroom, 0.3, 3.6, 0.12, 0.03, cutM, -4.1, 1.8, 1.5, false); rbox(mroom, 0.3, 3.6, 0.12, 0.03, cutM, 4.1, 1.8, 1.5, false);
  plane(mroom, 8, 4.2, std("#e8e2d6", { roughness: 0.9 }), 0, 3.6, -0.6, 0, Math.PI / 2);
  const mrLampM = new THREE.MeshBasicMaterial({ color: "#fff2d8", toneMapped: false });
  for (const x of [-2, 2]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 1.0, 4, 10), mrLampM); l.rotation.z = Math.PI / 2; l.position.set(x, 3.5, -0.4); mroom.add(l); const L = new THREE.PointLight("#ffe8c8", 4, 9, 1.4); L.position.set(x, 3.2, 0.2); mroom.add(L); }
  // hoist machine: motor (rounded green-grey drum) + gearbox + the big grooved SHEAVE over the shaft
  const paint = std(old ? "#3e4a3e" : "#4f7a6a", { metalness: 0.35, roughness: 0.45, envMap: env, envMapIntensity: 0.5 });
  rbox(mroom, 3.4, 0.35, 1.8, 0.05, std("#585d63", { metalness: 0.4, roughness: 0.6 }), -0.4, 0.18, -0.9);      // bedplate
  const motor = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 1.1, 8, 24), paint); motor.rotation.z = Math.PI / 2; motor.position.set(-1.7, 0.95, -0.7); motor.castShadow = true; mroom.add(motor);
  for (let k = 0; k < 7; k++) { const fin = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.02, 6, 28), std("#3d5c50", { metalness: 0.3 })); fin.rotation.y = Math.PI / 2; fin.position.set(-2.15 + k * 0.15, 0.95, -0.7); mroom.add(fin); }
  rbox(mroom, 0.8, 0.9, 0.9, 0.08, paint, -0.75, 0.8, -0.7);
  const sheave = new THREE.Group(); sheave.position.set(0, 0.95 + 0.0, SHEAVE.z); mroom.add(sheave);
  const shM = std("#7a8088", { metalness: 0.75, roughness: 0.3, envMap: env }), shD = std("#4a4f56", { metalness: 0.6, roughness: 0.35 });
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(SHEAVE.r, SHEAVE.r, 0.8, 40), shM); wheel.rotation.z = Math.PI / 2; wheel.castShadow = true; sheave.add(wheel);
  for (let k = 0; k < 7; k++) { const gr = new THREE.Mesh(new THREE.TorusGeometry(SHEAVE.r + 0.005, 0.022, 6, 40), shD); gr.rotation.y = Math.PI / 2; gr.position.x = CABLE_X[0] - 0.06 + k * 0.12; sheave.add(gr); }
  for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.08, SHEAVE.r * 1.7), shD); sp.rotation.x = (k * Math.PI) / 6; sheave.add(sp); }
  cyl(sheave, 0.12, 0.12, 1.2, shD, 0, 0, 0).rotation.z = Math.PI / 2;
  for (const x of [-0.6, 0.6]) rbox(mroom, 0.16, 0.95, 0.5, 0.03, paint, x, 0.48, SHEAVE.z);
  // ---------------- SPEED GOVERNOR: red wheel with spokes, two flyweights, a trip arm with a rope grip, its own rope loop
  const gov = new THREE.Group(); gov.position.set(RAIL_X - 0.22, 0.75, 0.6); mroom.add(gov);
  const red = std("#c8362c", { roughness: 0.45, envMap: env, envMapIntensity: 0.4 });
  rbox(mroom, 0.5, 0.42, 0.9, 0.04, std("#585d63", { metalness: 0.4 }), gov.position.x, 0.21, 0.6);      // stand
  const gw = new THREE.Group(); gov.add(gw);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 10, 36), red); rim.rotation.y = Math.PI / 2; rim.castShadow = true; gw.add(rim);
  for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.05), red); sp.rotation.x = (k * Math.PI) / 4; gw.add(sp); }
  cyl(gw, 0.07, 0.07, 0.16, std("#2f3237", { metalness: 0.6 }), 0, 0, 0).rotation.z = Math.PI / 2;
  const flyL = new THREE.Group(), flyR = new THREE.Group(); for (const [f, s] of [[flyL, 1], [flyR, -1]] as [THREE.Group, number][]) { gw.add(f); f.position.set(0.09, 0, 0); rbox(f, 0.06, 0.08, 0.2, 0.02, std("#f2a020", { roughness: 0.4 }), 0, s * 0.1, 0.08 * s); }
  const govArm = new THREE.Group(); govArm.position.set(0.12, 0.25, -0.25); gov.add(govArm);
  rbox(govArm, 0.06, 0.06, 0.42, 0.02, std("#f2c230", { roughness: 0.4 }), 0, 0, 0.18);
  rbox(govArm, 0.12, 0.12, 0.1, 0.03, std("#2f3237", { metalness: 0.5 }), 0, -0.03, 0.4);
  rbox(gov, 0.22, 0.18, 0.18, 0.03, std("#2f3237", { metalness: 0.5 }), 0.12, 0.3, -0.3);   // switch box
  const ropeM = std("#9aa1a8", { map: rep(braidTex(), 1, 40), metalness: 0.55, roughness: 0.4 });
  const up = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), ropeM), down = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1, 8), ropeM);
  g.add(up); g.add(down);
  // pit tension sheave for the governor rope
  const ts = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.04, 8, 28), red); ts.rotation.y = Math.PI / 2; ts.position.set(RAIL_X - 0.22, SH.pit + 0.6, 0.6); g.add(ts);
  return { g, cw, sheave, gov: gw, govArm, flyL, flyR, govRope: { up, down }, mroom };
};

// ------------------------------------------------------------------ the 1945 Art Deco car (walnut + brass, accordion gate, dial)
export type DecoCar = { g: THREE.Group; gate: THREE.Group; setGate: (k: number) => void; needle: THREE.Object3D; lever: THREE.Object3D; hitch: THREE.Vector3[]; cutFront: THREE.Group; front: THREE.Group; dial: THREE.Group; crumple: (k: number) => void; inner: THREE.Group };
export const makeDecoCar = (env: THREE.Texture): DecoCar => {
  const g = new THREE.Group(); const inner = new THREE.Group(); g.add(inner);
  const w = 2.3, d = 1.9, h = 2.45, hw = w / 2, hd = d / 2;
  const walnut = std("#7a4424", { map: rep(woodTex("walnut", "#6e3c1e", "40,20,10"), 1, 1), roughness: 0.45, envMap: env, envMapIntensity: 0.35 });
  const brass = std("#d4a64a", { metalness: 0.9, roughness: 0.25, envMap: env, envMapIntensity: 1.0 });
  const cream = std("#efe2c4", { roughness: 0.7 });
  rbox(inner, w, 0.08, d, 0.02, std("#8a2a22", { roughness: 0.85 }), 0, -0.04, 0);                       // red carpet floor
  rbox(inner, w - 0.3, 0.01, d - 0.3, 0.004, std("#b8862e", { roughness: 0.8 }), 0, 0.005, 0, false);     // carpet border
  rbox(inner, w - 0.4, 0.012, d - 0.4, 0.004, std("#8a2a22", { roughness: 0.85 }), 0, 0.008, 0, false);
  rbox(inner, w, h, 0.06, 0.01, walnut, 0, h / 2, -hd - 0.03);
  for (const s of [-1, 1]) rbox(inner, 0.06, h, d, 0.01, walnut, s * (hw + 0.03), h / 2, 0);
  // Art Deco brass inlays: chevrons + vertical lines on the back wall, brass rails all round
  for (const x of [-0.75, 0, 0.75]) { rbox(inner, 0.04, 1.6, 0.012, 0.005, brass, x, 1.25, -hd + 0.01, false);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.TorusGeometry(0.14 + k * 0.05, 0.012, 4, 3, Math.PI), brass); c.rotation.z = Math.PI; c.position.set(x, 2.15 - k * 0.03, -hd + 0.012); c.scale.set(1, 0.5, 1); inner.add(c); } }
  const railB = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, w - 0.4, 6, 12), brass); railB.rotation.z = Math.PI / 2; railB.position.set(0, 0.95, -hd + 0.1); inner.add(railB);
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, d - 0.4, 6, 12), brass); r.rotation.x = Math.PI / 2; r.position.set(s * (hw - 0.1), 0.95, 0); inner.add(r); }
  // ceiling: cream with a stepped brass-and-glass deco fixture (warm glow)
  rbox(inner, w, 0.06, d, 0.01, cream, 0, h + 0.03, 0);
  rbox(inner, 0.9, 0.06, 0.6, 0.02, brass, 0, h - 0.03, 0);
  const glow = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.4), new THREE.MeshBasicMaterial({ color: "#ffe2a8", toneMapped: false })); glow.position.set(0, h - 0.075, 0); inner.add(glow);
  const L = new THREE.PointLight("#ffd8a0", 3.4, 6, 1.4); L.position.set(0, h - 0.3, 0.2); inner.add(L);
  // the dial indicator (semicircle with floor numbers, a needle) above the gate inside, facing in (-z)
  const dial = new THREE.Group(); dial.position.set(0, 2.12, hd - 0.04); dial.rotation.y = Math.PI; inner.add(dial);
  const dialTex = ctex("ef_dial", 512, 288, (c) => {
    c.fillStyle = "#f4ead0"; c.beginPath(); c.arc(256, 260, 240, Math.PI, 0); c.fill(); c.strokeStyle = "#b8862e"; c.lineWidth = 14; c.stroke();
    c.font = "800 30px Georgia, serif"; c.fillStyle = "#3a2a1a"; c.textAlign = "center"; c.textBaseline = "middle";
    const labels = ["1", "10", "20", "30", "40", "50", "60", "70", "80"]; labels.forEach((s, i) => { const a = Math.PI + (i / (labels.length - 1)) * Math.PI; c.fillText(s, 256 + Math.cos(a) * 190, 255 + Math.sin(a) * 190);
      c.strokeStyle = "#3a2a1a"; c.lineWidth = 4; c.beginPath(); c.moveTo(256 + Math.cos(a) * 222, 260 + Math.sin(a) * 222); c.lineTo(256 + Math.cos(a) * 236, 260 + Math.sin(a) * 236); c.stroke(); });
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.35), new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.6, transparent: true })); face.position.set(0, 0.14, 0.012); dial.add(face);
  rbox(dial, 0.7, 0.44, 0.03, 0.02, brass, 0, 0.14, -0.005);
  const needle = new THREE.Group(); needle.position.set(0, -0.01, 0.025); dial.add(needle);
  const nd = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.008), std("#2a1a10")); nd.position.y = 0.12; needle.add(nd);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 16), brass); hub.rotation.x = Math.PI / 2; needle.add(hub);
  // the brass control lever (operator's controller) on the front-left wall
  const ctl = new THREE.Group(); ctl.position.set(-hw + 0.12, 1.1, hd - 0.35); inner.add(ctl);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 24), brass); drum.rotation.z = Math.PI / 2; ctl.add(drum);
  const lever = new THREE.Group(); ctl.add(lever); const lv = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.26, 10), brass); lv.position.y = 0.13; lever.add(lv);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), std("#2a1a10", { roughness: 0.3 })); knob.position.y = 0.27; lever.add(knob); lever.rotation.x = 0.4;
  // the accordion gate across the front (brass lattice, thick bars); k = 0 closed .. 1 folded open to the left
  const front = new THREE.Group(); inner.add(front);
  const gate = new THREE.Group(); gate.position.set(0, 0, hd + 0.04); front.add(gate);
  const bars: THREE.Object3D[] = [];
  for (let i = 0; i < 9; i++) { const b = new THREE.Group(); gate.add(b); rbox(b, 0.04, 2.1, 0.03, 0.01, brass, 0, 1.08, 0, false); bars.push(b); }
  const diags: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) for (let r = 0; r < 4; r++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.55, 0.02), brass); m.userData = { i, s, r }; gate.add(m); diags.push(m); }
  const setGate = (k: number) => {
    const x0 = -hw + 0.05, x1 = hw - 0.05, span = (x1 - x0) * (1 - 0.82 * k), dx = span / 8;
    bars.forEach((b, i) => b.position.set(x0 + i * dx, 0, 0));
    diags.forEach((m) => { const { i, s, r } = m.userData as { i: number; s: number; r: number }; const ang = Math.atan2(dx, 0.5); m.position.set(x0 + (i + 0.5) * dx, 0.32 + r * 0.5, 0.012 * s); m.rotation.z = s * ang; m.scale.y = Math.hypot(dx, 0.5) / 0.55; });
  };
  setGate(0);
  for (const s of [-1, 1]) rbox(front, 0.3, h, 0.06, 0.01, walnut, s * (hw - 0.15), h / 2, hd + 0.0);
  rbox(front, w, 0.32, 0.06, 0.01, walnut, 0, h - 0.16, hd);
  const cutFront = new THREE.Group(); g.add(cutFront);
  const cutM = std("#4a3424", { roughness: 0.6 });
  rbox(cutFront, 0.08, h + 0.12, 0.08, 0.02, cutM, -hw - 0.04, h / 2, hd + 0.06); rbox(cutFront, 0.08, h + 0.12, 0.08, 0.02, cutM, hw + 0.04, h / 2, hd + 0.06);
  // outside: frame + crosshead + hitch (darker iron)
  const iron = std("#3a3632", { metalness: 0.5, roughness: 0.5, envMap: env, envMapIntensity: 0.4 });
  for (const s of [-1, 1]) { rbox(g, 0.1, h + 0.7, 0.16, 0.02, iron, s * (hw + 0.13), (h + 0.7) / 2 - 0.25, 0); for (const y of [-0.2, h + 0.3]) rbox(g, 0.2, 0.14, 0.2, 0.03, iron, s * (RAIL_X - 0.12), y, 0); }
  rbox(g, w + 0.38, 0.2, 0.2, 0.04, iron, 0, h + 0.42, 0); rbox(g, w + 0.38, 0.18, 0.24, 0.04, iron, 0, -0.24, 0);
  rbox(g, 0.8, 0.1, 0.3, 0.03, brass, 0, h + 0.58, 0);
  const hitch = CABLE_X.map((x) => V(x, h + 0.64, 0));
  const skin = std("#5e4630", { roughness: 0.6 });
  rbox(g, 0.02, h, d, 0.005, skin, -hw - 0.07, h / 2, 0); rbox(g, 0.02, h, d, 0.005, skin, hw + 0.07, h / 2, 0); rbox(g, w + 0.14, 0.04, d, 0.01, skin, 0, h + 0.1, 0);
  const crumple = (k: number) => { g.scale.set(1 + 0.04 * k, 1 - 0.16 * k, 1 + 0.03 * k); g.rotation.z = -0.05 * k; g.rotation.x = 0.03 * k; };
  return { g, gate, setGate, needle, lever, hitch, cutFront, front, dial, crumple, inner };
};

// ------------------------------------------------------------------ 1945: the Empire State Building (real size, metres)
const esbTex = () => ctex("ef_esb", 512, 1024, (g, r) => {
  g.fillStyle = "#cfc4ae"; g.fillRect(0, 0, 512, 1024);
  for (let c = 0; c < 8; c++) { const x = 18 + c * 62; g.fillStyle = "#7a808a"; g.fillRect(x, 0, 30, 1024); g.fillStyle = "rgba(255,240,210,0.18)"; g.fillRect(x + 2, 0, 4, 1024);
    for (let y = 0; y < 1024; y += 64) { g.fillStyle = "#8a8e92"; g.fillRect(x, y + 40, 30, 14); g.fillStyle = r() > 0.85 ? "rgba(255,210,140,0.55)" : "rgba(160,190,210,0.25)"; g.fillRect(x + 4, y + 4, 22, 32); } }
  for (let i = 0; i < 30; i++) { g.fillStyle = "rgba(120,100,80,0.08)"; g.fillRect(r() * 512, r() * 1024, 40 + r() * 100, 4 + r() * 10); }
});
export const makeESB = (env: THREE.Texture) => {
  const g = new THREE.Group();
  const lime = std("#d6cab2", { roughness: 0.85, envMap: env, envMapIntensity: 0.2 });
  const tower = (w: number, d: number, y0: number, y1: number, rep2 = 1) => {
    const t = esbTex(); const ms = [w, w, 0, 0, d, d].map((ww, i) => i === 2 || i === 3 ? lime : std("#ffffff", { map: rep(t, ww / 30, (y1 - y0) / 60 * rep2), roughness: 0.85 }));
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, y1 - y0, d, 2, 0.8), ms); m.position.y = (y0 + y1) / 2; m.castShadow = m.receiveShadow = true; g.add(m);
    rbox(g, w + 1.2, 1.4, d + 1.2, 0.4, lime, 0, y1, 0);                                 // setback coping
    return m;
  };
  tower(130, 58, 0, 25); tower(70, 46, 25, 82);
  tower(56, 38, 82, 262);
  for (const s of [-1, 1]) tower(10, 30, 82, 245).position.x = s * 30;                     // the side wings (stepped)
  tower(46, 32, 262, 282); tower(38, 26, 282, 300); tower(30, 22, 300, 316);
  // observation deck + mooring mast with fins + spire
  cyl(g, 10, 11, 8, lime, 0, 320, 0, 32);
  const mast = cyl(g, 7, 9, 36, std("#c9c0aa", { roughness: 0.6, metalness: 0.3, envMap: env }), 0, 342, 0, 32);
  for (let k = 0; k < 8; k++) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.2, 30, 4), lime); const a = (k / 8) * Math.PI * 2; f.position.set(Math.cos(a) * 8.5, 340, Math.sin(a) * 8.5); f.rotation.y = -a; g.add(f); }
  cyl(g, 5, 7, 6, lime, 0, 363, 0, 24); cyl(g, 1.2, 4, 18, std("#b8b0a0", { metalness: 0.5, roughness: 0.4 }), 0, 375, 0, 16); cyl(g, 0.2, 1.0, 22, std("#8a8a8a", { metalness: 0.6 }), 0, 395, 0, 10);
  void mast;
  return g;
};
// period buildings: brick / stone with window rows, cornices, stepped tops on tall ones, wooden WATER TOWERS on roofs
const bldTex = (key: string, base: string, win: string) => ctex("ef_bld" + key, 256, 256, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,240,220" : "60,40,30"},0.06)`; g.fillRect(r() * 256, r() * 256, 6, 3); }
  for (let row = 0; row < 4; row++) for (let c = 0; c < 4; c++) { const x = 18 + c * 60, y = 16 + row * 64; g.fillStyle = "rgba(255,245,225,0.5)"; g.fillRect(x - 3, y + 38, 32, 5); g.globalAlpha = 0.55; g.fillStyle = win; g.fillRect(x, y, 26, 38); g.globalAlpha = 1; g.fillStyle = r() > 0.8 ? "rgba(255,210,140,0.45)" : "rgba(170,190,205,0.25)"; g.fillRect(x + 3, y + 3, 9, 32); g.fillRect(x + 14, y + 3, 9, 32); }
});
export const makeWaterTower = (g: THREE.Object3D, x: number, y: number, z: number, s = 1) => {
  const wood = std("#7a5636", { map: rep(woodTex("wt", "#7a5636"), 2, 1), roughness: 0.9 });
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cyl(g, 0.15 * s, 0.15 * s, 3 * s, std("#3a3530"), x + a * 1.3 * s, y + 1.5 * s, z + b * 1.3 * s, 6);
  cyl(g, 1.9 * s, 2.0 * s, 3.4 * s, wood, x, y + 4.7 * s, z, 20);
  for (let k = 0; k < 3; k++) cyl(g, 2.02 * s, 2.02 * s, 0.12 * s, std("#2f2c2a", { metalness: 0.5 }), x, y + (3.4 + k * 1.2) * s, z, 20);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(2.2 * s, 1.6 * s, 20), std("#5a4a3a", { roughness: 0.9 })); cone.position.set(x, y + 7.2 * s, z); cone.castShadow = true; g.add(cone);
};
export const makeCity = (env: THREE.Texture) => {
  const g = new THREE.Group(); const r = rng(1945);
  const cols: [string, string][] = [["#a8664a", "#3a3634"], ["#c49a72", "#3a3634"], ["#cfc0a2", "#4a4642"], ["#8e5a44", "#2e2a28"], ["#b9a88a", "#3e3a36"]];
  const texs = cols.map(([b, w], i) => bldTex("c" + i, b, w));
  // streets: a grid of 80 x 40 m blocks (avenues run along z); asphalt + sidewalks
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), std("#6e6a64", { roughness: 0.95 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  for (let bx = -10; bx <= 10; bx++) for (let bz = -14; bz <= 14; bz++) {
    const cx = bx * 100, cz = bz * 56; if (Math.abs(bx) <= 0 && Math.abs(bz) <= 1) continue;   // the ESB block
    rbox(g, 84, 0.3, 42, 0.1, std("#a49c90", { roughness: 0.95 }), cx, 0.15, cz, false);
    const n = 3 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) {
      const bw = 84 / n - 2, x = cx - 42 + (k + 0.5) * (84 / n), dist = Math.hypot(cx, cz);
      let hgt = 18 + r() * 40; if (r() < 0.18) hgt += 40 + r() * 90; if (dist < 150) hgt = Math.min(hgt, 70);
      const ti = Math.floor(r() * texs.length), m = std("#ffffff", { map: rep(texs[ti], bw / 14, hgt / 14), roughness: 0.9 });
      const top = std(cols[ti][0], { roughness: 0.9 });
      const b = new THREE.Mesh(new RoundedBoxGeometry(bw, hgt, 36, 1, 0.4), [m, m, top, top, m, m]); b.position.set(x, hgt / 2, cz); b.castShadow = b.receiveShadow = true; g.add(b);
      rbox(g, bw + 1.2, 1.0, 37.2, 0.3, std("#d8ccb4", { roughness: 0.8 }), x, hgt + 0.2, cz, false);                     // cornice
      if (hgt > 70) { const h2 = hgt * (0.18 + r() * 0.2); const b2 = new THREE.Mesh(new RoundedBoxGeometry(bw * 0.7, h2, 26, 1, 0.4), [m, m, top, top, m, m]); b2.position.set(x, hgt + h2 / 2, cz); b2.castShadow = true; g.add(b2); rbox(g, bw * 0.7 + 1, 0.8, 27, 0.3, std("#d8ccb4"), x, hgt + h2 + 0.1, cz, false); }
      else if (r() < 0.7) makeWaterTower(g, x + (r() - 0.5) * bw * 0.5, hgt + 0.7, cz + (r() - 0.5) * 16, 1 + r() * 0.4);
    }
  }
  return g;
};

// ------------------------------------------------------------------ the B-25 (rounded, olive drab over grey, no markings); nose +z
export const makeB25 = (env: THREE.Texture) => {
  const g = new THREE.Group(); const props: THREE.Object3D[] = [];
  const od = std("#5e6440", { roughness: 0.55, metalness: 0.15, envMap: env, envMapIntensity: 0.4 }), grey = std("#9a9c98", { roughness: 0.55, metalness: 0.15, envMap: env, envMapIntensity: 0.4 });
  const glass = std("#bcd4e0", { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, envMap: env, envMapIntensity: 1.2 });
  const frameM = std("#4a5034", { roughness: 0.5 });
  // fuselage: lathe profile along z
  const prof: THREE.Vector2[] = []; const L = 16;
  for (let i = 0; i <= 24; i++) { const u = i / 24, z = -L / 2 + u * L; const rr = u < 0.12 ? 0.75 * Math.sqrt(u / 0.12) : u > 0.7 ? 1.05 - 0.7 * ((u - 0.7) / 0.3) ** 1.3 : 1.05 - 0.3 * Math.max(0, (0.25 - u) / 0.13); prof.push(new THREE.Vector2(Math.max(0.05, rr * (u < 0.12 ? 1 : 1)), z)); }
  const fus = new THREE.Mesh(new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x, p.y)), 28), od); fus.rotation.x = Math.PI / 2; fus.scale.set(1, 1, 1); fus.castShadow = true; g.add(fus);
  fus.rotation.set(-Math.PI / 2, 0, 0);   // lathe y -> z
  const belly = new THREE.Mesh(new THREE.LatheGeometry(prof, 28, Math.PI * 0.62, Math.PI * 0.76), grey); belly.rotation.set(-Math.PI / 2, 0, 0); belly.scale.setScalar(1.01); g.add(belly);
  // glass nose + cockpit canopy with frames
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.78, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), glass); nose.rotation.x = Math.PI / 2; nose.position.z = L / 2 - 0.2; nose.scale.set(1, 1, 1.4); g.add(nose);
  for (let k = 0; k < 4; k++) { const fr = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.03, 4, 20, Math.PI), frameM); fr.position.z = L / 2 - 0.2; fr.rotation.z = (k * Math.PI) / 4; fr.rotation.y = Math.PI / 2; fr.scale.set(1.4, 1, 1); g.add(fr); }
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.7, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass); canopy.position.set(0, 0.85, 4.2); canopy.scale.set(1, 0.6, 1.8); g.add(canopy);
  // wings (slight gull), engines, props
  const wingShape = new THREE.Shape(); wingShape.moveTo(0, -1.9); wingShape.lineTo(10.3, -0.9); wingShape.quadraticCurveTo(10.6, -0.3, 10.2, 0.3); wingShape.lineTo(0, 1.6); wingShape.lineTo(0, -1.9);
  const wgeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.32, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.12, bevelSegments: 3 });
  for (const s of [-1, 1]) { const wm = new THREE.Mesh(wgeo, od); wm.rotation.set(Math.PI / 2, 0, 0); wm.scale.set(s, 1, 1); wm.position.set(0, 0.0, 1.6); wm.rotation.z = s * 0.04; wm.castShadow = true; g.add(wm);
    const nac = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 3.6, 8, 20), od); nac.rotation.x = Math.PI / 2; nac.position.set(s * 3.5, 0.0, 2.2); nac.castShadow = true; g.add(nac);
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.68, 0.7, 24), std("#4c5236", { roughness: 0.5 })); cowl.rotation.x = Math.PI / 2; cowl.position.set(s * 3.5, 0, 4.1); g.add(cowl);
    const spin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.6, 16), std("#3a3a36", { metalness: 0.4 })); spin.rotation.x = Math.PI / 2; spin.position.set(s * 3.5, 0, 4.75); g.add(spin);
    const prop = new THREE.Group(); prop.position.set(s * 3.5, 0, 4.6); g.add(prop); props.push(prop);
    for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new RoundedBoxGeometry(0.22, 1.7, 0.06, 2, 0.03), std("#26262a", { roughness: 0.5 })); b.position.y = 0.85; const h = new THREE.Group(); h.rotation.z = (k * Math.PI * 2) / 3; h.add(b); prop.add(h); }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.75, 32), new THREE.MeshBasicMaterial({ color: "#d8d4c8", transparent: true, opacity: 0.12, depthWrite: false })); disc.position.set(s * 3.5, 0, 4.62); g.add(disc);
  }
  // tail: horizontal stabiliser with the TWIN oval fins at its tips
  const st = new THREE.Mesh(new RoundedBoxGeometry(7.0, 0.2, 1.6, 2, 0.08), od); st.position.set(0, 0.3, -L / 2 + 0.8); st.castShadow = true; g.add(st);
  for (const s of [-1, 1]) { const fin = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), od); fin.scale.set(0.12, 1.25, 0.95); fin.position.set(s * 3.5, 0.75, -L / 2 + 0.8); fin.castShadow = true; g.add(fin); }
  return { g, props };
};
