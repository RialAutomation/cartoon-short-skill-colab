// SETS for "Lo scontrino": the entry hall (front door; night + day) and Mamma's kitchen (day).
// Hand-built rounded room shells + KayKit Furniture / Restaurant Bits (CC0, Kay Lousberg) recoloured to natural tones.
// No outlines on scenery. Every overlapping surface >= 1 cm apart, decals on polygonOffset (no z-fighting).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex } from "./common/paint";
import { softDot } from "./cast/labpaint";

export type Models = Record<string, THREE.Object3D>;
export const MODEL_LIST = [
  "furn/lamp_table", "furn/cabinet_small", "furn/pictureframe_medium", "furn/pictureframe_standing_A", "furn/pictureframe_small_A",
  "furn/rug_rectangle_stripes_A", "furn/chair_A_wood", "furn/shelf_A_small", "furn/book_set", "furn/cactus_small_A",
  "rest/kitchencounter_straight_A_backsplash", "rest/kitchencounter_sink_backsplash", "rest/stove_multi_countertop", "rest/extractorhood",
  "rest/kitchentable_A", "rest/cuttingboard", "rest/food_ingredient_bun", "rest/food_ingredient_ham", "rest/food_ingredient_lettuce_slice",
  "rest/food_ingredient_cheese_slice", "rest/plate", "rest/jar_A_medium", "rest/jar_B_small", "rest/jar_C_medium", "rest/pot_A", "rest/papertowel",
];
export const loadModels = async (url: (f: string) => string) => {
  const L = new GLTFLoader(), out: Models = {};
  await Promise.all(MODEL_LIST.map(async (n) => { const g = await L.loadAsync(url(n + ".gltf")); out[n] = g.scene; }));
  return out;
};

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const std = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, ...o });
const rbox = (w: number, h: number, d: number, m: THREE.Material, r = 0.02) => {
  const me = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); me.castShadow = true; me.receiveShadow = true; return me;
};
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
/** place a KayKit model: uniform or per-axis scale, optional tint multiplied into its palette texture */
const put = (M: Models, name: string, x: number, y: number, z: number, o: { s?: number | [number, number, number]; ry?: number; tint?: string; shadow?: boolean } = {}) => {
  const src = M[name]; if (!src) throw new Error("missing model " + name);
  const g = src.clone(true);
  const s = o.s ?? 1; if (Array.isArray(s)) g.scale.set(s[0], s[1], s[2]); else g.scale.setScalar(s);
  g.position.set(x, y, z); g.rotation.y = o.ry ?? 0;
  g.traverse((m) => {
    const me = m as THREE.Mesh; if (!me.isMesh) return; me.castShadow = o.shadow ?? true; me.receiveShadow = true;
    const mat = (me.material as THREE.MeshStandardMaterial).clone(); mat.roughness = Math.max(mat.roughness, 0.6); mat.metalness = 0;
    if (o.tint) mat.color.multiply(new THREE.Color(o.tint)); me.material = mat;
  });
  return g;
};

