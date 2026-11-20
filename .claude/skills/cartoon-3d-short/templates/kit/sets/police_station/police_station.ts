// SET #2: POLICE STATION INSIDE (LIBRARY_PLAN.md set order). Library pieces first (Quaternius furniture + house
// interior + food packs, CC0); simple rounded hand-built pieces where the library has none (front desk, computers,
// corkboard with WANTED posters, holding cell bars, coffee mugs, room shell).
// One call loads everything: `const ps = await loadPoliceStation(url, env)`; add `ps.root` to the scene.
// Room frame: floor y 0, room x -5..5 (left wall x -5, right wall x +5), z -4 (back wall) .. +4 (front, open), ceiling y 3.2.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const PACKS = {
  FU: "quaternius_furniture/",          // library/interior_furniture/quaternius_furniture (x1.2-1.25)
  HI: "quaternius_house_interior/",     // library/interior_furniture/quaternius_house_interior (x0.5-0.9)
  FO: "quaternius_food/",               // library/household_objects/quaternius_food (x0.15)
};
const { FU, HI, FO } = PACKS;
const R = Math.PI / 2;
export const ROOM = { x0: -5, x1: 5, z0: -2.8, z1: 4, h: 3.5 };
export type Piece = { file: string; pos: [number, number, number]; rotY?: number; scale?: number };

/** bullpen desks: [x, z, turn] of each desk centre (computer + chair + lamp + mug on each) */
export const DESKS: [number, number, number][] = [[-3.6, -1.55, 0], [-1.75, -1.55, 0], [-3.6, 0.75, 0]];
export const PIECES: Piece[] = [
  // bullpen desks + office chairs (chairs on the camera side: the desk faces the room)
  ...DESKS.flatMap(([x, z]): Piece[] => [
    { file: FU + "Table.glb", pos: [x, 0, z], scale: 1.25 },
    { file: FU + "ChairCushioned.glb", pos: [x, 0, z + 0.85], scale: 1.0, rotY: Math.PI },
    { file: HI + "Light_Desk.glb", pos: [x - 0.48, 0.775, z - 0.3], scale: 0.7, rotY: R / 2 },
  ]),
  // left wall: two big windows (blinds added below), the bookcase with files
  { file: HI + "Window_Large1.glb", pos: [-4.97, 1.0, -1.3], rotY: R, scale: 0.9 },
  { file: HI + "Window_Large1.glb", pos: [-4.97, 1.0, 1.6], rotY: R, scale: 0.9 },
  { file: FU + "BookCaseLargeBooks.glb", pos: [-4.72, 0, 3.2], scale: 1.2 },
  // right wall: the street door, a bookshelf, a plant
  { file: HI + "Door_1.glb", pos: [4.97, 0, 0.35], rotY: -R, scale: 0.52 },
  { file: HI + "Bookshelf.glb", pos: [4.62, 0, 2.6], rotY: -R, scale: 0.42 },
  { file: HI + "Houseplant_3.glb", pos: [4.5, 0, 1.45], scale: 1.1 },
  // ceiling lights, a plant by the windows, trash cans
  ...[[-2.6, -1.0], [1.0, -0.6], [-2.6, 2.0], [1.0, 2.0]].map(([x, z]): Piece => ({ file: HI + "Light_Ceiling3.glb", pos: [x, ROOM.h, z], scale: 0.6 })),
  { file: HI + "Houseplant_3.glb", pos: [-4.5, 0, 0.15], scale: 1.25 },
  { file: HI + "Trashcan_Small1.glb", pos: [-2.6, 0, -1.2], scale: 0.6 }, { file: HI + "Trashcan_Small1.glb", pos: [-0.95, 0, 0.35], scale: 0.6 },
  // donuts on the front desk
  { file: FO + "Donut1.glb", pos: [0.65, 0.92, 0.72], scale: 0.15 }, { file: FO + "Donut2.glb", pos: [0.78, 0.92, 0.8], scale: 0.15 },
];
/** where the cast stands, and the two approved camera views */
export const SPOTS = {
  officer: new THREE.Vector3(-0.95, 0, 1.0),     // beside the front desk (left end)
  visitor: new THREE.Vector3(0.85, 0, 1.75),     // in front of the desk, facing the officer
  detective: new THREE.Vector3(-0.3, 0, -2.2),  // at the right end of the WANTED board, pointing at it
};
export const VIEWS = {
  eye: { pos: new THREE.Vector3(-0.05, 3.0, 7.4), look: new THREE.Vector3(-0.05, 0.62, -2.8), fov: 52 },
  /** high corner (front-left, under the ceiling) looking at the back-right: desk, bullpen, cell, door, board */
  wide: { pos: new THREE.Vector3(-4.75, 3.35, 3.85), look: new THREE.Vector3(1.5, -0.3, -1.45), fov: 82 },
};

