// Lawnchair Larry sets, built from the APPROVED look kit (Padlock Hole / Captain Lasagna): painted canvas textures on
// every surface (lawn, siding, roofHD shingles, wood grain, concrete, asphalt), Lambert / soft-Phong materials, the
// Padlock daylight sky + sun + fill (look.ts), rounded shapes (shapes.ts / mat.ts), full leafy trees and hedges.
//   SKY  : L.A. from the air: painted street-grid ground (lawns, driveways, pools, lane lines), INSTANCED ranch houses
//          (siding walls, shingle roofs) + leafy trees, a freeway with moving cars, downtown towers, the San Pedro harbor
//          (water, quays, cranes, containers, ships), hills on the horizon; layered cumulus around him.     KIT SET
//   YARD : launch-day back yard (Padlock lawn, dog-ear board fence, hedge, leafy trees, house backs) + the Jeep CJ.
//   STREET: Long Beach 1982: asphalt street with a yellow centre line, curbs, sidewalks, lawns + tufts, ranch houses
//          (siding, shingle roof, framed windows, garage door, porch light), palms + leafy trees, wooden power poles,
//          insulators, transformer, sagging wires, a traffic light on a mast arm, street lights, two police cruisers.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ctex, rep, rng, roofHD } from "./paint";
import * as PP from "./ppaint";
import { NOINK } from "./ink";
import { C, T, shiny, woodT } from "./mat";
import { bbox, tube, dogEarBoard, leafyTree, hedgeRow } from "./shapes";
import { skyDome, cloudStreaks, dayLights } from "./look";
import { buildCruiser, buildJeepCJ } from "./vehicles";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sh = <M extends THREE.Object3D>(m: M) => { m.castShadow = true; m.receiveShadow = true; return m; };
const flat = (root: THREE.Object3D, w: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); me.rotation.x = -Math.PI / 2; me.position.set(x, y, z); me.receiveShadow = true; root.add(me); return me; };
const blot = (g: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };

// ======================= painted textures =======================
const concrete = () => ctex("ll3_concrete", 512, 512, (g, r) => {
  g.fillStyle = "#d3ccbd"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 14; k++) blot(g, r() * 512, r() * 512, 50 + r() * 90, r() < 0.5 ? "rgba(255,255,255,0.12)" : "rgba(120,105,85,0.10)");
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.12)" : "rgba(70,60,50,0.09)"; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.strokeStyle = "rgba(90,80,70,0.45)"; g.lineWidth = 5; for (let x = 0; x <= 512; x += 256) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(512, x); g.stroke(); }
});
const asphalt = () => ctex("ll3_asphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#6e6c68"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 30; k++) blot(g, r() * 1024, r() * 1024, 60 + r() * 160, r() < 0.5 ? "rgba(140,135,128,0.18)" : "rgba(40,40,40,0.16)");
  for (let i = 0; i < 12000; i++) { const lt = r() > 0.6; g.fillStyle = `rgba(${lt ? 195 : 40},${lt ? 190 : 40},${lt ? 180 : 42},0.22)`; g.fillRect(r() * 1024, r() * 1024, 2, 2); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = "rgba(30,30,30,0.3)"; g.lineWidth = 3; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 90; y += (r() - 0.5) * 90; g.lineTo(x, y); } g.stroke(); }
});
const garageTex = () => ctex("ll3_garage", 512, 384, (g, r) => {
  g.fillStyle = "#efeadf"; g.fillRect(0, 0, 512, 384);
  for (let k = 0; k < 8; k++) blot(g, r() * 512, r() * 384, 80, "rgba(120,100,80,0.07)");
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { g.fillStyle = "rgba(0,0,0,0.06)"; g.fillRect(8 + j * 63, 8 + i * 94, 56, 84); g.strokeStyle = "rgba(90,80,70,0.45)"; g.lineWidth = 3; g.strokeRect(8 + j * 63, 8 + i * 94, 56, 84); g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(10 + j * 63, 10 + i * 94, 52, 5); }
  g.fillStyle = "#8a8378"; g.fillRect(230, 300, 52, 10);
});
const paneTex = (lit: boolean) => ctex("ll3_pane" + lit, 256, 256, (g) => {
  if (lit) { const gr = g.createRadialGradient(128, 140, 10, 128, 128, 170); gr.addColorStop(0, "#fff0c2"); gr.addColorStop(1, "#eaa84c"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(170,120,70,0.4)"; g.fillRect(6, 6, 62, 244); g.fillRect(188, 6, 62, 244); }
  else { const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, "#5d7286"); gr.addColorStop(1, "#2e3a46"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "rgba(190,215,235,0.3)"; g.beginPath(); g.moveTo(20, 236); g.lineTo(130, 20); g.lineTo(175, 20); g.lineTo(65, 236); g.fill(); }
});
const barkTex = () => ctex("ll3_palmbark", 128, 512, (c, rr) => { c.fillStyle = "#8a6e4e"; c.fillRect(0, 0, 128, 512); for (let y = 0; y < 512; y += 16) { c.fillStyle = `rgba(60,40,25,${0.35 + rr() * 0.2})`; c.fillRect(0, y, 128, 5); c.fillStyle = "rgba(255,230,190,0.14)"; c.fillRect(0, y + 6, 128, 3); } });
const frondTex = () => ctex("ll3_frond", 256, 256, (g, r) => { g.fillStyle = "#4f8f3e"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 400; i++) { g.strokeStyle = r() < 0.5 ? "rgba(140,190,90,0.4)" : "rgba(30,70,30,0.35)"; g.lineWidth = 2; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 10, y + 3); g.stroke(); } });
const cloudPuffTex = () => ctex("ll3_cloud", 256, 256, (g, r) => { g.fillStyle = "#ffffff"; g.fillRect(0, 0, 256, 256); for (let k = 0; k < 40; k++) blot(g, r() * 256, r() * 256, 20 + r() * 40, r() < 0.5 ? "rgba(225,232,245,0.5)" : "rgba(255,255,255,0.6)"); });