// ---------- painted textures (soft storybook paint, wide seams: no shimmer) ----------
const oakFloor = () => ctex("ls_oak", 1024, 1024, (g, r) => {
  const rows = 8, h = 1024 / rows;
  for (let i = 0; i < rows; i++) { let x = -r() * 500; while (x < 1024) { const L = 380 + r() * 420;
    const c = ["#b98a56", "#c4945e", "#ad7f4d", "#bf905a", "#b48553"][Math.floor(r() * 5)]; g.fillStyle = c; g.fillRect(x, i * h, L, h);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(90,55,25,${0.06 + r() * 0.07})`; g.lineWidth = 2 + r() * 3; g.beginPath(); const yy = i * h + 8 + r() * (h - 16); g.moveTo(x, yy);
      g.bezierCurveTo(x + L * 0.3, yy + (r() - 0.5) * 14, x + L * 0.6, yy + (r() - 0.5) * 14, x + L, yy + (r() - 0.5) * 8); g.stroke(); }
    g.fillStyle = "rgba(70,40,18,0.55)"; g.fillRect(x, i * h, 5, h); x += L; }
    g.fillStyle = "rgba(70,40,18,0.6)"; g.fillRect(0, i * h, 1024, 5); }
});
const tileFloor = () => ctex("ls_tiles", 1024, 1024, (g, r) => {
  const n = 6, s = 1024 / n; g.fillStyle = "#cfc3ad"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const c = (i + j) % 2 ? ["#e6dcc6", "#ece2cc"] : ["#b9654a", "#c06d50"]; g.fillStyle = c[Math.floor(r() * 2)];
    g.fillRect(i * s + 5, j * s + 5, s - 10, s - 10); g.fillStyle = "rgba(255,255,255,0.06)"; g.fillRect(i * s + 12, j * s + 12, s * 0.5, s * 0.2); }
});
const plaster = (key: string, base: string, spec: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = spec.replace("A", String(0.03 + r() * 0.05)); const x = r() * 512, y = r() * 512, w = 6 + r() * 26; g.beginPath(); g.ellipse(x, y, w, w * 0.6, r() * 3, 0, 7); g.fill(); }
});
/** cream wallpaper with a soft sprig pattern (storybook, low contrast: no shimmer) */
const paper = () => ctex("ls_wallpaper", 512, 512, (g, r) => {
  g.fillStyle = "#efe1c3"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(200,170,120,0.18)"; g.fillRect(i * 128 + 60, 0, 10, 512); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 20 + (j % 2) * 64, y = j * 128 + 40;
    g.strokeStyle = "rgba(120,140,100,0.35)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 26); g.quadraticCurveTo(x + 4, y + 8, x + 14, y); g.stroke();
    g.fillStyle = "rgba(196,110,80,0.35)"; g.beginPath(); g.arc(x + 15, y, 7, 0, 7); g.fill(); g.fillStyle = "rgba(120,150,100,0.35)"; g.beginPath(); g.ellipse(x + 2, y + 14, 7, 4, 0.6, 0, 7); g.fill(); }
});
const greenDoor = () => ctex("ls_door", 512, 1024, (g, r) => {
  g.fillStyle = "#4e7a64"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(30,60,45,${0.05 + r() * 0.06})`; g.lineWidth = 2 + r() * 2; const x = r() * 512; g.beginPath(); g.moveTo(x, r() * 1024); g.lineTo(x + (r() - 0.5) * 6, r() * 1024); g.stroke(); }
});
/** the daytime view through the open front door / kitchen window: sky, hedge, a garden path, the house across */
const gardenView = (key: string) => ctex(key, 1024, 1024, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 560); sk.addColorStop(0, "#6aa2d8"); sk.addColorStop(1, "#cfe3ee"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5; i++) { const x = r() * 1024, y = 90 + r() * 220; g.fillStyle = "rgba(255,255,255,0.85)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 34 - 60, y + Math.sin(k) * 10, 50, 30, 0, 0, 7); g.fill(); } }
  g.fillStyle = "#d9c2a0"; g.fillRect(560, 330, 320, 260); g.fillStyle = "#a8573c"; g.beginPath(); g.moveTo(530, 340); g.lineTo(720, 230); g.lineTo(910, 340); g.fill();
  g.fillStyle = "#f3ead8"; g.fillRect(620, 400, 70, 80); g.fillRect(760, 400, 70, 80);
  for (let i = 0; i < 36; i++) { g.fillStyle = ["#4f8a46", "#5d9a50", "#477e40"][i % 3]; g.beginPath(); g.ellipse(i * 32, 600 + r() * 20, 60, 70, 0, 0, 7); g.fill(); }
  g.fillStyle = "#7fae5a"; g.fillRect(0, 640, 1024, 400);
  g.fillStyle = "#cdb48c"; g.beginPath(); g.moveTo(420, 1024); g.lineTo(470, 640); g.lineTo(560, 640); g.lineTo(640, 1024); g.fill();
});
const jacketTex = (col: string, dark: string) => ctex("ls_jacket" + col, 512, 640, (g) => {
  const ink = "#141216"; g.lineJoin = "round"; g.lineCap = "round";
  const P = (pts: number[][], fill: string, lw = 9) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = ink; g.stroke(); };
  P([[150, 90], [70, 200], [60, 520], [130, 530], [150, 250]], col);                                  // left sleeve, hanging
  P([[362, 90], [442, 200], [452, 520], [382, 530], [362, 250]], col);                                // right sleeve
  P([[150, 80], [362, 80], [380, 600], [132, 600]], col);                                              // body
  P([[190, 30], [322, 30], [340, 110], [256, 150], [172, 110]], dark);                                 // hood folded at the collar
  g.strokeStyle = ink; g.lineWidth = 6; g.beginPath(); g.moveTo(256, 140); g.lineTo(256, 596); g.stroke();   // zip
  g.strokeStyle = "#e8e2d0"; g.lineWidth = 3; g.beginPath(); g.moveTo(262, 150); g.lineTo(262, 590); g.stroke();
  P([[170, 400], [236, 400], [236, 470], [170, 470]], dark, 6); P([[276, 400], [342, 400], [342, 470], [276, 470]], dark, 6);   // pockets
  g.fillStyle = "#e9c85a"; g.beginPath(); g.arc(256, 160, 9, 0, 7); g.fill();
});

