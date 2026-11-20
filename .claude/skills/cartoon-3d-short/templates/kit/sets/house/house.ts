// SET #4: HOUSE INSIDE (LIBRARY_PLAN.md set order): a living room opening into a kitchen. Library first (Quaternius
// house interior + furniture + food packs, CC0, house-interior pieces at x0.52 = real size); simple rounded hand-built
// pieces where the library has none (TV + stand, picture frames, upper cabinets, fruit bowl, the room shell with a
// real window opening onto a gradient sky with puffy clouds and trees).
// One call loads everything: `const hs = await loadHouse(url, env)`; add `hs.root`. `hs.setCutaway(true)` for the wide.
// Room frame: floor y 0, x -4.5..4.5 (living left, kitchen right), z -3 (back wall) .. 4 (front, seen from inside only),
// ceiling 2.8. `hs.seatY` = the couch cushion height (for a seated card: FrontOpts.seat).
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cloudHD } from "../../common/paint";

export const PACKS = { HI: "quaternius_house_interior/", FU: "quaternius_furniture/", FO: "quaternius_food/", NA: "quaternius_stylized_nature/" };
const { HI, FU, FO, NA } = PACKS;
const R = Math.PI / 2, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), K = 0.52;
export const ROOM = { x0: -4.5, x1: 4.5, z0: -3, z1: 2.6, h: 2.8 };
export type Piece = { file: string; pos: [number, number, number]; rotY?: number; scale?: number };
const WIN = { x0: -2.2, x1: -0.5, y0: 1.15, y1: 2.45 };   // the living-room window opening in the back wall

/** natural-tone recolours for the library's dark materials (colour rule: ~70 % natural neutrals) */
const RECOLOR: [RegExp, string, number][] = [[/Kitchen_(2Drawers|3Drawers|Sink|Cabinet1|Oven)/, "#e9dcc2", 0.55], [/Kitchen_Fridge/, "#f2f1ec", 0.55], [/Curtains/, "#e6d8bd", 0.5],
  [/Table_RoundLarge|Chair_1/, "#a8743f", 0.3], [/Couch_Small1/, "#c8714a", 0.4], [/Stool/, "#a8743f", 0.3], [/Carpet_2/, "#d9c4a0", 0.6], [/Carpet_Round/, "#c87a54", 0.6]];
