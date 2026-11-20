// Soldier's Meal sets (kit: templates/kit/sets/diner/ + classroom/): hand-built rounded shapes, painted textures, no
// scenery outlines, bright warm daylight.
//   KITCHEN   = the Grid Down kitchen re-dressed (fridge drawings + magnets + DAD photo, crossed-off calendar, FOR DAD jar)
//   DINER     = classic American diner: red stools on chrome posts, red vinyl booths along big windows, big soft
//               black-and-white checkerboard floor, chrome trim, glass pie case, coffee machine, DINER menu board, register
//   CLASSROOM = small wooden desks + blue chairs, whiteboard with "ABC" + drawings, alphabet banner, posters, big sunny
//               windows, cubbies with backpacks, bookshelf, globe, a US flag in the corner, door with a small window
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rep, planksHD, cloudHD } from "../../../.claude/skills/cartoon-3d-short/templates/kit/common/paint";
import { std, rbox, canvasTex } from "../../../.claude/skills/cartoon-3d-short/templates/kit/sets/suburb/suburb";

const R = Math.PI / 2;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 24) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const lathe = (p: THREE.Object3D, pts: number[][], m: THREE.Material, x: number, y: number, z: number, seg = 28) => {
  const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
/** a painted picture on a thin card (decals sit 6 mm off their surface: never coplanar) */
export const card = (p: THREE.Object3D, w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, x: number, y: number, z: number, ry = 0, px = 256, key?: string) => {
  const W = px, H = Math.round((px * h) / w), t = key ? ctex(key, W, H, (c) => draw(c, W, H)) : canvasTex(W, H, (c) => draw(c, W, H));
  t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.006, 1, 0.002), [std("#f4f1ea"), std("#f4f1ea"), std("#f4f1ea"), std("#f4f1ea"), new THREE.MeshStandardMaterial({ map: t, roughness: 0.7 }), std("#f4f1ea")]);
  o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o;
};
export const font = (c: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col: string, f = "900 ", fam = "Arial Black, Arial, sans-serif") => {
  c.font = `${f}${px}px ${fam}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y);
};
const wallTex = (key: string, col: string, stripe?: string) => ctex("smwall" + key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  if (stripe) { g.fillStyle = stripe; for (let x = 0; x < 512; x += 64) g.fillRect(x, 0, 30, 512); }
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,250,240" : "120,100,80"},${0.03 + r() * 0.035})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4); }
});
const softPlanks = () => ctex("smPlanks", 512, 512, (g) => { const img = planksHD().image as HTMLCanvasElement; g.filter = "blur(2px)"; g.drawImage(img, 0, 0, 512, 512); g.filter = "none"; g.globalAlpha = 0.4; g.fillStyle = "#b07a48"; g.fillRect(0, 0, 512, 512); g.globalAlpha = 1; });
const wood = (rx = 0.6, ry = 0.4, col = "#c88a52") => new THREE.MeshStandardMaterial({ map: rep(softPlanks(), rx, ry), color: col, roughness: 0.55 });

/** bright DAYTIME view through a window: blue gradient sky, puffy lit clouds, full leafy trees, lawn, a street, houses */
export const dayView = (key = "a", street = true) => ctex("smDayView" + key, 1024, 640, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 640); gr.addColorStop(0, "#5f9ad8"); gr.addColorStop(0.55, "#a9cdee"); gr.addColorStop(1, "#e2eef6"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 640);
  const sun = g.createRadialGradient(820, 80, 0, 820, 80, 200); sun.addColorStop(0, "rgba(255,248,220,0.9)"); sun.addColorStop(1, "rgba(255,248,220,0)"); g.fillStyle = sun; g.fillRect(0, 0, 1024, 640);
  for (let i = 0; i < 9; i++) { const cx = r() * 1024, cy = 60 + r() * 170, s = 0.6 + r() * 0.8;
    for (let k = 0; k < 6; k++) { const x = cx + (k - 2.5) * 34 * s, y = cy - Math.sin((k / 5) * Math.PI) * 18 * s; g.fillStyle = "#cfdcec"; g.beginPath(); g.ellipse(x, y + 8 * s, 40 * s, 26 * s, 0, 0, 7); g.fill(); g.fillStyle = "#fbfcfd"; g.beginPath(); g.ellipse(x, y, 38 * s, 24 * s, 0, 0, 7); g.fill(); } }
  // houses far
  for (let i = 0; i < 4; i++) { const x = 40 + i * 270 + r() * 60, w = 170, h = 110, base = 470; const cols = ["#e9d9b8", "#b9cfe0", "#f0e6d6", "#d8b8a0"];
    g.fillStyle = cols[i % 4]; g.fillRect(x, base - h, w, h); g.fillStyle = ["#8a4a3a", "#5a5f6a", "#7a5a40", "#4f5a6a"][i % 4]; g.beginPath(); g.moveTo(x - 14, base - h); g.lineTo(x + w / 2, base - h - 70); g.lineTo(x + w + 14, base - h); g.fill();
    g.fillStyle = "#f8f6f0"; for (const wx of [x + 22, x + 112]) { g.fillRect(wx, base - h + 26, 38, 34); g.fillStyle = "#8fb8d8"; g.fillRect(wx + 4, base - h + 30, 30, 26); g.fillStyle = "#f8f6f0"; } }
  // trees: lumpy layered leaf clusters, lit on top-right
  for (let i = 0; i < 7; i++) { const x = i * 160 + r() * 70, y = 420 + r() * 40, s = 0.8 + r() * 0.5;
    g.fillStyle = "#6a4a2e"; g.fillRect(x - 8 * s, y, 16 * s, 120 * s);
    for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = r() * 50 * s, bx = x + Math.cos(a) * d, by = y - 50 * s + Math.sin(a) * d * 0.7; g.fillStyle = "#3f7a3a"; g.beginPath(); g.arc(bx, by, 40 * s, 0, 7); g.fill(); }
    for (let k = 0; k < 7; k++) { const a = r() * 6.28, d = r() * 40 * s, bx = x + 12 * s + Math.cos(a) * d, by = y - 64 * s + Math.sin(a) * d * 0.6; g.fillStyle = "#5f9a46"; g.beginPath(); g.arc(bx, by, 30 * s, 0, 7); g.fill(); g.fillStyle = "#86bd58"; g.beginPath(); g.arc(bx + 8 * s, by - 9 * s, 14 * s, 0, 7); g.fill(); } }
  g.fillStyle = "#79ad52"; g.fillRect(0, 540, 1024, 100);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() > 0.5 ? "#8cc060" : "#5f9440"; g.fillRect(r() * 1024, 540 + r() * 100, 3, 6); }
  if (street) { g.fillStyle = "#8d8d8a"; g.fillRect(0, 596, 1024, 44); g.fillStyle = "#f2f0e6"; for (let x = 20; x < 1024; x += 120) g.fillRect(x, 615, 60, 5); }
});
/** a window opening in a wall plane (the wall must have a hole: use wallWithHoles), frame + painted daylight view */
const windowFrame = (g: THREE.Object3D, w: number, h: number, frameCol: string, view: THREE.Texture, depth = 0.3) => {
  const v = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.9, h * 1.9), new THREE.MeshBasicMaterial({ map: view, toneMapped: false, fog: false }));
  v.position.set(0, 0, -depth - 0.6); g.add(v);
  const fm = std(frameCol, { roughness: 0.45 });
  rbox(g, w + 0.14, 0.08, 0.14, 0.02, fm, 0, h / 2 + 0.04, 0); rbox(g, w + 0.24, 0.07, 0.2, 0.02, fm, 0, -h / 2 - 0.035, 0.03);
  for (const s of [-1, 1]) rbox(g, 0.08, h + 0.12, 0.14, 0.02, fm, s * (w / 2 + 0.04), 0, 0);
  rbox(g, 0.05, h, 0.05, 0.015, fm, 0, 0, -0.03);
  // a soft glass sheen (very faint, so the view stays readable)
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: "#eaf4ff", transparent: true, opacity: 0.06, roughness: 0.05, metalness: 0.2, depthWrite: false }));
  gl.position.z = -0.05; g.add(gl);
  return v;
};
/** a wall (plane facing +z in local space) of width w x height h with rectangular holes [cx, cy, hw, hh] */
const wallWithHoles = (w: number, h: number, holes: number[][], mat: THREE.Material) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.lineTo(-w / 2, 0);
  for (const [cx, cy, hw, hh] of holes) { const p = new THREE.Path(); p.moveTo(cx - hw, cy - hh); p.lineTo(cx - hw, cy + hh); p.lineTo(cx + hw, cy + hh); p.lineTo(cx + hw, cy - hh); p.lineTo(cx - hw, cy - hh); s.holes.push(p); }
  const geo = new THREE.ShapeGeometry(s); const uv = geo.attributes.uv as THREE.BufferAttribute, pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / 2, pos.getY(i) / 2);
  const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; return m;
};
const wallMat = (key: string, col: string, stripe?: string) => { const t = wallTex(key, col, stripe); t.wrapS = t.wrapT = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }); };

// =====================================================================================================================
// KITCHEN DRESSING (on the Grid Down kitchen)
/** kid's crayon drawings for the fridge */
export const kidDrawing = (kind: number) => (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, W, H); c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 7;
  if (kind === 0) {   // house + sun + a family of three holding hands
    c.strokeStyle = "#f2b81c"; c.beginPath(); c.arc(W * 0.82, H * 0.17, 22, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * 0.785; c.beginPath(); c.moveTo(W * 0.82 + Math.cos(a) * 30, H * 0.17 + Math.sin(a) * 30); c.lineTo(W * 0.82 + Math.cos(a) * 42, H * 0.17 + Math.sin(a) * 42); c.stroke(); }
    c.strokeStyle = "#d8342c"; c.strokeRect(W * 0.12, H * 0.42, W * 0.36, H * 0.3); c.beginPath(); c.moveTo(W * 0.08, H * 0.44); c.lineTo(W * 0.3, H * 0.22); c.lineTo(W * 0.52, H * 0.44); c.stroke();
    c.strokeStyle = "#2a6ad0"; for (const [x, s] of [[0.6, 1], [0.74, 0.7], [0.88, 1]]) { c.beginPath(); c.arc(W * x, H * (0.62 - 0.05 * s), 13 * s, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W * x, H * (0.67 - 0.03 * s)); c.lineTo(W * x, H * 0.84); c.stroke(); }
    c.strokeStyle = "#3fa040"; c.beginPath(); c.moveTo(0, H * 0.9); c.lineTo(W, H * 0.9); c.stroke();
  } else if (kind === 1) {   // a big heart + a rainbow
    const cols = ["#d8342c", "#f2901c", "#f2c81c", "#3fa040", "#2a6ad0"]; cols.forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(W / 2, H * 0.72, W * (0.42 - i * 0.055), Math.PI, 0); c.stroke(); });
    c.fillStyle = "#e0405a"; c.beginPath(); c.moveTo(W / 2, H * 0.62); c.bezierCurveTo(W * 0.2, H * 0.4, W * 0.36, H * 0.2, W / 2, H * 0.36); c.bezierCurveTo(W * 0.64, H * 0.2, W * 0.8, H * 0.4, W / 2, H * 0.62); c.fill();
  } else {   // a cat
    c.strokeStyle = "#f2901c"; c.beginPath(); c.arc(W / 2, H * 0.4, 46, 0, 7); c.stroke(); c.beginPath(); c.moveTo(W / 2 - 40, H * 0.3); c.lineTo(W / 2 - 34, H * 0.12); c.lineTo(W / 2 - 14, H * 0.24); c.moveTo(W / 2 + 40, H * 0.3); c.lineTo(W / 2 + 34, H * 0.12); c.lineTo(W / 2 + 14, H * 0.24); c.stroke();
    c.beginPath(); c.ellipse(W / 2, H * 0.78, 52, 40, 0, 0, 7); c.stroke(); c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(W / 2 - 16, H * 0.38, 6, 0, 7); c.arc(W / 2 + 16, H * 0.38, 6, 0, 7); c.fill();
  }
};
/** wall calendar: a month grid, most days crossed off in red crayon */
export const calendarDraw = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#fbfaf4"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#4f8fc8"; c.fillRect(0, 0, W, H * 0.4); c.fillStyle = "#e8f0f8"; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(W * (0.2 + i * 0.2), H * 0.3, 18, 0, 7); c.fill(); }
  font(c, "NOVEMBER", W / 2, H * 0.45, 30, "#2a3a5a");
  const x0 = W * 0.06, y0 = H * 0.5, cw = (W * 0.88) / 7, ch = (H * 0.46) / 5;
  c.strokeStyle = "#b8b4aa"; c.lineWidth = 3; for (let i = 0; i <= 7; i++) { c.beginPath(); c.moveTo(x0 + i * cw, y0); c.lineTo(x0 + i * cw, y0 + 5 * ch); c.stroke(); } for (let j = 0; j <= 5; j++) { c.beginPath(); c.moveTo(x0, y0 + j * ch); c.lineTo(x0 + 7 * cw, y0 + j * ch); c.stroke(); }
  c.strokeStyle = "#d8241c"; c.lineWidth = 6; c.lineCap = "round";
  for (let k = 0; k < 30; k++) { const i = k % 7, j = Math.floor(k / 7); const x = x0 + i * cw, y = y0 + j * ch;
    if (k < 22) { c.beginPath(); c.moveTo(x + 6, y + 6); c.lineTo(x + cw - 6, y + ch - 6); c.moveTo(x + cw - 6, y + 6); c.lineTo(x + 6, y + ch - 6); c.stroke(); }
    else if (k === 27) { c.strokeStyle = "#d8241c"; c.beginPath(); c.arc(x + cw / 2, y + ch / 2, cw * 0.42, 0, 7); c.stroke(); c.fillStyle = "#d8241c"; c.beginPath(); c.moveTo(x + cw / 2, y + ch * 0.75); c.bezierCurveTo(x + cw * 0.1, y + ch * 0.45, x + cw * 0.3, y + ch * 0.12, x + cw / 2, y + ch * 0.35); c.bezierCurveTo(x + cw * 0.7, y + ch * 0.12, x + cw * 0.9, y + ch * 0.45, x + cw / 2, y + ch * 0.75); c.fill(); } }
};
/** the clear glass coin jar labelled FOR DAD in crayon (3D, on the counter). Origin: jar bottom. */
export const makeCoinJar = () => {
  const g = new THREE.Group();
  lathe(g, [[0, 0], [0.075, 0], [0.085, 0.02], [0.085, 0.17], [0.07, 0.19], [0.06, 0.21], [0, 0.21]], new THREE.MeshStandardMaterial({ color: "#eef6f8", transparent: true, opacity: 0.32, roughness: 0.05, metalness: 0.1, depthWrite: false }), 0, 0, 0, 32);
  cyl(g, 0.064, 0.064, 0.03, std("#d8b040", { metalness: 0.6, roughness: 0.3 }), 0, 0.225, 0, 28);
  // the coins inside (a heap)
  const coinM = std("#c9cdd2", { metalness: 0.75, roughness: 0.3 }), copper = std("#c8804a", { metalness: 0.7, roughness: 0.35 });
  const heap = new THREE.Group(); g.add(heap);
  for (let i = 0; i < 40; i++) { const a = i * 2.4, rr = 0.012 + (i % 6) * 0.01, c = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.004, 14), i % 4 === 0 ? copper : coinM);
    c.position.set(Math.cos(a) * rr, 0.012 + Math.floor(i / 6) * 0.009, Math.sin(a) * rr); c.rotation.set(0.3 * Math.sin(i), 0, 0.3 * Math.cos(i * 1.7)); heap.add(c); }
  // label: masking tape with FOR DAD in red crayon (faces +z)
  const lt = ctex("forDadLabel", 256, 112, (c) => { c.fillStyle = "#f2e6c4"; c.fillRect(0, 0, 256, 112); font(c, "FOR DAD", 128, 58, 50, "#d0241c", "900 ", "Comic Sans MS, Arial Black, sans-serif"); c.fillStyle = "#d0241c"; c.beginPath(); c.arc(232, 30, 10, 0, 7); c.fill(); });
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.087, 0.087, 0.075, 32, 1, true, -0.9, 1.8), new THREE.MeshStandardMaterial({ map: lt, roughness: 0.8 }));
  lab.position.y = 0.1; g.add(lab);
  return { g, heap };
};

// =====================================================================================================================
// DINER (root at x 40). Window wall at local x -4 (facing +x); counter along z -2.5; floor x -4..6, z -5.5..3.5
export type Diner = { g: THREE.Group; stools: THREE.Vector3[]; register: THREE.Vector3; booth: { table: THREE.Vector3; lily: THREE.Vector3; mom: THREE.Vector3 }; plate: THREE.Group; pancakes: THREE.Group; note: THREE.Mesh; noteTex: THREE.Texture; lights: THREE.Light[]; view: THREE.Mesh[]; counterTop: number; duffel: THREE.Group };
const checker = () => ctex("dinerChecker", 512, 512, (g) => {   // big squares, soft edges (no shimmer), slight warm tint
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = (i + j) % 2 ? "#2a2826" : "#f2eee4"; g.fillRect(i * 128, j * 128, 128, 128); }
  g.filter = "blur(2.5px)"; g.drawImage(g.canvas, 0, 0); g.filter = "none";
  g.globalAlpha = 0.08; for (let i = 0; i < 600; i++) { g.fillStyle = i % 2 ? "#fff" : "#7a6a5a"; g.fillRect((i * 97) % 512, (i * 53) % 512, 3, 3); } g.globalAlpha = 1;
});
const vinylTex = (col: string) => ctex("vinyl" + col, 256, 256, (g) => { g.fillStyle = col; g.fillRect(0, 0, 256, 256); g.fillStyle = "rgba(0,0,0,0.16)"; for (let x = 0; x < 256; x += 64) g.fillRect(x + 30, 0, 5, 256); g.fillStyle = "rgba(255,255,255,0.12)"; for (let x = 0; x < 256; x += 64) g.fillRect(x + 8, 0, 14, 256); });
export const makeDiner = (env?: THREE.Texture): Diner => {
  const g = new THREE.Group(), lights: THREE.Light[] = [], H = 3.0, X0 = -4, X1 = 6, Z0 = -5.5, Z1 = 3.5;
  const chrome = std("#e6e9ec", { metalness: 0.9, roughness: 0.15 }); if (env) chrome.envMap = env;
  const red = new THREE.MeshStandardMaterial({ map: vinylTex("#c8262a"), roughness: 0.32 }), redFlat = std("#c8262a", { roughness: 0.32 });
  // floor
  const ft = checker(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set((X1 - X0) / 1.6, (Z1 - Z0) / 1.6); ft.anisotropy = 8;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), new THREE.MeshStandardMaterial({ map: ft, roughness: 0.35 })); fl.rotation.x = -R; fl.position.set((X0 + X1) / 2, 0, (Z0 + Z1) / 2); fl.receiveShadow = true; g.add(fl);
  // walls: cream upper, red lower wainscot with a chrome strip; window wall (x = X0) with 3 big windows
  const wm = wallMat("dinerCream", "#f3e6cc");
  const back = wallWithHoles(X1 - X0, H, [], wm); back.position.set((X0 + X1) / 2, 0, Z0); g.add(back);
  const view = dayView("diner"); const views: THREE.Mesh[] = [];
  const winZ = [-3.4, -1.0, 1.4];
  const left = wallWithHoles(Z1 - Z0, H, winZ.map((z) => [-(z - (Z0 + Z1) / 2), 1.65, 0.95, 0.75]), wm); left.rotation.y = R; left.position.set(X0, 0, (Z0 + Z1) / 2); g.add(left);
  for (const z of winZ) { const wg = new THREE.Group(); wg.position.set(X0 + 0.02, 1.65, z); wg.rotation.y = R; g.add(wg); views.push(windowFrame(wg, 1.9, 1.5, "#d8dcdf", view)); }
  const right = wallWithHoles(Z1 - Z0, H, [], wm); right.rotation.y = -R; right.position.set(X1, 0, (Z0 + Z1) / 2); g.add(right);
  const front = wallWithHoles(X1 - X0, H, [], wm); front.rotation.y = Math.PI; front.position.set((X0 + X1) / 2, 0, Z1); g.add(front);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), std("#f6f1e6", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set((X0 + X1) / 2, H, (Z0 + Z1) / 2); g.add(ceil);
  const wain = std("#b8242a", { roughness: 0.5 });
  rbox(g, X1 - X0, 0.85, 0.03, 0.01, wain, (X0 + X1) / 2, 0.43, Z0 + 0.02); rbox(g, X1 - X0, 0.04, 0.05, 0.01, chrome, (X0 + X1) / 2, 0.87, Z0 + 0.03);
  rbox(g, 0.03, 0.85, Z1 - Z0, 0.01, wain, X0 + 0.02, 0.43, (Z0 + Z1) / 2); rbox(g, 0.05, 0.04, Z1 - Z0, 0.01, chrome, X0 + 0.03, 0.87, (Z0 + Z1) / 2);
  rbox(g, 0.03, 0.85, Z1 - Z0, 0.01, wain, X1 - 0.02, 0.43, (Z0 + Z1) / 2);
  // ---- the COUNTER along z = -2.5 (x -2.6 .. 4.4): red panelled front, chrome trim, pale laminate top
  const CZ = -2.5, cx0 = -2.6, cx1 = 4.4, ccx = (cx0 + cx1) / 2, cw = cx1 - cx0, top = 1.06;
  const panT = ctex("counterFront", 512, 256, (c) => { c.fillStyle = "#c8262a"; c.fillRect(0, 0, 512, 256); c.fillStyle = "rgba(0,0,0,0.18)"; for (let x = 0; x < 512; x += 64) c.fillRect(x, 0, 6, 256); c.fillStyle = "rgba(255,255,255,0.14)"; for (let x = 0; x < 512; x += 64) c.fillRect(x + 12, 0, 10, 256); });
  const cf = new THREE.Mesh(new RoundedBoxGeometry(cw, 0.98, 0.7, 3, 0.03), new THREE.MeshStandardMaterial({ map: rep(panT, cw / 2.5, 1), roughness: 0.4 })); cf.position.set(ccx, 0.49, CZ); cf.castShadow = cf.receiveShadow = true; g.add(cf);
  rbox(g, cw + 0.1, 0.06, 0.86, 0.025, std("#eceae2", { roughness: 0.3 }), ccx, top - 0.03, CZ - 0.02);
  rbox(g, cw + 0.12, 0.035, 0.035, 0.012, chrome, ccx, top - 0.06, CZ + 0.42);
  rbox(g, cw, 0.04, 0.04, 0.012, chrome, ccx, 0.12, CZ + 0.36);   // foot rail
  rbox(g, cw, 0.06, 0.04, 0.012, chrome, ccx, 0.96, CZ + 0.36);
  const counterTop = top;
  // stools (red seats on chrome posts) at z -1.75
  const stools: THREE.Vector3[] = [];
  for (let i = 0; i < 6; i++) { const x = -1.4 + i * 1.05, s = new THREE.Group(); s.position.set(x, 0, -1.8); g.add(s);
    lathe(s, [[0, 0], [0.2, 0], [0.2, 0.025], [0.06, 0.05], [0, 0.05]], chrome, 0, 0, 0); cyl(s, 0.04, 0.04, 0.6, chrome, 0, 0.33, 0, 16);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.1, 28), redFlat); seat.position.y = 0.68; seat.castShadow = true; s.add(seat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.016, 8, 32), chrome); rim.rotation.x = R; rim.position.y = 0.64; s.add(rim);
    stools.push(V(x, 0.73, -1.8)); }
  // back bar: wood-topped cabinet along the back wall with the coffee machine, cups, a soda fountain, a milkshake mixer
  rbox(g, 6.4, 0.95, 0.6, 0.02, std("#e9e2d4", { roughness: 0.4 }), 1.2, 0.475, Z0 + 0.32);
  rbox(g, 6.5, 0.05, 0.66, 0.015, std("#c9c6be", { metalness: 0.4, roughness: 0.3 }), 1.2, 0.97, Z0 + 0.34);
  const cm = new THREE.Group(); cm.position.set(-1.2, 0.99, Z0 + 0.3); g.add(cm);   // coffee machine (steel, two warmers, glass pots)
  rbox(cm, 0.62, 0.62, 0.42, 0.05, chrome, 0, 0.31, 0); rbox(cm, 0.56, 0.1, 0.36, 0.02, std("#2a2a2e"), 0, 0.64, 0);
  for (const s of [-1, 1]) { lathe(cm, [[0, 0], [0.08, 0], [0.09, 0.08], [0.07, 0.15], [0.04, 0.17], [0, 0.17]], new THREE.MeshStandardMaterial({ color: "#5a3420", transparent: true, opacity: 0.85, roughness: 0.1 }), s * 0.15, 0.02, 0.18);
    cyl(cm, 0.03, 0.03, 0.02, std("#1a1a1a"), s * 0.15, 0.2, 0.18, 12); }
  for (let i = 0; i < 6; i++) lathe(g, [[0, 0], [0.04, 0], [0.045, 0.08], [0, 0.08]], std("#fbfaf4", { roughness: 0.3 }), -0.5 + i * 0.12, 0.995, Z0 + 0.35, 16);
  const sf = new THREE.Group(); sf.position.set(1.2, 0.99, Z0 + 0.28); g.add(sf);   // soda fountain
  rbox(sf, 0.7, 0.55, 0.4, 0.04, std("#d8262a", { roughness: 0.3 }), 0, 0.3, 0); rbox(sf, 0.6, 0.12, 0.3, 0.02, chrome, 0, 0.62, 0.02);
  for (let i = 0; i < 4; i++) { cyl(sf, 0.02, 0.02, 0.1, chrome, -0.21 + i * 0.14, 0.22, 0.24, 10); rbox(sf, 0.08, 0.1, 0.02, 0.01, std(["#f2c81c", "#7a3a1a", "#e8e8e8", "#3fa040"][i]), -0.21 + i * 0.14, 0.42, 0.21); }
  const mx = new THREE.Group(); mx.position.set(2.6, 0.99, Z0 + 0.3); g.add(mx);   // milkshake mixer
  rbox(mx, 0.2, 0.4, 0.2, 0.05, std("#7fc8c0", { roughness: 0.3 }), 0, 0.2, -0.05); lathe(mx, [[0, 0], [0.06, 0], [0.07, 0.2], [0, 0.2]], chrome, 0, 0.02, 0.08);
  // shelves with mugs and glass jars above the back bar
  for (const y of [1.75, 2.15]) { rbox(g, 3.4, 0.04, 0.26, 0.012, std("#a8743e", { roughness: 0.6 }), 0.7, y, Z0 + 0.14);
    for (let i = 0; i < 9; i++) { const m = lathe(g, [[0, 0], [0.045, 0], [0.05, 0.1], [0, 0.1]], std(["#fbfaf4", "#d8262a", "#7fc8c0"][i % 3], { roughness: 0.35 }), -0.8 + i * 0.36, y + 0.02, Z0 + 0.16, 16); void m; } }
  // MENU BOARD (DINER + simple pictures, no prices that matter) + a wall clock
  card(g, 2.4, 0.9, (c, W, Hh) => { c.fillStyle = "#1e2a26"; c.fillRect(0, 0, W, Hh); c.strokeStyle = "#c9a85a"; c.lineWidth = 14; c.strokeRect(7, 7, W - 14, Hh - 14);
    font(c, "DINER", W / 2, Hh * 0.24, 64, "#f2d070"); c.fillStyle = "#f4efe2";
    const items = [["PANCAKES", "#e8b060"], ["BURGER", "#c8763a"], ["PIE", "#d8463a"], ["SHAKES", "#f2a8c0"]];
    items.forEach(([s, col], i) => { const x = W * (0.13 + i * 0.25); c.fillStyle = col; c.beginPath(); c.arc(x, Hh * 0.58, 26, 0, 7); c.fill(); font(c, s, x, Hh * 0.82, 22, "#f4efe2", "700 ", "Arial, sans-serif"); }); },
    1.1, 2.55, Z0 + 0.03, 0, 768, "dinerMenu");
  const clk = new THREE.Group(); clk.position.set(-2.6, 2.3, Z0 + 0.05); g.add(clk);
  cyl(clk, 0.24, 0.24, 0.05, chrome, 0, 0, 0, 32).rotation.x = R; const cfc = new THREE.Mesh(new THREE.CircleGeometry(0.21, 32), std("#fbfaf4")); cfc.position.z = 0.028; clk.add(cfc);
  for (let i = 0; i < 12; i++) rbox(clk, 0.012, 0.035, 0.004, 0.001, std("#222"), Math.sin(i * 0.5236) * 0.18, Math.cos(i * 0.5236) * 0.18, 0.03).rotation.z = -i * 0.5236;
  for (const [a, l] of [[0.0, 0.14], [3.6, 0.1]]) rbox(clk, 0.014, l, 0.004, 0.002, std("#1a1a1a"), Math.sin(a) * l / 2, Math.cos(a) * l / 2, 0.034).rotation.z = -a;
  // posters on the back wall (no brands): a pie, a coffee cup
  card(g, 0.6, 0.8, (c, W, Hh) => { c.fillStyle = "#f6e2b8"; c.fillRect(0, 0, W, Hh); c.fillStyle = "#c86a2a"; c.beginPath(); c.ellipse(W / 2, Hh * 0.55, W * 0.36, Hh * 0.2, 0, 0, 7); c.fill(); c.fillStyle = "#e8a050"; c.beginPath(); c.ellipse(W / 2, Hh * 0.5, W * 0.34, Hh * 0.16, 0, 0, 7); c.fill(); c.strokeStyle = "#c8262a"; c.lineWidth = 10; c.strokeRect(6, 6, W - 12, Hh - 12); }, 3.5, 2.2, Z0 + 0.03, 0, 256, "posterPie");
  card(g, 0.6, 0.8, (c, W, Hh) => { c.fillStyle = "#cfe6e2"; c.fillRect(0, 0, W, Hh); c.fillStyle = "#fbfaf4"; c.fillRect(W * 0.28, Hh * 0.4, W * 0.4, Hh * 0.34); c.strokeStyle = "#fbfaf4"; c.lineWidth = 12; c.beginPath(); c.arc(W * 0.72, Hh * 0.56, 22, -1.4, 1.4); c.stroke(); c.strokeStyle = "#a8a8a8"; c.lineWidth = 5; for (const x of [0.4, 0.5]) { c.beginPath(); c.moveTo(W * x, Hh * 0.34); c.quadraticCurveTo(W * (x + 0.05), Hh * 0.25, W * x, Hh * 0.16); c.stroke(); } c.strokeStyle = "#c8262a"; c.lineWidth = 10; c.strokeRect(6, 6, W - 12, Hh - 12); }, 4.4, 2.2, Z0 + 0.03, 0, 256, "posterCup");
  // GLASS PIE CASE on the counter (right part), 3 pies on two shelves
  const pc = new THREE.Group(); pc.position.set(3.3, top, CZ - 0.05); g.add(pc);
  rbox(pc, 0.95, 0.04, 0.55, 0.01, chrome, 0, 0.02, 0); rbox(pc, 0.95, 0.04, 0.55, 0.01, chrome, 0, 0.62, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(pc, 0.012, 0.012, 0.6, chrome, sx * 0.46, 0.32, sz * 0.26, 8);
  const glass = new THREE.Mesh(new RoundedBoxGeometry(0.93, 0.58, 0.53, 2, 0.02), new THREE.MeshStandardMaterial({ color: "#e8f4f8", transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, depthWrite: false })); glass.position.y = 0.33; pc.add(glass);
  rbox(pc, 0.88, 0.015, 0.48, 0.005, std("#dfe8ea", { transparent: true, opacity: 0.6 }), 0, 0.32, 0);
  const pie = (x: number, y: number, col: string) => { lathe(pc, [[0, 0], [0.12, 0], [0.14, 0.045], [0.12, 0.05], [0, 0.05]], std("#d8a050", { roughness: 0.7 }), x, y, 0, 24);
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.012, 24), std(col, { roughness: 0.5 })); f.position.set(x, y + 0.048, 0); pc.add(f);
    const wedge = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 16, 1, false, 0, 0.6), std(col)); wedge.position.set(x, y + 0.025, 0.01); void wedge; };
  pie(-0.22, 0.05, "#c8302a"); pie(0.22, 0.05, "#e8a840"); pie(0, 0.34, "#7a3a2a");
  // napkin dispenser, ketchup + mustard bottles, sugar jars along the counter
  for (const x of [-1.4, 0.7]) { rbox(g, 0.14, 0.14, 0.09, 0.015, chrome, x, top + 0.07, CZ - 0.08);
    lathe(g, [[0, 0], [0.03, 0], [0.032, 0.14], [0.012, 0.2], [0, 0.2]], std("#d02a24", { roughness: 0.3 }), x + 0.15, top, CZ - 0.06, 14);
    lathe(g, [[0, 0], [0.03, 0], [0.032, 0.14], [0.012, 0.2], [0, 0.2]], std("#f2c81c", { roughness: 0.3 }), x + 0.24, top, CZ - 0.06, 14); }
  // CASH REGISTER at the near (left) end of the counter
  const reg = new THREE.Group(); reg.position.set(-2.15, top, CZ - 0.12); reg.rotation.y = 0.35; g.add(reg);
  rbox(reg, 0.42, 0.14, 0.38, 0.03, std("#5a6068", { metalness: 0.5, roughness: 0.35 }), 0, 0.07, 0);
  const rbody = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.2, 0.26, 3, 0.03), std("#6a7078", { metalness: 0.5, roughness: 0.35 })); rbody.position.set(0, 0.23, -0.04); rbody.rotation.x = -0.35; rbody.castShadow = true; reg.add(rbody);
  for (let i = 0; i < 9; i++) cyl(reg, 0.016, 0.016, 0.02, std(i % 3 === 0 ? "#d8b040" : "#f2f0e8"), -0.08 + (i % 3) * 0.08, 0.27 - Math.floor(i / 3) * 0.03, 0.04 + Math.floor(i / 3) * 0.04, 12).rotation.x = -0.35;
  rbox(reg, 0.2, 0.08, 0.02, 0.01, std("#2a3a2e", { roughness: 0.2 }), 0, 0.4, -0.12);
  const register = V(-2.15, top, CZ - 0.12);
  // ---- BOOTHS along the window wall (x -3.2): tables + red tufted benches, chrome edge; three booths at the windows
  const booth = (z: number) => { const t = new THREE.Group(); t.position.set(-2.95, 0, z); g.add(t);
    rbox(t, 1.3, 0.05, 0.78, 0.03, std("#ecebe4", { roughness: 0.3 }), 0, 0.76, 0); rbox(t, 1.32, 0.03, 0.8, 0.01, chrome, 0, 0.73, 0); cyl(t, 0.05, 0.05, 0.72, chrome, 0.2, 0.37, 0, 14); lathe(t, [[0, 0], [0.24, 0], [0.24, 0.02], [0, 0.03]], chrome, 0.2, 0, 0);
    for (const s of [-1, 1]) { const b = new THREE.Group(); b.position.set(0, 0, s * 0.82); t.add(b);
      const seat = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.16, 0.52, 3, 0.06), red); seat.position.set(0, 0.47, 0); seat.castShadow = seat.receiveShadow = true; b.add(seat);
      rbox(b, 1.45, 0.4, 0.5, 0.02, std("#a01e22"), 0, 0.2, 0);
      const bk = new THREE.Mesh(new RoundedBoxGeometry(1.45, 0.75, 0.18, 3, 0.07), red); bk.position.set(0, 0.88, s * 0.26); bk.castShadow = true; b.add(bk);
      rbox(b, 1.47, 0.04, 0.22, 0.015, chrome, 0, 1.27, s * 0.26); }
    // a sugar jar + napkin holder + ketchup
    lathe(t, [[0, 0], [0.035, 0], [0.04, 0.09], [0.02, 0.12], [0, 0.12]], new THREE.MeshStandardMaterial({ color: "#f4f4f0", transparent: true, opacity: 0.7 }), -0.45, 0.785, -0.05, 14);
    rbox(t, 0.1, 0.1, 0.07, 0.01, chrome, -0.45, 0.835, 0.12);
    return t; };
  booth(1.4); booth(-1.0);
  const bt = V(-2.95, 0.785, 1.4);
  // the Lily/Mom booth: two glasses of milk + a plate of fries
  lathe(g, [[0, 0], [0.035, 0], [0.04, 0.14], [0, 0.14]], new THREE.MeshStandardMaterial({ color: "#fbfbf6", roughness: 0.2 }), -2.75, 0.785, 1.62, 16);
  lathe(g, [[0, 0], [0.035, 0], [0.04, 0.14], [0, 0.14]], new THREE.MeshStandardMaterial({ color: "#fbfbf6", roughness: 0.2 }), -2.75, 0.785, 1.12, 16);
  lathe(g, [[0, 0], [0.13, 0], [0.15, 0.02], [0, 0.02]], std("#fbfaf4", { roughness: 0.3 }), -3.05, 0.785, 1.3, 24);
  for (let i = 0; i < 14; i++) rbox(g, 0.1, 0.02, 0.02, 0.005, std("#f2c050"), -3.05 + Math.cos(i) * 0.06, 0.82 + (i % 3) * 0.012, 1.3 + Math.sin(i * 1.3) * 0.06).rotation.y = i;
  // the MARINE's plate of pancakes (stool 1 at x -0.85), fork, coffee mug
  const plate = new THREE.Group(); plate.position.set(-0.35, top + 0.002, CZ + 0.18); g.add(plate);
  lathe(plate, [[0, 0], [0.11, 0], [0.15, 0.018], [0.155, 0.022], [0, 0.012]], std("#fbfaf4", { roughness: 0.25 }), 0, 0, 0, 32);
  const pancakes = new THREE.Group(); plate.add(pancakes);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.095 - i * 0.004, 0.098 - i * 0.004, 0.022, 28), std("#d89a4a", { roughness: 0.6 })); p.position.y = 0.025 + i * 0.022; p.castShadow = true; pancakes.add(p); }
  const butter = new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.015, 0.035, 2, 0.005), std("#f6e48a")); butter.position.y = 0.1; pancakes.add(butter);
  const syrup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.006, 24), std("#8a4a1a", { roughness: 0.15 })); syrup.position.y = 0.096; pancakes.add(syrup);
  lathe(g, [[0, 0], [0.04, 0], [0.045, 0.09], [0, 0.09]], std("#fbfaf4", { roughness: 0.3 }), -0.05, top, CZ + 0.05, 16);
  // the crayon NOTE (3D napkin on the counter next to his plate; hidden until Lily slides it there)
  const noteTex = ctex("thankYouNote", 512, 512, (c) => drawNote(c, 512, 512));
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9 })); note.rotation.x = -R; note.position.set(-0.62, top + 0.004, CZ + 0.3); note.visible = false; g.add(note);
  // his coyote-brown duffel by the stool
  const duffel = new THREE.Group(); duffel.position.set(0.25, 0, -1.45); duffel.rotation.y = 0.4; g.add(duffel);
  { const m = std("#9a7a52", { roughness: 0.85 }); const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.5, 8, 16), m); b.rotation.z = R; b.position.y = 0.18; b.scale.set(1, 1, 0.9); b.castShadow = true; duffel.add(b);
    for (const x of [-0.18, 0.18]) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.012, 6, 24), std("#6a5236")); st.position.set(x, 0.18, 0); st.rotation.y = R; duffel.add(st); }
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.014, 6, 16, Math.PI), std("#6a5236")); hd.position.y = 0.34; duffel.add(hd); }
  // RED PENDANT LAMPS over the counter (warm glow, soft)
  for (let i = 0; i < 4; i++) { const x = -1.6 + i * 1.6, l = new THREE.Group(); l.position.set(x, H, CZ + 0.05); g.add(l);
    cyl(l, 0.006, 0.006, 0.7, std("#2a2a2a"), 0, -0.35, 0, 6);
    const shade = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std("#d02a28", { roughness: 0.3, side: THREE.DoubleSide })); shade.position.y = -0.85; shade.scale.y = 0.75; l.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: "#fff2d0" })); bulb.position.y = -0.88; l.add(bulb);
    const pl = new THREE.PointLight("#ffd9a8", 1.6, 4.5, 1.6); pl.position.set(x, H - 1.0, CZ + 0.05); g.add(pl); lights.push(pl); }
  // cashier's side: a plant on the back bar end + chrome edge
  const pot = new THREE.Group(); pot.position.set(4.2, 0.99, Z0 + 0.3); g.add(pot);
  lathe(pot, [[0, 0], [0.09, 0], [0.11, 0.15], [0, 0.15]], std("#c86a3a"), 0, 0, 0);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28, l = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), std(i % 2 ? "#4f8a3a" : "#68a648")); l.scale.set(0.5, 1.4, 0.35); l.position.set(Math.cos(a) * 0.08, 0.28 + (i % 3) * 0.05, Math.sin(a) * 0.08); l.rotation.z = Math.cos(a) * 0.5; pot.add(l); }
  return { g, stools, register, booth: { table: bt, lily: V(-2.95, 0, 2.2), mom: V(-2.95, 0, 0.6) }, plate, pancakes, note, noteTex, lights, view: views, counterTop, duffel };
};
/** Lily's crayon thank-you note: THANK YOU, a heart, a little US flag, LILY */
export const drawNote = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#fbfaf6"; c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(180,170,150,0.35)"; c.lineWidth = 3; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(i * W / 6, 0); c.lineTo(i * W / 6, H); c.stroke(); }   // napkin emboss
  font(c, "THANK", W / 2, H * 0.15, 92, "#2a5ac8", "900 ", "Comic Sans MS, Arial Black, sans-serif");
  font(c, "YOU", W / 2, H * 0.33, 92, "#2a5ac8", "900 ", "Comic Sans MS, Arial Black, sans-serif");
  c.fillStyle = "#e0242c"; c.beginPath(); const hx = W * 0.3, hy = H * 0.58; c.moveTo(hx, hy + 70); c.bezierCurveTo(hx - 95, hy, hx - 60, hy - 70, hx, hy - 25); c.bezierCurveTo(hx + 60, hy - 70, hx + 95, hy, hx, hy + 70); c.fill();
  // little flag on a stick
  const fx = W * 0.6, fy = H * 0.47, fw = 150, fh = 96; c.strokeStyle = "#6a4a2a"; c.lineWidth = 8; c.beginPath(); c.moveTo(fx - 6, fy - 6); c.lineTo(fx - 6, fy + 150); c.stroke();
  for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? "#fbfaf6" : "#e0242c"; c.fillRect(fx, fy + i * (fh / 7), fw, fh / 7 + 1); }
  c.fillStyle = "#2a4aa8"; c.fillRect(fx, fy, fw * 0.42, fh * 0.55); c.fillStyle = "#fbfaf6"; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(fx + 12 + (i % 3) * 20, fy + 12 + Math.floor(i / 3) * 24, 5, 0, 7); c.fill(); }
  font(c, "LILY", W / 2, H * 0.87, 86, "#8a3ac8", "900 ", "Comic Sans MS, Arial Black, sans-serif");
};
/** Lily's classroom drawing: a man in green camo + a heart */
export const drawDadPicture = (c: CanvasRenderingContext2D, W: number, H: number) => {
  c.fillStyle = "#fbfaf6"; c.fillRect(0, 0, W, H); c.lineCap = "round"; c.lineJoin = "round";
  const x = W * 0.42; c.strokeStyle = "#e8a070"; c.lineWidth = 9; c.beginPath(); c.arc(x, H * 0.27, 52, 0, 7); c.stroke();
  c.fillStyle = "#5d6a3a"; c.fillRect(x - 64, H * 0.12, 128, 40); c.fillStyle = "#3a4426"; for (let i = 0; i < 8; i++) c.fillRect(x - 58 + i * 15, H * 0.13 + (i % 2) * 14, 12, 12);
  c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x - 18, H * 0.28, 6, 0, 7); c.arc(x + 18, H * 0.28, 6, 0, 7); c.fill(); c.strokeStyle = "#1a1a1a"; c.lineWidth = 6; c.beginPath(); c.arc(x, H * 0.3, 20, 0.3, 2.8); c.stroke();
  c.fillStyle = "#5d6a3a"; c.fillRect(x - 60, H * 0.4, 120, 150); c.fillStyle = "#3a4426"; for (let i = 0; i < 24; i++) c.fillRect(x - 54 + (i * 37) % 108, H * 0.42 + ((i * 53) % 140), 14, 14); c.fillStyle = "#8a7a52"; for (let i = 0; i < 14; i++) c.fillRect(x - 50 + (i * 59) % 100, H * 0.44 + ((i * 31) % 130), 12, 12);
  c.strokeStyle = "#5d6a3a"; c.lineWidth = 26; c.beginPath(); c.moveTo(x - 30, H * 0.4 + 150); c.lineTo(x - 36, H * 0.92); c.moveTo(x + 30, H * 0.4 + 150); c.lineTo(x + 36, H * 0.92); c.stroke();
  c.fillStyle = "#e0242c"; const hx = W * 0.8, hy = H * 0.4; c.beginPath(); c.moveTo(hx, hy + 45); c.bezierCurveTo(hx - 60, hy, hx - 38, hy - 45, hx, hy - 16); c.bezierCurveTo(hx + 38, hy - 45, hx + 60, hy, hx, hy + 45); c.fill();
};

// =====================================================================================================================
// CLASSROOM (root at x 80). Window wall at local x -4.2 (facing +x); door in the right wall x 4.2 near z 1.6; whiteboard back wall z -4
export type Classroom = { g: THREE.Group; door: THREE.Group; doorPos: THREE.Vector3; desks: THREE.Vector3[]; lilyDesk: THREE.Vector3; board: THREE.Vector3; lights: THREE.Light[]; hall: THREE.Group };
export const makeClassroom = (env?: THREE.Texture): Classroom => {
  const g = new THREE.Group(), lights: THREE.Light[] = [], H = 3.0, X0 = -4.2, X1 = 4.2, Z0 = -4.0, Z1 = 3.6;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), new THREE.MeshStandardMaterial({ map: rep(softPlanks(), 2.6, 2.6), color: "#d8a46a", roughness: 0.7 })); fl.rotation.x = -R; fl.position.set(0, 0, (Z0 + Z1) / 2); fl.receiveShadow = true; g.add(fl);
  const wm = wallMat("classWall", "#efe4cc");
  const back = wallWithHoles(X1 - X0, H, [], wm); back.position.set(0, 0, Z0); g.add(back);
  const view = dayView("school", false);
  const winZ = [-2.2, 0.4];
  const left = wallWithHoles(Z1 - Z0, H, winZ.map((z) => [-(z - (Z0 + Z1) / 2), 1.6, 1.0, 0.85]), wm); left.rotation.y = R; left.position.set(X0, 0, (Z0 + Z1) / 2); g.add(left);
  for (const z of winZ) { const wg = new THREE.Group(); wg.position.set(X0 + 0.02, 1.6, z); wg.rotation.y = R; g.add(wg); windowFrame(wg, 2.0, 1.7, "#f6f4ee", view); }
  // right wall with the DOOR hole (z 1.6, 1.0 wide x 2.15 tall)
  const DZ = 1.6, DW = 1.0, DH = 2.15;
  const right = wallWithHoles(Z1 - Z0, H, [[(DZ - (Z0 + Z1) / 2), DH / 2, DW / 2, DH / 2]], wm); right.rotation.y = -R; right.position.set(X1, 0, (Z0 + Z1) / 2); g.add(right);
  const front = wallWithHoles(X1 - X0, H, [], wm); front.rotation.y = Math.PI; front.position.set(0, 0, Z1); g.add(front);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), std("#f6f2e8", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(0, H, (Z0 + Z1) / 2); g.add(ceil);
  const base = std("#8a5a32", { roughness: 0.6 });
  rbox(g, X1 - X0, 0.12, 0.03, 0.01, base, 0, 0.06, Z0 + 0.02); rbox(g, 0.03, 0.12, Z1 - Z0, 0.01, base, X0 + 0.02, 0.06, (Z0 + Z1) / 2);
  // door frame + the door (hinged at its back edge, opens INTO the room), small window, lever handle
  const trim = std("#a8743e", { roughness: 0.55 });
  for (const s of [-1, 1]) rbox(g, 0.12, DH + 0.1, 0.1, 0.02, trim, X1 - 0.03, (DH + 0.1) / 2, DZ + s * (DW / 2 + 0.05));
  rbox(g, 0.12, 0.1, DW + 0.2, 0.02, trim, X1 - 0.03, DH + 0.05, DZ);
  const door = new THREE.Group(); door.position.set(X1 - 0.04, 0, DZ + DW / 2); g.add(door);   // hinge at the +z edge (swings away from the room's front)
  { const dm = new THREE.MeshStandardMaterial({ map: rep(softPlanks(), 0.4, 0.8), color: "#b98450", roughness: 0.5 });
    const d = new THREE.Mesh(new RoundedBoxGeometry(0.05, DH - 0.02, DW - 0.02, 2, 0.015), dm); d.position.set(0, DH / 2, -DW / 2); d.castShadow = true; door.add(d);
    rbox(door, 0.06, 0.5, 0.26, 0.01, std("#e8eef2", { roughness: 0.1, metalness: 0.2 }), 0, 1.5, -DW / 2 - 0.2);
    for (const s of [-1, 1]) { cyl(door, 0.02, 0.02, 0.08, std("#c9ccd0", { metalness: 0.8, roughness: 0.2 }), s * 0.05, 1.0, -DW + 0.12, 10).rotation.z = R; rbox(door, 0.02, 0.025, 0.12, 0.008, std("#c9ccd0", { metalness: 0.8, roughness: 0.2 }), s * 0.09, 1.0, -DW + 0.17); } }
  // the HALLWAY outside the door (bright, so the Marine stands against light): floor, walls, lockers, a ceiling light
  const hall = new THREE.Group(); hall.position.set(X1, 0, DZ); g.add(hall);
  { const hf = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 6), std("#d8d4c8", { roughness: 0.5 })); hf.rotation.x = -R; hf.position.set(1.5, 0.001, 0); hall.add(hf);
    const hw = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), std("#f4f0e2", { roughness: 0.9 })); hw.rotation.y = -R; hw.position.set(2.6, 1.5, 0); hall.add(hw);
    for (let i = 0; i < 6; i++) { rbox(hall, 0.35, 1.8, 0.45, 0.02, std(i % 2 ? "#3f7fc8" : "#3a74b8", { metalness: 0.3, roughness: 0.4 }), 2.35, 0.9, -1.5 + i * 0.46).castShadow = true; for (let k = 0; k < 3; k++) rbox(hall, 0.02, 0.02, 0.3, 0.005, std("#2a4a78"), 2.17, 1.55 + k * 0.05, -1.5 + i * 0.46); }
    const hc = new THREE.Mesh(new THREE.PlaneGeometry(3, 6), std("#f8f6f0")); hc.rotation.x = R; hc.position.set(1.5, 2.9, 0); hall.add(hc);
    const hl = new THREE.PointLight("#fff4e0", 4.5, 6, 1.3); hl.position.set(1.4, 2.6, 0); hall.add(hl); lights.push(hl); }
  // WHITEBOARD with ABC + simple drawings, marker tray; ALPHABET BANNER above; posters + bulletin boards
  const wb = new THREE.Group(); wb.position.set(0.2, 1.55, Z0 + 0.03); g.add(wb);
  rbox(wb, 2.8, 1.3, 0.04, 0.02, std("#c9ccd0", { metalness: 0.5, roughness: 0.3 }), 0, 0, 0);
  card(wb, 2.7, 1.2, (c, W, Hh) => { c.fillStyle = "#fbfcfc"; c.fillRect(0, 0, W, Hh); font(c, "ABC", W * 0.22, Hh * 0.3, 120, "#2a5ac8", "900 ", "Comic Sans MS, Arial Black, sans-serif");
    font(c, "1 2 3", W * 0.22, Hh * 0.7, 90, "#d0342c", "900 ", "Comic Sans MS, Arial Black, sans-serif");
    c.strokeStyle = "#f2a81c"; c.lineWidth = 10; c.beginPath(); c.arc(W * 0.62, Hh * 0.3, 60, 0, 7); c.stroke(); for (let i = 0; i < 10; i++) { const a = i * 0.628; c.beginPath(); c.moveTo(W * 0.62 + Math.cos(a) * 78, Hh * 0.3 + Math.sin(a) * 78); c.lineTo(W * 0.62 + Math.cos(a) * 100, Hh * 0.3 + Math.sin(a) * 100); c.stroke(); }
    c.strokeStyle = "#2f9a4a"; c.lineWidth = 10; c.beginPath(); c.moveTo(W * 0.5, Hh * 0.85); c.quadraticCurveTo(W * 0.62, Hh * 0.6, W * 0.74, Hh * 0.85); c.quadraticCurveTo(W * 0.84, Hh * 0.65, W * 0.94, Hh * 0.85); c.stroke(); }, 0, 0, 0.025, 0, 1024, "whiteboard");
  rbox(wb, 2.6, 0.04, 0.1, 0.01, std("#c9ccd0", { metalness: 0.5 }), 0, -0.67, 0.06);
  for (let i = 0; i < 4; i++) rbox(wb, 0.12, 0.025, 0.025, 0.008, std(["#d0342c", "#2a5ac8", "#2f9a4a", "#1a1a1a"][i]), -0.6 + i * 0.18, -0.63, 0.08);
  const ab = "ABCDEFGHIJ".split("");
  ab.forEach((ch, i) => card(g, 0.36, 0.36, (c, W, Hh) => { c.fillStyle = ["#f2c81c", "#5ab0e8", "#f28a5a", "#7ac860", "#e870a8"][i % 5]; c.fillRect(0, 0, W, Hh); c.fillStyle = "#fbfaf4"; c.fillRect(14, 14, W - 28, Hh - 28); font(c, ch, W / 2, Hh / 2 + 4, 150, "#2a2a3a", "900 ", "Arial Black, sans-serif"); }, -2.3 + i * 0.5, 2.62, Z0 + 0.03, 0, 256, "abc" + ch));
  const board = (x: number, col: string, key: string) => { card(g, 0.9, 1.0, (c, W, Hh) => { c.fillStyle = col; c.fillRect(0, 0, W, Hh); c.strokeStyle = "#f2c81c"; c.lineWidth = 16; c.strokeRect(8, 8, W - 16, Hh - 16);
      const cols = ["#fbfaf4", "#f8e070", "#a8d8f0", "#f8b8c8"]; for (let i = 0; i < 6; i++) { c.fillStyle = cols[i % 4]; c.fillRect(30 + (i % 2) * 110, 40 + Math.floor(i / 2) * 78, 90, 62); c.fillStyle = "#d0342c"; c.beginPath(); c.arc(75 + (i % 2) * 110, 46 + Math.floor(i / 2) * 78, 6, 0, 7); c.fill(); } }, x, 1.6, Z0 + 0.03, 0, 256, key); };
  board(-2.6, "#3f8ad0", "bbA"); board(2.75, "#5aa860", "bbB");
  // US flag in the back corner (pole + gently draped flag)
  { const fg = new THREE.Group(); fg.position.set(3.75, 0, Z0 + 0.35); g.add(fg);
    lathe(fg, [[0, 0], [0.18, 0], [0.18, 0.06], [0, 0.08]], std("#3a3a3a"), 0, 0, 0); cyl(fg, 0.016, 0.016, 2.4, std("#c9a85a", { metalness: 0.6, roughness: 0.3 }), 0, 1.2, 0, 10);
    const sp = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), std("#d8b040", { metalness: 0.7 })); sp.position.y = 2.42; fg.add(sp);
    const ft = ctex("usFlag", 512, 270, (c) => { for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? "#fbfaf4" : "#c8222a"; c.fillRect(0, i * 270 / 13, 512, 270 / 13 + 1); }
      c.fillStyle = "#2a3a7a"; c.fillRect(0, 0, 210, 146); c.fillStyle = "#fbfaf4"; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(18 + i * 34 + (j % 2) * 8, 16 + j * 28, 6, 0, 7); c.fill(); } });
    const geo = new THREE.PlaneGeometry(0.9, 0.5, 16, 4), pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) { const x = pos.getX(i) + 0.45; pos.setZ(i, 0.05 * Math.sin(x * 9) * x); pos.setY(i, pos.getY(i) - 0.12 * x * x); }
    geo.computeVertexNormals(); const fm = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: ft, roughness: 0.8, side: THREE.DoubleSide })); fm.position.set(-0.45, 2.1, 0.02); fm.rotation.y = 0.5; fm.castShadow = true; fg.add(fm); fm.position.x = -0.46 * Math.cos(0.5); fm.position.z = 0.46 * Math.sin(0.5); }
  // teacher's desk (front-right) with an apple, books, a mug of pencils
  const td = new THREE.Group(); td.position.set(2.4, 0, -2.7); g.add(td);
  { const tw = wood(0.8, 0.5, "#b07a46"); rbox(td, 1.5, 0.06, 0.75, 0.02, tw, 0, 0.76, 0); rbox(td, 0.5, 0.72, 0.7, 0.02, tw, 0.48, 0.36, 0); rbox(td, 0.05, 0.72, 0.7, 0.01, tw, -0.7, 0.36, 0);
    const ap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), std("#d8282a", { roughness: 0.3 })); ap.position.set(-0.4, 0.84, 0.1); ap.castShadow = true; td.add(ap);
    for (let i = 0; i < 3; i++) rbox(td, 0.3, 0.05, 0.22, 0.008, std(["#2a5ac8", "#2f9a4a", "#f2a81c"][i]), 0.2, 0.815 + i * 0.05, -0.05).rotation.y = i * 0.2;
    cyl(td, 0.045, 0.045, 0.11, std("#e8e4dc"), 0.55, 0.845, 0.15, 14); for (let i = 0; i < 4; i++) cyl(td, 0.006, 0.006, 0.16, std(["#f2c81c", "#d0342c", "#2a5ac8", "#2f9a4a"][i]), 0.53 + (i % 2) * 0.03, 0.92, 0.13 + Math.floor(i / 2) * 0.03, 6); }
  // bookshelf + globe (left of the board), cubbies with backpacks (right wall back)
  const bs = new THREE.Group(); bs.position.set(-3.4, 0, Z0 + 0.3); g.add(bs);
  { const bw = wood(0.5, 0.5, "#b07a46"); for (const s of [-1, 1]) rbox(bs, 0.04, 1.2, 0.36, 0.01, bw, s * 0.5, 0.6, 0); for (const y of [0.04, 0.42, 0.8, 1.2]) rbox(bs, 1.02, 0.04, 0.36, 0.01, bw, 0, y, 0);
    for (const y of [0.06, 0.44, 0.82]) for (let i = 0; i < 9; i++) { const h = 0.24 + ((i * 7) % 5) * 0.025; rbox(bs, 0.08, h, 0.24, 0.008, std(["#d0342c", "#2a5ac8", "#2f9a4a", "#f2a81c", "#8a4ac8", "#e8e2d0"][(i + y * 10) % 6]), -0.4 + i * 0.1, y + h / 2 + 0.02, 0.02); }
    const gl = new THREE.Group(); gl.position.set(0.1, 1.22, 0); bs.add(gl); lathe(gl, [[0, 0], [0.08, 0], [0.02, 0.05], [0.015, 0.12], [0, 0.12]], std("#8a5a32"), 0, 0, 0);
    const gt = ctex("globeTex", 256, 128, (c) => { c.fillStyle = "#4a9ad8"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#6ab85a"; for (const [x, y, rx, ry] of [[50, 40, 30, 22], [70, 85, 18, 26], [140, 38, 40, 20], [150, 80, 16, 20], [210, 90, 18, 12]]) { c.beginPath(); c.ellipse(x, y, rx, ry, 0.3, 0, 7); c.fill(); } });
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 18), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.35 })); sph.position.y = 0.3; sph.rotation.z = 0.4; sph.castShadow = true; gl.add(sph); }
  const cub = new THREE.Group(); cub.position.set(X1 - 0.25, 0, -2.0); cub.rotation.y = -R; g.add(cub);
  { const bw = wood(0.5, 0.5, "#c08a52"); rbox(cub, 2.2, 0.04, 0.4, 0.01, bw, 0, 0.02, 0); rbox(cub, 2.2, 0.04, 0.4, 0.01, bw, 0, 0.6, 0); rbox(cub, 2.2, 0.04, 0.4, 0.01, bw, 0, 1.18, 0);
    for (let i = 0; i <= 5; i++) rbox(cub, 0.04, 1.18, 0.4, 0.01, bw, -1.1 + i * 0.44, 0.59, 0);
    const pack = (x: number, y: number, col: string) => { const b = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.36, 0.2, 3, 0.08), std(col, { roughness: 0.7 })); b.position.set(x, y + 0.2, 0.02); b.castShadow = true; cub.add(b); rbox(cub, 0.22, 0.14, 0.04, 0.03, std(col), x, y + 0.12, 0.13); };
    ["#d0342c", "#2a5ac8", "#2f9a4a", "#f2a81c", "#3a3a4a"].forEach((c, i) => pack(-0.88 + i * 0.44, 0.04, c)); ["#2fa0a0", "#e870a8", "#5a5ac8"].forEach((c, i) => pack(-0.88 + i * 0.88, 0.62, c)); }
  // DESKS: 3 columns x 3 rows of small wooden desks with blue chairs (desk tops ~0.62 high), kids face -z
  const desks: THREE.Vector3[] = [];
  const dw = wood(0.4, 0.3, "#d29a5a"), legM = std("#9aa0a8", { metalness: 0.6, roughness: 0.3 }), blue = std("#2f5ab8", { roughness: 0.45 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const x = -2.0 + c * 1.9, z = -1.5 + r * 1.55, d = new THREE.Group(); d.position.set(x, 0, z); g.add(d); desks.push(V(x, 0, z));
    rbox(d, 0.95, 0.05, 0.55, 0.02, dw, 0, 0.62, 0); rbox(d, 0.88, 0.12, 0.48, 0.01, std("#8a8e94", { metalness: 0.4 }), 0, 0.53, -0.02);
    for (const [lx, lz] of [[-0.42, -0.23], [0.42, -0.23], [-0.42, 0.23], [0.42, 0.23]]) cyl(d, 0.018, 0.018, 0.6, legM, lx, 0.3, lz, 8);
    const ch = new THREE.Group(); ch.position.set(0, 0, 0.5); d.add(ch);   // chair behind the desk (+z)
    rbox(ch, 0.42, 0.04, 0.4, 0.02, blue, 0, 0.4, 0); rbox(ch, 0.42, 0.32, 0.04, 0.03, blue, 0, 0.66, 0.2);
    for (const [lx, lz] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]]) cyl(ch, 0.014, 0.014, 0.4, legM, lx, 0.2, lz, 8);
    for (const s of [-1, 1]) cyl(ch, 0.014, 0.014, 0.3, legM, s * 0.18, 0.55, 0.19, 8);
    // a notebook + pencil on each desk
    rbox(d, 0.3, 0.012, 0.22, 0.004, std(["#f2c81c", "#5ab0e8", "#f28a5a", "#7ac860"][(r + c) % 4]), -0.18, 0.651, 0.02).rotation.y = 0.15 * (c - 1);
    cyl(d, 0.006, 0.006, 0.16, std("#f2c81c"), 0.2, 0.655, 0.05, 6).rotation.z = R;
  }
  const lilyDesk = desks[4].clone();   // middle desk
  // ceiling lights (soft panels) + sun spill from the windows
  for (const [x, z] of [[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]]) { rbox(g, 1.2, 0.04, 0.4, 0.01, new THREE.MeshBasicMaterial({ color: "#fffaf0" }), x, H - 0.03, z); const pl = new THREE.PointLight("#fff2dc", 1.4, 5, 1.5); pl.position.set(x, H - 0.4, z); g.add(pl); lights.push(pl); }
  return { g, door, doorPos: V(X1, 0, DZ), desks, lilyDesk, board: V(0.2, 1.55, Z0), lights, hall };
};
export { cloudHD };