export type Hall = { root: THREE.Group; door: THREE.Group; lamp: THREE.PointLight; lampShade: THREE.Mesh; gapGlow: THREE.Mesh; gapPool: THREE.Mesh; outside: THREE.Mesh; doorHinge: THREE.Vector3 };
/** ENTRY HALL: floor y 0, door in the back wall z = 0 (opening x -0.55..0.55, 2.25 high), hall runs to z = 5, walls x = +-1.8 */
export const buildHall = (M: Models, time: "night" | "day"): Hall => {
  const root = new THREE.Group(), H = 2.9, X = 1.8, Z1 = 5.5, DX = 0.55, DH = 2.25;
  const ft = oakFloor(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(2 * X / 2.4, Z1 / 2.4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 + 1), std("#ffffff", { map: ft, roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (Z1 - 1) / 2); floor.receiveShadow = true; root.add(floor);
  const wallMat = (rx: number, ry: number) => { const t = paper(); const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); return std("#ffffff", { map: c, roughness: 0.92 }); };
  const plane = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat(w / 1.4, h / 1.4)); at(m, x, y, z, ry); m.receiveShadow = true; root.add(m); return m; };
  // back wall around the door opening, side walls, ceiling
  plane(X - DX, H, -(X + DX) / 2, H / 2, 0, 0); plane(X - DX, H, (X + DX) / 2, H / 2, 0, 0); plane(2 * DX, H - DH, 0, (H + DH) / 2, 0, 0);
  plane(Z1, H, -X, H / 2, Z1 / 2, Math.PI / 2); plane(Z1, H, X, H / 2, Z1 / 2, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1), std("#f4ecdc", { roughness: 0.95 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, Z1 / 2); root.add(ceil);
  // wainscot (sage panels) + chair rail + white skirting, standing 3 cm proud of the wall
  const sage = std("#9cae94", { roughness: 0.7 }), cream = std("#f4ecdb", { roughness: 0.6 }), wood = std("#8a5a34", { roughness: 0.6 });
  for (const [x0, x1] of [[-X, -DX - 0.12], [DX + 0.12, X]]) { const w = x1 - x0; root.add(at(rbox(w, 0.95, 0.04, sage, 0.01), (x0 + x1) / 2, 0.475, 0.02));
    for (let k = 0; k < Math.floor(w / 0.42); k++) root.add(at(rbox(0.3, 0.55, 0.03, sage, 0.012), x0 + 0.21 + k * 0.42 + (w - Math.floor(w / 0.42) * 0.42) / 2, 0.5, 0.05));
    root.add(at(rbox(w, 0.05, 0.07, cream, 0.015), (x0 + x1) / 2, 0.97, 0.035)); root.add(at(rbox(w, 0.12, 0.06, cream, 0.01), (x0 + x1) / 2, 0.06, 0.03)); }
  for (const sx of [-1, 1]) { const g = new THREE.Group(); g.add(at(rbox(Z1, 0.95, 0.04, sage, 0.01), 0, 0.475, 0)); g.add(at(rbox(Z1, 0.05, 0.07, cream, 0.015), 0, 0.97, 0.015)); g.add(at(rbox(Z1, 0.12, 0.06, cream, 0.01), 0, 0.06, 0.01));
    for (let k = 0; k < 12; k++) g.add(at(rbox(0.3, 0.55, 0.03, sage, 0.012), -Z1 / 2 + 0.3 + k * 0.42, 0.5, 0.03));
    g.rotation.y = sx * -Math.PI / 2; g.position.set(sx * (X - 0.02), 0, Z1 / 2); root.add(g); }
  // door casing (cream, rounded), jambs (reveal), threshold
  root.add(at(rbox(0.12, DH + 0.1, 0.08, cream, 0.02), -DX - 0.06, (DH + 0.1) / 2, 0.03)); root.add(at(rbox(0.12, DH + 0.1, 0.08, cream, 0.02), DX + 0.06, (DH + 0.1) / 2, 0.03));
  root.add(at(rbox(2 * DX + 0.36, 0.14, 0.09, cream, 0.025), 0, DH + 0.1, 0.035));
  for (const sx of [-1, 1]) root.add(at(rbox(0.04, DH, 0.2, cream, 0.008), sx * (DX + 0.02), DH / 2, -0.1));
  root.add(at(rbox(2 * DX, DH - DH + 0.02, 0.2, wood, 0.008), 0, 0.01, -0.1));                       // threshold strip
  // the DOOR (hinged on its left edge): sage-green painted wood, raised panels, brass knob + letter plate + peephole
  const door = new THREE.Group(), dm = std("#ffffff", { map: greenDoor(), roughness: 0.55 }), dmp = std("#5a8770", { roughness: 0.5 }), brass = std("#d0a24c", { roughness: 0.35, metalness: 0.4 });
  const slab = rbox(2 * DX - 0.01, DH - 0.03, 0.06, dm, 0.015); slab.position.set(DX, (DH - 0.03) / 2 + 0.025, 0); door.add(slab);
  for (const [px, py, pw, ph] of [[0.29, 1.55, 0.36, 0.95], [0.81, 1.55, 0.36, 0.95], [0.29, 0.5, 0.36, 0.7], [0.81, 0.5, 0.36, 0.7]]) { const p = rbox(pw, ph, 0.03, dmp, 0.012); p.position.set(px, py, 0.035); door.add(p); }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 24, 16), brass); knob.position.set(2 * DX - 0.12, 1.0, 0.07); knob.castShadow = true; door.add(knob);
  const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 24), brass); rose.rotation.x = Math.PI / 2; rose.position.set(2 * DX - 0.12, 1.0, 0.04); door.add(rose);
  const slot = rbox(0.3, 0.07, 0.02, brass, 0.008); slot.position.set(DX, 1.08, 0.05); door.add(slot);
  const peep = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.02, 16), brass); peep.rotation.x = Math.PI / 2; peep.position.set(DX, 1.62, 0.05); door.add(peep);
  door.position.set(-DX, 0, -0.08); root.add(door);
  // the glowing slit under the door + its light pool on the floor (night: the porch light outside)
  const gapGlow = new THREE.Mesh(new THREE.PlaneGeometry(2 * DX - 0.04, 0.022), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffcf86").multiplyScalar(1.05), toneMapped: true }));
  gapGlow.position.set(0, 0.012, -0.15); root.add(gapGlow);
  const gapPool = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: softDot(), color: "#ffbf70", transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  gapPool.rotation.x = -Math.PI / 2; gapPool.position.set(0, 0.006, 0.18); root.add(gapPool);
  // outside (seen only when the door is open, by day)
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: gardenView("ls_garden_door"), toneMapped: true }));
  outside.position.set(0, 1.4, -2.2); root.add(outside);
  // left: coat rail with hooks + the hanging jacket, shoe cabinet; right: console table + lamp + frames
  root.add(at(rbox(1.0, 0.09, 0.04, wood, 0.012), -1.2, 1.72, 0.05));
  for (let k = 0; k < 3; k++) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 8), brass); h.position.set(-1.55 + k * 0.35, 1.72, 0.1); root.add(h); }
  const jk = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshStandardMaterial({ map: jacketTex("#2f4a78", "#243a60"), transparent: true, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide }));
  jk.position.set(-1.2, 1.42, 0.12); jk.castShadow = true; jk.customDepthMaterial = new THREE.MeshDepthMaterial({ map: (jk.material as THREE.MeshStandardMaterial).map, alphaTest: 0.5, depthPacking: THREE.RGBADepthPacking }); root.add(jk);
  root.add(put(M, "furn/cabinet_small", -1.25, 0, 0.32, { s: [0.55, 0.5, 0.5], tint: "#e8dccb" }));
  root.add(put(M, "furn/cabinet_small", 1.3, 0, 0.32, { s: [0.65, 0.78, 0.55], tint: "#d9c0a0" }));
  const lampG = put(M, "furn/lamp_table", 1.42, 0.78, 0.3, { s: 0.42, tint: "#f6ead8" }); root.add(lampG);
  root.add(put(M, "furn/pictureframe_standing_A", 1.05, 0.78, 0.26, { s: 0.36, ry: 0.25 }));
  root.add(put(M, "furn/pictureframe_medium", 1.79, 1.6, 1.6, { s: 0.6, ry: -Math.PI / 2 }));
  root.add(put(M, "furn/pictureframe_small_A", -1.79, 1.55, 1.9, { s: 0.6, ry: Math.PI / 2 }));
  root.add(put(M, "furn/rug_rectangle_stripes_A", 0, 0, 2.4, { s: [0.42, 0.25, 0.75], ry: Math.PI / 2, tint: "#b8a898" }));
  // lamp glow: a warm bulb light + glowing shade (ON at night, OFF by day)
  const lamp = new THREE.PointLight("#ffb466", time === "night" ? 3.2 : 0, 6.5, 1.5); lamp.position.set(1.42, 1.12, 0.3); lamp.castShadow = time === "night"; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.002; root.add(lamp);
  const lampShade = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd49a").multiplyScalar(time === "night" ? 1.7 : 0.9) }));
  lampShade.position.copy(lamp.position); lampShade.visible = time === "night"; root.add(lampShade);
  if (time === "day") { gapGlow.visible = false; gapPool.visible = false; }
  return { root, door, lamp, lampShade, gapGlow, gapPool, outside, doorHinge: V(-DX, 0, -0.08) };
};