// ------------------------------------------------------------------ helpers
const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed = 7) => {
  let s = seed; const r = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!, r);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
/** warm oak plank floor, 0.2 m boards, grain, soft per-board variation (wide seams: no shimmer) */
const floorTex = () => ctex(1024, 1024, (g, r) => {
  const n = 8, h = 1024 / n;
  for (let i = 0; i < n; i++) { let x = -r() * 400; while (x < 1024) { const L = 300 + r() * 500, c = ["#b98a5a", "#c39466", "#ad7f52", "#bf9060"][Math.floor(r() * 4)];
    g.fillStyle = c; g.fillRect(x, i * h, L, h);
    for (let k = 0; k < 14; k++) { g.strokeStyle = `rgba(90,55,30,${0.08 + r() * 0.1})`; g.lineWidth = 2; g.beginPath(); const y = i * h + r() * h; g.moveTo(x, y); g.bezierCurveTo(x + L * 0.3, y + 6, x + L * 0.6, y - 6, x + L, y + 2); g.stroke(); }
    g.fillStyle = "rgba(70,40,20,0.55)"; g.fillRect(x + L - 3, i * h, 5, h); x += L; } g.fillStyle = "rgba(70,40,20,0.5)"; g.fillRect(0, i * h - 3, 1024, 6); }
});
/** cream wall with a wood wainscot and a dado rail */
const wallTex = () => ctex(1024, 512, (g, r) => {
  g.fillStyle = "#efe5d2"; g.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(150,120,90,${0.02 + r() * 0.03})`; g.fillRect(r() * 1024, r() * 340, 3, 3); }
  g.fillStyle = "#9a6c44"; g.fillRect(0, 352, 1024, 160);
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = "rgba(60,35,18,0.35)"; g.fillRect(x, 352, 5, 160); g.fillStyle = "rgba(255,230,200,0.12)"; g.fillRect(x + 8, 360, 4, 140); }
  g.fillStyle = "#7a5232"; g.fillRect(0, 340, 1024, 16); g.fillStyle = "#6a4428"; g.fillRect(0, 496, 1024, 16);
});
/** corkboard: cork grain, WANTED posters with cartoon faces, notes, a map, pins and string */
const corkTex = () => ctex(1536, 768, (g, r) => {
  g.fillStyle = "#c69a62"; g.fillRect(0, 0, 1536, 768);
  for (let k = 0; k < 9000; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,80,40" : "230,190,140"},0.25)`; g.fillRect(r() * 1536, r() * 768, 3, 3); }
  const pin = (x: number, y: number, c: string) => { g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.arc(x + 3, y + 4, 9, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); };
  const wanted = (x: number, y: number, w: number, hair: string, rot: number) => {
    g.save(); g.translate(x, y); g.rotate(rot); const h = w * 1.35;
    g.fillStyle = "rgba(0,0,0,0.2)"; g.fillRect(-w / 2 + 6, 8, w, h); g.fillStyle = "#f2e8d0"; g.fillRect(-w / 2, 0, w, h);
    g.fillStyle = "#3a2a1c"; g.font = `900 ${w * 0.2}px Georgia, serif`; g.textAlign = "center"; g.fillText("WANTED", 0, w * 0.24);
    g.fillStyle = "#e7dcc2"; g.fillRect(-w * 0.36, w * 0.32, w * 0.72, w * 0.62);
    g.fillStyle = "#f6c7a2"; g.beginPath(); g.ellipse(0, w * 0.66, w * 0.2, w * 0.21, 0, 0, 7); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 4; g.stroke();
    g.fillStyle = hair; g.beginPath(); g.ellipse(0, w * 0.5, w * 0.22, w * 0.09, 0, Math.PI, 0); g.fill();
    g.fillStyle = "#1a1a1a"; g.beginPath(); g.arc(-w * 0.07, w * 0.64, 4, 0, 7); g.arc(w * 0.07, w * 0.64, 4, 0, 7); g.fill(); g.fillRect(-w * 0.07, w * 0.75, w * 0.14, 4);
    g.font = `700 ${w * 0.1}px Arial, sans-serif`; g.fillText("REWARD $500", 0, w * 1.12); g.fillRect(-w * 0.3, w * 1.2, w * 0.6, 4);
    g.restore(); pin(x, y + 14, "#d23a2e");
  };
  wanted(220, 70, 230, "#5a3420", -0.04); wanted(520, 90, 220, "#2a1a10", 0.05); wanted(1290, 80, 230, "#c8a050", -0.03);
  // a street map with string between pins
  g.fillStyle = "#e9efe0"; g.fillRect(760, 60, 360, 300); g.strokeStyle = "#c9cfbe"; g.lineWidth = 10; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(760, 100 + i * 60); g.lineTo(1120, 120 + i * 50); g.stroke(); g.beginPath(); g.moveTo(790 + i * 75, 60); g.lineTo(780 + i * 80, 360); g.stroke(); }
  g.fillStyle = "#7bb0d8"; g.fillRect(1010, 230, 90, 110);
  const pins: [number, number][] = [[830, 140], [960, 260], [1060, 120], [520, 420]];
  g.strokeStyle = "#c8302a"; g.lineWidth = 4; g.beginPath(); g.moveTo(...pins[0]); for (const p of pins.slice(1)) g.lineTo(...p); g.stroke(); pins.forEach(([x, y]) => pin(x, y, "#c8302a"));
  // sticky notes + index cards
  for (let i = 0; i < 9; i++) { const x = 120 + (i % 5) * 270 + r() * 60, y = 450 + Math.floor(i / 5) * 150 + r() * 30;
    g.save(); g.translate(x, y); g.rotate((r() - 0.5) * 0.15); g.fillStyle = ["#f8e27a", "#f4f1e8", "#9fd3ef", "#f6b3b0"][i % 4]; g.fillRect(0, 0, 150, 110);
    g.fillStyle = "rgba(60,60,70,0.55)"; for (let l = 0; l < 4; l++) g.fillRect(14, 22 + l * 20, 90 + r() * 30, 6); g.restore(); pin(x + 70, y + 8, ["#2f6cc8", "#2e9a4a", "#d23a2e"][i % 3]); }
});
/** computer screen: a soft desktop with a search window and a mugshot grid (never a white blob) */
const screenTex = (seed: number) => ctex(512, 320, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "#3a6ea8"); gr.addColorStop(1, "#24507e"); g.fillStyle = gr; g.fillRect(0, 0, 512, 320);
  g.fillStyle = "#e9eef3"; g.fillRect(40, 30, 432, 250); g.fillStyle = "#2c4a72"; g.fillRect(40, 30, 432, 30);
  g.fillStyle = "#f3f6f9"; g.font = "bold 20px Arial"; g.fillText("RECORDS", 54, 52);
  for (let i = 0; i < 6; i++) { const x = 60 + (i % 3) * 135, y = 75 + Math.floor(i / 3) * 100; g.fillStyle = "#c9d3dd"; g.fillRect(x, y, 120, 88); g.fillStyle = "#f2c7a5"; g.beginPath(); g.arc(x + 60, y + 44, 24, 0, 7); g.fill(); g.fillStyle = ["#5a3420", "#2a1a10", "#c8a050"][Math.floor(r() * 3)]; g.fillRect(x + 36, y + 18, 48, 12); }
}, seed);
/** a flat-panel monitor + keyboard, rounded; the screen glows softly */
export const makeComputer = (seed = 1) => {
  const g = new THREE.Group(), dark = std("#24262b", { roughness: 0.4 });
  rbox(g, 0.62, 0.4, 0.04, 0.02, dark, 0, 0.36, 0); rbox(g, 0.08, 0.16, 0.06, 0.02, dark, 0, 0.1, -0.02); rbox(g, 0.26, 0.02, 0.18, 0.01, dark, 0, 0.01, -0.02);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshStandardMaterial({ map: screenTex(seed), emissive: "#ffffff", emissiveMap: screenTex(seed), emissiveIntensity: 0.35, roughness: 0.3 }));
  scr.position.set(0, 0.36, 0.021); g.add(scr);
  rbox(g, 0.46, 0.025, 0.15, 0.01, std("#d8d8d4", { roughness: 0.5 }), 0, 0.012, 0.3);
  return g;
};
/** a coffee mug (lathed, with a handle) */
export const makeMug = (col = "#f4f1ea") => {
  const g = new THREE.Group(), m = std(col, { roughness: 0.35 });
  const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.04, 0], [0.042, 0.005], [0.042, 0.1], [0.036, 0.1], [0.036, 0.012], [0, 0.012]].map(([x, y]) => new THREE.Vector2(x, y)), 20), m); body.castShadow = true; g.add(body);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(0.036, 20), std("#4a2c18", { roughness: 0.2 })); cof.rotation.x = -R; cof.position.y = 0.085; g.add(cof);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 8, 16, Math.PI), m); h.position.set(0.042, 0.05, 0); h.rotation.z = -R; g.add(h);
  return g;
};
/** the front desk: a rounded wood counter with a cream top, a navy POLICE panel and a raised back shelf */
export const makeFrontDesk = (w = 2.4) => {
  const g = new THREE.Group(), wood = std("#8a5a34", { roughness: 0.6 }), top = std("#efe6d4", { roughness: 0.35 });
  rbox(g, w, 0.86, 0.62, 0.06, wood, 0, 0.43, 0); rbox(g, w + 0.1, 0.06, 0.72, 0.03, top, 0, 0.89, 0.02);
  const pt = ctex(1024, 192, (c) => { c.fillStyle = "#26386a"; c.fillRect(0, 0, 1024, 192); c.strokeStyle = "#e3bf58"; c.lineWidth = 10; c.strokeRect(14, 14, 996, 164);
    c.font = '900 110px "Arial Black", Arial, sans-serif'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#f6f2e6"; c.fillText("POLICE", 512, 100); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.24), new THREE.MeshStandardMaterial({ map: pt, roughness: 0.5 })); p.position.set(0, 0.55, 0.316); g.add(p);
  for (const s of [-1, 1]) rbox(g, 0.06, 0.8, 0.06, 0.02, std("#6e4628"), s * (w / 2 - 0.15), 0.42, 0.32);
  return g;
};
/** painted cinder-block wall (pale grey, staggered blocks, soft mortar) */
const blockTex = () => ctex(1024, 1024, (g, r) => {
  g.fillStyle = "#8f8a80"; g.fillRect(0, 0, 1024, 1024);
  const bw = 256, bh = 128;
  for (let row = 0; row < 8; row++) for (let i = -1; i < 5; i++) { const x = i * bw + (row % 2) * bw / 2 + 6, y = row * bh + 6, c = ["#b8b2a6", "#aea89c", "#bdb7ab", "#a8a296"][Math.floor(r() * 4)];
    g.fillStyle = c; g.beginPath(); g.roundRect(x, y, bw - 12, bh - 12, 10); g.fill();
    for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(90,85,75,${0.1 + r() * 0.12})`; g.fillRect(x + r() * (bw - 20), y + r() * (bh - 20), 5, 5); }
    g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(x + 6, y + 4, bw - 24, 6); g.fillStyle = "rgba(60,55,48,0.22)"; g.fillRect(x + 6, y + bh - 22, bw - 24, 6); }
});
/** holding cell built INTO the back-right corner: cinder-block side wall + block facing on the back and right walls,
 *  rounded steel bars across the front with a barred door (hinges + lock), a bench and a toilet-free clean interior */
export const makeCell = (w: number, d: number, h: number) => {
  const g = new THREE.Group(), steel = std("#3c4046", { roughness: 0.35, metalness: 0.6 });
  const bt = blockTex(); bt.repeat.set(d / 2, h / 2); const blockM = std("#ffffff", { map: bt, roughness: 0.95 });
  rbox(g, 0.22, h, d, 0.04, blockM, -w / 2 - 0.11, h / 2, 0);                                  // side wall (thick, rounded)
  const bt2 = bt.clone(); bt2.repeat.set(w / 2, h / 2); bt2.needsUpdate = true; const blockM2 = std("#ffffff", { map: bt2, roughness: 0.95 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), blockM2); back.position.set(0, h / 2, -d / 2 + 0.01); g.add(back);
  const right = new THREE.Mesh(new THREE.PlaneGeometry(d, h), blockM); right.position.set(w / 2 - 0.01, h / 2, 0); right.rotation.y = -R; g.add(right);
  const top = rbox(g, w + 0.25, 0.22, 0.2, 0.05, blockM, -0.11, h - 0.11, d / 2); void top;   // header over the bars
  const front = new THREE.Group(); front.position.set(0, 0, d / 2); g.add(front);
  const barH = h - 0.22, n = Math.round(w / 0.2), doorW = 0.95, doorX = w / 2 - 0.7;
  for (let i = 0; i <= n; i++) { const x = -w / 2 + (i * w) / n; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, barH, 12), steel); b.position.set(x, barH / 2, 0); b.castShadow = true; front.add(b); }
  for (const y of [0.08, 1.1, barH - 0.06]) rbox(front, w + 0.06, 0.09, 0.09, 0.035, steel, 0, y, 0);
  // the barred door: its own frame (slightly proud), two hinges, a lock box with a keyhole
  const door = new THREE.Group(); door.position.set(doorX, 0, 0.07); front.add(door);
  for (const x of [-doorW / 2, doorW / 2]) rbox(door, 0.08, barH - 0.1, 0.08, 0.03, steel, x, (barH - 0.1) / 2 + 0.05, 0);
  for (const y of [0.15, 1.1, barH - 0.12]) rbox(door, doorW + 0.08, 0.08, 0.08, 0.03, steel, 0, y, 0);
  for (const y of [0.4, barH - 0.5]) rbox(door, 0.07, 0.16, 0.12, 0.03, std("#2a2c30", { metalness: 0.5 }), -doorW / 2 - 0.04, y, 0);
  rbox(door, 0.2, 0.24, 0.12, 0.04, std("#2a2c30", { metalness: 0.5, roughness: 0.4 }), doorW / 2 - 0.12, 1.1, 0.03);
  const kh = new THREE.Mesh(new THREE.CircleGeometry(0.02, 12), std("#c9a24a", { metalness: 0.6 })); kh.position.set(doorW / 2 - 0.12, 1.1, 0.1); door.add(kh);
  // bench along the back wall
  rbox(g, w - 0.6, 0.08, 0.48, 0.03, std("#7a5a3c", { roughness: 0.7 }), 0.1, 0.48, -d / 2 + 0.3);
  for (const s of [-1, 1]) rbox(g, 0.08, 0.44, 0.42, 0.02, steel, 0.1 + s * (w / 2 - 0.55), 0.22, -d / 2 + 0.3);
  return g;
};
/** 4-drawer steel filing cabinet (rounded, handles, label slots) */
export const makeFiling = (col = "#8f969c") => {
  const g = new THREE.Group(), m = std(col, { roughness: 0.4, metalness: 0.4 }), chrome = std("#d8dadc", { metalness: 0.85, roughness: 0.25 });
  rbox(g, 0.5, 1.32, 0.62, 0.04, m, 0, 0.66, 0);
  for (let i = 0; i < 4; i++) { const y = 0.2 + i * 0.31; rbox(g, 0.44, 0.27, 0.03, 0.02, std(col, { roughness: 0.35, metalness: 0.35 }), 0, y, 0.31);
    rbox(g, 0.16, 0.03, 0.04, 0.012, chrome, 0, y - 0.03, 0.34); rbox(g, 0.1, 0.05, 0.01, 0.005, std("#f2efe4"), 0, y + 0.06, 0.33); }
  return g;
};
/** US flag on a wooden pole with a gold ball and a round stand; the flag hangs in soft folds */
export const makeFlag = () => {
  const g = new THREE.Group();
  const t = ctex(1024, 540, (c) => { const h = 540 / 13; for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? "#f6f3ea" : "#b42a2e"; c.fillRect(0, i * h, 1024, h + 1); }
    c.fillStyle = "#26386a"; c.fillRect(0, 0, 410, 7 * h);
    c.fillStyle = "#f6f3ea"; for (let r = 0; r < 9; r++) for (let k = 0; k < (r % 2 ? 5 : 6); k++) { const x = 34 + k * 68 + (r % 2 ? 34 : 0), y = 22 + r * 30;
      c.beginPath(); for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + (j * Math.PI) / 5, rr = j % 2 ? 5 : 12; c.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } c.fill(); } });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.5, 12), std("#8a5a34", { roughness: 0.5 })); pole.position.y = 1.25; pole.castShadow = true; g.add(pole);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), std("#d4ac4c", { metalness: 0.7, roughness: 0.3 })); ball.position.y = 2.53; g.add(ball);
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.07, 24), std("#c9a24a", { metalness: 0.6, roughness: 0.35 })); stand.position.y = 0.035; g.add(stand);
  const geo = new THREE.PlaneGeometry(0.95, 0.55, 24, 8), pp = geo.attributes.position;
  for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i), u = (x + 0.475) / 0.95; pp.setZ(i, 0.06 * Math.sin(u * 9) * u); pp.setY(i, y - 0.12 * u * u); }
  geo.computeVertexNormals();
  const flag = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.8, side: THREE.DoubleSide })); flag.position.set(0.5, 2.15, 0); flag.castShadow = true; g.add(flag);
  return g;
};
/** office water cooler: white cabinet, blue bottle upside down, two taps, a cup stack */
export const makeWaterCooler = () => {
  const g = new THREE.Group();
  rbox(g, 0.36, 0.95, 0.36, 0.05, std("#eef0f0", { roughness: 0.4 }), 0, 0.475, 0);
  const bottle = new THREE.Mesh(new THREE.LatheGeometry([[0.0, 0], [0.04, 0], [0.05, 0.06], [0.15, 0.12], [0.16, 0.2], [0.16, 0.42], [0.15, 0.48], [0, 0.49]].map(([x, y]) => new THREE.Vector2(x, y)), 24),
    new THREE.MeshPhysicalMaterial({ color: "#6fb1e0", transparent: true, opacity: 0.75, roughness: 0.1, transmission: 0 })); bottle.position.y = 0.95; g.add(bottle);
  for (const [x, c] of [[-0.07, "#3a7ad0"], [0.07, "#d23a2e"]] as [number, string][]) rbox(g, 0.05, 0.06, 0.06, 0.02, std(c), x, 0.72, 0.2);
  rbox(g, 0.2, 0.03, 0.12, 0.01, std("#9aa0a6"), 0, 0.6, 0.17);
  const cups = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.025, 0.18, 12), std("#f4f2ec")); cups.position.set(0.21, 0.8, 0.0); g.add(cups);
  return g;
};
/** half-open horizontal blinds (soft cream slats with daylight between), for behind a window */
export const makeBlinds = (w: number, h: number) => {
  const t = ctex(256, 512, (c) => { const sky = c.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#cfe3f2"); sky.addColorStop(1, "#e9f1ea"); c.fillStyle = sky; c.fillRect(0, 0, 256, 512);
    for (let y = 0; y < 512; y += 22) { c.fillStyle = "#f2ebdc"; c.fillRect(0, y, 256, 14); c.fillStyle = "rgba(120,100,70,0.25)"; c.fillRect(0, y + 12, 256, 2); }
    c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(0, 0, 256, 60); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.25, roughness: 0.8 }));
};

// ------------------------------------------------------------------ loading
export type PoliceStation = { root: THREE.Group; spots: typeof SPOTS; views: typeof VIEWS; lights: THREE.Light[] };
export const loadPoliceStation = async (url: (file: string) => string, env?: THREE.Texture): Promise<PoliceStation> => {
  const ld = new GLTFLoader(), files = [...new Set(PIECES.map((p) => p.file))], lib = new Map<string, THREE.Group>();
  await Promise.all(files.map((f) => ld.loadAsync(url(f)).then((g) => lib.set(f, g.scene))));
  const root = new THREE.Group();
  for (const p of PIECES) {
    const src = lib.get(p.file); if (!src) continue;
    const o = src.clone(true); o.position.set(...p.pos); o.rotation.y = p.rotY ?? 0; o.scale.setScalar(p.scale ?? 1);
    o.traverse((m) => { const mm = m as THREE.Mesh; if (!mm.isMesh) return; mm.castShadow = mm.receiveShadow = true;
      const mats = Array.isArray(mm.material) ? mm.material : [mm.material];
      mats.forEach((mt) => { const s = mt as THREE.MeshStandardMaterial; if (env && "envMap" in s) { s.envMap = env; s.envMapIntensity = 0.4; } }); });
    root.add(o);
  }
  // room shell: plank floor, cream walls with wainscot (back, left, right + a FRONT wall seen only from inside, so the
  // eye-level camera outside it looks straight in), white ceiling with crown moulding
  const D = ROOM.z1 - ROOM.z0, zc = (ROOM.z0 + ROOM.z1) / 2;
  const fl = floorTex(); fl.repeat.set(5, 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, D + 4), std("#ffffff", { map: fl, roughness: 0.55 })); floor.rotation.x = -R; floor.position.z = zc + 2; floor.receiveShadow = true; root.add(floor);
  const wt = wallTex(); wt.repeat.set(3.3, 1); const wallM = std("#ffffff", { map: wt, roughness: 0.9 });
  const wall = (w: number, x: number, z: number, ry: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, ROOM.h), wallM); m.position.set(x, ROOM.h / 2, z); m.rotation.y = ry; m.receiveShadow = true; root.add(m); };
  wall(10, 0, ROOM.z0, 0); wall(D + 4, ROOM.x0, zc + 2, R); wall(D + 4, ROOM.x1, zc + 2, -R); wall(10, 0, ROOM.z1, Math.PI);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(10, D + 4), std("#f6f2ea", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(0, ROOM.h, zc + 2); root.add(ceil);
  for (const [w, x, z, ry] of [[10, 0, ROOM.z0 + 0.03, 0], [D, ROOM.x0 + 0.03, zc, R], [D, ROOM.x1 - 0.03, zc, -R]] as [number, number, number, number][]) {
    const crown = rbox(root, w, 0.1, 0.06, 0.02, std("#f4efe4"), x, ROOM.h - 0.05, z); crown.rotation.y = ry; }
  // back wall, left to right: filing cabinets, the WANTED / corkboard wall + clock, the US flag + water cooler, the cell
  for (const [i, x] of [-4.62, -4.08].entries()) { const f = makeFiling(i ? "#8f969c" : "#7f8a80"); f.position.set(x, 0, ROOM.z0 + 0.33); root.add(f); }
  const cb = new THREE.Group(); cb.position.set(-1.75, 1.6, ROOM.z0 + 0.05); root.add(cb);
  rbox(cb, 2.9, 1.5, 0.06, 0.03, std("#7a5232", { roughness: 0.6 }), 0, 0, 0);
  const cork = new THREE.Mesh(new THREE.PlaneGeometry(2.76, 1.36), std("#ffffff", { map: corkTex(), roughness: 0.95 })); cork.position.z = 0.035; cb.add(cork);
  const clock = new THREE.Group(); clock.position.set(-1.75, 2.85, ROOM.z0 + 0.05); root.add(clock);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 32).rotateX(R), std("#f8f6f0")); clock.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 8, 32), std("#2a2c30", { metalness: 0.4 })); clock.add(rim);
  for (const [l, a] of [[0.13, 0.9], [0.18, -1.9]] as [number, number][]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.014, l, 0.01), std("#1a1a1a")); hd.position.set(Math.sin(a) * l / 2, Math.cos(a) * l / 2, 0.035); hd.rotation.z = -a; clock.add(hd); }
  const flag = makeFlag(); flag.position.set(0.35, 0, ROOM.z0 + 0.35); flag.rotation.y = -0.25; root.add(flag);
  const wc = makeWaterCooler(); wc.position.set(1.05, 0, ROOM.z0 + 0.3); root.add(wc);
  const cellW = 3.2, cellD = 2.0; const cell = makeCell(cellW, cellD, 2.7); cell.position.set(ROOM.x1 - cellW / 2, 0, ROOM.z0 + cellD / 2); root.add(cell);
  // blinds behind both windows (left wall)
  for (const z of [-1.3, 1.6]) { const b = makeBlinds(1.5, 1.4); b.position.set(ROOM.x0 + 0.015, 1.77, z); b.rotation.y = R; root.add(b); }
  // front desk (reception) with a computer, a mug, papers; the bullpen desks get computers + mugs + papers
  const fd = makeFrontDesk(); fd.position.set(0.45, 0, 0.85); root.add(fd);
  const c0 = makeComputer(1); c0.position.set(1.3, 0.92, 0.7); c0.rotation.y = -0.5; root.add(c0);
  const m0 = makeMug("#2f5fa8"); m0.position.set(-0.45, 0.92, 0.95); root.add(m0);
  rbox(root, 0.32, 0.02, 0.24, 0.005, std("#f4f2ec"), 0.2, 0.93, 0.9);
  DESKS.forEach(([x, z], i) => {
    const c = makeComputer(i + 2); c.position.set(x + 0.05, 0.775, z - 0.2); root.add(c);   // screen faces the chair (camera side)
    const m = makeMug(["#f4f1ea", "#c8453c", "#2e7a4a"][i]); m.position.set(x + 0.42, 0.775, z + 0.15); root.add(m);
    rbox(root, 0.34, 0.03, 0.26, 0.006, std("#f2efe6"), x - 0.3, 0.79, z + 0.22);
  });
  // lights: warm ceiling lamps (point lights, no shadows)
  const lights: THREE.Light[] = [];
  for (const [x, z] of [[-2.6, -1.0], [1.0, -0.6], [-2.6, 2.0], [1.0, 2.0]]) { const L = new THREE.PointLight("#ffe2b8", 5.5, 8, 1.6); L.position.set(x, ROOM.h - 0.6, z); root.add(L); lights.push(L); }
  return { root, spots: SPOTS, views: VIEWS, lights };
};
