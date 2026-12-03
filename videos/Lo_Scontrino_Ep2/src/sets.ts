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
  "rest/food_ingredient_cheese_slice", "rest/plate", "rest/jar_A_medium", "rest/jar_B_small", "rest/jar_C_medium", "rest/pot_A", "rest/papertowel", "furn/bed_single_A", "furn/armchair", "furn/lamp_standing", "furn/shelf_B_small_decorated", "furn/cabinet_medium_decorated", "furn/rug_oval_A", "furn/chair_B_wood", "furn/pillow_A", "furn/book_single", "furn/table_medium", "rest/chair_stool", "furn/bed_double_A", "furn/couch_pillows", "furn/pictureframe_large_A", "furn/cabinet_small_decorated",
];
export const loadModels = async (url: (f: string) => string) => {
  const L = new GLTFLoader(), out: Models = {};
  await Promise.all(MODEL_LIST.map(async (n) => { const g = await L.loadAsync(url(n + ".gltf")); out[n] = g.scene; }));
  return out;
};

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const std = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, metalness: 0, ...o });
export const rbox = (w: number, h: number, d: number, m: THREE.Material, r = 0.02) => {
  const me = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); me.castShadow = true; me.receiveShadow = true; return me;
};
export const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
/** place a KayKit model: uniform or per-axis scale, optional tint multiplied into its palette texture */
export const put = (M: Models, name: string, x: number, y: number, z: number, o: { s?: number | [number, number, number]; ry?: number; tint?: string; shadow?: boolean } = {}) => {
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
export const oakFloor = () => ctex("ls_oak", 1024, 1024, (g, r) => {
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
export const plaster = (key: string, base: string, spec: string) => ctex(key, 512, 512, (g, r) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = spec.replace("A", String(0.03 + r() * 0.05)); const x = r() * 512, y = r() * 512, w = 6 + r() * 26; g.beginPath(); g.ellipse(x, y, w, w * 0.6, r() * 3, 0, 7); g.fill(); }
});
/** cream wallpaper with a soft sprig pattern (storybook, low contrast: no shimmer) */
export const paper = () => ctex("ls_wallpaper", 512, 512, (g, r) => {
  g.fillStyle = "#efe1c3"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) { g.fillStyle = "rgba(200,170,120,0.18)"; g.fillRect(i * 128 + 60, 0, 10, 512); }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128 + 20 + (j % 2) * 64, y = j * 128 + 40;
    g.strokeStyle = "rgba(120,140,100,0.35)"; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 26); g.quadraticCurveTo(x + 4, y + 8, x + 14, y); g.stroke();
    g.fillStyle = "rgba(196,110,80,0.35)"; g.beginPath(); g.arc(x + 15, y, 7, 0, 7); g.fill(); g.fillStyle = "rgba(120,150,100,0.35)"; g.beginPath(); g.ellipse(x + 2, y + 14, 7, 4, 0.6, 0, 7); g.fill(); }
});
export const greenDoor = () => ctex("ls_door", 512, 1024, (g, r) => {
  g.fillStyle = "#4e7a64"; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(30,60,45,${0.05 + r() * 0.06})`; g.lineWidth = 2 + r() * 2; const x = r() * 512; g.beginPath(); g.moveTo(x, r() * 1024); g.lineTo(x + (r() - 0.5) * 6, r() * 1024); g.stroke(); }
});
/** the daytime view through the open front door / kitchen window: sky, hedge, a garden path, the house across */
export const gardenView = (key: string) => ctex(key, 1024, 1024, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 560); sk.addColorStop(0, "#6aa2d8"); sk.addColorStop(1, "#cfe3ee"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 5; i++) { const x = r() * 1024, y = 90 + r() * 220; g.fillStyle = "rgba(255,255,255,0.85)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 34 - 60, y + Math.sin(k) * 10, 50, 30, 0, 0, 7); g.fill(); } }
  g.fillStyle = "#d9c2a0"; g.fillRect(560, 330, 320, 260); g.fillStyle = "#a8573c"; g.beginPath(); g.moveTo(530, 340); g.lineTo(720, 230); g.lineTo(910, 340); g.fill();
  g.fillStyle = "#f3ead8"; g.fillRect(620, 400, 70, 80); g.fillRect(760, 400, 70, 80);
  for (let i = 0; i < 36; i++) { g.fillStyle = ["#4f8a46", "#5d9a50", "#477e40"][i % 3]; g.beginPath(); g.ellipse(i * 32, 600 + r() * 20, 60, 70, 0, 0, 7); g.fill(); }
  g.fillStyle = "#7fae5a"; g.fillRect(0, 640, 1024, 400);
  g.fillStyle = "#cdb48c"; g.beginPath(); g.moveTo(420, 1024); g.lineTo(470, 640); g.lineTo(560, 640); g.lineTo(640, 1024); g.fill();
});
/** the night view through the open front door: deep navy starry sky, the house across with warm lit windows, a warm street lamp */
export const nightGarden = (key: string) => ctex(key, 1024, 1024, (g, r) => {
  const sk = g.createLinearGradient(0, 0, 0, 640); sk.addColorStop(0, "#0c1a3c"); sk.addColorStop(0.7, "#22385e"); sk.addColorStop(1, "#3a4f6e"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(235,240,255,${0.35 + r() * 0.6})`; g.beginPath(); g.arc(r() * 1024, r() * 420, 1.2 + r() * 2.2, 0, 7); g.fill(); }
  g.fillStyle = "#5a4a3c"; g.fillRect(560, 330, 320, 260); g.fillStyle = "#3e2a24"; g.beginPath(); g.moveTo(530, 340); g.lineTo(720, 230); g.lineTo(910, 340); g.fill();
  for (const x of [620, 760]) { const wg = g.createRadialGradient(x + 35, 440, 4, x + 35, 440, 90); wg.addColorStop(0, "rgba(255,200,120,0.55)"); wg.addColorStop(1, "rgba(255,200,120,0)"); g.fillStyle = wg; g.fillRect(x - 60, 340, 190, 200); g.fillStyle = "#ffcf86"; g.fillRect(x, 400, 70, 80); }
  for (let i = 0; i < 36; i++) { g.fillStyle = ["#24402c", "#2c4a32", "#203a28"][i % 3]; g.beginPath(); g.ellipse(i * 32, 600 + r() * 20, 60, 70, 0, 0, 7); g.fill(); }
  g.fillStyle = "#2e3e2a"; g.fillRect(0, 640, 1024, 400);
  g.fillStyle = "#6e6250"; g.beginPath(); g.moveTo(420, 1024); g.lineTo(470, 640); g.lineTo(560, 640); g.lineTo(640, 1024); g.fill();
  const lg = g.createRadialGradient(250, 300, 4, 250, 300, 220); lg.addColorStop(0, "rgba(255,206,130,0.7)"); lg.addColorStop(1, "rgba(255,206,130,0)"); g.fillStyle = lg; g.fillRect(0, 60, 520, 600);
  g.fillStyle = "#1c1c22"; g.fillRect(244, 300, 12, 360); g.fillStyle = "#ffe2a8"; g.beginPath(); g.arc(250, 300, 18, 0, 7); g.fill();
});
export const jacketTex = (col: string, dark: string) => ctex("ls_jacket" + col, 512, 640, (g) => {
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

export type Hall = { root: THREE.Group; door: THREE.Group; sideDoor: THREE.Group; teenLight: THREE.PointLight; lamp: THREE.PointLight; lampShade: THREE.Mesh; gapGlow: THREE.Mesh; gapPool: THREE.Mesh; outside: THREE.Mesh; doorHinge: THREE.Vector3 };
/** ENTRY HALL: floor y 0, door in the back wall z = 0 (opening x -0.55..0.55, 2.25 high), hall runs to z = 5, walls x = +-1.8 */
export const buildHall = (M: Models, tm: "night" | "day" | "eve"): Hall => {
  const time = tm === "day" ? "day" : "night";
  const root = new THREE.Group(), H = 2.9, X = 1.8, Z1 = 5.5, DX = 0.55, DH = 2.25;
  const ft = oakFloor(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(2 * X / 2.4, Z1 / 2.4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1 + 1), std("#ffffff", { map: ft, roughness: 0.55 })); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, (Z1 - 1) / 2); floor.receiveShadow = true; root.add(floor);
  const wallMat = (rx: number, ry: number) => { const t = paper(); const c = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); return std("#ffffff", { map: c, roughness: 0.92 }); };
  const plane = (w: number, h: number, x: number, y: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat(w / 1.4, h / 1.4)); at(m, x, y, z, ry); m.receiveShadow = true; root.add(m); return m; };
  // back wall around the door opening, side walls, ceiling
  plane(X - DX, H, -(X + DX) / 2, H / 2, 0, 0); plane(X - DX, H, (X + DX) / 2, H / 2, 0, 0); plane(2 * DX, H - DH, 0, (H + DH) / 2, 0, 0);
  const SZ0 = 2.9, SZ1 = 3.85, SH = 2.15;   // the side doorway (your bedroom) in the left wall
  plane(SZ0, H, -X, H / 2, SZ0 / 2, Math.PI / 2); plane(Z1 - SZ1, H, -X, H / 2, (SZ1 + Z1) / 2, Math.PI / 2); plane(SZ1 - SZ0, H - SH, -X, (H + SH) / 2, (SZ0 + SZ1) / 2, Math.PI / 2);
  plane(Z1, H, X, H / 2, Z1 / 2, -Math.PI / 2);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, Z1), std("#f4ecdc", { roughness: 0.95 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, Z1 / 2); root.add(ceil);
  // wainscot (sage panels) + chair rail + white skirting, standing 3 cm proud of the wall
  const sage = std("#9cae94", { roughness: 0.7 }), cream = std("#f4ecdb", { roughness: 0.6 }), wood = std("#8a5a34", { roughness: 0.6 });
  for (const [x0, x1] of [[-X, -DX - 0.12], [DX + 0.12, X]]) { const w = x1 - x0; root.add(at(rbox(w, 0.95, 0.04, sage, 0.01), (x0 + x1) / 2, 0.475, 0.02));
    for (let k = 0; k < Math.floor(w / 0.42); k++) root.add(at(rbox(0.3, 0.55, 0.03, sage, 0.012), x0 + 0.21 + k * 0.42 + (w - Math.floor(w / 0.42) * 0.42) / 2, 0.5, 0.05));
    root.add(at(rbox(w, 0.05, 0.07, cream, 0.015), (x0 + x1) / 2, 0.97, 0.035)); root.add(at(rbox(w, 0.12, 0.06, cream, 0.01), (x0 + x1) / 2, 0.06, 0.03)); }
  const wains = (sx: number, z0: number, z1: number) => { const L = z1 - z0, g = new THREE.Group(); g.add(at(rbox(L, 0.95, 0.04, sage, 0.01), 0, 0.475, 0)); g.add(at(rbox(L, 0.05, 0.07, cream, 0.015), 0, 0.97, 0.015)); g.add(at(rbox(L, 0.12, 0.06, cream, 0.01), 0, 0.06, 0.01));
    const n = Math.floor((L - 0.1) / 0.42); for (let k = 0; k < n; k++) g.add(at(rbox(0.3, 0.55, 0.03, sage, 0.012), -L / 2 + (L - n * 0.42) / 2 + 0.21 + k * 0.42, 0.5, 0.03));
    g.rotation.y = sx * -Math.PI / 2; g.position.set(sx * (X - 0.02), 0, (z0 + z1) / 2); root.add(g); };
  wains(1, 0, Z1); wains(-1, 0, SZ0 - 0.1); wains(-1, SZ1 + 0.1, Z1);
  // side door casing + the bedroom behind it (dim, a poster, a bed end) + its door, hinged at the far edge, swinging into the room
  root.add(at(rbox(0.08, SH + 0.1, 0.12, cream, 0.02), -X + 0.03, (SH + 0.1) / 2, SZ0 - 0.06)); root.add(at(rbox(0.08, SH + 0.1, 0.12, cream, 0.02), -X + 0.03, (SH + 0.1) / 2, SZ1 + 0.06));
  root.add(at(rbox(0.09, 0.12, SZ1 - SZ0 + 0.3, cream, 0.025), -X + 0.035, SH + 0.08, (SZ0 + SZ1) / 2));
  const room = new THREE.Group(), rw = std("#d9cfa8", { roughness: 0.95 });
  room.add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), std("#a7764a", { roughness: 0.7 })), -X - 1.2, 0.001, 3.4)); room.children[0].rotation.x = -Math.PI / 2;
  const rwall = (w: number, x: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), rw); at(m, x, H / 2, z, ry); room.add(m); };
  rwall(2.4, -X - 2.4, 3.4, Math.PI / 2); rwall(2.4, -X - 1.2, 2.2, 0); rwall(2.4, -X - 1.2, 4.6, Math.PI);
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshStandardMaterial({ color: "#3d6aa8", roughness: 0.8 })); at(poster, -X - 2.39, 1.6, 3.2, Math.PI / 2); room.add(poster);
  root.add(room);
  const sideDoor = new THREE.Group(), sdm = std("#efe4cf", { roughness: 0.6 });
  const sslab = rbox(0.05, SH - 0.02, SZ1 - SZ0 - 0.02, sdm, 0.012); sslab.position.set(0, (SH - 0.02) / 2, -(SZ1 - SZ0) / 2); sideDoor.add(sslab);
  for (const [py, ph] of [[1.5, 0.8], [0.55, 0.7]]) { const pp = rbox(0.03, ph, 0.6, std("#e6d8bd", { roughness: 0.6 }), 0.01); pp.position.set(0.03, py, -(SZ1 - SZ0) / 2); sideDoor.add(pp); }
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), std("#d0a24c", { roughness: 0.35, metalness: 0.4 })); sk.position.set(0.05, 1.0, -(SZ1 - SZ0) + 0.1); sideDoor.add(sk);
  sideDoor.position.set(-X - 0.02, 0, SZ1); root.add(sideDoor);
  const teenLight = new THREE.PointLight("#ffd29a", time === "night" ? 1.2 : 0.5, 4, 1.6); teenLight.position.set(-X - 1.2, 2.2, 3.4); root.add(teenLight);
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
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: time === "day" ? gardenView("ls_garden_door") : nightGarden("ls_night_door"), toneMapped: true }));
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
  return { root, door, sideDoor, teenLight, lamp, lampShade, gapGlow, gapPool, outside, doorHinge: V(-DX, 0, -0.08) };
};