export const PIECES: Piece[] = [
  // living room: couch against the back wall under the window, round rug, coffee table, floor lamp, plant, bookshelf
  { file: HI + "Couch_Large1.glb", pos: [-1.35, 0, -2.45], scale: K },
  { file: HI + "Carpet_Round.glb", pos: [-1.35, 0.003, -1.0], scale: 1.05 },
  { file: HI + "Light_Stand1.glb", pos: [-2.95, 0, -2.5], scale: K },
  { file: HI + "Houseplant_4.glb", pos: [0.2, 0, -2.6], scale: 1.1 },
  { file: HI + "Bookshelf.glb", pos: [-4.27, 0, 0.9], scale: K * 0.9, rotY: R },
  { file: HI + "Curtains_Double.glb", pos: [-1.35, 0.25, -2.9], scale: K },
  // kitchen along the back wall: base cabinets, sink, oven, drawers; the fridge in the corner; two bar stools
  { file: HI + "Kitchen_2Drawers.glb", pos: [0.75, 0, -2.7], scale: K },
  { file: HI + "Kitchen_Sink.glb", pos: [1.28, 0, -2.7], scale: K },
  { file: HI + "Kitchen_Cabinet1.glb", pos: [1.81, 0, -2.7], scale: K },
  { file: HI + "Kitchen_Oven.glb", pos: [2.34, 0, -2.7], scale: K },
  { file: HI + "Kitchen_3Drawers.glb", pos: [2.87, 0, -2.7], scale: K },
  { file: HI + "Kitchen_2Drawers.glb", pos: [3.4, 0, -2.7], scale: K },
  { file: HI + "Kitchen_Fridge.glb", pos: [4.05, 0, -2.6], scale: K },
  { file: HI + "Stool.glb", pos: [2.9, 0, -0.5], scale: K }, { file: HI + "Stool.glb", pos: [3.5, 0, -0.5], scale: K },
  // dining table with 4 chairs (front right) and an armchair + rug by the TV (front left), a dresser with a plant
  { file: HI + "Table_RoundLarge.glb", pos: [2.45, 0, 1.0], scale: K },
  { file: HI + "Chair_1.glb", pos: [1.65, 0, 1.0], scale: K, rotY: R }, { file: HI + "Chair_1.glb", pos: [3.25, 0, 1.0], scale: K, rotY: -R },
  { file: HI + "Chair_1.glb", pos: [2.1, 0, 0.35], scale: K }, { file: HI + "Chair_1.glb", pos: [2.8, 0, 0.35], scale: K },
  { file: HI + "Houseplant_1.glb", pos: [2.45, 0.585, 1.0], scale: 0.5 },
  { file: HI + "Couch_Small1.glb", pos: [-3.1, 0, 1.0], scale: K, rotY: Math.PI * 0.82 },
  { file: HI + "Houseplant_1.glb", pos: [-4.15, 0, -2.5], scale: 1.1 },
  { file: HI + "Houseplant_4.glb", pos: [ROOM.x1 - 0.4, 0, 2.1], scale: 1.2 },
  // dishes + food on the counter
  { file: HI + "Plate_1.glb", pos: [2.95, 0.86, -2.7], scale: K }, { file: HI + "Plate_1.glb", pos: [2.95, 0.875, -2.7], scale: K },
  { file: FO + "Banana.glb", pos: [1.9, 0.92, -2.65], scale: 0.12 }, { file: FO + "Apple.glb", pos: [1.78, 0.93, -2.55], scale: 0.1 }, { file: FO + "Apple_Green.glb", pos: [1.98, 0.93, -2.52], scale: 0.1 },
  { file: FO + "Bread.glb", pos: [3.45, 0.86, -2.7], scale: 0.22, rotY: R },
];
export const SPOTS = {
  couch: V(-1.35, 0, -1.95),     // seated on the couch: card at the cushion front, hips sunk into the cushion, legs drawn over the front
  kitchen: V(1.15, 0, -1.95),    // standing at the counter
  standing: V(-0.05, 0, -0.55),   // standing in the middle of the room, between the couch and the kitchen
};
export const VIEWS = {
  eye: { pos: V(-0.25, 2.3, 4.3), look: V(-0.25, 0.55, -3.0), fov: 54 },
  wide: { pos: V(-2.6, 9.5, 9.5), look: V(-0.45, 0, -0.6), fov: 58 },
};

