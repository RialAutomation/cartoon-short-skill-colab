// KIT: police station FRONT (town piece). Realistic shapes, cartoon style: rounded/bevelled everything, painted brick,
// cream stone trim, recessed windows with frames, sills and lintels, a columned entrance canopy, a POLICE sign, steps
// with handrails, wall lanterns, sidewalk + curb + road edge, grass strips with tufts, a lumpy layered tree.
// A front door that OPENS (hinged on its left edge, swings inward) onto a lit lobby (never a void).
// Local frame: the front wall face is z = 0, the building goes back to -z, ground y = 0, centred on x = 0.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rng, rep } from "../common/paint";

const TAU = Math.PI * 2;
const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.max(1e-3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};

// ---------------------------------------------------------------- painted textures
/** warm red-brown brick, 1 tile = 1 m x 1 m (14 courses), soft mortar, per-brick jitter, light weathering */
const brickTex = () => ctex("kit_brick", 1024, 1024, (g, r) => {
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
const stoneTex = () => ctex("kit_stone", 512, 512, (g, r) => {
  g.fillStyle = "#e4d8c2"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) { const x = r() * 512, y = r() * 512, rad = 20 + r() * 60; const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(200,185,160,0.35)" : "rgba(245,238,225,0.4)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(150,135,110,${0.15 + r() * 0.2})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  g.fillStyle = "rgba(170,155,130,0.55)"; g.fillRect(0, 0, 512, 5); g.fillRect(0, 0, 5, 512);
});
/** sidewalk concrete: 1.5 m slabs, broom grain, seams, a few stains */
const walkTex = () => ctex("kit_walk", 1024, 1024, (g, r) => {
  g.fillStyle = "#c7c3ba"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 14000; k++) { const v = 165 + r() * 55; g.fillStyle = `rgba(${v},${v - 2},${v - 8},0.3)`; g.fillRect(r() * 1024, r() * 1024, 3, 2); }
  for (let k = 0; k < 14; k++) { const x = r() * 1024, y = r() * 1024, rad = 30 + r() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(120,115,105,0.16)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.fillStyle = "rgba(110,105,96,0.7)"; for (const p of [0, 512]) { g.fillRect(p - 5, 0, 10, 1024); g.fillRect(0, p - 5, 1024, 10); }
});
/** asphalt with grain, pebbles and a faded white edge line */
const roadTex = () => ctex("kit_road", 1024, 1024, (g, r) => {
  g.fillStyle = "#6a6c70"; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 16000; k++) { const v = 85 + r() * 60; g.fillStyle = `rgba(${v},${v},${v + 3},0.25)`; const s = 2 + r() * 4; g.fillRect(r() * 1024, r() * 1024, s, s); }
  for (let k = 0; k < 12; k++) { const x = r() * 1024, y = r() * 1024, rad = 60 + r() * 140; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, "rgba(50,52,56,0.08)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
});
/** grass with tufts and colour variation (nature rule), shorter/patchier toward the walk */
const grassTex = () => ctex("kit_grass", 1024, 1024, (g, r) => {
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
const barkTex = () => ctex("kit_bark", 256, 512, (g, r) => {
  g.fillStyle = "#6e4f36"; g.fillRect(0, 0, 256, 512);
  for (let k = 0; k < 40; k++) { const x = r() * 256; g.strokeStyle = r() < 0.5 ? "rgba(50,34,22,0.6)" : "rgba(140,108,78,0.45)"; g.lineWidth = 3 + r() * 6;
    g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= 512; y += 64) g.lineTo(x + (r() - 0.5) * 18, y); g.stroke(); }
});
/** leaf clump: dappled greens, small leaf shapes (lit/shaded comes from the light) */
const leafTex = () => ctex("kit_leaf", 512, 512, (g, r) => {
  g.fillStyle = "#4f8a3a"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 1500; k++) { const x = r() * 512, y = r() * 512, s = 6 + r() * 9;
    g.fillStyle = ["#3f7430", "#5e9c42", "#73b04c", "#46803a", "#8cc05a"][Math.floor(r() * 5)];
    g.beginPath(); g.ellipse(x, y, s, s * 0.55, r() * TAU, 0, TAU); g.fill(); }
});
const signTex = () => ctex("kit_police_sign", 2048, 512, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#26386a"); gr.addColorStop(1, "#1a2a52"); g.fillStyle = gr; g.fillRect(0, 0, 2048, 512);
  g.strokeStyle = "#e3bf58"; g.lineWidth = 18; g.beginPath(); g.roundRect(22, 22, 2004, 468, 40); g.stroke();
  g.font = '900 250px "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#f6f2e6"; g.fillText("POLICE", 1024, 230);
  g.font = 'bold 80px Arial, sans-serif'; g.fillStyle = "#e3bf58"; g.fillText("CITY  POLICE  DEPARTMENT", 1024, 420);
});
/** glass: soft sky reflection gradient with two diagonal glints and a hint of blinds (never black) */
const glassTex = (key: string, blinds: boolean) => ctex("kit_glass" + key, 256, 512, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#b9d0e0"); gr.addColorStop(0.55, "#7f9db6"); gr.addColorStop(1, "#5d7a92"); g.fillStyle = gr; g.fillRect(0, 0, 256, 512);
  if (blinds) { g.fillStyle = "rgba(240,236,224,0.55)"; for (let y = 0; y < 170 + r() * 80; y += 14) g.fillRect(0, y, 256, 8); }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(40, 512); g.lineTo(110, 512); g.lineTo(256, 300); g.lineTo(256, 230); g.fill();
  g.fillStyle = "rgba(255,255,255,0.2)"; g.beginPath(); g.moveTo(0, 200); g.lineTo(0, 150); g.lineTo(120, 0); g.lineTo(160, 0); g.fill();
});
const lobbyTex = () => ctex("kit_lobby", 1024, 512, (g, r) => {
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
/** a window: recessed glass, white rounded frame with a cross mullion, stone sill + lintel */
const makeWindow = (p: THREE.Object3D, x: number, y: number, w: number, h: number, frameM: THREE.Material, stoneM: THREE.Material, glassM: THREE.Material) => {
  const g = new THREE.Group(); g.position.set(x, y, 0); p.add(g);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glassM); back.position.z = 0.015; g.add(back);   // glass on the wall face, framed proud of it
  const t = 0.1;
  rbox(g, w + t, t, 0.12, 0.04, frameM, 0, h / 2, 0.05); rbox(g, w + t, t, 0.12, 0.04, frameM, 0, -h / 2, 0.05);
  rbox(g, t, h + t, 0.12, 0.04, frameM, -w / 2, 0, 0.05); rbox(g, t, h + t, 0.12, 0.04, frameM, w / 2, 0, 0.05);
  rbox(g, 0.06, h, 0.06, 0.025, frameM, 0, 0, 0.04); rbox(g, w, 0.06, 0.06, 0.025, frameM, 0, h * 0.18, 0.04);
  rbox(g, w + 0.36, 0.1, 0.24, 0.04, stoneM, 0, -h / 2 - 0.1, 0.08);                    // sill
  rbox(g, w + 0.3, 0.22, 0.12, 0.04, stoneM, 0, h / 2 + 0.16, 0.04);                     // lintel
  rbox(g, 0.16, 0.24, 0.14, 0.04, stoneM, 0, h / 2 + 0.17, 0.08);                        // keystone
};

export type Station = { g: THREE.Group; door: THREE.Group; setDoor: (k: number) => void;
  /** world-frame points (station local): the doorway centre at the threshold, a spot on the top step outside */
  doorway: THREE.Vector3; outside: THREE.Vector3; inside: THREE.Vector3 };
export const DOORW = { w: 1.3, h: 2.35, x: 0, sill: 0.54 };   // door opening (sill = top of the steps)

export const makeStation = (env?: THREE.Texture): Station => {
  const g = new THREE.Group();
  const W = 13, H = 7.2, D = 7, B = DOORW.sill;
  const brickM = std("#ffffff", { map: rep(brickTex(), W / 1.6, H / 1.6), roughness: 0.9 });
  const stoneM = std("#ffffff", { map: rep(stoneTex(), 2, 1), roughness: 0.85 });
  const frameM = std("#f4f1ea", { roughness: 0.5 });
  const navyM = std("#26386a", { roughness: 0.45, metalness: 0.1 });
  const glassM = new THREE.MeshStandardMaterial({ map: glassTex("a", true), roughness: 0.15, metalness: 0.2, envMap: env, envMapIntensity: 0.6 });
  const glassM2 = new THREE.MeshStandardMaterial({ map: glassTex("b", false), roughness: 0.15, metalness: 0.2, envMap: env, envMapIntensity: 0.6 });
  // main body: two wings either side of a front-projecting entrance bay (all rounded)
  const bayW = 4.6, wingW = (W - bayW) / 2;
  for (const s of [-1, 1]) {   // wings, built around a gap so no wall covers the door
    rbox(g, wingW + 0.2, H, D, 0.12, brickM, s * (bayW / 2 + wingW / 2 - 0.1), H / 2, -D / 2);
  }
  // entrance bay: projects 0.45 m, a cream stone frame round the brick, a taller parapet; door opening left free
  const bz = 0.45, bayH = H + 0.6;
  const bay = new THREE.Group(); g.add(bay);
  const ow = DOORW.w + 1.2;   // opening in the bay for the recessed entry
  for (const s of [-1, 1]) rbox(bay, (bayW - ow) / 2, bayH, D + bz, 0.12, brickM, s * (ow / 2 + (bayW - ow) / 4), bayH / 2, -D / 2 + bz / 2);
  rbox(bay, ow + 0.1, bayH - 3.6, D + bz, 0.12, brickM, 0, 3.6 + (bayH - 3.6) / 2, -D / 2 + bz / 2);         // above the entry
  for (const s of [-1, 1]) rbox(bay, 0.42, bayH + 0.05, 0.3, 0.1, stoneM, s * bayW / 2, bayH / 2, bz + 0.05);   // stone pilasters
  // recessed entry porch (1.0 m deep) with a stone surround, the door at its back
  const recess = 1.0, porchBack = bz - recess;
  for (const s of [-1, 1]) rbox(bay, 0.24, 3.6, recess + 0.02, 0.06, stoneM, s * (ow / 2 - 0.12), 1.8, bz - recess / 2);
  rbox(bay, ow, 0.24, recess, 0.06, stoneM, 0, 3.6 - 0.12, bz - recess / 2);                                  // porch ceiling
  rbox(bay, ow + 0.6, 0.36, 0.3, 0.1, stoneM, 0, 3.75, bz + 0.1);                                             // entry head
  // the door wall at the back of the porch: stone panels around the opening
  const dw = DOORW.w, dh = DOORW.h;
  for (const s of [-1, 1]) rbox(bay, (ow - 0.48 - dw) / 2, 3.6, 0.2, 0.04, stoneM, s * (dw / 2 + (ow - 0.48 - dw) / 4), 1.8, porchBack - 0.1);
  rbox(bay, dw + 0.02, 3.6 - B - dh, 0.2, 0.04, stoneM, 0, B + dh + (3.6 - B - dh) / 2, porchBack - 0.1);
  // transom glass over the door + door frame (rounded white trim)
  const tr = new THREE.Mesh(new THREE.PlaneGeometry(dw - 0.1, 0.5), glassM2); tr.position.set(0, B + dh + 0.38, porchBack + 0.005); bay.add(tr);
  rbox(bay, dw + 0.16, 0.1, 0.12, 0.04, frameM, 0, B + dh + 0.05, porchBack);
  for (const s of [-1, 1]) rbox(bay, 0.1, dh + 0.1, 0.12, 0.04, frameM, s * (dw / 2 + 0.03), B + dh / 2, porchBack);
  // lobby behind the door: lit room (warm walls, wood wainscot, notice board, tiled floor, ceiling light)
  const lobby = new THREE.Group(); lobby.position.set(0, B, porchBack - 0.2); g.add(lobby);
  const lobW = DOORW.w + 1.1, lobD = 3.2, lobH = 3;
  const lw = new THREE.Mesh(new THREE.PlaneGeometry(lobW, lobH), std("#ffffff", { map: lobbyTex(), roughness: 0.9 })); lw.position.set(0, lobH / 2, -lobD); lobby.add(lw);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(lobD, lobH), std("#e9dcc2", { roughness: 0.9 })); sw.position.set(s * lobW / 2, lobH / 2, -lobD / 2); sw.rotation.y = -s * Math.PI / 2; lobby.add(sw); }
  const lf = new THREE.Mesh(new THREE.PlaneGeometry(lobW, lobD), std("#c9bca4", { map: rep(walkTex(), 2, 2), roughness: 0.6 })); lf.rotation.x = -Math.PI / 2; lf.position.set(0, 0.002, -lobD / 2); lf.receiveShadow = true; lobby.add(lf);
  const lc = new THREE.Mesh(new THREE.PlaneGeometry(lobW, lobD), std("#f2ede2")); lc.rotation.x = Math.PI / 2; lc.position.set(0, lobH, -lobD / 2); lobby.add(lc);
  rbox(lobby, 1.0, 0.06, 0.5, 0.03, new THREE.MeshStandardMaterial({ color: "#fff6e0", emissive: "#fff2d0", emissiveIntensity: 0.8 }), 0, lobH - 0.04, -1.4);
  rbox(lobby, 2.0, 1.05, 0.6, 0.05, std("#8a6040", { roughness: 0.6 }), 0.6, 0.525, -2.5);                     // front desk
  rbox(lobby, 2.1, 0.06, 0.7, 0.03, std("#e8e0d0", { roughness: 0.4 }), 0.6, 1.08, -2.5);
  const lobLight = new THREE.PointLight("#fff0d8", 6, 6, 1.6); lobLight.position.set(0, lobH - 0.4, -1.4); lobby.add(lobLight);
  // the DOOR: navy painted frame, big glass panel with a gold "POLICE" decal band, push bar; hinged on the LEFT edge, swings inward
  const door = new THREE.Group(); door.position.set(-dw / 2, B, porchBack - 0.02); bay.add(door);
  const leaf = new THREE.Group(); leaf.position.x = dw / 2; door.add(leaf);
  const fw = 0.14;
  rbox(leaf, dw - 0.04, fw, 0.07, 0.03, navyM, 0, dh - fw / 2, 0); rbox(leaf, dw - 0.04, 0.32, 0.07, 0.03, navyM, 0, 0.16, 0);
  for (const s of [-1, 1]) rbox(leaf, fw, dh, 0.07, 0.03, navyM, s * (dw / 2 - 0.02 - fw / 2), dh / 2, 0);
  const dg = new THREE.Mesh(new THREE.PlaneGeometry(dw - 2 * fw - 0.04, dh - 0.32 - fw), new THREE.MeshStandardMaterial({ color: "#c8dcea", transparent: true, opacity: 0.38, roughness: 0.05, metalness: 0.1, envMap: env, depthWrite: false, side: THREE.DoubleSide }));
  dg.position.set(0, 0.32 + (dh - 0.32 - fw) / 2, 0); dg.renderOrder = 2; leaf.add(dg);
  rbox(leaf, dw - 0.3, 0.1, 0.02, 0.01, std("#e3bf58", { metalness: 0.5, roughness: 0.35 }), 0, 1.55, 0.04);
  const bar = rbox(leaf, 0.75, 0.05, 0.05, 0.024, std("#d8dadc", { metalness: 0.85, roughness: 0.25, envMap: env }), 0.15, 1.0, 0.09);
  for (const s of [-1, 1]) rbox(leaf, 0.04, 0.04, 0.07, 0.015, std("#d8dadc", { metalness: 0.85, roughness: 0.25 }), 0.15 + s * 0.33, 1.0, 0.06);
  void bar;
  for (const y of [0.3, dh - 0.3]) { const hg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.14, 10), std("#b8a060", { metalness: 0.7, roughness: 0.3 })); hg.position.set(0.0, y, 0.0); door.add(hg); }
  const setDoor = (k: number) => { door.rotation.y = 1.45 * Math.max(0, Math.min(1, k)); };   // inward (toward -z)
  // sign over the entry
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshStandardMaterial({ map: signTex(), roughness: 0.5 }));
  sign.position.set(0, 4.55, bz + 0.12); g.add(sign);
  rbox(g, 3.8, 1.06, 0.1, 0.05, stoneM, 0, 4.55, bz + 0.05);
  // windows: ground floor 2 per wing, upper floor 2 per wing + 1 over the bay sign
  const wy0 = 2.0, wy1 = 5.4;
  for (const s of [-1, 1]) for (const k of [0, 1]) { const x = s * (bayW / 2 + 1.1 + k * 2.1);
    makeWindow(g, x, wy0 + 0.2, 1.3, 1.8, frameM, stoneM, glassM); makeWindow(g, x, wy1, 1.3, 1.6, frameM, stoneM, k ? glassM2 : glassM); }
  for (const s of [-1, 1]) makeWindow(bay, s * 1.05, 6.15, 0.8, 1.2, frameM, stoneM, glassM2);
  bay.children.forEach((c) => { if ((c as THREE.Group).isGroup && c !== door && c.position.y > 6) c.position.z = bz; });
  // trims: stone base plinth, string course between floors, cornice + parapet cap (rounded)
  rbox(g, W + 0.2, 0.7, 0.18, 0.06, stoneM, 0, 0.35, 0.02);
  for (const s of [-1, 1]) { rbox(g, wingW, 0.22, 0.16, 0.06, stoneM, s * (bayW / 2 + wingW / 2), 4.0, 0.03); rbox(g, wingW + 0.1, 0.34, 0.34, 0.12, stoneM, s * (bayW / 2 + wingW / 2), H - 0.1, 0.06); }
  rbox(bay, bayW + 0.5, 0.42, 0.4, 0.14, stoneM, 0, bayH - 0.1, bz + 0.08);
  for (const s of [-1, 1]) rbox(g, 0.36, H, 0.22, 0.08, stoneM, s * (W / 2 - 0.1), H / 2, 0.04);               // corner quoins
  // wall lanterns either side of the entry (warm glass, no blown-out white)
  for (const s of [-1, 1]) {
    const x = s * (ow / 2 + 0.55), lg = new THREE.Group(); lg.position.set(x, 2.75, bz + 0.15); g.add(lg);
    rbox(lg, 0.16, 0.3, 0.08, 0.03, std("#2a2b30", { metalness: 0.4 }), 0, 0, -0.06);
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.38, 14), new THREE.MeshStandardMaterial({ color: "#ffe7b0", emissive: "#ffd890", emissiveIntensity: 0.55, roughness: 0.3 })); gl.position.set(0, 0, 0.14); lg.add(gl);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.16, 14), std("#2a2b30", { metalness: 0.4 })); cap.position.set(0, 0.27, 0.14); lg.add(cap);
    const bot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), std("#2a2b30", { metalness: 0.4 })); bot.position.set(0, -0.22, 0.14); lg.add(bot);
  }
  // steps: 3 rounded stone steps up to the porch, cheek walls, brass handrails on round posts
  const stepW = ow + 0.9, nSteps = 3, rise = B / nSteps, run = 0.36;
  const stepM = std("#ffffff", { map: rep(stoneTex(), 5, 1), roughness: 0.85 });
  for (let i = 0; i < nSteps; i++) rbox(g, stepW - i * 0.0, rise * (i + 1), run, 0.05, stepM, 0, rise * (i + 1) / 2, bz + (nSteps - i) * run - run / 2 + 0.02);
  rbox(g, ow, B, recess + 0.02, 0.04, stepM, 0, B / 2, bz - recess / 2);                                     // porch floor
  const railM = std("#b8a060", { metalness: 0.75, roughness: 0.3, envMap: env });
  for (const s of [-1, 1]) {
    const x = s * (stepW / 2 - 0.12), z0 = bz + nSteps * run + 0.02, z1 = bz + 0.1;
    rbox(g, 0.24, B + 0.3, nSteps * run + 0.1, 0.06, stoneM, s * (stepW / 2 + 0.12), (B + 0.3) / 2, bz + nSteps * run / 2 + 0.02);
    for (const [z, y] of [[z0 - 0.08, 0.05], [z1, B]] as [number, number][]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 10), railM); p.position.set(x, y + 0.47, z); p.castShadow = true; g.add(p); }
    const a = new THREE.Vector3(x, 0.05 + 0.95, z0 - 0.08), b = new THREE.Vector3(x, B + 0.95, z1);
    const curve = new THREE.CatmullRomCurve3([a.clone().add(new THREE.Vector3(0, -0.05, 0.06)), a, b, b.clone().add(new THREE.Vector3(0, -0.04, -0.12))]);
    const rail = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.035, 10), railM); rail.castShadow = true; g.add(rail);
  }
  // ground: sidewalk (with a curb), road edge, grass strips with tufts, a tree on each side, low hedges
  const walkD = 4.2, wz = bz + nSteps * run + walkD / 2;
  const walk = new THREE.Mesh(new THREE.BoxGeometry(30, 0.12, walkD + nSteps * run + 1.2), std("#ffffff", { map: rep(walkTex(), 30 / 3, (walkD + 2) / 3), roughness: 0.92 }));
  walk.position.set(0, -0.06, wz - (nSteps * run + 1.2) / 2 + 0.6 - 0.6); walk.receiveShadow = true; g.add(walk);
  const walkFront = bz + nSteps * run + walkD;
  const curb = rbox(g, 30, 0.2, 0.3, 0.06, std("#cfcac0", { roughness: 0.85 }), 0, -0.02, walkFront + 0.15); void curb;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), std("#ffffff", { map: rep(roadTex(), 10, 4), roughness: 0.95 })); road.rotation.x = -Math.PI / 2; road.position.set(0, -0.1, walkFront + 6.3); road.receiveShadow = true; g.add(road);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(30, 0.14), std("#efe9d6", { roughness: 0.9 })); line.rotation.x = -Math.PI / 2; line.position.set(0, -0.095, walkFront + 0.75); g.add(line);
  const grassM = std("#ffffff", { map: rep(grassTex(), 3, 1), roughness: 0.95 });
  for (const s of [-1, 1]) {
    const gx = s * (stepW / 2 + 2.6), gw = 4.2;
    const bed = rbox(g, gw, 0.16, 1.7, 0.06, std("#bfb8aa", { roughness: 0.9 }), gx, 0.04, bz + 1.0); void bed;
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(gw - 0.2, 1.5), grassM); gr.rotation.x = -Math.PI / 2; gr.position.set(gx, 0.125, bz + 1.0); gr.receiveShadow = true; g.add(gr);
    for (let i = 0; i < 5; i++) { const hb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), std("#ffffff", { map: rep(leafTex(), 1, 1), roughness: 0.9 })); hb.scale.set(1, 0.75, 0.8); hb.position.set(gx - gw / 2 + 0.5 + i * (gw - 1) / 4, 0.42, bz + 0.45); hb.castShadow = true; g.add(hb); }
  }
  const tree = makeTree(3, 5.6); tree.position.set(stepW / 2 + 3.0, 0, walkFront - 0.9); g.add(tree);
  const tree2 = makeTree(7, 5.0); tree2.position.set(-(stepW / 2 + 6.2), 0, walkFront - 1.2); g.add(tree2);
  for (const t of [tree, tree2]) { const pit = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), std("#6a4a32", { roughness: 1 })); pit.rotation.x = -Math.PI / 2; pit.position.set(t.position.x, 0.005, t.position.z); g.add(pit); }
  // flagpole on the right lawn
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 7.5, 12), std("#d8dadc", { metalness: 0.8, roughness: 0.3, envMap: env })); fp.position.set(stepW / 2 + 2.6, 3.75, bz + 1.5); fp.castShadow = true; g.add(fp);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), std("#e3bf58", { metalness: 0.7, roughness: 0.3 })); ball.position.set(fp.position.x, 7.55, fp.position.z); g.add(ball);
  const doorway = new THREE.Vector3(0, B, porchBack), outside = new THREE.Vector3(0, B, bz - 0.1), inside = new THREE.Vector3(0, B, porchBack - 1.6);
  return { g, door, setDoor, doorway, outside, inside };
};
