// MARCO GENIO - the set: an elegant evening DINING ROOM of "very intelligent people" (new kit set "dining_salon").
// Warm storybook night interior: honey-oak floor + patterned rug, dark-wood wainscot, deep sage damask wallpaper, crown
// moulding, a full LIBRARY wall (books, globe, bust, diplomas), framed paintings, a tall night window (city + moon), a
// brass CHANDELIER with candle bulbs, a ROUND table with a white cloth, candelabra, wine glasses, plates, bread, roast,
// salad, carafe. World frame: floor y 0, table centre at the origin, camera side = +z.
import * as THREE from "three";
import { ctex, rep, planksHD, rng } from "./kit/common/paint";
import { std, rbox, canvasTex } from "./kit/sets/two_plates/world";
import { setting, loafMesh, potMesh, saladMesh } from "./kit/sets/two_plates/sets";

const R = Math.PI / 2;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const TOP = 0.66;                     // table top height
export const TABLE_R = 0.78;                 // table radius
/** seat spots (floor level, under the hips); angle = around the table from +z (camera side), clockwise seen from above */
const seatAt = (deg: number, r = 0.98) => { const a = (deg * Math.PI) / 180; return V(Math.sin(a) * r, 0, Math.cos(a) * r); };
export const SEAT = { marco: seatAt(-96), prof: seatAt(96), giulia: seatAt(-150), luca: seatAt(150) };
export const ROOM = { x0: -3.4, x1: 3.4, z0: -3.3, z1: 4.6, h: 3.1 };

const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 24) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const lathe = (p: THREE.Object3D, pts: number[][], m: THREE.Material, x: number, y: number, z: number, seg = 32) => {
  const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};