// ------------------------------------------------------------------ helpers + hand-built pieces
const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
let SEED = 5; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** honey oak floorboards (wide seams: no shimmer) */
const floorTex = () => ctex(1024, 1024, (g) => {
  const n = 7, h = 1024 / n;
  for (let i = 0; i < n; i++) { let x = -rnd() * 400; while (x < 1024) { const L = 320 + rnd() * 480; g.fillStyle = ["#c79a62", "#d0a46c", "#bb8e58", "#cba068"][Math.floor(rnd() * 4)]; g.fillRect(x, i * h, L, h);
    for (let k = 0; k < 12; k++) { g.strokeStyle = `rgba(110,70,35,${0.07 + rnd() * 0.08})`; g.lineWidth = 2; g.beginPath(); const y = i * h + rnd() * h; g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y + 5, x + L * 0.6, y - 5, x + L, y + 2); g.stroke(); }
    g.fillStyle = "rgba(90,55,25,0.5)"; g.fillRect(x + L - 3, i * h, 5, h); x += L; } g.fillStyle = "rgba(90,55,25,0.45)"; g.fillRect(0, i * h - 3, 1024, 6); }
});
/** warm cream wall, faint texture, white baseboard */
const wallTex = () => ctex(512, 512, (g) => { g.fillStyle = "#f1e3c8"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(160,130,90,${0.02 + rnd() * 0.03})`; g.fillRect(rnd() * 512, rnd() * 512, 3, 3); }
  g.fillStyle = "#faf7f0"; g.fillRect(0, 470, 512, 42); g.fillStyle = "rgba(120,100,80,0.25)"; g.fillRect(0, 468, 512, 3); });
/** kitchen backsplash: small cream subway tiles */
const tileTex = () => ctex(512, 256, (g) => { g.fillStyle = "#c9c2b4"; g.fillRect(0, 0, 512, 256);
  for (let r = 0; r < 8; r++) for (let i = -1; i < 9; i++) { g.fillStyle = ["#f4efe4", "#efe9dc", "#f7f3ea"][(r + i) % 3]; g.beginPath(); g.roundRect(i * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26, 5); g.fill(); } });
/** a framed picture: a painted landscape / flowers / a family photo of cast-style faces */
const pictureTex = (kind: number) => ctex(256, 192, (g) => {
  if (kind === 0) { const sk = g.createLinearGradient(0, 0, 0, 120); sk.addColorStop(0, "#8fb9e2"); sk.addColorStop(1, "#f2d8b0"); g.fillStyle = sk; g.fillRect(0, 0, 256, 192);
    g.fillStyle = "#6a8f5a"; g.beginPath(); g.moveTo(0, 130); g.quadraticCurveTo(80, 80, 140, 120); g.quadraticCurveTo(200, 90, 256, 125); g.lineTo(256, 192); g.lineTo(0, 192); g.fill(); g.fillStyle = "#f6d24a"; g.beginPath(); g.arc(190, 50, 18, 0, 7); g.fill(); }
  else if (kind === 1) { g.fillStyle = "#f4ead6"; g.fillRect(0, 0, 256, 192); for (let i = 0; i < 5; i++) { g.fillStyle = ["#e2452f", "#f2b33a", "#d86ab0"][i % 3]; g.beginPath(); g.arc(60 + i * 35, 70 + (i % 2) * 20, 18, 0, 7); g.fill(); g.strokeStyle = "#4a8a3a"; g.lineWidth = 4; g.beginPath(); g.moveTo(60 + i * 35, 88); g.lineTo(80 + i * 20, 170); g.stroke(); } }
  else { g.fillStyle = "#cfe0ea"; g.fillRect(0, 0, 256, 192); const face = (x: number, hair: string, s: number) => { g.fillStyle = "#fbc8a3"; g.beginPath(); g.arc(x, 110, 34 * s, 0, 7); g.fill(); g.strokeStyle = "#121014"; g.lineWidth = 4; g.stroke();
      g.fillStyle = hair; g.beginPath(); g.arc(x, 98, 35 * s, Math.PI, 0); g.fill(); g.fillStyle = "#121014"; g.beginPath(); g.arc(x - 10 * s, 112, 4, 0, 7); g.arc(x + 10 * s, 112, 4, 0, 7); g.fill(); g.beginPath(); g.arc(x, 122, 10 * s, 0.2, Math.PI - 0.2); g.stroke(); };
    face(70, "#7a4524", 1); face(140, "#7a4424", 1.05); face(200, "#74401f", 0.8); }
});
export const makePicture = (w: number, h: number, kind: number, frame = "#6a4428") => {
  const g = new THREE.Group(); rbox(g, w + 0.08, h + 0.08, 0.04, 0.015, std(frame, { roughness: 0.5 }), 0, 0, 0);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: pictureTex(kind), roughness: 0.6 })); p.position.z = 0.022; g.add(p); return g;
};
/** flat TV on a low wooden stand: dark rounded bezel, a soft-lit cartoon picture, a small soundbar */
export const makeTV = () => {
  const g = new THREE.Group();
  rbox(g, 1.5, 0.45, 0.42, 0.04, std("#8a5a34", { roughness: 0.55 }), 0, 0.225, 0);
  for (const x of [-0.37, 0.37]) rbox(g, 0.66, 0.3, 0.02, 0.01, std("#7a4e2c"), x, 0.23, 0.215);
  rbox(g, 0.5, 0.06, 0.08, 0.02, std("#222428"), 0, 0.5, 0.08);
  rbox(g, 0.06, 0.12, 0.06, 0.02, std("#222428"), 0, 0.53, -0.05);
  rbox(g, 1.15, 0.68, 0.05, 0.02, std("#1c1d21", { roughness: 0.35 }), 0, 0.93, -0.05);
  const t = ctex(512, 300, (c) => { const sk = c.createLinearGradient(0, 0, 0, 300); sk.addColorStop(0, "#5aa0e0"); sk.addColorStop(1, "#bfe2f2"); c.fillStyle = sk; c.fillRect(0, 0, 512, 300);
    c.fillStyle = "#6fb04a"; c.fillRect(0, 210, 512, 90); c.fillStyle = "#f6d24a"; c.beginPath(); c.arc(420, 60, 30, 0, 7); c.fill(); c.fillStyle = "#e2452f"; c.beginPath(); c.roundRect(150, 150, 160, 70, 20); c.fill(); c.fillStyle = "#222"; c.beginPath(); c.arc(185, 222, 16, 0, 7); c.arc(275, 222, 16, 0, 7); c.fill(); });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.07, 0.6), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.3 })); scr.position.set(0, 0.93, -0.022); g.add(scr);
  return g;
};
/** sky + clouds + trees + a neighbour's fence, painted on a backdrop behind the window */
const outsideTex = () => ctex(1024, 512, (g) => {
  const sk = g.createLinearGradient(0, 0, 0, 380); sk.addColorStop(0, "#5f93cc"); sk.addColorStop(0.6, "#9cc2e6"); sk.addColorStop(1, "#dbe9f2"); g.fillStyle = sk; g.fillRect(0, 0, 1024, 512);
  for (const [i, x, y, w] of [[2, 80, 40, 360], [4, 520, 20, 420], [6, 760, 110, 300]] as [number, number, number, number][]) { const c = cloudHD(i).image as HTMLCanvasElement; g.drawImage(c, x, y, w, w / 2); }
  for (let i = 0; i < 12; i++) { const x = i * 95 - 20, r = 70 + (i % 3) * 20; g.fillStyle = ["#4f7f3a", "#5e8f45", "#46733a"][i % 3]; g.beginPath(); g.arc(x, 360, r, 0, 7); g.arc(x + 40, 330, r * 0.8, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.arc(x - 10, 320, r * 0.5, 0, 7); g.fill(); }
  g.fillStyle = "#e9e2d2"; g.fillRect(0, 410, 1024, 102); g.fillStyle = "#cfc6b2"; for (let x = 0; x < 1024; x += 40) g.fillRect(x, 410, 6, 102);
  g.fillStyle = "#7fae55"; g.fillRect(0, 488, 1024, 24);
});

// ------------------------------------------------------------------ loading
export type House = { root: THREE.Group; spots: typeof SPOTS; views: typeof VIEWS; lights: THREE.Light[]; seatY: number; setCutaway: (on: boolean) => void };
export const loadHouse = async (url: (file: string) => string, env?: THREE.Texture): Promise<House> => {
  SEED = 5;
  const ld = new GLTFLoader(), files = [...new Set(PIECES.map((p) => p.file))], lib = new Map<string, THREE.Group>();
  await Promise.all(files.map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene))));
  const root = new THREE.Group();
  const placed: THREE.Object3D[] = [];
  for (const p of PIECES) {
    const src = lib.get(p.file); if (!src) continue;
    const o = src.clone(true); o.position.set(...p.pos); o.rotation.y = p.rotY ?? 0; o.scale.setScalar(p.scale ?? 1);
    o.traverse((m) => { const mm = m as THREE.Mesh; if (!mm.isMesh) return; mm.castShadow = mm.receiveShadow = true;
      const rc = RECOLOR.find(([re]) => re.test(p.file));
      mm.material = (Array.isArray(mm.material) ? mm.material : [mm.material]).map((mt) => { let s = mt as THREE.MeshStandardMaterial;
        if (rc && s.color) { const hsl = { h: 0, s: 0, l: 0 }; s.color.getHSL(hsl); if (hsl.l < rc[2]) { s = s.clone(); s.color.set(rc[1]); s.map = null; s.metalness = 0; s.roughness = 0.6; } }
        if (env && "envMap" in s) { s.envMap = env; s.envMapIntensity = 0.35; } return s; }) as never;
      if (Array.isArray(mm.material) && (mm.material as THREE.Material[]).length === 1) mm.material = (mm.material as THREE.Material[])[0]; });
    root.add(o); if (p.file.includes("Couch")) placed.push(o);
  }
  // the couch cushion height (ray straight down at the seat)
  root.updateMatrixWorld(true);
  const hit = new THREE.Raycaster(V(SPOTS.couch.x, 2, SPOTS.couch.z - 0.25), V(0, -1, 0)).intersectObjects(placed, true)[0];
  const seatY = hit ? hit.point.y : 0.45;
  // ---- room shell
  const W = ROOM.x1 - ROOM.x0, D = ROOM.z1 - ROOM.z0, zc = (ROOM.z0 + ROOM.z1) / 2;
  const ft = floorTex(); ft.repeat.set(W / 2.2, (D + 1.2) / 2.2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 1.2), std("#ffffff", { map: ft, roughness: 0.5 })); floor.rotation.x = -R; floor.position.z = zc + 0.6; floor.receiveShadow = true; root.add(floor);

  const wallM = (rx: number, ry: number, ox = 0, oy = 0) => { const t = wallTex(); t.repeat.set(rx, ry); t.offset.set(ox, oy); return std("#ffffff", { map: t, roughness: 0.9 }); };
  const plane = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, ry: number) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(x, y, z); o.rotation.y = ry; o.receiveShadow = true; root.add(o); return o; };
  // back wall built round the window opening
  const H = ROOM.h;
  plane(WIN.x0 - ROOM.x0, H, wallM((WIN.x0 - ROOM.x0) / 2.8, 1), (ROOM.x0 + WIN.x0) / 2, H / 2, ROOM.z0, 0);
  plane(ROOM.x1 - WIN.x1, H, wallM((ROOM.x1 - WIN.x1) / 2.8, 1), (WIN.x1 + ROOM.x1) / 2, H / 2, ROOM.z0, 0);
  plane(WIN.x1 - WIN.x0, WIN.y0, wallM((WIN.x1 - WIN.x0) / 2.8, WIN.y0 / H), (WIN.x0 + WIN.x1) / 2, WIN.y0 / 2, ROOM.z0, 0);
  plane(WIN.x1 - WIN.x0, H - WIN.y1, wallM((WIN.x1 - WIN.x0) / 2.8, (H - WIN.y1) / H, 0, WIN.y1 / H), (WIN.x0 + WIN.x1) / 2, (WIN.y1 + H) / 2, ROOM.z0, 0);
  plane(D, H, wallM(D / 2.8, 1), ROOM.x0, H / 2, zc, R); plane(D, H, wallM(D / 2.8, 1), ROOM.x1, H / 2, zc, -R); plane(W, H, wallM(W / 2.8, 1), 0, H / 2, ROOM.z1, Math.PI);
  // the window: white rounded frame + mullions, sill, clear glass; outside backdrop
  const white = std("#faf8f2", { roughness: 0.45 }), wcx = (WIN.x0 + WIN.x1) / 2, wcy = (WIN.y0 + WIN.y1) / 2, ww = WIN.x1 - WIN.x0, wh = WIN.y1 - WIN.y0;
  for (const s of [-1, 1]) { rbox(root, 0.09, wh + 0.1, 0.14, 0.03, white, wcx + s * ww / 2, wcy, ROOM.z0); rbox(root, ww + 0.1, 0.09, 0.14, 0.03, white, wcx, wcy + s * wh / 2, ROOM.z0); }
  rbox(root, 0.05, wh, 0.07, 0.02, white, wcx, wcy, ROOM.z0); rbox(root, ww, 0.05, 0.07, 0.02, white, wcx, wcy + 0.15, ROOM.z0);
  rbox(root, ww + 0.3, 0.06, 0.22, 0.02, white, wcx, WIN.y0 - 0.03, ROOM.z0 + 0.06);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshPhysicalMaterial({ color: "#e8f4fa", transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); glass.position.set(wcx, wcy, ROOM.z0 - 0.01); root.add(glass);
  const outside = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: outsideTex() })); outside.position.set(wcx, 1.75, ROOM.z0 - 1.2); root.add(outside);
  const winLight = new THREE.SpotLight("#fff3dc", 18, 9, 0.7, 0.6, 1.2); winLight.position.set(wcx, wcy + 0.3, ROOM.z0 - 1.2); winLight.target.position.set(wcx, 0, -0.5); root.add(winLight, winLight.target);
  // kitchen: worktop, tiled backsplash, rounded upper cabinets, a fruit bowl, a kettle, a hanging pendant over the counter
  rbox(root, 3.25, 0.05, 0.62, 0.02, std("#e9e4da", { roughness: 0.35 }), 2.08, 0.855, -2.7);
  const bt = tileTex(); bt.repeat.set(3.2 / 1.0, 0.65 / 0.5);
  plane(3.25, 0.65, std("#ffffff", { map: bt, roughness: 0.5 }), 2.08, 1.2, ROOM.z0 + 0.012, 0);
  const cab = std("#9fbcb0", { roughness: 0.5 }), knob = std("#c9a24a", { metalness: 0.6, roughness: 0.35 });
  for (let i = 0; i < 5; i++) { const x = 0.9 + i * 0.6; rbox(root, 0.58, 0.72, 0.36, 0.03, cab, x, 1.92, ROOM.z0 + 0.19); rbox(root, 0.04, 0.12, 0.03, 0.015, knob, x + (i % 2 ? -0.2 : 0.2), 1.68, ROOM.z0 + 0.38); }
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std("#d0402e", { roughness: 0.4, side: THREE.DoubleSide })); bowl.position.set(1.88, 1.03, -2.6); bowl.scale.y = 0.55; root.add(bowl);
  const ket = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.09, 0], [0.1, 0.05], [0.09, 0.16], [0.05, 0.2], [0, 0.21]].map(([x, y]) => new THREE.Vector2(x, y)), 18), std("#d8dadc", { metalness: 0.7, roughness: 0.25 })); ket.position.set(2.45, 0.88, -2.68); root.add(ket);
  // living room: TV on its stand on the left wall facing the couch, pictures, a family photo, a shelf with vases
  const tv = makeTV(); tv.position.set(-3.95, 0, -0.75); tv.rotation.y = Math.atan2(SPOTS.couch.x - (-3.95), SPOTS.couch.z - 0.3 - (-0.75)); root.add(tv);   // its screen faces the couch
  for (const [x, y, w, h, k] of [[-3.55, 1.75, 0.7, 0.52, 0], [0.15, 1.65, 0.36, 0.5, 1]] as [number, number, number, number, number][]) { const p = makePicture(w, h, k); p.position.set(x, y, ROOM.z0 + 0.03); root.add(p); }
  const fam = makePicture(0.5, 0.38, 2, "#2a2c30"); fam.position.set(ROOM.x0 + 0.03, 1.6, -1.6); fam.rotation.y = R; root.add(fam);
  // coffee table in front of the couch (rounded wood, a lower shelf, magazines + a mug + a remote on top)
  { const ct = new THREE.Group(); ct.position.set(-1.35, 0, -0.55); ct.scale.set(1, 0.85, 1); root.add(ct); const wd = std("#a8743f", { roughness: 0.5 }), wd2 = std("#8a5a30", { roughness: 0.6 });
    rbox(ct, 1.15, 0.06, 0.62, 0.025, wd, 0, 0.42, 0); rbox(ct, 1.0, 0.03, 0.5, 0.015, wd2, 0, 0.14, 0);
    for (const [x, z] of [[-0.5, -0.24], [0.5, -0.24], [-0.5, 0.24], [0.5, 0.24]]) rbox(ct, 0.06, 0.4, 0.06, 0.025, wd2, x, 0.2, z);
    rbox(ct, 0.3, 0.02, 0.22, 0.005, std("#d0402e"), -0.25, 0.46, 0.05); rbox(ct, 0.28, 0.02, 0.2, 0.005, std("#2f7ad0"), -0.22, 0.48, 0.03);
    rbox(ct, 0.16, 0.025, 0.05, 0.01, std("#2a2c30"), 0.3, 0.465, -0.1);
    const mg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 14), std("#f4f1ea", { roughness: 0.35 })); mg.position.set(0.12, 0.495, 0.08); ct.add(mg); }
  // a patterned front rug (cream with a terracotta border and a diamond pattern)
  { const rt = ctex(512, 512, (g) => { g.fillStyle = "#efe2c8"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#c87a54"; g.lineWidth = 26; g.strokeRect(24, 24, 464, 464); g.strokeStyle = "#7a9a8a"; g.lineWidth = 8; g.strokeRect(54, 54, 404, 404);
      g.fillStyle = "#d9a27a"; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = 110 + i * 97, y = 110 + j * 97; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x + 30, y); g.lineTo(x, y + 30); g.lineTo(x - 30, y); g.fill(); }
      for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(120,90,60,${0.04 + rnd() * 0.05})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); } });
    const rug = new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.015, 1.5, 2, 0.006), [std("#c87a54"), std("#c87a54"), std("#ffffff", { map: rt, roughness: 0.95 }), std("#c87a54"), std("#c87a54"), std("#c87a54")]); rug.position.set(-0.3, 0.008, 1.15); rug.receiveShadow = true; root.add(rug); }
  // fill the front of the room: a round pouf, a basket with a throw, a side table with a vase, a shoe rack + rug by the door
  const pouf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), std("#d8a24a", { roughness: 0.85 })); pouf.scale.set(1, 0.6, 1); pouf.position.set(0.55, 0.17, 1.55); pouf.castShadow = true; root.add(pouf);
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.32, 20), std("#b8925e", { roughness: 0.9 })); basket.position.set(-1.2, 0.16, 1.7); basket.castShadow = true; root.add(basket);
  const throwB = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), std("#6a9a8a", { roughness: 0.95 })); throwB.scale.set(1, 0.5, 1); throwB.position.set(-1.2, 0.34, 1.7); root.add(throwB);
  rbox(root, 0.45, 0.5, 0.45, 0.06, std("#a8743f", { roughness: 0.6 }), -2.2, 0.25, 1.75);
  const vase = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.06, 0], [0.08, 0.1], [0.05, 0.22], [0.06, 0.26], [0, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)), 16), std("#4a8aa8", { roughness: 0.3 })); vase.position.set(-2.2, 0.5, 1.75); root.add(vase);
  rbox(root, 1.1, 0.4, 0.32, 0.04, std("#c9a87a", { roughness: 0.7 }), 3.6, 0.2, 2.3);
  for (const [x, c] of [[3.25, "#c8453c"], [3.5, "#2f6cb4"], [3.75, "#f2f0e8"], [3.95, "#3a3c40"]] as [number, string][]) rbox(root, 0.12, 0.08, 0.26, 0.03, std(c), x, 0.44, 2.3);
  // ceiling + warm lights (pendants over the coffee table and the counter)
  const ceilG = new THREE.Group(); root.add(ceilG);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 8), std("#fbf7ef", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(0, H, zc + 4); ceilG.add(ceil);   // runs on over the eye-level camera
  for (const s of [-1, 1]) { const side = new THREE.Mesh(new THREE.PlaneGeometry(8, H), std("#f1e3c8", { roughness: 0.9 })); side.position.set(s * (W / 2), H / 2, ROOM.z1 + 4); side.rotation.y = -s * R; ceilG.add(side); }
  const lights: THREE.Light[] = [];
  for (const [x, z] of [[-1.35, -0.6], [2.1, -1.4], [0.4, 1.4]] as [number, number][]) {   // flush ceiling lights (no hanging shades in the view)
    const disc = new THREE.Mesh(new THREE.SphereGeometry(0.26, 24, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), std("#fffaf0", { emissive: "#ffe6c0", emissiveIntensity: 0.6, side: THREE.DoubleSide }));
    disc.scale.y = 0.35; disc.position.set(x, H, z); ceilG.add(disc);
    const L = new THREE.PointLight("#ffdcae", 4.2, 7, 1.6); L.position.set(x, H - 0.35, z); root.add(L); lights.push(L);
  }
  { const L = new THREE.PointLight("#ffd8a0", 2.2, 3.5, 1.8); L.position.set(-2.95, 1.45, -2.45); root.add(L); lights.push(L); }   // the floor lamp beside the couch
  const setCutaway = (on: boolean) => { ceilG.visible = !on; outside.visible = !on; };
  return { root, spots: SPOTS, views: VIEWS, lights, seatY, setCutaway };
};
