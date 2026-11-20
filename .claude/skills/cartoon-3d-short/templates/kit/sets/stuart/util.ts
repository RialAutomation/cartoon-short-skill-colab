// shared set helpers (from kit station/station.ts: std, rbox, painted brick / stone / bark / leaf textures, makeTree)
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rng, rep } from "../../common/paint";

export const TAU = Math.PI * 2;
export const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
export const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.max(1e-3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};

// ---------------------------------------------------------------- painted textures
/** warm red-brown brick, 1 tile = 1 m x 1 m (14 courses), soft mortar, per-brick jitter, light weathering */
export const brickTex = () => ctex("kit_brick", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9b8a2"; g.fillRect(0, 0, 1024, 1024);
  const rows = 14, h = 1024 / rows, w = 1024 / 4.5;
  const cols = ["#a8553f", "#b4604a", "#9c4c38", "#ad5a44", "#b86a50", "#a24f3c"];
  for (let row = 0; row < rows; row++) for (let i = -1; i < 6; i++) {
    const x = i * w + (row % 2) * w / 2 + 4, y = row * h + 4, c = cols[Math.floor(r() * cols.length)];
    for (const ox of [0, -1024, 1024]) {
      g.fillStyle = c; g.beginPath(); g.roundRect(x + ox, y, w - 8, h - 8, 5); g.fill();
      g.fillStyle = "rgba(255,225,200,0.18)"; g.fillRect(x + ox + 4, y + 2, w - 16, 4);
      g.fillStyle = "rgba(60,25,15,0.16)"; g.fillRect(x + ox + 4, y + h - 13, w - 16, 4);
      for (let k = 0; k < 10; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "60,30,20" : "230,190,160"},0.12)`; g.fillRect(x + ox + r() * (w - 12), y + r() * (h - 12), 4, 3); }
    }
  }
  for (let i = 0; i < 10; i++) { const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 120;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(80,50,40,0.1)"); gr.addColorStop(1, "rgba(80,50,40,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
});
/** cream limestone: soft mottling, a few pores, faint block joints every 0.6 m */
export const stoneTex = () => ctex("kit_stone", 512, 512, (g, r) => {
  g.fillStyle = "#e4d8c2"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) { const x = r() * 512, y = r() * 512, rad = 20 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(200,185,160,0.35)" : "rgba(245,238,225,0.4)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(150,135,110,${0.15 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.fillStyle = "rgba(170,155,130,0.55)"; g.fillRect(0, 0, 512, 5); g.fillRect(0, 0, 5, 512);
});
/** sidewalk concrete: 1.5 m slabs, broom grain, seams, a few stains */
export const walkTex = () => ctex("kit_walk", 1024, 1024, (g, r) => {
  g.fillStyle = "#c7c3ba"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 14000; k++) { const v = 165 + r() * 55; g.fillStyle = `rgba(${v},${v - 2},${v - 8},0.3)`; g.fillRect(r() * 1024, r() * 1024, 3, 2); }
  for (let k = 0; k < 14; k++) { const x = r() * 1024, y = r() * 1024, rad = 30 + r() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(120,115,105,0.16)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.fillStyle = "rgba(110,105,96,0.7)"; for (const p of [0, 512]) { g.fillRect(p - 5, 0, 10, 1024); g.fillRect(0, p - 5, 1024, 10); }
});
/** asphalt with grain, pebbles and a faded white edge line */
export const roadTex = () => ctex("kit_road", 1024, 1024, (g, r) => {
  g.fillStyle = "#6a6c70"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 16000; k++) { const v = 85 + r() * 60; g.fillStyle = `rgba(${v},${v},${v + 3},0.25)`; const s = 2 + r() * 4; g.fillRect(r() * 1024, r() * 1024, s, s); }
  for (let k = 0; k < 12; k++) { const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(50,52,56,0.08)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
});
/** grass with tufts and colour variation (nature rule), shorter/patchier toward the walk */
export const grassTex = () => ctex("kit_grass", 1024, 1024, (g, r) => {
  g.fillStyle = "#6fa544"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 40; k++) { const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 160; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(140,190,80,0.4)" : "rgba(80,130,50,0.4)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.lineCap = "round"; g.lineWidth = 3;
  for (let k = 0; k < 2600; k++) { const x = r() * 1024, y = r() * 1024, h = 10 + r() * 16, l = (r() - 0.5) * 8;
    g.strokeStyle = r() < 0.4 ? "rgba(170,215,105,0.55)" : "rgba(70,120,40,0.55)";
    g.beginPath(); g.moveTo(x - 4 + l, y - h); g.lineTo(x, y); g.lineTo(x + 4 + l, y - h * 0.8); g.stroke(); }
  for (let k = 0; k < 18; k++) { g.fillStyle = ["#f6f2e6", "#f2d24a"][k % 2]; g.beginPath(); g.arc(r() * 1024, r() * 1024, 4, 0, TAU); g.fill(); }
});
/** bark: vertical ridges, two browns */
export const barkTex = () => ctex("kit_bark", 256, 512, (g, r) => {
  g.fillStyle = "#6e4f36"; g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 40; k++) { const x = r() * 256; g.strokeStyle = r() < 0.5 ? "rgba(50,34,22,0.6)" : "rgba(140,108,78,0.45)"; g.lineWidth = 3 + r() * 6;
    g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 64) g.lineTo(x + (r() - 0.5) * 18, y); g.stroke(); }
});
/** leaf clump: dappled greens, small leaf shapes (lit/shaded comes from the light) */
export const leafTex = () => ctex("kit_leaf", 512, 512, (g, r) => {
  g.fillStyle = "#4f8a3a"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 1500; k++) { const x = r() * 512, y = r() * 512, s = 6 + r() * 9;
    g.fillStyle = ["#3f7430", "#5e9c42", "#73b04c", "#46803a", "#8cc05a"][Math.floor(r() * 5)];
    g.beginPath(); g.ellipse(x, y, s, s * 0.55, r() * TAU, 0, TAU); g.fill(); }
});
export const signTex = () => ctex("kit_police_sign", 2048, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#26386a"); gr.addColorStop(1, "#1a2a52"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  g.strokeStyle = "#e3bf58"; g.lineWidth = 18; g.beginPath(); g.roundRect(22, 22, 2004, 468, 40); g.stroke();
  g.font = '900 250px "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#f6f2e6"; g.fillText("POLICE", 1024, 230);
  g.font = 'bold 80px Arial, sans-serif'; g.fillStyle = "#e3bf58"; g.fillText("CITY  POLICE  DEPARTMENT", 1024, 420);
});
/** glass: soft sky reflection gradient with two diagonal glints and a hint of blinds (never black) */
export const glassTex = (key: string, blinds: boolean) => ctex("kit_glass" + key, 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#b9d0e0"); gr.addColorStop(0.55, "#7f9db6"); gr.addColorStop(1, "#5d7a92"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  if (blinds) { g.fillStyle = "rgba(240,236,224,0.55)"; for (let y = 0; y < 170 + r() * 80; y += 14) g.fillRect(0, y, 256, 8); }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(40, 512); g.lineTo(110, 512); g.lineTo(256, 300); g.lineTo(256, 230); g.fill();
  g.fillStyle = "rgba(255,255,255,0.2)"; g.beginPath(); g.moveTo(0, 200); g.lineTo(0, 150); g.lineTo(120, 0); g.lineTo(160, 0); g.fill();
});
export const lobbyTex = () => ctex("kit_lobby", 1024, 512, (g, r) => {
  g.fillStyle = "#e9dcc2"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#7a5a3c"; g.fillRect(0, 380, 1024, 132);                                     // wood wainscot
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = "rgba(40,25,15,0.3)"; g.fillRect(x, 380, 4, 132); }
  g.fillStyle = "#2f4a7a"; g.fillRect(380, 120, 260, 150); g.strokeStyle = "#e3bf58"; g.lineWidth = 8; g.strokeRect(380, 120, 260, 150);   // a notice board
  for (let i = 0; i < 6; i++) { g.fillStyle = ["#f6f2e6", "#f2d24a", "#f3b0a0"][i % 3]; g.fillRect(400 + (i % 3) * 78, 140 + Math.floor(i / 3) * 62, 60, 48); }
  void r;
});

// ---------------------------------------------------------------- pieces
/** lumpy layered tree: tapered barked trunk, 3 branches, ~18 displaced leaf clumps (lit on top, shaded below) */
export const makeTree = (seed = 1, h = 5.2) => {
  const r = rng(seed * 97 + 13), g = new THREE.Group();
  const barkM = std("#ffffff", { map: rep(barkTex(), 1, 2), roughness: 0.95 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.24, h * 0.55, 14, 6), barkM); trunk.position.y = h * 0.275; trunk.castShadow = true; g.add(trunk);
  const flare = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.25, 14), barkM); flare.position.y = 0.12; g.add(flare);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + r(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 1.3, 8), barkM);
    b.position.set(Math.cos(a) * 0.3, h * 0.55 + 0.25, Math.sin(a) * 0.3); b.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); b.castShadow = true; g.add(b); }
  const leafM = [std("#ffffff", { map: rep(leafTex(), 2, 2), roughness: 0.9 }), std("#d8f0c0", { map: rep(leafTex(), 2, 2), roughness: 0.9 }), std("#bcd8a8", { map: rep(leafTex(), 2, 2), roughness: 0.9 })];
  const base = new THREE.IcosahedronGeometry(1, 3), pos = base.attributes.position;
  for (let i = 0; i < 18; i++) {
    const geo = base.clone(), p = geo.attributes.position, ph = r() * 10;
    for (let k = 0; k < p.count; k++) { const v = new THREE.Vector3(p.getX(k), p.getY(k), p.getZ(k)); const n = 1 + 0.13 * Math.sin(v.x * 4 + ph) * Math.cos(v.y * 5 - ph) + 0.08 * Math.sin(v.z * 7 + ph * 2); v.multiplyScalar(n); v.y *= 0.82; p.setXYZ(k, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    const a = r() * TAU, rr = i < 6 ? 0.3 + r() * 0.4 : 0.9 + r() * 0.7, y = h * 0.62 + (i < 6 ? 1.3 + r() * 0.9 : r() * 1.6), s = 0.75 + r() * 0.5;
    const m = new THREE.Mesh(geo, leafM[i % 3]); m.position.set(Math.cos(a) * rr, y, Math.sin(a) * rr); m.scale.setScalar(s); m.castShadow = true; m.receiveShadow = true; g.add(m);
  }
  void pos;
  return g;
};
export { ctex, rng, rep };