// ------------------------------------------------------------------ painted textures (soft, low contrast: no shimmer)
const softPlanks = () => ctex("dsPlanks", 512, 512, (g) => { const img = planksHD().image as HTMLCanvasElement; g.filter = "blur(2px)"; g.drawImage(img, 0, 0, 512, 512); g.filter = "none"; g.globalAlpha = 0.45; g.fillStyle = "#a8703e"; g.fillRect(0, 0, 512, 512); });
/** sage-green damask wallpaper: big soft medallions (no fine lines -> no shimmer) */
const damask = () => ctex("dsDamask", 512, 512, (g, r) => {
  g.fillStyle = "#6f8a6a"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) {
    const cx = x * 170 + (y % 2) * 85 + 42, cy = y * 170 + 85;
    g.fillStyle = "rgba(238,226,190,0.16)";
    g.beginPath(); g.ellipse(cx, cy, 34, 52, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx, cy - 58, 14, 18, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx, cy + 58, 14, 18, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(cx - 40, cy, 12, 16, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(cx + 40, cy, 12, 16, 0, 0, 7); g.fill();
    g.fillStyle = "rgba(60,80,58,0.18)"; g.beginPath(); g.ellipse(cx, cy, 16, 26, 0, 0, 7); g.fill();
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,250,230" : "40,50,40"},${0.02 + r() * 0.03})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4); }
});
/** dark walnut panel (wainscot) with soft raised panels */
const panelTex = () => ctex("dsPanel", 512, 256, (g, r) => {
  g.fillStyle = "#6a4128"; g.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 60; i++) { g.strokeStyle = `rgba(${r() > 0.5 ? "120,80,50" : "70,40,24"},0.25)`; g.lineWidth = 3 + r() * 5; g.beginPath(); const y = r() * 256; g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 20, 340, y + (r() - 0.5) * 20, 512, y); g.stroke(); }
  for (let x = 0; x < 2; x++) { const x0 = x * 256 + 26, y0 = 34, w = 204, h = 188;
    g.fillStyle = "rgba(255,210,160,0.10)"; g.fillRect(x0, y0, w, 10); g.fillRect(x0, y0, 10, h);
    g.fillStyle = "rgba(30,15,8,0.28)"; g.fillRect(x0, y0 + h - 10, w, 10); g.fillRect(x0 + w - 10, y0, 10, h);
    g.fillStyle = "rgba(120,80,50,0.18)"; g.fillRect(x0 + 18, y0 + 18, w - 36, h - 36); }
});
/** a warm patterned rug (border + medallion), big soft shapes */
const rugTex = () => ctex("dsRug", 512, 512, (g) => {
  g.fillStyle = "#7a3a30"; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "#c8a070"; g.lineWidth = 18; g.strokeRect(26, 26, 460, 460); g.strokeStyle = "#2f4a5e"; g.lineWidth = 14; g.strokeRect(54, 54, 404, 404);
  g.fillStyle = "#9a5a44"; g.beginPath(); g.ellipse(256, 256, 150, 150, 0, 0, 7); g.fill();
  g.fillStyle = "#d8c49a"; g.beginPath(); g.ellipse(256, 256, 92, 92, 0, 0, 7); g.fill();
  g.fillStyle = "#2f4a5e"; g.beginPath(); g.ellipse(256, 256, 40, 40, 0, 0, 7); g.fill();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.fillStyle = "#d9a35a"; g.beginPath(); g.ellipse(256 + Math.cos(a) * 190, 256 + Math.sin(a) * 190, 16, 16, 0, 0, 7); g.fill(); }
});
/** white damask tablecloth: faint woven sheen, no fine lines */
const clothTex = () => ctex("dsCloth", 512, 512, (g, r) => {
  g.fillStyle = "#f7f3ea"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 26; i++) { g.fillStyle = "rgba(220,210,190,0.18)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 30 + r() * 30, 20 + r() * 20, r() * 3, 0, 7); g.fill(); }
});
/** one shelf row of books (spines in warm leather colours, gold bands) */
const booksTex = (seed: number) => ctex("dsBooks" + seed, 512, 128, (g) => {
  const r = rng(seed); g.fillStyle = "#3a2416"; g.fillRect(0, 0, 512, 128);
  const cols = ["#7a2e26", "#2f4a5e", "#5a6a3a", "#8a5a2a", "#6a2a3a", "#c8a050", "#3a3a5a", "#9a4a2a", "#e8dcc0", "#4a6a6a"];
  let x = 4; while (x < 508) { const w = 12 + r() * 16, h = 78 + r() * 44, c = cols[Math.floor(r() * cols.length)];
    if (r() < 0.07) { x += 10; continue; }
    g.fillStyle = c; g.fillRect(x, 128 - h, w - 1.5, h);
    g.fillStyle = "rgba(255,240,200,0.12)"; g.fillRect(x + 1, 128 - h, 3, h);
    g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(x + w - 5, 128 - h, 3.5, h);
    g.fillStyle = "#d8b45a"; g.fillRect(x, 128 - h + 12, w - 1.5, 4); g.fillRect(x, 128 - 18, w - 1.5, 4);
    x += w; }
});
/** night city view through the window: deep blue sky, moon glow, warm lit windows (MeshBasic) */
const nightView = () => ctex("dsNight", 512, 768, (g) => {
  const r = rng(7); const gr = g.createLinearGradient(0, 0, 0, 768); gr.addColorStop(0, "#1b2a4c"); gr.addColorStop(0.6, "#33467a"); gr.addColorStop(1, "#5a5a7a"); g.fillStyle = gr; g.fillRect(0, 0, 512, 768);
  for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(255,250,230,${0.4 + r() * 0.5})`; g.beginPath(); g.arc(r() * 512, r() * 420, 1 + r() * 1.6, 0, 7); g.fill(); }
  const mg = g.createRadialGradient(360, 170, 10, 360, 170, 110); mg.addColorStop(0, "rgba(255,244,214,0.55)"); mg.addColorStop(1, "rgba(255,244,214,0)"); g.fillStyle = mg; g.fillRect(200, 40, 320, 280);
  g.fillStyle = "#fbf2d8"; g.beginPath(); g.arc(360, 170, 42, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { const x = i * 60 - 10 + r() * 20, w = 60 + r() * 30, h = 180 + r() * 220; g.fillStyle = i % 2 ? "#26304a" : "#2c3654"; g.fillRect(x, 768 - h, w, h);
    for (let yy = 768 - h + 16; yy < 760; yy += 26) for (let xx = x + 8; xx < x + w - 10; xx += 18) if (r() < 0.45) { g.fillStyle = r() < 0.5 ? "#ffd27a" : "#ffb85a"; g.fillRect(xx, yy, 9, 12); } }
});
/** a framed landscape oil painting (soft, warm) */
const paintingTex = (seed: number) => ctex("dsPaint" + seed, 384, 288, (g) => {
  const r = rng(seed); const gr = g.createLinearGradient(0, 0, 0, 288); gr.addColorStop(0, seed % 2 ? "#e9c58a" : "#9ab8d0"); gr.addColorStop(0.55, seed % 2 ? "#f2dcae" : "#e8dcc0"); gr.addColorStop(1, "#6a7a4a"); g.fillStyle = gr; g.fillRect(0, 0, 384, 288);
  for (let i = 0; i < 4; i++) { g.fillStyle = ["#5a6a3a", "#4a5a32", "#7a8a4a", "#3a4a2a"][i]; g.beginPath(); g.moveTo(0, 200 + i * 18); for (let x = 0; x <= 384; x += 32) g.lineTo(x, 180 + i * 22 + Math.sin(x * 0.02 + i + seed) * 20 + r() * 6); g.lineTo(384, 288); g.lineTo(0, 288); g.fill(); }
  g.fillStyle = "rgba(255,250,230,0.7)"; g.beginPath(); g.arc(seed % 2 ? 280 : 90, 70, 26, 0, 7); g.fill();
});
/** a diploma / certificate in a frame */
const diplomaTex = () => ctex("dsDiploma", 256, 192, (g) => {
  g.fillStyle = "#f4ead2"; g.fillRect(0, 0, 256, 192); g.strokeStyle = "#b8903a"; g.lineWidth = 8; g.strokeRect(12, 12, 232, 168);
  g.fillStyle = "#6a5a40"; for (let i = 0; i < 5; i++) g.fillRect(50, 52 + i * 18, 156 - (i % 2) * 40, 6);
  g.fillStyle = "#b8302a"; g.beginPath(); g.arc(196, 150, 16, 0, 7); g.fill();
});

// ------------------------------------------------------------------ props
const glassM = () => new THREE.MeshPhysicalMaterial({ color: "#eaf2f4", roughness: 0.08, metalness: 0, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide });
/** a stemmed wine glass with a little red wine */
export const wineGlass = (wine = true) => {
  const g = new THREE.Group();
  lathe(g, [[0, 0], [0.035, 0], [0.034, 0.004], [0.004, 0.01], [0.004, 0.09], [0.03, 0.12], [0.038, 0.16], [0.034, 0.2], [0.033, 0.2]], glassM(), 0, 0, 0, 24).castShadow = false;
  if (wine) lathe(g, [[0, 0.112], [0.022, 0.116], [0.033, 0.14], [0.0, 0.14]], std("#7a1a2a", { roughness: 0.2 }), 0, 0, 0, 20);
  return g;
};
/** a tall water tumbler (Marco's glass of water) */
export const waterGlass = () => { const g = new THREE.Group();
  lathe(g, [[0, 0], [0.034, 0], [0.04, 0.13], [0.039, 0.13]], glassM(), 0, 0, 0, 24).castShadow = false;
  const w = lathe(g, [[0, 0.004], [0.033, 0.004], [0.037, 0.09], [0, 0.09]], new THREE.MeshPhysicalMaterial({ color: "#bfe0ec", transparent: true, opacity: 0.45, roughness: 0.05, depthWrite: false }), 0, 0, 0, 20); w.castShadow = false;
  return g; };
/** a brass candelabra with 3 lit candles; returns the flame meshes (flicker gently) */
const candelabra = (brass: THREE.Material) => {
  const g = new THREE.Group(); const flames: THREE.Mesh[] = [];
  lathe(g, [[0, 0], [0.09, 0], [0.08, 0.02], [0.02, 0.05], [0.018, 0.22], [0.03, 0.24], [0, 0.24]], brass, 0, 0, 0, 24);
  const arm = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 8, 24, Math.PI), brass); arm.position.y = 0.3; arm.rotation.z = Math.PI; g.add(arm);
  const flameTex = ctex("dsFlame", 64, 128, (c) => { const gr = c.createRadialGradient(32, 84, 2, 32, 76, 40); gr.addColorStop(0, "rgba(255,250,220,1)"); gr.addColorStop(0.35, "rgba(255,200,90,0.95)"); gr.addColorStop(1, "rgba(255,140,40,0)"); c.fillStyle = gr; c.beginPath(); c.ellipse(32, 72, 18, 50, 0, 0, 7); c.fill(); });
  for (const x of [-0.13, 0, 0.13]) {
    const y0 = x === 0 ? 0.24 : 0.3;
    lathe(g, [[0, 0], [0.028, 0], [0.024, 0.02], [0.012, 0.025], [0, 0.025]], brass, x, y0, 0, 16);
    cyl(g, 0.012, 0.012, 0.13, std("#f8f1e0", { roughness: 0.6 }), x, y0 + 0.09, 0, 12);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.1), new THREE.MeshBasicMaterial({ map: flameTex, transparent: true, depthWrite: false, toneMapped: false, color: "#ffd9a0" }));
    f.position.set(x, y0 + 0.19, 0); f.castShadow = false; g.add(f); flames.push(f);
  }
  return { g, flames };
};
/** roast chicken on a platter: golden-brown body, two drumsticks with white bone tips pointing forward, potatoes + herbs */
const roast = () => { const g = new THREE.Group();
  lathe(g, [[0, 0], [0.2, 0], [0.22, 0.02], [0.21, 0.025], [0, 0.012]], std("#f4f0e6", { roughness: 0.35 }), 0, 0, 0, 32);
  const skin = std("#b8702e", { roughness: 0.4 }), bone = std("#f6efe0", { roughness: 0.5 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), skin); b.scale.set(0.95, 0.68, 1.25); b.position.y = 0.075; b.castShadow = true; g.add(b);
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.075, 0.07, 0.07); leg.rotation.set(-0.5, s * 0.25, 0); g.add(leg);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 14, 10), skin); m.scale.set(1, 1, 1.5); leg.add(m);
    const k = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.06, 10), bone); k.rotation.x = Math.PI / 2; k.position.z = 0.08; leg.add(k);
    const kb = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), bone); kb.position.z = 0.11; leg.add(kb);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), skin); w.scale.set(0.5, 0.6, 1.2); w.position.set(s * 0.095, 0.07, -0.04); g.add(w);
  }
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.4, p = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), std(i % 3 ? "#e0b050" : "#5a8a3a", { roughness: 0.6 })); p.position.set(Math.cos(a) * 0.17, 0.03, Math.sin(a) * 0.17); p.scale.y = i % 3 ? 0.8 : 0.5; g.add(p); }
  return g; };
/** green wine bottle with a cream label */
const bottle = () => { const g = new THREE.Group();
  lathe(g, [[0, 0], [0.04, 0], [0.04, 0.2], [0.016, 0.26], [0.014, 0.32], [0.016, 0.33], [0, 0.33]], std("#2a4a2e", { roughness: 0.18, metalness: 0.1 }), 0, 0, 0, 24);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0405, 0.0405, 0.08, 24, 1, true), std("#efe2c0", { roughness: 0.7 })); lab.position.y = 0.11; g.add(lab);
  return g; };
/** a dining chair with an upholstered seat and a LOW curved back (stays below a seated card's shoulders) */
export const diningChair = () => {
  const ch = new THREE.Group(), wood = std("#5a3420", { roughness: 0.5 }), fab = std("#8e2f2a", { roughness: 0.85 });
  rbox(ch, 0.44, 0.07, 0.44, 0.03, fab, 0, 0.47, 0); rbox(ch, 0.46, 0.04, 0.46, 0.015, wood, 0, 0.43, 0);
  for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) cyl(ch, 0.022, 0.016, 0.43, wood, x, 0.215, z, 12);
  for (const x of [-0.19, 0.19]) cyl(ch, 0.02, 0.02, 0.34, wood, x, 0.62, -0.2, 12);
  rbox(ch, 0.44, 0.16, 0.04, 0.02, fab, 0, 0.74, -0.205); rbox(ch, 0.46, 0.03, 0.05, 0.012, wood, 0, 0.83, -0.205);
  return ch;   // the seat faces +z
};

export type Dining = {
  g: THREE.Group; flames: THREE.Mesh[]; candle: THREE.PointLight; chairs: Record<string, THREE.Group>;
  marcoWater: THREE.Group; wineCol: THREE.Group[]; chandelier: THREE.Group;
};

export const makeDining = (env?: THREE.Texture): Dining => {
  const g = new THREE.Group();
  const { x0, x1, z0, z1, h } = ROOM, W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const plane = (w: number, hh: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, rx = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), m); p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.receiveShadow = true; g.add(p); return p; };
  const brass = std("#c9a24a", { metalness: 0.65, roughness: 0.32 }); if (env) brass.envMap = env;
  // floor + rug
  plane(W, D, new THREE.MeshStandardMaterial({ map: rep(softPlanks(), W / 2.2, D / 2.2), color: "#c08a56", roughness: 0.7 }), cx, 0, cz, 0, -R);
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.012, 3.4), std("#ffffff", { map: rugTex(), roughness: 0.95 })); rug.position.set(0, 0.006, 0); rug.receiveShadow = true; g.add(rug);
  // walls: wainscot (0..1.0) + damask (1.0..h) + crown moulding; back wall z0, side walls x0 / x1, front wall z1 (behind the camera)
  const wain = 1.0, dam = (w: number) => new THREE.MeshStandardMaterial({ map: rep(damask(), w / 1.4, (h - wain) / 1.4), roughness: 0.9 });
  const pan = (w: number) => new THREE.MeshStandardMaterial({ map: rep(panelTex(), w / 1.2, 1), roughness: 0.6 });
  const walls: [number, number, number, number][] = [[W, cx, z0, 0], [D, x0, cz, R], [D, x1, cz, -R], [W, cx, z1, Math.PI]];
  for (const [w, x, z, ry] of walls) {
    const ox = ry === R ? 0.002 : ry === -R ? -0.002 : 0, oz = ry === 0 ? 0.002 : ry === Math.PI ? -0.002 : 0;
    plane(w, h - wain, dam(w), x + ox, wain + (h - wain) / 2, z + oz, ry);
    plane(w, wain, pan(w), x + ox * 2, wain / 2, z + oz * 2, ry);
    const nx = Math.sin(ry), nz = Math.cos(ry);   // into the room
    const rail = new THREE.Mesh(new THREE.BoxGeometry(ry === 0 || ry === Math.PI ? w : 0.05, 0.06, ry === 0 || ry === Math.PI ? 0.05 : w), std("#4a2c18", { roughness: 0.5 })); rail.position.set(x + nx * 0.025, wain, z + nz * 0.025); g.add(rail);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(ry === 0 || ry === Math.PI ? w : 0.1, 0.14, ry === 0 || ry === Math.PI ? 0.1 : w), std("#f2ead8", { roughness: 0.6 })); crown.position.set(x + nx * 0.05, h - 0.07, z + nz * 0.05); g.add(crown);
    const base = new THREE.Mesh(new THREE.BoxGeometry(ry === 0 || ry === Math.PI ? w : 0.04, 0.12, ry === 0 || ry === Math.PI ? 0.04 : w), std("#3a2214", { roughness: 0.5 })); base.position.set(x + nx * 0.03, 0.06, z + nz * 0.03); g.add(base);
  }
  plane(W, D, std("#f2ead8", { roughness: 0.95 }), cx, h, cz, 0, R);
  // ---- LIBRARY on the back wall: two tall bookcases full of books, a globe, a bust, diplomas between them
  const caseWood = std("#4a2c18", { roughness: 0.5 });
  for (const bx of [-1.7, 1.7]) {
    const bc = new THREE.Group(); bc.position.set(bx, 0, z0 + 0.22); g.add(bc);
    rbox(bc, 1.5, 2.6, 0.42, 0.02, caseWood, 0, 1.3, 0);
    for (let i = 0; i < 5; i++) {
      const y = 0.32 + i * 0.47; const sh = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.4), std("#ffffff", { map: booksTex(i * 7 + (bx > 0 ? 3 : 0)), roughness: 0.7 })); sh.position.set(0, y + 0.2, 0.18); bc.add(sh);
      rbox(bc, 1.42, 0.04, 0.38, 0.01, std("#5a3620"), 0, y - 0.02, 0.02);
    }
    rbox(bc, 1.6, 0.08, 0.48, 0.02, caseWood, 0, 2.62, 0.02);
  }
  // centre: a framed painting over a sideboard with a globe and a little marble bust
  { const sb = new THREE.Group(); sb.position.set(0, 0, z0 + 0.28); g.add(sb);
    rbox(sb, 1.3, 0.85, 0.48, 0.03, caseWood, 0, 0.43, 0); for (const x of [-0.32, 0.32]) rbox(sb, 0.56, 0.6, 0.02, 0.01, std("#5a3620"), x, 0.42, 0.25);
    for (const x of [-0.32, 0.32]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), brass); k.position.set(x + (x < 0 ? 0.2 : -0.2), 0.45, 0.27); sb.add(k); }
    const globe = new THREE.Group(); globe.position.set(-0.4, 0.86, 0.02); sb.add(globe);
    lathe(globe, [[0, 0], [0.08, 0], [0.02, 0.05], [0.015, 0.12], [0, 0.12]], brass, 0, 0, 0, 20);
    const gt = ctex("dsGlobe", 256, 128, (c) => { c.fillStyle = "#4a7aa8"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#c8b070"; for (const [x, y, a, b] of [[40, 50, 26, 30], [70, 90, 14, 22], [130, 40, 30, 20], [150, 80, 16, 26], [210, 60, 26, 18]]) { c.beginPath(); c.ellipse(x, y, a, b, 0.4, 0, 7); c.fill(); } });
    const gs = new THREE.Mesh(new THREE.SphereGeometry(0.15, 28, 20), std("#ffffff", { map: gt, roughness: 0.5 })); gs.position.y = 0.27; gs.rotation.z = 0.4; globe.add(gs);
    const mer = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.008, 6, 32, Math.PI * 1.2), brass); mer.position.y = 0.27; mer.rotation.set(0, R, 0.4); globe.add(mer);
    const bust = new THREE.Group(); bust.position.set(0.38, 0.86, 0); sb.add(bust); const marble = std("#ece6da", { roughness: 0.35 });
    rbox(bust, 0.16, 0.08, 0.14, 0.02, marble, 0, 0.04, 0); const torso = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), marble); torso.scale.set(1.2, 0.8, 0.7); torso.position.y = 0.14; bust.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), marble); head.scale.set(0.9, 1.1, 1); head.position.y = 0.29; bust.add(head);
    const pf = new THREE.Group(); pf.position.set(0, 1.75, 0.02); sb.add(pf);
    rbox(pf, 1.06, 0.82, 0.05, 0.02, brass, 0, 0, -0.03); const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.68), std("#ffffff", { map: paintingTex(3), roughness: 0.6 })); pic.position.z = 0.0; pf.add(pic);
  }
  // left wall: the tall NIGHT WINDOW with heavy curtains; right wall: two paintings + diplomas + a tall plant
  { const wx = x0 + 0.01, wz = -0.4, ww = 1.3, wh = 1.9, wy = 1.55;
    const view = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ map: nightView(), toneMapped: false, color: "#c8ccd8", fog: false })); view.rotation.y = R; view.position.set(wx + 0.004, wy, wz); g.add(view);
    const wf = std("#f2ead8", { roughness: 0.5 });
    rbox(g, 0.1, 0.08, ww + 0.16, 0.02, wf, wx + 0.04, wy + wh / 2 + 0.04, wz); rbox(g, 0.2, 0.06, ww + 0.3, 0.02, wf, wx + 0.08, wy - wh / 2 - 0.03, wz);
    for (const s of [-1, 1]) rbox(g, 0.1, wh + 0.12, 0.08, 0.02, wf, wx + 0.04, wy, wz + s * (ww / 2 + 0.03));
    rbox(g, 0.06, wh, 0.05, 0.015, wf, wx + 0.03, wy, wz); rbox(g, 0.06, 0.05, ww, 0.015, wf, wx + 0.03, wy + 0.25, wz);
    const cm = std("#7a2a2a", { roughness: 0.9, side: THREE.DoubleSide });
    for (const s of [-1, 1]) { const geo = new THREE.PlaneGeometry(0.5, h - 0.25, 14, 1), pos = geo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.035 * Math.sin(pos.getX(i) * 28)); geo.computeVertexNormals();
      const c = new THREE.Mesh(geo, cm); c.rotation.y = R; c.position.set(wx + 0.14, (h - 0.25) / 2, wz + s * (ww / 2 + 0.24)); g.add(c); }
    cyl(g, 0.02, 0.02, ww + 1.2, brass, wx + 0.16, h - 0.2, wz).rotation.x = R;
  }
  for (const [z, s] of [[-1.1, 1], [0.6, 2]] as const) { const pf = new THREE.Group(); pf.position.set(x1 - 0.03, 1.85, z); pf.rotation.y = -R; g.add(pf);
    rbox(pf, 0.86, 0.66, 0.05, 0.02, brass, 0, 0, -0.02); const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.54), std("#ffffff", { map: paintingTex(s * 5), roughness: 0.6 })); pic.position.z = 0.006; pf.add(pic); }
  for (const z of [-0.2]) { const df = new THREE.Group(); df.position.set(x1 - 0.03, 1.2, z); df.rotation.y = -R; g.add(df);
    rbox(df, 0.4, 0.31, 0.03, 0.01, std("#2a1a10"), 0, 0, -0.01); const d = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.25), std("#ffffff", { map: diplomaTex(), roughness: 0.6 })); d.position.z = 0.008; df.add(d); }
  { const pl = new THREE.Group(); pl.position.set(x1 - 0.45, 0, 2.0); g.add(pl);
    lathe(pl, [[0, 0], [0.18, 0], [0.22, 0.4], [0.2, 0.42], [0, 0.42]], std("#b8643a", { roughness: 0.6 }), 0, 0, 0);
    const r = rng(11); for (let i = 0; i < 22; i++) { const a = r() * Math.PI * 2, l = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), std(i % 2 ? "#4f7a3a" : "#5f8a44", { roughness: 0.8 })); l.scale.set(0.45, 1.3, 0.3); l.position.set(Math.cos(a) * (0.1 + r() * 0.15), 0.7 + r() * 0.9, Math.sin(a) * (0.1 + r() * 0.15)); l.rotation.set(Math.sin(a) * 0.6, a, Math.cos(a) * 0.6); pl.add(l); } }
  // ---- the ROUND TABLE + white cloth + settings
  const tg = new THREE.Group(); g.add(tg);
  lathe(tg, [[0, 0.01], [0.34, 0.01], [0.34, 0.05], [0.1, 0.1], [0.07, 0.4], [0.1, 0.68], [0.2, 0.71], [0, 0.71]], std("#4a2c18", { roughness: 0.5 }), 0, 0, 0, 28);
  cyl(tg, TABLE_R, TABLE_R, 0.05, std("#5a3420"), 0, TOP - 0.025, 0, 48);
  const cloth = lathe(tg, [[0, TOP + 0.004], [TABLE_R, TOP + 0.004], [TABLE_R + 0.03, TOP - 0.015], [TABLE_R + 0.05, TOP - 0.12], [TABLE_R + 0.055, TOP - 0.26]], new THREE.MeshStandardMaterial({ map: clothTex(), roughness: 0.85, side: THREE.DoubleSide }), 0, 0, 0, 64);
  cloth.castShadow = true;
  const { g: cand, flames } = candelabra(brass); cand.position.set(0, TOP + 0.006, -0.05); tg.add(cand);
  const roastG = roast(); roastG.position.set(0.02, TOP + 0.006, 0.28); tg.add(roastG);
  const sal = saladMesh(); sal.position.set(-0.3, TOP + 0.006, 0.12); sal.scale.setScalar(0.7); tg.add(sal);
  const loaf = loafMesh(); loaf.position.set(0.3, TOP + 0.006, 0.12); loaf.scale.setScalar(0.75); tg.add(loaf);
  const btl = bottle(); btl.position.set(0.22, TOP + 0.006, -0.32); tg.add(btl);
  const carafe = new THREE.Group(); carafe.position.set(-0.22, TOP + 0.006, -0.3); tg.add(carafe);
  lathe(carafe, [[0, 0], [0.06, 0], [0.065, 0.1], [0.03, 0.2], [0.032, 0.24], [0.031, 0.24]], glassM(), 0, 0, 0, 24).castShadow = false;
  lathe(carafe, [[0, 0.004], [0.058, 0.004], [0.06, 0.12], [0, 0.12]], new THREE.MeshPhysicalMaterial({ color: "#bfe0ec", transparent: true, opacity: 0.4, roughness: 0.05, depthWrite: false }), 0, 0, 0, 20).castShadow = false;
  const chairs: Record<string, THREE.Group> = {}; const wineCol: THREE.Group[] = [];
  let marcoWater = new THREE.Group();
  for (const [k, p] of Object.entries(SEAT)) {
    const d = V(-p.x, 0, -p.z).normalize(), ry = Math.atan2(d.x, d.z);
    const c = diningChair(); c.position.set(p.x - d.x * 0.02, 0, p.z - d.z * 0.02); c.rotation.y = ry; c.scale.y = 1.12; g.add(c); chairs[k] = c;
    const st = setting("#e8dcc0"); st.g.position.set(p.x + d.x * 0.62, TOP + 0.004, p.z + d.z * 0.62); st.g.rotation.y = ry + R * 2; st.g.scale.setScalar(0.9); g.add(st.g);
    const side = V(d.z, 0, -d.x);   // the setting's right hand side
    const wg = wineGlass(); wg.position.set(p.x + d.x * 0.5 + side.x * 0.2, TOP + 0.004, p.z + d.z * 0.5 + side.z * 0.2); g.add(wg); wineCol.push(wg);
    if (k === "marco") { marcoWater = waterGlass(); marcoWater.position.set(p.x + d.x * 0.5 - side.x * 0.2, TOP + 0.004, p.z + d.z * 0.5 - side.z * 0.2); g.add(marcoWater); }
  }
  // ---- CHANDELIER (brass ring + candle bulbs) + warm lights
  const chandelier = new THREE.Group(); chandelier.position.set(0, h, 0); g.add(chandelier);
  cyl(chandelier, 0.008, 0.008, 0.9, std("#3a3a3a"), 0, -0.45, 0, 6);
  lathe(chandelier, [[0, 0], [0.06, -0.02], [0.03, -0.1], [0.05, -0.16], [0, -0.18]], brass, 0, -0.9, 0, 20);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.016, 8, 48), brass); ring.rotation.x = R; ring.position.y = -1.08; chandelier.add(ring);
  const bulbM = new THREE.MeshStandardMaterial({ color: "#fff4d8", emissive: "#ffcf80", emissiveIntensity: 2.2 });
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, x = Math.cos(a) * 0.38, z = Math.sin(a) * 0.38;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.4, 6), brass); arm.position.set(x / 2, -1.0, z / 2); arm.rotation.set(Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2); chandelier.add(arm);
    lathe(chandelier, [[0, 0], [0.035, 0], [0.03, 0.03], [0.012, 0.035], [0, 0.035]], brass, x, -1.08, z, 14);
    cyl(chandelier, 0.014, 0.014, 0.1, std("#f8f1e0"), x, -1.0, z, 10);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 10), bulbM); b.scale.y = 1.5; b.position.set(x, -0.92, z); chandelier.add(b); }
  chandelier.traverse((m) => { (m as THREE.Mesh).castShadow = false; });   // no dark ring shadow on the cloth
  const chand = new THREE.PointLight("#ffd29a", 5, 9, 1.4); chand.position.set(0, h - 1.15, 0); g.add(chand);
  const candle = new THREE.PointLight("#ffb860", 1.6, 2.6, 1.6); candle.position.set(0, TOP + 0.5, -0.05); g.add(candle);
  // wall sconces (warm pools on the damask)
  for (const [x, z, ry] of [[x1 - 0.06, -1.9, -R], [x1 - 0.06, 1.5, -R], [x0 + 0.06, 1.3, R]] as const) {
    const sc = new THREE.Group(); sc.position.set(x, 1.85, z); sc.rotation.y = ry; g.add(sc);
    rbox(sc, 0.08, 0.16, 0.03, 0.01, brass, 0, 0, 0); cyl(sc, 0.012, 0.012, 0.14, brass, 0, 0.02, 0.07, 8).rotation.x = R;
    lathe(sc, [[0.03, 0], [0.09, 0.0], [0.06, 0.14], [0.03, 0.14]], new THREE.MeshStandardMaterial({ color: "#fbe6c0", emissive: "#ffbe70", emissiveIntensity: 1.1, side: THREE.DoubleSide }), 0, 0.02, 0.14, 20).castShadow = false;
    const pl = new THREE.PointLight("#ffb868", 2.2, 3.2, 1.6); pl.position.set(0, 0.1, 0.25); sc.add(pl);
  }
  g.traverse((m) => { if ((m as THREE.Mesh).isMesh && !(m as THREE.Mesh).castShadow) (m as THREE.Mesh).receiveShadow = true; });
  return { g, flames, candle, chairs, marcoWater, wineCol, chandelier };
};

/** candle flames: a gentle sway + size breathing (never a strobe); quantized so frames stay deterministic */
export const tickFlames = (d: Dining, t: number) => {
  d.flames.forEach((f, i) => { const s = 1 + 0.08 * Math.sin(t * 9 + i * 2.1) + 0.05 * Math.sin(t * 13.7 + i); f.scale.set(1, s, 1); f.rotation.z = 0.06 * Math.sin(t * 5 + i); });
  d.candle.intensity = 1.6 * (1 + 0.04 * Math.sin(t * 8.3));
};
void canvasTex;