export type Kitchen = { root: THREE.Group; pendant: THREE.PointLight; spots: { mom: THREE.Vector3; kid: THREE.Vector3; board: THREE.Vector3; table: THREE.Vector3; easel: THREE.Vector3; calendar: THREE.Vector3; tableTop: number } };
/** MAMMA'S KITCHEN (day), centred at (KX, 0, 0): counters along the back wall z = 0, window over the sink, table in the room */
export const KX = 30;
export const buildKitchen = (M: Models, tm: "day" | "eve" | "night" = "day"): Kitchen => {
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
  const view = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: tm === "day" ? gardenView("ls_garden_win") : nightGarden("ls_night_win") })); view.position.set((WX0 + WX1) / 2, 1.6, -1.6); root.add(view);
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
  // pendant lamp over the table (glows at evening / night)
  const cordM = std("#3a3030"), shadeM = std("#e8c48a", { roughness: 0.5, side: THREE.DoubleSide, emissive: new THREE.Color("#ffb860"), emissiveIntensity: tm === "day" ? 0 : 0.9 });
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.0, 6), cordM); cord.position.set(T.x, H - 0.5, T.z); root.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 24, 1, true), shadeM); shade.position.set(T.x, H - 1.05, T.z); root.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe0a8").multiplyScalar(tm === "day" ? 0.8 : 1.8) })); bulb.position.set(T.x, H - 1.12, T.z); root.add(bulb);
  const pendant = new THREE.PointLight("#ffbf75", tm === "day" ? 0 : 3.0, 6, 1.4); pendant.position.set(T.x, H - 1.2, T.z); pendant.castShadow = tm !== "day"; pendant.shadow.mapSize.set(1024, 1024); pendant.shadow.bias = -0.002; root.add(pendant);
  // the unfinished painting: easel in the back-left corner, half-painted sunflowers, a cloth slipping off, brushes in a jar
  const E = V(KX - 2.05, 0, 1.35), woodL = std("#b98a5a", { roughness: 0.6 });
  const easel = new THREE.Group();
  for (const dx of [-0.28, 0.28]) { const leg = rbox(0.04, 1.6, 0.04, woodL, 0.012); leg.position.set(dx, 0.78, 0); leg.rotation.z = -dx * 0.18; easel.add(leg); }
  const back = rbox(0.04, 1.5, 0.04, woodL, 0.012); back.position.set(0, 0.72, -0.32); back.rotation.x = 0.25; easel.add(back);
  easel.add(at(rbox(0.7, 0.04, 0.08, woodL, 0.012), 0, 0.62, 0.03));
  const canvasTex = ctex("ls_painting", 512, 640, (g) => { g.fillStyle = "#f4eee0"; g.fillRect(0, 0, 512, 640);
    const sk = g.createLinearGradient(0, 0, 0, 420); sk.addColorStop(0, "#8fb8d8"); sk.addColorStop(1, "#d8e6e8"); g.fillStyle = sk; g.fillRect(0, 0, 300, 420);
    for (const [x, y, rr] of [[140, 220, 52], [250, 300, 40]]) { for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; g.fillStyle = "#f0b830"; g.beginPath(); g.ellipse(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 26, 12, a, 0, 7); g.fill(); } g.fillStyle = "#7a4a22"; g.beginPath(); g.arc(x, y, rr * 0.7, 0, 7); g.fill(); }
    g.strokeStyle = "#5a8a40"; g.lineWidth = 10; g.beginPath(); g.moveTo(140, 270); g.lineTo(150, 640); g.stroke();
    g.strokeStyle = "rgba(90,80,70,0.55)"; g.lineWidth = 3; for (const [x, y, rr] of [[390, 260, 48], [420, 420, 36]]) { g.beginPath(); g.arc(x, y, rr, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(390, 310); g.lineTo(380, 640); g.stroke(); });
  const cv = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.03), [std("#e8dcc4"), std("#e8dcc4"), std("#e8dcc4"), std("#e8dcc4"), std("#ffffff", { map: canvasTex, roughness: 0.85 }), std("#e8dcc4")]);
  cv.position.set(0, 1.04, 0.05); cv.castShadow = true; easel.add(cv);
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5, 6, 6), std("#d8cfc0", { roughness: 1, side: THREE.DoubleSide }));
  { const pa = cloth.geometry.getAttribute("position") as THREE.BufferAttribute; for (let i = 0; i < pa.count; i++) pa.setZ(i, 0.03 * Math.sin(pa.getX(i) * 14) + 0.02 * Math.cos(pa.getY(i) * 10)); cloth.geometry.computeVertexNormals(); }
  cloth.position.set(0.2, 1.24, 0.085); cloth.rotation.z = -0.35; easel.add(cloth);
  easel.position.copy(E); easel.rotation.y = 0.55; root.add(easel);
  const stool = put(M, "rest/chair_stool", E.x + 0.55, 0, E.z + 0.25, { s: 0.42 }); root.add(stool);
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.12, 16), std("#c8d8d0", { roughness: 0.3, transparent: true, opacity: 0.85 })); jar.position.set(E.x + 0.55, 0.42 + 0.06, E.z + 0.25); root.add(jar);
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 6), std(["#c83a2a", "#2f6eb8", "#e8b830"][k])); b.position.set(E.x + 0.55 + (k - 1) * 0.02, 0.56, E.z + 0.25); b.rotation.z = (k - 1) * 0.2; root.add(b); }
  // the vacation that kept moving: a wall calendar (each summer crossed out) + a seaside postcard + a straw hat on a hook
  const C = V(X0 + 0.02, 1.55, 3.0);
  const calTex = ctex("ls_calendar", 512, 720, (g) => { g.fillStyle = "#f8f4ea"; g.fillRect(0, 0, 512, 720);
    g.fillStyle = "#4f8fc0"; g.fillRect(0, 0, 512, 250); g.fillStyle = "#f2d28a"; g.fillRect(0, 190, 512, 60); g.fillStyle = "#ffe9a0"; g.beginPath(); g.arc(380, 90, 40, 0, 7); g.fill();
    g.fillStyle = "#2a2a30"; g.font = "bold 54px DejaVu Sans"; g.textAlign = "center"; g.fillText("AGOSTO", 256, 310);
    g.font = "26px DejaVu Sans"; for (let i = 0; i < 35; i++) { const x = 50 + (i % 7) * 69, y = 370 + Math.floor(i / 7) * 66; g.fillStyle = "#555"; g.fillText(String((i % 31) + 1), x, y); }
        g.fillStyle = "#c8322a"; g.font = "bold 46px DejaVu Sans"; g.fillText("MARE", 256, 120); });
  const cal = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.56), std("#ffffff", { map: calTex, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); at(cal, C.x + 0.01, C.y, C.z, Math.PI / 2); root.add(cal);
  const pcTex = ctex("ls_postcard", 512, 340, (g) => { const sk = g.createLinearGradient(0, 0, 0, 340); sk.addColorStop(0, "#5aa0d8"); sk.addColorStop(0.55, "#bfe2f0"); sk.addColorStop(0.56, "#2f7ab0"); sk.addColorStop(0.78, "#4a9ac8"); sk.addColorStop(0.8, "#f0d8a0"); sk.addColorStop(1, "#e8c888");
    g.fillStyle = sk; g.fillRect(0, 0, 512, 340); g.fillStyle = "#fff"; g.font = "bold 40px DejaVu Sans"; g.textAlign = "left"; g.fillText("Saluti dal mare!", 24, 60); g.strokeStyle = "#fff"; g.lineWidth = 12; g.strokeRect(0, 0, 512, 340); });
  const pc = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), std("#ffffff", { map: pcTex, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); at(pc, C.x + 0.012, C.y + 0.36, C.z + 0.55, Math.PI / 2); pc.rotation.z = 0.08; root.add(pc);
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), std("#c8322a")); pin.position.set(C.x + 0.025, C.y + 0.45, C.z + 0.55); root.add(pin);
  const hatM = std("#e2c27a", { roughness: 0.95 }), hat = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 32), hatM); hat.add(brim); const crown = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), hatM); hat.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.102, 0.03, 24, 1, true), std("#c8322a")); band.position.y = 0.015; hat.add(band);
  hat.rotation.z = -Math.PI / 2 + 0.25; hat.position.set(C.x + 0.12, C.y + 0.0, C.z + 0.55); root.add(hat);
  return { root, pendant, spots: { mom: V(T.x - 0.74, 0, T.z + 0.6), kid: V(T.x + 0.68, 0, T.z + 0.55), board: V(T.x - 0.2, top + 0.06, T.z), table: T.clone(), easel: E, calendar: C, tableTop: top } };
};