export type Kitchen = { root: THREE.Group; spots: { mom: THREE.Vector3; kid: THREE.Vector3; board: THREE.Vector3 } };
/** MAMMA'S KITCHEN (day), centred at (KX, 0, 0): counters along the back wall z = 0, window over the sink, table in the room */
export const KX = 30;
export const buildKitchen = (M: Models): Kitchen => {
  const root = new THREE.Group(), H = 2.9, X0 = KX - 2.6, X1 = KX + 2.6, Z1 = 8;
  const ft = tileFloor(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set((X1 - X0) / 1.8, Z1 / 1.8);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#ffffff", { map: ft, roughness: 0.6 })); floor.rotation.x = -Math.PI / 2; floor.position.set(KX, 0, Z1 / 2); floor.receiveShadow = true; root.add(floor);
  const wt = plaster("ls_kplaster", "#f3e6cc", "rgba(200,170,120,A)"); wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
  const wall = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const t = wt.clone(); t.needsUpdate = true; t.repeat.set(w / 1.6, h / 1.6); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std("#ffffff", { map: t, roughness: 0.95 })); at(m, x, y, z, ry); m.receiveShadow = true; root.add(m); };
  const WX0 = KX - 0.75, WX1 = KX + 0.55, WY0 = 1.25, WY1 = 2.35;    // window over the sink
  wall(WX0 - X0, H, (X0 + WX0) / 2, H / 2, 0, 0); wall(X1 - WX1, H, (WX1 + X1) / 2, H / 2, 0, 0);
  wall(WX1 - WX0, WY0, (WX0 + WX1) / 2, WY0 / 2, 0, 0); wall(WX1 - WX0, H - WY1, (WX0 + WX1) / 2, (WY1 + H) / 2, 0, 0);
  wall(Z1, H, X0, H / 2, Z1 / 2, Math.PI / 2); wall(Z1, H, X1, H / 2, Z1 / 2, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#f6efe2")); ceil.rotation.x = Math.PI / 2; ceil.position.set(KX, H, Z1 / 2); root.add(ceil);
  const cream = std("#f4ecdb", { roughness: 0.6 }), wood = std("#a8743f", { roughness: 0.6 });
  // window: frame, mullion, sill, the garden outside, linen cafe curtain
  for (const [w, h, x, y] of [[WX1 - WX0 + 0.12, 0.08, (WX0 + WX1) / 2, WY1 + 0.04], [WX1 - WX0 + 0.2, 0.07, (WX0 + WX1) / 2, WY0 - 0.03], [0.08, WY1 - WY0, WX0 - 0.02, (WY0 + WY1) / 2], [0.08, WY1 - WY0, WX1 + 0.02, (WY0 + WY1) / 2], [0.05, WY1 - WY0, (WX0 + WX1) / 2, (WY0 + WY1) / 2]] as number[][])
    root.add(at(rbox(w, h, 0.12, cream, 0.015), x, y, 0.02));
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: gardenView("ls_garden_win") })); view.position.set((WX0 + WX1) / 2, 1.6, -1.6); root.add(view);
  const cur = new THREE.Mesh(new THREE.PlaneGeometry(WX1 - WX0 + 0.1, 0.42), std("#efe4cf", { roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })); cur.position.set((WX0 + WX1) / 2, WY1 - 0.23, 0.1); root.add(cur);
  const rod = rbox(WX1 - WX0 + 0.3, 0.025, 0.025, wood, 0.01); rod.position.set((WX0 + WX1) / 2, WY1 - 0.01, 0.1); root.add(rod);
  // counters along the back wall (KayKit tiles 2 x 2 -> 0.9 m wide, 0.75 high, 0.62 deep)
  const cs: [number, number, number] = [0.45, 0.75, 0.3];
  const row: [string, number][] = [["rest/kitchencounter_straight_A_backsplash", KX - 1.8], ["rest/kitchencounter_straight_A_backsplash", KX - 0.9], ["rest/kitchencounter_sink_backsplash", KX - 0.1 + 0.0], ["rest/kitchencounter_straight_A_backsplash", KX + 0.8], ["rest/kitchencounter_straight_A_backsplash", KX + 1.7]];
  for (const [n, x] of row) root.add(put(M, n, x, 0, 0.33, { s: cs, ry: Math.PI, tint: "#f2e6d2" }));
  root.add(put(M, "rest/stove_multi_countertop", KX + 1.7, 0, 0.33, { s: [0.42, 0.75, 0.3], ry: Math.PI }));
  root.add(put(M, "rest/extractorhood", KX + 1.7, -0.25, 0.08, { s: [0.45, 0.6, 0.3], ry: 0, tint: "#e8e2d6" }));
  // open shelf with jars + pot on the wall left of the window
  root.add(at(rbox(1.1, 0.04, 0.24, wood, 0.012), KX - 1.65, 1.6, 0.14));
  root.add(put(M, "rest/jar_A_medium", KX - 2.0, 1.62, 0.14, { s: 0.3 })); root.add(put(M, "rest/jar_B_small", KX - 1.75, 1.62, 0.14, { s: 0.3 })); root.add(put(M, "rest/jar_C_medium", KX - 1.5, 1.62, 0.14, { s: 0.3 }));
  root.add(put(M, "rest/pot_A", KX - 1.2, 1.62, 0.14, { s: 0.28 }));
  root.add(put(M, "rest/papertowel", KX + 1.1, 0.75, 0.25, { s: 0.3 }));
  // the TABLE in the room: cutting board, bread rolls, ham, a plate, three brown-paper lunch bags waiting
  const T = V(KX + 0.15, 0, 2.0);
  const tbl = put(M, "rest/kitchentable_A", T.x, 0, T.z, { s: [0.62, 0.72, 0.5] }); tbl.traverse((m) => { const me = m as THREE.Mesh; if (me.isMesh) me.material = std("#b98652", { roughness: 0.6 }); }); root.add(tbl);
  const top = 0.72;
  root.add(put(M, "rest/cuttingboard", T.x - 0.2, top, T.z, { s: 0.36 }));
  root.add(put(M, "rest/food_ingredient_bun", T.x - 0.27, top + 0.05, T.z, { s: 0.3 }));
  root.add(put(M, "rest/food_ingredient_ham", T.x - 0.08, top + 0.07, T.z + 0.05, { s: 0.12 }));
  root.add(put(M, "rest/food_ingredient_cheese_slice", T.x - 0.12, top + 0.06, T.z - 0.08, { s: 0.25 }));
  root.add(put(M, "rest/plate", T.x + 0.25, top, T.z + 0.08, { s: 0.3 }));
  const bagM = std("#c49a66", { roughness: 0.95 }), bagT = std("#b58a58", { roughness: 0.95 });
  for (let k = 0; k < 3; k++) { const b = rbox(0.13, 0.2, 0.08, bagM, 0.012); b.position.set(T.x + 0.12 + k * 0.15, top + 0.1, T.z - 0.16); b.rotation.y = (k - 1) * 0.12; root.add(b);
    const f = rbox(0.13, 0.03, 0.06, bagT, 0.01); f.position.set(b.position.x, top + 0.215, T.z - 0.16); f.rotation.y = b.rotation.y; root.add(f); }
  root.add(put(M, "furn/chair_A_wood", T.x + 0.7, 0, T.z + 0.15, { s: 0.6, ry: -Math.PI / 2, tint: "#e0c8a8" }));
  root.add(put(M, "furn/rug_rectangle_stripes_A", T.x, 0, T.z + 0.2, { s: [0.55, 0.25, 0.55], tint: "#b8a898" }));
  // a framed kid drawing on the side wall + the wall clock
  root.add(put(M, "furn/pictureframe_medium", X0 + 0.01, 1.6, 2.2, { s: 0.6, ry: Math.PI / 2 }));
  return { root, spots: { mom: V(T.x - 0.74, 0, T.z + 0.6), kid: V(T.x + 0.68, 0, T.z + 0.55), board: V(T.x - 0.2, top + 0.06, T.z) } };
};