// ======================= shared pieces =======================
/** a cumulus cloud: overlapping soft lumps, shaded flat-ish belly, lit cauliflower top (painted soft texture) */
export const cumulus = (root: THREE.Object3D, x: number, y: number, z: number, s: number, seed: number) => {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); root.add(g);
  const top = new THREE.MeshLambertMaterial({ map: cloudPuffTex(), emissive: "#6a7088", emissiveIntensity: 0.18 });
  const belly = new THREE.MeshLambertMaterial({ map: cloudPuffTex(), color: "#b9c4d8", emissive: "#3c4458", emissiveIntensity: 0.2 });
  const geo = new THREE.IcosahedronGeometry(1, 3);
  const n = 16 + Math.floor(r() * 10);
  for (let i = 0; i < n; i++) {
    const a = r() * 6.28, d = Math.pow(r(), 0.7) * 1.9, big = 0.55 + r() * 0.75 - d * 0.12, h = big * 0.4 + (1.9 - d) * 0.35 * r();
    const m = new THREE.Mesh(geo, h < 0.35 ? belly : top); m.position.set(Math.cos(a) * d * 1.5, h, Math.sin(a) * d); m.scale.set(big, big * 0.9, big); g.add(m);
  }
  const b = new THREE.Mesh(geo, belly); b.scale.set(2.6, 0.35, 1.6); b.position.y = 0.05; g.add(b);
  g.traverse((o) => o.layers.set(NOINK));
  return g;
};
export type House = { g: THREE.Group; panes: THREE.Mesh[]; lamps: THREE.Mesh[]; halos: THREE.Sprite[] };
const glowTex = () => ctex("ll3_glow", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62); gr.addColorStop(0, "rgba(255,238,195,1)"); gr.addColorStop(0.3, "rgba(255,205,130,0.5)"); gr.addColorStop(1, "rgba(255,190,110,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
/** a Long Beach ranch house in the Padlock Hole house style: siding walls, shingle gable roof with fascia + gutters,
 *  framed windows (lit / dark panes), front door + steps + porch light, attached garage with a sectional door,
 *  shrubs; front faces +z */
export const ranchHouse = (root: THREE.Object3D, x: number, z: number, w: number, d: number, col: string, roof: string, key: string, seed: number): House => {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  const h = 3.0, wall = T("ll3s" + key, rep(PP.siding("ll3" + key, col), w / 4, h / 4)), trim = C("#f4f1ea");
  bbox(g, w, h, d, wall, 0, 0, 0, 0, 0.08);
  bbox(g, w + 0.16, 0.35, d + 0.16, T("ll3found", rep(concrete(), 3, 0.3)), 0, 0, 0, 0, 0.04);
  // gable roof (ridge along x): thick shingled slabs, fascia boards, half-round gutters, gable ends in siding
  const rm = T("ll3rf" + key, rep(roofHD(roof), w / 3, 1.5)), pitch = 0.42, half = d / 2 / Math.cos(pitch) + 0.55;
  for (const s of [-1, 1]) {
    const p = bbox(g, w + 0.9, 0.16, half, rm, 0, 0, s * (half / 2 - 0.3) * Math.cos(pitch), 0, 0.05); p.position.y = h + Math.tan(pitch) * d / 2 - (half / 2 - 0.3) * Math.sin(pitch) - 0.1; p.rotation.x = s * pitch;
    const fas = bbox(g, w + 0.92, 0.18, 0.06, trim, 0, h - 0.12, s * (d / 2 + 0.5)); void fas;
    const gut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, w + 0.9, 12, 1, true, 0, Math.PI), C("#e8e6e0")); gut.rotation.set(0, 0, Math.PI / 2); gut.position.set(0, h - 0.12, s * (d / 2 + 0.56)); g.add(gut);
  }
  const gab = new THREE.Shape([new THREE.Vector2(-d / 2, 0), new THREE.Vector2(d / 2, 0), new THREE.Vector2(0, Math.tan(pitch) * d / 2)]);
  for (const s of [-1, 1]) { const gm = sh(new THREE.Mesh(new THREE.ShapeGeometry(gab), wall)); gm.position.set(s * w / 2, h, 0); gm.rotation.y = s * Math.PI / 2; g.add(gm); }
  bbox(g, 0.7, 2.2, 0.7, T("ll3chim", rep(PP.siding("ll3brick", "#a8705a"), 0.4, 1)), -w * 0.28, h + 0.4, -d * 0.15, 0, 0.04);
  // garage (+x end): sectional door in a trim frame, a short driveway apron
  const gw = 5.4, gx = w / 2 - gw / 2 - 0.2;
  const gd = sh(new THREE.Mesh(new THREE.PlaneGeometry(gw - 0.9, 2.3), T("ll3gar", garageTex()))); gd.position.set(gx, 1.15 + 0.05, d / 2 + 0.02); gd.castShadow = false; g.add(gd);
  bbox(g, gw - 0.6, 0.14, 0.08, trim, gx, 2.35, d / 2 + 0.03); for (const s of [-1, 1]) bbox(g, 0.14, 2.4, 0.08, trim, gx + s * (gw / 2 - 0.37), 0, d / 2 + 0.03);
  // windows: lit / dark pane, frame, mullions, sill, shutters, a shrub below
  const panes: THREE.Mesh[] = [], lamps: THREE.Mesh[] = [], halos: THREE.Sprite[] = [];
  const shut = C(["#5f6f62", "#6a4a32", "#3e5670"][seed % 3]);
  const winAt = (wx: number, ww: number) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(ww, 1.2), new THREE.MeshBasicMaterial({ map: paneTex(true) })); p.position.set(wx, 1.75, d / 2 + 0.03); g.add(p); panes.push(p);
    for (const [bw, bh, bx, by] of [[ww + 0.18, 0.1, 0, 0.65], [ww + 0.32, 0.12, 0, -0.66], [0.09, 1.28, -ww / 2 - 0.04, 0], [0.09, 1.28, ww / 2 + 0.04, 0], [0.06, 1.2, 0, 0], [ww, 0.06, 0, 0]] as number[][]) bbox(g, bw, bh, 0.1, trim, wx + bx, 1.75 + by - bh / 2, d / 2 + 0.06, 0, 0.02);
    for (const s of [-1, 1]) bbox(g, 0.42, 1.32, 0.05, shut, wx + s * (ww / 2 + 0.33), 1.75 - 0.66, d / 2 + 0.05, 0, 0.015);
    const shrub = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(0.6, 2), new THREE.MeshLambertMaterial({ map: PP.hedge() }))); shrub.position.set(wx, 0.45, d / 2 + 0.75); shrub.scale.set(1.5, 0.8, 0.85); g.add(shrub);
  };
  const living = w - gw - 0.4;
  winAt(-w / 2 + living * 0.24, 1.9); winAt(-w / 2 + living * 0.82, 1.3);
  const dx = -w / 2 + living * 0.55;
  bbox(g, 0.95, 2.1, 0.08, shiny(["#7a3b2a", "#2e5a7a", "#3d6a4a", "#b88a2e"][seed % 4], 30), dx, 0.3, d / 2 + 0.04, 0, 0.02);
  const knob = sh(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), shiny("#d9b45a", 90))); knob.position.set(dx + 0.34, 1.35, d / 2 + 0.1); g.add(knob);
  for (let k = 0; k < 2; k++) bbox(g, 1.6, 0.15, 0.9 - k * 0.3, T("ll3step", rep(concrete(), 1, 1)), dx, k * 0.15, d / 2 + 0.45 - k * 0.15, 0, 0.03);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshBasicMaterial({ color: "#ffe2a6" })); lamp.position.set(dx + 0.78, 2.25, d / 2 + 0.16); g.add(lamp); lamps.push(lamp);
  const cap = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.13, 0.08, 12), shiny("#2a2a2a", 40))); cap.position.set(dx + 0.78, 2.4, d / 2 + 0.16); g.add(cap);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.copy(lamp.position); sp.scale.setScalar(1.2); sp.layers.set(NOINK); g.add(sp); halos.push(sp);
  void r;
  return { g, panes, lamps, halos };
};
export const setHouseLit = (h: House, on: boolean) => {
  for (const p of h.panes) (p.material as THREE.MeshBasicMaterial).map = paneTex(on);
  for (const l of h.lamps) (l.material as THREE.MeshBasicMaterial).color.set(on ? "#ffe2a6" : "#7c7a72");
  for (const s of h.halos) s.visible = on;
};
/** grass tufts: instanced clumps of blades */
export const tufts = (root: THREE.Object3D, x0: number, z0: number, x1: number, z1: number, n: number, seed: number) => {
  const r = rng(seed);
  const blade = new THREE.ConeGeometry(0.03, 0.24, 3); blade.translate(0, 0.12, 0);
  const parts: THREE.BufferGeometry[] = []; for (let i = 0; i < 6; i++) { const b = blade.clone(); b.rotateZ((i - 2.5) * 0.18); b.rotateY(i * 1.1); b.translate((i % 3 - 1) * 0.04, 0, (i % 2) * 0.04); parts.push(b); }
  const im = new THREE.InstancedMesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ color: "#ffffff" }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const s = 0.4 + r() * 0.45; m.compose(V(x0 + r() * (x1 - x0), 0, z0 + r() * (z1 - z0)), q.setFromEuler(new THREE.Euler(0, r() * 6, 0)), V(s, s * (0.8 + r() * 0.6), s)); im.setMatrixAt(i, m); im.setColorAt(i, new THREE.Color().setHSL(0.24 + r() * 0.05, 0.38, 0.32 + r() * 0.12)); }
  im.receiveShadow = true; root.add(im); return im;
};
/** a palm: curved ringed trunk (painted bark), crown knob, drooping fronds with leaflets (painted) */
export const palm = (root: THREE.Object3D, x: number, z: number, h: number, seed: number) => {
  const r = rng(seed), g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  const lean = (r() - 0.5) * 1.2, pts = [V(0, 0, 0), V(lean * 0.3, h * 0.35, 0.05), V(lean * 0.8, h * 0.7, 0.1), V(lean, h, 0.1)];
  g.add(sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.24, 12), T("ll3bark", rep(barkTex(), 1, 7)))));
  const top = pts[3];
  const head = sh(new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), T("ll3bark2", barkTex()))); head.position.copy(top); g.add(head);
  const leafM = [new THREE.MeshLambertMaterial({ map: frondTex(), side: THREE.DoubleSide }), new THREE.MeshLambertMaterial({ map: frondTex(), color: "#cfe6b0", side: THREE.DoubleSide })];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.28 + r() * 0.3, Lf = 3.0 + r() * 1.0, up = 0.6 - r() * 0.4;
    const geos: THREE.BufferGeometry[] = [], spine = (u: number) => V(u * Lf, up * u * 2.2 - 2.6 * u * u, 0);
    for (let k = 1; k < 16; k++) { const u = k / 16, p = spine(u), w = 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.1)) + 0.05;
      for (const sd of [-1, 1]) { const lf = new THREE.PlaneGeometry(w, 0.1); lf.translate(w / 2, 0, 0); lf.rotateX(Math.PI / 2); lf.rotateY(sd * (Math.PI / 2 - 0.6)); lf.rotateZ(-0.35); lf.translate(p.x, p.y, p.z); geos.push(lf); } }
    const fr = sh(new THREE.Mesh(mergeGeometries(geos), leafM[i % 2])); fr.position.copy(top); fr.rotation.y = a; g.add(fr);
  }
  return g;
};
/** a wooden utility pole (wood grain), cross-arm + braces, glass insulators, transformer can, climbing steps */
export const utilityPole = (root: THREE.Object3D, x: number, z: number, h = 11) => {
  const wood = woodT("ll3pole", 26, 30, 30, 1, 3, Math.PI / 2), g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  const pole = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.19, h, 16), wood)); pole.position.y = h / 2; g.add(pole);
  bbox(g, 2.8, 0.14, 0.14, woodT("ll3arm", 26, 30, 30, 2, 0.3), 0, h - 0.62, 0, 0, 0.03);
  for (const sd of [-1, 1]) tube(g, [[sd * 0.05, h - 1.2, 0.09], [sd * 0.75, h - 0.6, 0.09]], 0.022, shiny("#6a6f76", 50), 4);
  const insM = new THREE.MeshPhongMaterial({ color: "#7fb0a2", shininess: 120, specular: "#ffffff", transparent: true, opacity: 0.92 });
  const tops: THREE.Vector3[] = [];
  for (const dx of [-1.2, -0.45, 0.45, 1.2]) {
    const ip = [[0.001, 0], [0.07, 0.0], [0.09, 0.05], [0.06, 0.08], [0.085, 0.12], [0.05, 0.16], [0.04, 0.22], [0.001, 0.23]].map(([a, b]) => new THREE.Vector2(a, b));
    const ins = sh(new THREE.Mesh(new THREE.LatheGeometry(ip, 16), insM)); ins.position.set(dx, h - 0.48, 0); g.add(ins);
    tops.push(V(x + dx, h - 0.27, z));
  }
  const can = shiny("#8e959c", 60);
  const tr = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 20), can)); tr.position.set(0, h - 2.1, -0.42); g.add(tr);
  const lid = sh(new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2), can)); lid.position.set(0, h - 1.62, -0.42); g.add(lid);
  for (const dx of [-0.12, 0.12]) { const b = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.18, 10), insM)); b.position.set(dx, h - 1.45, -0.42); g.add(b); }
  for (let k = 0; k < 11; k++) { const s = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 6), shiny("#8a8f96", 60))); s.rotation.z = Math.PI / 2; s.position.set(k % 2 ? 0.2 : -0.2, 2.4 + k * 0.5, 0); g.add(s); }
  return { g, tops, trans: V(x, h - 1.45, z - 0.42) };
};
export const wireGeo = (a: THREE.Vector3, b: THREE.Vector3, sag: number, rad = 0.022) => {
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(a.clone().lerp(b, u).add(V(0, -sag * 4 * u * (1 - u), 0))); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, rad, 6);
};
/** a traffic light on a curved mast arm, two signal heads with visors */
export const trafficLight = (root: THREE.Object3D, x: number, z: number, armLen = 6.5, dir = -1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  const poleM = shiny("#8d9298", 60), yellow = shiny("#d9b12a", 40), dark = shiny("#26282c", 30);
  const p = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 6.2, 16), poleM)); p.position.y = 3.1; g.add(p);
  const arm = new THREE.QuadraticBezierCurve3(V(0, 5.6, 0), V(0, 6.2, dir * armLen * 0.35), V(0, 6.0, dir * armLen));
  g.add(sh(new THREE.Mesh(new THREE.TubeGeometry(arm, 24, 0.075, 10), poleM)));
  const lamps: THREE.Mesh[] = [];
  for (const k of [0.55, 0.95]) {
    const q = arm.getPoint(k), head = new THREE.Group(); head.position.set(q.x, q.y - 0.75, q.z); g.add(head);
    bbox(head, 0.42, 1.2, 0.34, yellow, 0, -0.6, 0, 0, 0.08);
    ["#ff3b2e", "#ffc23a", "#36d46a"].forEach((c, i) => {
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), new THREE.MeshBasicMaterial({ color: c })); lens.position.set(0, 0.37 - i * 0.37, 0.175); head.add(lens); lamps.push(lens);
      const vis = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.2, 16, 1, true, -Math.PI / 2 - 0.9, Math.PI + 1.8), dark)); vis.rotation.x = Math.PI / 2; vis.position.set(0, 0.4 - i * 0.37, 0.27); head.add(vis);
    });
    head.rotation.y = dir > 0 ? Math.PI : 0;
  }
  return lamps;
};
export const setSignal = (lamps: THREE.Mesh[], on: boolean) => lamps.forEach((l, i) => { const k = i % 3; (l.material as THREE.MeshBasicMaterial).color.set(!on ? "#2e302e" : k === 2 ? "#4ef08a" : k === 0 ? "#4a2a26" : "#4a4026"); });
export const streetLight = (root: THREE.Object3D, x: number, z: number, dir = -1) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
  const m = shiny("#9aa0a6", 60);
  const p = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 8, 12), m)); p.position.y = 4; g.add(p);
  g.add(sh(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(0, 7.8, 0), V(0, 8.6, dir * 0.8), V(0, 8.5, dir * 2.2)), 16, 0.06, 8), m)));
  bbox(g, 0.45, 0.2, 0.9, m, 0, 8.35, dir * 2.5, 0, 0.08);
  const lens = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.6), new THREE.MeshBasicMaterial({ color: "#f2efe2" })); lens.rotation.x = Math.PI / 2; lens.position.set(0, 8.34, dir * 2.5); g.add(lens);
};

// ======================= SKY + L.A. FROM THE AIR =======================
const LOT_W = 16, BLOCK_X = 112, BLOCK_Z = 230, ST = 14;
const cityGround = (near: boolean) => ctex("ll3_cityg" + near, 2048, 2048, (g, r) => {
  const sx = 2048 / (2 * BLOCK_X), sz = 2048 / BLOCK_Z;
  g.fillStyle = "#8a8780"; g.fillRect(0, 0, 2048, 2048);
  for (let k = 0; k < 40; k++) blot(g, r() * 2048, r() * 2048, 80, "rgba(40,40,40,0.08)");
  for (let b = 0; b < 2; b++) {
    const x0 = (b * BLOCK_X + ST / 2) * sx, x1 = ((b + 1) * BLOCK_X - ST / 2) * sx, z0 = (ST / 2) * sz, z1 = (BLOCK_Z - ST / 2) * sz;
    g.fillStyle = "#d4cebf"; g.fillRect(x0 - 2.2 * sx, z0 - 2.2 * sz, x1 - x0 + 4.4 * sx, z1 - z0 + 4.4 * sz);
    const lots = Math.floor((x1 - x0) / (LOT_W * sx));
    for (let row = 0; row < 2; row++) for (let i = 0; i < lots; i++) {
      const lx = x0 + i * LOT_W * sx, lz = row ? (z0 + z1) / 2 : z0, lw = LOT_W * sx, lh = (z1 - z0) / 2;
      g.fillStyle = ["#8a9a5c", "#7e9054", "#9aa468", "#a4a271", "#8c9a62", "#b0a77a"][Math.floor(r() * 6)]; g.fillRect(lx + 1, lz + 1, lw - 2, lh - 2);
      if (!near) { const rc = ["#c46a48", "#b05a3c", "#a2694a", "#b0a69c", "#d07a52"][Math.floor(r() * 5)]; const rx = lx + lw * 0.15, rz = row ? lz + lh * 0.45 : lz + lh * 0.1, rw = lw * 0.7, rh = lh * 0.42; g.fillStyle = "rgba(40,40,30,0.3)"; g.fillRect(rx + 4, rz + 4, rw, rh); g.fillStyle = rc; g.fillRect(rx, rz, rw, rh); g.fillStyle = "rgba(255,255,255,0.15)"; g.fillRect(rx, rz, rw, rh / 2); }
      for (let k = 0; k < 3; k++) { const tx = lx + r() * lw, tz = lz + r() * lh, tr = 10 + r() * 14; g.fillStyle = "rgba(30,50,25,0.35)"; g.beginPath(); g.arc(tx + 5, tz + 5, tr, 0, 6.29); g.fill(); g.fillStyle = ["#4f7a3a", "#5d8a42", "#456e34"][k % 3]; g.beginPath(); g.arc(tx, tz, tr, 0, 6.29); g.fill(); }
      for (let k = 0; k < (near ? 6 : 2); k++) blot(g, lx + r() * lw, lz + r() * lh, 14 + r() * 20, r() < 0.5 ? "rgba(60,95,40,0.25)" : "rgba(180,190,120,0.2)");
      if (near) { g.lineWidth = 2; for (let k = 0; k < 30; k++) { const x = lx + r() * lw, y = lz + r() * lh; g.strokeStyle = r() < 0.5 ? "rgba(185,215,120,0.35)" : "rgba(50,95,35,0.35)"; g.beginPath(); g.moveTo(x - 2, y - 5); g.lineTo(x, y); g.lineTo(x + 2, y - 4); g.stroke(); } }
      const dw = 3.2 * sx, dx = lx + (i % 2 ? lw - dw - 3 : 3);
      g.fillStyle = "#c9c3b4"; g.fillRect(dx, row ? lz + lh - 9 * sz : lz, dw, 9 * sz);
      if (r() < 0.2) { g.fillStyle = "#3fa9c9"; const px = lx + 4 + r() * (lw - 30), pz = row ? lz + 6 : lz + lh - 30; g.beginPath(); g.roundRect(px, pz, 18, 24, 6); g.fill(); g.strokeStyle = "#e9e4d6"; g.lineWidth = 3; g.stroke(); }
      g.strokeStyle = "rgba(90,80,60,0.3)"; g.lineWidth = 2; g.strokeRect(lx + 1, lz + 1, lw - 2, lh - 2);
    }
  }
  g.strokeStyle = "rgba(240,236,220,0.7)"; g.lineWidth = 2; g.setLineDash([16, 18]);
  for (let b = 0; b <= 2; b++) { const x = b * BLOCK_X * sx; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 2048); g.stroke(); }
  g.beginPath(); g.moveTo(0, 1); g.lineTo(2048, 1); g.stroke(); g.setLineDash([]);
});
export type SkySet = { root: THREE.Group; city: THREE.Group; clouds: THREE.Group; light: ReturnType<typeof dayLights>; cars: THREE.InstancedMesh; carBase: THREE.Matrix4[]; groundTex: THREE.Texture };
export const buildSky = (): SkySet => {
  const root = new THREE.Group(); root.add(skyDome(25000)); cloudStreaks(root, 9000, 12, 31);
  const city = new THREE.Group(); root.add(city);
  const r = rng(11);
  const tileW = 2 * BLOCK_X, tileD = BLOCK_Z;
  const groundTex = rep(cityGround(false), 40000 / tileW, 40000 / tileD);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(40000, 40000), new THREE.MeshLambertMaterial({ map: groundTex })); far.rotation.x = -Math.PI / 2; far.position.y = -0.5; city.add(far);
  const nearG = new THREE.Mesh(new THREE.PlaneGeometry(tileW * 26, tileD * 13), new THREE.MeshLambertMaterial({ map: rep(cityGround(true), 26, 13), polygonOffset: true, polygonOffsetFactor: -1 })); nearG.rotation.x = -Math.PI / 2; city.add(nearG);
  // instanced ranch houses (siding walls, shingle hip roofs) + leafy trees
  const body = new THREE.BoxGeometry(12, 3.2, 9); body.translate(0, 1.6, 0);
  const roof = new THREE.CylinderGeometry(0.4, 1, 1, 4, 1); roof.rotateY(Math.PI / 4); roof.scale(14 / Math.SQRT2, 2.4, 10.6 / Math.SQRT2);
  { const p = roof.attributes.position, uv = roof.attributes.uv; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) { p.setX(i, p.getX(i) * 1.6); p.setZ(i, p.getZ(i) * 0.25); } uv.setXY(i, (p.getX(i) + p.getZ(i)) / 6, p.getY(i)); } roof.computeVertexNormals(); }
  roof.translate(0, 3.2 + 1.2, 0);
  const NH = 13 * 26 * 2 * 12;
  const hb = new THREE.InstancedMesh(body, new THREE.MeshLambertMaterial({ map: rep(PP.siding("ll3city", "#f2eadb"), 2, 1) }), NH);
  const hr = new THREE.InstancedMesh(roof, new THREE.MeshLambertMaterial({ map: rep(roofHD("#c9c4bc"), 2, 1) }), NH);
  // street trees: a tapered trunk + a full crown of 4 lumpy leaf clusters, lit tops lighter (vertex shading)
  const lobes: THREE.BufferGeometry[] = [];
  for (const [x, y, z, k] of [[0, 0.15, 0, 0.82], [0.5, -0.1, 0.25, 0.62], [-0.45, -0.05, -0.2, 0.66], [0.05, -0.15, -0.5, 0.6], [-0.2, 0.45, 0.2, 0.55]] as number[][]) {
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, cols: number[] = [];
    for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const d = 1 + 0.12 * Math.sin(v.x * 6 + v.y * 4) * Math.sin(v.z * 5); p.setXYZ(i, v.x * d * k + x, v.y * d * k * 0.85 + y, v.z * d * k + z); const sh = 0.72 + 0.4 * (v.y * 0.5 + 0.5); cols.push(sh, sh, sh); }
    g.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3)); lobes.push(g);
  }
  const tg = mergeGeometries(lobes); tg.computeVertexNormals();
  const trunkG = new THREE.CylinderGeometry(0.06, 0.1, 1.0, 7); trunkG.translate(0, -1.05, 0);
  const NT = NH * 3, tr = new THREE.InstancedMesh(tg, new THREE.MeshLambertMaterial({ map: PP.hedge(), vertexColors: true }), NT);
  const trk = new THREE.InstancedMesh(trunkG, new THREE.MeshLambertMaterial({ color: "#6e5038" }), NT);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let ih = 0, it = 0;
  const FWY_Z = -2.5 * tileD, HARBOR_X = 9 * tileW;
  const walls = ["#fff6e6", "#f6ead2", "#fffaf0", "#ece8e0", "#f8e2c6", "#e6eee9"], roofs = ["#d06a48", "#b85a3c", "#a2694a", "#b0a69c", "#d27a52", "#94705c"];
  for (let tx = -13; tx < 13; tx++) for (let tz = -8; tz < 5; tz++) for (let b = 0; b < 2; b++) {
    const bx = tx * tileW + b * BLOCK_X, bz = tz * tileD;
    if (Math.abs(bz + tileD / 2 - FWY_Z) < tileD * 0.6 || bx > HARBOR_X - tileW) continue;
    for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
      if (ih >= NH) break;
      const px = bx + ST / 2 + 4 + (i + 0.5) * LOT_W, pz = bz + ST / 2 + (row ? BLOCK_Z * 0.75 - 6 : BLOCK_Z * 0.25 + 6) + (row ? 1 : -1) * (BLOCK_Z * 0.25 - 26);
      e.set(0, (row ? 0 : Math.PI) + (r() - 0.5) * 0.04 + (r() < 0.3 ? Math.PI / 2 : 0), 0); q.setFromEuler(e); const s = 0.85 + r() * 0.35;
      m.compose(V(px, 0, pz), q, V(s, 0.9 + r() * 0.3, s * (0.85 + r() * 0.3))); hb.setMatrixAt(ih, m); hr.setMatrixAt(ih, m);
      hb.setColorAt(ih, new THREE.Color(walls[Math.floor(r() * walls.length)])); hr.setColorAt(ih, new THREE.Color(roofs[Math.floor(r() * roofs.length)]).multiplyScalar(0.9 + r() * 0.2)); ih++;
      for (let k = 0; k < 3; k++) if (it < NT) { const ts = 3.6 + r() * 2.6; m.compose(V(px + (r() - 0.5) * 14, ts * 1.1, pz + (row ? -1 : 1) * (6 + r() * 12)), q, V(ts, ts * 0.85, ts)); tr.setMatrixAt(it, m); trk.setMatrixAt(it, m); tr.setColorAt(it, new THREE.Color().setHSL(0.26 + r() * 0.05, 0.3 + r() * 0.15, 0.55 + r() * 0.15)); it++; }
    }
  }
  hb.count = ih; hr.count = ih; tr.count = it; trk.count = it;
  for (const im of [hb, hr, tr, trk]) { im.castShadow = false; im.receiveShadow = false; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; im.frustumCulled = false; city.add(im); }
  // freeway + moving cars
  const fwTex = ctex("ll3_fwy", 256, 1024, (g, rr) => { g.fillStyle = "#8f8b84"; g.fillRect(0, 0, 256, 1024); for (let k = 0; k < 12; k++) blot(g, rr() * 256, rr() * 1024, 60, "rgba(60,60,60,0.12)"); g.fillStyle = "#c9c4b8"; g.fillRect(0, 0, 256, 40); g.fillRect(0, 984, 256, 40); g.fillStyle = "#6f6c66"; g.fillRect(0, 500, 256, 24);
    g.strokeStyle = "#f2efe4"; g.lineWidth = 6; g.setLineDash([60, 70]); for (const y of [130, 230, 330, 430, 594, 694, 794, 894]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } });
  const fw = new THREE.Mesh(new THREE.PlaneGeometry(40000, 70), new THREE.MeshLambertMaterial({ map: rep(fwTex, 40000 / 60, 1), polygonOffset: true, polygonOffsetFactor: -2 })); fw.rotation.x = -Math.PI / 2; fw.position.set(0, 0.05, FWY_Z); city.add(fw);
  const carG = new THREE.CapsuleGeometry(0.9, 2.8, 4, 8); carG.rotateZ(Math.PI / 2); carG.scale(1, 0.8, 1); carG.translate(0, 0.75, 0);
  const NC = 260, cars = new THREE.InstancedMesh(carG, shiny("#ffffff", 80), NC), carBase: THREE.Matrix4[] = [];
  const carCols = ["#c8352a", "#2c5fb0", "#f2f2ee", "#e8c13a", "#3a3d42", "#7a8a96", "#2f7a4a"];
  for (let i = 0; i < NC; i++) { const lane = i % 8, dir = lane < 4 ? 1 : -1, z = FWY_Z - 30 + (lane < 4 ? 9 + lane * 7 : 39 + (lane - 4) * 7), x = -3000 + r() * 6000;
    const mm = new THREE.Matrix4().compose(V(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, dir > 0 ? 0 : Math.PI, 0)), V(1, 1, 1)); mm.elements[13] = dir; carBase.push(mm); cars.setMatrixAt(i, mm); cars.setColorAt(i, new THREE.Color(carCols[i % carCols.length])); }
  cars.frustumCulled = false; city.add(cars);
  // downtown L.A. skyline: glass + stone towers with setbacks, mullion grids, rooftop plant rooms, a few round towers
  const glassTex = (key: string, base: string, band: string) => ctex("ll3_glass" + key, 256, 512, (g, rr) => {
    const gr = g.createLinearGradient(0, 0, 256, 512); gr.addColorStop(0, base); gr.addColorStop(1, band); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
    for (let k = 0; k < 6; k++) blot(g, rr() * 256, rr() * 512, 90, "rgba(255,255,255,0.12)");
    g.fillStyle = "rgba(30,40,50,0.35)"; for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 2, 512); for (let y = 0; y < 512; y += 12) g.fillRect(0, y, 256, 2);
    g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(40, 512); g.lineTo(150, 0); g.lineTo(190, 0); g.lineTo(80, 512); g.fill(); });
  const stoneTex = (key: string, base: string) => ctex("ll3_stone" + key, 256, 512, (g) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 512);
    for (let y = 6; y < 512; y += 18) for (let x = 6; x < 256; x += 22) { g.fillStyle = "#3c4c5c"; g.fillRect(x, y, 13, 10); g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x, y, 13, 2); } });
  const mats = [glassTex("a", "#6f8fa8", "#3d5a74"), glassTex("b", "#8aa0a8", "#56707c"), glassTex("c", "#5a6f86", "#2f4256"), stoneTex("d", "#cfc4b0"), stoneTex("e", "#b89a7a")].map((tx) => new THREE.MeshLambertMaterial({ map: tx }));
  const roofM = C("#8a8a86");
  const tower = (x: number, z: number, w: number, d: number, h: number, mi: number, round: boolean) => {
    let y = 0, ww = w, dd = d, hh = h * 0.62;
    for (let k = 0; k < 3; k++) {
      const m = mats[mi].clone(); m.map = mats[mi].map!.clone(); m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; m.map.repeat.set(ww / 30, hh / 60); m.map.needsUpdate = true;
      const geo = round ? new THREE.CylinderGeometry(ww / 2, ww / 2, hh, 28) : new THREE.BoxGeometry(ww, hh, dd);
      const b = new THREE.Mesh(geo, m); b.position.set(x, y + hh / 2, z); city.add(b);
      y += hh; ww *= 0.78; dd *= 0.78; hh = h * (k === 0 ? 0.25 : 0.13);
    }
    const pr = new THREE.Mesh(new THREE.BoxGeometry(ww * 0.6, 6, dd * 0.6), roofM); pr.position.set(x, y + 3, z); city.add(pr);
  };
  for (let i = 0; i < 34; i++) {
    const w = 26 + r() * 30, d = 24 + r() * 26, h = 70 + r() * 200 * (i < 10 ? 1.6 : 1);
    tower(-1100 + (r() - 0.5) * 1000, -3000 + (r() - 0.5) * 700, w, d, h, Math.floor(r() * mats.length), r() < 0.12);
  }
  // the harbor (+x edge): water, quays, cranes, containers, ships
  const harbor = new THREE.Group(); harbor.position.set(HARBOR_X + 150, 0, 0); city.add(harbor);
  const waterTex = ctex("ll3_water", 512, 512, (g, rr) => { g.fillStyle = "#3a7aa2"; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 20; k++) blot(g, rr() * 512, rr() * 512, 80, "rgba(30,80,120,0.25)"); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(210,235,250,${0.12 + rr() * 0.2})`; g.lineWidth = 2; const x = rr() * 512, y = rr() * 512; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 3, x + 20, y); g.stroke(); } });
  const wtr = new THREE.Mesh(new THREE.PlaneGeometry(12000, 40000), new THREE.MeshPhongMaterial({ map: rep(waterTex, 120, 400), shininess: 90, specular: "#aac4d8" })); wtr.rotation.x = -Math.PI / 2; wtr.position.set(6000, 0.3, 0); harbor.add(wtr);
  const quay = T("ll3quay", rep(concrete(), 20, 4)), red = shiny("#c8452e", 30);
  for (let k = 0; k < 7; k++) {
    const qz = -2600 + k * 700; const p = new THREE.Mesh(new THREE.BoxGeometry(380, 3, 70), quay); p.position.set(190, 1.5, qz); harbor.add(p);
    for (let c = 0; c < 3; c++) { const cr = new THREE.Group(); cr.position.set(300 + c * 25, 0, qz + 40); harbor.add(cr);
      for (const [dx, dz] of [[-6, -8], [6, -8], [-6, 8], [6, 8]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 40, 1.2), red); l.position.set(dx, 20, dz); cr.add(l); }
      const boom = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 70), red); boom.position.set(0, 42, 10); cr.add(boom); }
    for (let c = 0; c < 18; c++) { const ct = new THREE.Mesh(new THREE.BoxGeometry(6, 2.6, 12), C(["#b5442e", "#2e6aa8", "#d39a2e", "#5a7a4a", "#9a9a9a"][c % 5])); ct.position.set(40 + (c % 6) * 18, 4.3 + Math.floor(c / 6) * 2.6, qz - 15 + (c % 3) * 13); harbor.add(ct); }
    if (k % 2 === 0) { const hull = new THREE.Shape(); hull.moveTo(-90, 0); hull.lineTo(80, 0); hull.quadraticCurveTo(105, 6, 110, 16); hull.lineTo(-95, 16); hull.lineTo(-90, 0);
      const hg = new THREE.ExtrudeGeometry(hull, { depth: 26, bevelEnabled: true, bevelSize: 2, bevelThickness: 2, bevelSegments: 2 }); hg.translate(0, 0, -13);
      const shp = new THREE.Mesh(hg, shiny(k % 4 ? "#2f3e58" : "#7a2c26", 40)); shp.position.set(420, -6, qz + 70); harbor.add(shp);
      const sup = new THREE.Mesh(new THREE.BoxGeometry(18, 22, 22), C("#efefe8")); sup.position.set(350, 21, qz + 70); harbor.add(sup); }
  }
  // hills on the horizon
  { const hg = new THREE.PlaneGeometry(60000, 60000, 160, 160), p = hg.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), d = Math.hypot(x, y), k = Math.min(1, Math.max(0, (d - 9000) / 4000)); p.setZ(i, k * (350 + 280 * Math.sin(x * 0.0006 + 1.3) * Math.cos(y * 0.0005) + 160 * Math.sin(x * 0.0021 + y * 0.0017))); }
    hg.computeVertexNormals(); const hill = new THREE.Mesh(hg, new THREE.MeshLambertMaterial({ map: rep(PP.lawn(), 400, 400), color: "#c8c09a" })); hill.rotation.x = -Math.PI / 2; hill.position.y = -2; city.add(hill); }
  // cumulus clouds: a few near ones for depth, a layer below, banks on the horizon
  const clouds = new THREE.Group(); root.add(clouds);
  const spots: [number, number, number, number][] = [[-45, -18, -40, 9], [55, -26, -60, 11], [-90, 4, -130, 14], [110, -8, -160, 15], [-30, -55, -95, 12], [40, -70, 30, 13], [-110, -40, 40, 15], [140, 10, -60, 13], [70, -40, 80, 11], [-60, -30, 75, 10]];
  spots.forEach(([x, y, z, s], i) => cumulus(clouds, x, y, z, s, 100 + i));
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + r(), d = 900 + r() * 1400; cumulus(clouds, Math.cos(a) * d, -120 + r() * 160, Math.sin(a) * d, 45 + r() * 40, 300 + i); }
  const light = dayLights(root, 9);
  return { root, city, clouds, light, cars, carBase, groundTex };
};

// ======================= YARD (launch day) =======================
export type YardSet = { root: THREE.Group; tow: THREE.Vector3; light: ReturnType<typeof dayLights> };
export const buildYard = (): YardSet => {
  const root = new THREE.Group(); root.add(skyDome()); cloudStreaks(root);
  const r = rng(5);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), T("ll3lawn", rep(PP.lawn(), 100, 100))); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; root.add(ground);
  tufts(root, -12, -12, 12, 12, 1800, 5);
  bbox(root, 6.4, 0.045, 4.6, T("ll3pav", rep(PP.pavers(), 4, 2.9)), -6.5, 0, -7.0, 0, 0.015);
  // dog-ear board fences (Padlock Hole), rails, posts with caps
  const fenceM = woodT("ll3fence", 30, 30, 52, 1, 1, Math.PI / 2), railM = woodT("ll3rail", 28, 28, 40, 2, 0.5);
  const boardG = dogEarBoard(0.14, 1.75, 0.025);
  const runs: [number, number, number, number][] = [[-20, -13, 20, -13], [14, -13, 14, 13], [-20, -13, -20, 13]];
  for (const [x0, z0, x1, z1] of runs) {
    const L = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(L / 0.152), ang = Math.atan2(x1 - x0, z1 - z0);
    const im = new THREE.InstancedMesh(boardG, fenceM, n), m = new THREE.Matrix4(), q = new THREE.Quaternion();
    for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; q.setFromEuler(new THREE.Euler(0, ang, (r() - 0.5) * 0.008)); m.compose(V(x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u), q, V(1, 1 + (r() - 0.5) * 0.02, 1)); im.setMatrixAt(i, m); }
    im.castShadow = im.receiveShadow = true; root.add(im);
    const rails = new THREE.Group(); rails.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); rails.rotation.y = ang; root.add(rails);
    for (const y of [0.3, 1.3]) bbox(rails, 0.05, 0.09, L, railM, -0.045, y, 0);
    for (let s = -L / 2; s <= L / 2; s += 2.4) { bbox(rails, 0.09, 1.78, 0.09, railM, -0.07, 0, s); bbox(rails, 0.12, 0.035, 0.12, railM, -0.07, 1.78, s, 0, 0.012); }
  }
  hedgeRow(root, -19, 13, -12.2, 1.6, 1.0, r);
  leafyTree(root, -7, -16, 5.2, 2.2, r); leafyTree(root, 8, -17, 5.6, 2.4, r); leafyTree(root, 19, -6, 4.8, 2.0, r); leafyTree(root, -16, -18, 6.0, 2.6, r);
  palm(root, 4, -19, 11, 4); palm(root, -1, -21, 12, 5);
  const h = ranchHouse(root, -14.5, -1.5, 14, 8, "#efe2c8", "#8a5a48", "yard", 3); h.g.rotation.y = Math.PI / 2;
  const jp = buildJeepCJ(); jp.g.position.set(5.0, 0, 1.4); jp.g.rotation.y = -Math.PI / 2 + 0.3; root.add(jp.g);
  jp.g.updateMatrixWorld(true); const tow = jp.tow.clone().applyMatrix4(jp.g.matrixWorld);
  const light = dayLights(root, 8);
  return { root, tow, light };
};

// ======================= STREET (Long Beach) =======================
export const WIRE_Y = 10.7, POLE_X = 0, POLE_Z = -2.6;
export type StreetSet = { root: THREE.Group; houses: House[]; signal: THREE.Mesh[]; bars: THREE.Material[]; insul: THREE.Vector3[]; sparks: THREE.Sprite[]; light: ReturnType<typeof dayLights> };
export const buildStreet = (): StreetSet => {
  const root = new THREE.Group(); root.add(skyDome()); cloudStreaks(root);
  const r = rng(9);
  const lawnM = T("ll3lawn", rep(PP.lawn(), 100, 100));
  flat(root, 400, 400, lawnM, 0, -0.02, 0);
  flat(root, 300, 9, T("ll3asph", rep(asphalt(), 30, 1)), 0, 0.0, 6.5);
  flat(root, 300, 0.12, C("#e8c13a"), 0, 0.012, 6.38); flat(root, 300, 0.12, C("#e8c13a"), 0, 0.012, 6.62);
  const curbM = T("ll3curb", rep(concrete(), 150, 0.2));
  for (const z of [2.0, 11.0]) bbox(root, 300, 0.16, 0.26, curbM, 0, 0, z, 0, 0.05);
  const sw = T("ll3walk", rep(concrete(), 150, 1));
  bbox(root, 300, 0.17, 1.6, sw, 0, 0, 0.4, 0, 0.02); bbox(root, 300, 0.17, 1.6, sw, 0, 0, 12.6, 0, 0.02);
  tufts(root, -40, -9, 40, -0.4, 4200, 9); tufts(root, -40, 13.4, 40, 20, 2400, 10); tufts(root, -40, -0.4, 40, -0.3, 10, 11);
  // ranch houses on both sides (far side faces +z, near side faces -z)
  const houses: House[] = [];
  const hs: [number, number, string, string][] = [[-30, 15, "#efe2c8", "#8a5a48"], [-14, 14, "#dfe7e4", "#5e6670"], [2.5, 15, "#f2d9b8", "#7a5a48"], [19, 14, "#e6d4c4", "#8a4a38"], [35, 15, "#e9e0cf", "#6e5a4c"]];
  hs.forEach(([x, w, c, rc], i) => houses.push(ranchHouse(root, x, -13, w, 8.5, c, rc, "f" + i, 10 + i)));
  [[-24, 14, "#f0e6d2", "#7a5a48"], [-8, 15, "#e4e9e2", "#8a4a38"], [9, 14, "#f2dcc0", "#5e6670"], [25, 15, "#e8dccb", "#6e5a4c"]].forEach(([x, w, c, rc], i) => { const hh = ranchHouse(root, x as number, 24, w as number, 8.5, c as string, rc as string, "n" + i, 20 + i); hh.g.rotation.y = Math.PI; houses.push(hh); });
  for (const x of [-25.5, -9.5, 7.8, 23.5, 40]) flat(root, 3.4, 8.4, T("ll3drive", rep(concrete(), 1, 2.5)), x + 2, 0.008, -4.6);
  hedgeRow(root, -37, -33, -9.2, 1.0, 0.8, r);
  leafyTree(root, -21, -19, 5.4, 2.3, r); leafyTree(root, 12, -19.5, 5.8, 2.4, r); leafyTree(root, 28, -19, 5.2, 2.2, r); leafyTree(root, -36, -18, 5.6, 2.4, r); leafyTree(root, -3, 30, 5.4, 2.2, r); leafyTree(root, 17, 31, 5.8, 2.4, r);
  palm(root, -8, -1.4, 12, 7); palm(root, 11, -1.6, 13, 8); palm(root, -26, -1.5, 12.5, 9); palm(root, 27, 14.5, 12, 10); palm(root, -14, 14.6, 12.5, 12);
  const P = [utilityPole(root, -28, POLE_Z), utilityPole(root, POLE_X, POLE_Z), utilityPole(root, 28, POLE_Z)];
  const wg: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 4; k++) for (let i = 0; i + 1 < P.length; i++) wg.push(wireGeo(P[i].tops[k], P[i + 1].tops[k], 0.65));
  for (const k of [0, 3]) { wg.push(wireGeo(V(-70, WIRE_Y + 0.3, POLE_Z), P[0].tops[k], 0.7)); wg.push(wireGeo(P[2].tops[k], V(70, WIRE_Y + 0.3, POLE_Z), 0.7)); }
  wg.push(wireGeo(P[1].trans, P[1].tops[1], 0.05, 0.015));
  { const w = new THREE.Mesh(mergeGeometries(wg), shiny("#24262a", 30)); w.castShadow = true; root.add(w); }
  const signal = trafficLight(root, -15, 12.0, 6.5, -1);
  streetLight(root, 14, 12.2, -1); streetLight(root, -40, 12.2, -1);
  const bars: THREE.Material[] = [];
  for (const [x, z, ry] of [[-4.6, 5.0, Math.PI / 2 + 0.35], [5.0, 4.6, -Math.PI / 2 - 0.3]] as [number, number, number][]) { const c = buildCruiser(); c.g.position.set(x, 0, z); c.g.rotation.y = ry; root.add(c.g); bars.push(...c.bar); }
  const sparkTex = ctex("ll3_spark", 128, 128, (g) => { const gr = g.createRadialGradient(64, 64, 1, 64, 64, 60); gr.addColorStop(0, "rgba(255,255,230,1)"); gr.addColorStop(0.25, "rgba(255,210,90,0.85)"); gr.addColorStop(1, "rgba(255,150,40,0)"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
  const sparks: THREE.Sprite[] = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sparkTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.layers.set(NOINK); s.visible = false; root.add(s); sparks.push(s); }
  const light = dayLights(root, 14);
  return { root, houses, signal, bars, insul: P[1].tops, sparks, light };
};
