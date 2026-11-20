// SET: ROYAL SCHOOLROOM (Whipping Boy, 2026-11-12; Stuart England, early 1600s). Hand-built, rounded, painted.
// Warm wood-panelled room: dark oak panels with carved square frames, cream plaster above, dark ceiling beams,
// two tall leaded-glass windows (diamond panes, warm daylight), a stone fireplace with a low fire (right wall),
// wide oak floorboards, a red-and-gold patterned rug, a heavy oak desk with turned legs (open books, quill in an
// inkpot, rolled papers, brass candlestick with a lit candle), the prince's chair, a wooden globe on a stand,
// a bookshelf of old books, and the whipping stool.
// Room frame: floor y 0, x -3.5 (left, windows) .. 3.5 (right, fireplace), z -3 (back wall) .. 3, ceiling 3.2.
// const sr = makeSchoolroom(env); scene.add(sr.root); sr.tick(t) every frame (fire + candle flicker).
import * as THREE from "three";
import { std, rbox, ctex, rng } from "./util";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z), R = Math.PI / 2;
export const ROOM = { x0: -3.5, x1: 3.5, z0: -3, z1: 3.2, h: 3.2 };
/** where things are (for cast placement) */
export const SPOTS = {
  desk: V(-1.1, 0, -1.25),          // desk centre (top at y DESK_Y): a boy-height desk
  princeSeat: V(-1.1, 0, -1.74),    // the prince's chair (behind the desk, facing +z)
  stool: V(0.55, 0, -0.55),         // the whipping stool
  globe: V(-2.55, 0, -1.6),
  fire: V(3.35, 0, -0.9),
};
export const DESK_Y = 0.66, STOOL_Y = 0.46, CHAIR_Y = 0.44;

// ---------------------------------------------------------------- painted textures (thick lines: no shimmer)
const woodGrain = (g: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, h: number, base: string, vertical = true) => {
  g.fillStyle = base; g.fillRect(x, y, w, h);
  for (let i = 0; i < (vertical ? w : h) / 7; i++) {
    const p = (vertical ? x : y) + r() * (vertical ? w : h), a = 0.06 + r() * 0.1; g.strokeStyle = r() < 0.5 ? `rgba(40,20,8,${a})` : `rgba(255,220,170,${a * 0.6})`; g.lineWidth = 2 + r() * 4;
    g.beginPath(); for (let k = 0; k <= 12; k++) { const t = k / 12, wob = Math.sin(t * 6 + p) * 3; if (vertical) g.lineTo(p + wob, y + t * h); else g.lineTo(x + t * w, p + wob); } g.stroke();
  }
};
/** dark oak panelling: 1 tile = 1 m wide x 1 m tall: a raised panel in a carved square frame */
const panelTex = () => ctex("wb_panel", 512, 512, (g, r) => {
  woodGrain(g, r, 0, 0, 512, 512, "#6e4528");
  const m = 54, b = 26;
  g.fillStyle = "rgba(25,12,4,0.55)"; g.fillRect(m - 10, m - 10, 512 - 2 * m + 20, 512 - 2 * m + 20);          // carved groove
  woodGrain(g, r, m, m, 512 - 2 * m, 512 - 2 * m, "#7c5030");
  g.fillStyle = "rgba(255,215,160,0.16)"; g.fillRect(m, m, 512 - 2 * m, 10); g.fillRect(m, m, 10, 512 - 2 * m);   // lit bevel (top / left)
  g.fillStyle = "rgba(30,14,4,0.35)"; g.fillRect(m, 512 - m - 10, 512 - 2 * m, 10); g.fillRect(512 - m - 10, m, 10, 512 - 2 * m);
  g.strokeStyle = "rgba(30,14,4,0.45)"; g.lineWidth = 8; g.strokeRect(m + b + 20, m + b + 20, 512 - 2 * (m + b + 20), 512 - 2 * (m + b + 20));   // inner carved square
  g.strokeStyle = "rgba(255,215,160,0.18)"; g.lineWidth = 5; g.strokeRect(m + b + 26, m + b + 26, 512 - 2 * (m + b + 26), 512 - 2 * (m + b + 26));
});
const plasterTex = () => ctex("wb_plaster", 512, 512, (g, r) => {
  g.fillStyle = "#e9dcc3"; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 80; k++) { const x = r() * 512, y = r() * 512, rad = 30 + r() * 80, gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, r() < 0.5 ? "rgba(205,185,150,0.28)" : "rgba(250,242,226,0.35)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
});
/** wide oak floorboards: 1 tile = 2 m; boards 0.25 m wide, staggered butt joints, thick dark seams */
const floorTex = () => ctex("wb_floor", 1024, 1024, (g, r) => {
  const n = 8, w = 1024 / n, cols = ["#9a6a3e", "#a87446", "#8e6038", "#a06c40", "#b07c4c"];
  for (let i = 0; i < n; i++) { const L = 400 + r() * 500; let y = -r() * L;
    while (y < 1024) { woodGrain(g, r, i * w, y, w, L, cols[Math.floor(r() * cols.length)]); g.fillStyle = "rgba(40,20,8,0.75)"; g.fillRect(i * w, y - 3, w, 6); y += L; }
    g.fillStyle = "rgba(40,20,8,0.8)"; g.fillRect(i * w - 3, 0, 6, 1024); }
});
/** red-and-gold rug: red field, gold border with bold diamonds, a central medallion (thick shapes) */
const rugTex = () => ctex("wb_rug", 1024, 768, (g, r) => {
  g.fillStyle = "#8e2824"; g.fillRect(0, 0, 1024, 768);
  for (let k = 0; k < 2500; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "60,10,10" : "200,90,70"},0.12)`; g.fillRect(r() * 1024, r() * 768, 3, 3); }
  const B = 90; g.fillStyle = "#c79a3c"; g.fillRect(0, 0, 1024, B); g.fillRect(0, 768 - B, 1024, B); g.fillRect(0, 0, B, 768); g.fillRect(1024 - B, 0, B, 768);
  g.strokeStyle = "#5a1a16"; g.lineWidth = 10; g.strokeRect(B, B, 1024 - 2 * B, 768 - 2 * B); g.strokeRect(14, 14, 1024 - 28, 768 - 28);
  g.fillStyle = "#7a2420";
  const dia = (x: number, y: number, s: number) => { g.beginPath(); g.moveTo(x, y - s); g.lineTo(x + s, y); g.lineTo(x, y + s); g.lineTo(x - s, y); g.closePath(); g.fill(); };
  for (let x = B; x < 1024 - B / 2; x += 80) { dia(x, B / 2, 26); dia(x, 768 - B / 2, 26); }
  for (let y = B; y < 768 - B / 2; y += 80) { dia(B / 2, y, 26); dia(1024 - B / 2, y, 26); }
  g.fillStyle = "#c79a3c"; dia(512, 384, 170); g.fillStyle = "#8e2824"; dia(512, 384, 120); g.fillStyle = "#2e4a6a"; dia(512, 384, 70); g.fillStyle = "#c79a3c"; dia(512, 384, 26);
  for (const [x, y] of [[230, 220], [794, 220], [230, 548], [794, 548]]) { g.fillStyle = "#c79a3c"; dia(x, y, 46); g.fillStyle = "#2e4a6a"; dia(x, y, 20); }
});
/** leaded glass: small diamond panes in thick lead lines, warm daylight sky glow behind (emissive) */
const leadedTex = () => ctex("wb_leaded", 512, 1024, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, "#cfe2ee"); gr.addColorStop(0.6, "#f2ead2"); gr.addColorStop(1, "#d8dcc0"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1024);
  for (let k = 0; k < 60; k++) { const x = r() * 512, y = r() * 1024; g.fillStyle = `rgba(255,255,240,${0.12 + r() * 0.15})`; g.beginPath(); g.ellipse(x, y, 30, 18, 0, 0, 7); g.fill(); }
  g.strokeStyle = "#4a4640"; g.lineWidth = 9; const s = 64;
  for (let k = -20; k < 30; k++) { g.beginPath(); g.moveTo(k * s, 0); g.lineTo(k * s + 1024 * 0.62, 1024); g.stroke(); g.beginPath(); g.moveTo(k * s + 1024 * 0.62, 0); g.lineTo(k * s, 1024); g.stroke(); }
});
const parchTex = () => ctex("wb_parch", 256, 256, (g, r) => {
  g.fillStyle = "#efe2c2"; g.fillRect(0, 0, 256, 256);
  g.fillStyle = "rgba(90,60,30,0.55)"; for (let i = 0; i < 9; i++) { const y = 30 + i * 22; g.fillRect(24, y, 90 + r() * 90, 5); }
});
const globeTex = () => ctex("wb_globe", 512, 256, (g, r) => {
  g.fillStyle = "#d9c79a"; g.fillRect(0, 0, 512, 256);
  g.fillStyle = "#8a6a3a"; for (const [x, y, w, h] of [[60, 60, 80, 90], [110, 150, 50, 80], [230, 50, 70, 60], [250, 120, 60, 100], [330, 60, 130, 70], [400, 170, 50, 40]]) { g.beginPath(); g.ellipse(x, y, w / 2, h / 2, r(), 0, 7); g.fill(); }
  g.strokeStyle = "rgba(90,60,30,0.6)"; g.lineWidth = 3; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, 256); g.stroke(); } for (let j = 1; j < 4; j++) { g.beginPath(); g.moveTo(0, j * 64); g.lineTo(512, j * 64); g.stroke(); }
});

const lathe = (prof: [number, number][], m: THREE.Material, seg = 16) => { const o = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([x, y]) => new THREE.Vector2(x, y)), seg), m); o.castShadow = o.receiveShadow = true; return o; };
/** a turned table / chair leg profile (height h, max radius rr) */
const turned = (h: number, rr: number): [number, number][] => [[0, 0], [rr * 0.7, 0], [rr * 0.75, h * 0.06], [rr * 0.55, h * 0.12], [rr, h * 0.28], [rr * 1.05, h * 0.38], [rr * 0.6, h * 0.48], [rr * 0.55, h * 0.7], [rr * 0.85, h * 0.78], [rr * 0.6, h * 0.86], [rr * 0.7, h], [0, h]];

export type Schoolroom = { root: THREE.Group; fire: THREE.Object3D[]; fireLight: THREE.PointLight; candle: THREE.Mesh; candleLight: THREE.PointLight; winLights: THREE.Light[]; tick: (t: number) => void };

export const makeSchoolroom = (env?: THREE.Texture): Schoolroom => {
  const root = new THREE.Group(), r = rng(7);
  const oak = std("#7a4c2c", { roughness: 0.6 }), oakDark = std("#5a3820", { roughness: 0.65 }), brass = std("#c9a24a", { metalness: 0.75, roughness: 0.3 });
  const stoneM = std("#cdbfa6", { roughness: 0.9 }), cream = std("#f0e6cc", { roughness: 0.8 });
  if (env) for (const m of [oak, oakDark, brass]) { m.envMap = env; m.envMapIntensity = 0.45; }
  const { x0, x1, z0, z1, h } = ROOM, W = x1 - x0, D = z1 - z0;
  // floor
  const ft = floorTex(); const fm = std("#ffffff", { map: ft, roughness: 0.55 }); ft.repeat.set(W / 2, D / 2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), fm); floor.rotation.x = -R; floor.position.set(0, 0, (z0 + z1) / 2); floor.receiveShadow = true; root.add(floor);
  // rug (raised 1 cm on its own thin slab: no coplanar flicker)
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.012, 2.6), [std("#6e1e1a"), std("#6e1e1a"), std("#ffffff", { map: rugTex(), roughness: 0.95 }), std("#6e1e1a"), std("#6e1e1a"), std("#6e1e1a")]);
  rug.position.set(0.1, 0.006, -0.55); rug.receiveShadow = true; root.add(rug);
  // walls: panelling to 2.1 m, plaster above; per-wall planes
  const PH = 2.1;
  const wall = (len: number, x: number, z: number, ry: number, holes: [number, number, number, number][] = []) => {
    // panelled band and plaster band, split around window holes [u0, u1, y0, y1] (u along the wall from its left end)
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; root.add(g);
    const band = (u0: number, u1: number, y0: number, y1: number) => { if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return;
      const panel = y1 <= PH + 1e-3; const t = (panel ? panelTex() : plasterTex()).clone(); t.needsUpdate = true; t.repeat.set((u1 - u0) / (panel ? 1.05 : 2), (y1 - y0) / (panel ? 1.05 : 2)); t.offset.set(u0 / (panel ? 1.05 : 2), panel ? 0 : y0 / 2);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(u1 - u0, y1 - y0), std("#ffffff", { map: t, roughness: panel ? 0.6 : 0.9 })); m.position.set(-len / 2 + (u0 + u1) / 2, (y0 + y1) / 2, 0); m.receiveShadow = true; g.add(m); };
    const cuts = [0, ...holes.flatMap((hh) => [hh[0], hh[1]]), len];
    for (let i = 0; i < cuts.length - 1; i += 2) { band(cuts[i], cuts[i + 1], 0, PH); band(cuts[i], cuts[i + 1], PH, h); }
    for (const [u0, u1, y0, y1] of holes) { band(u0, u1, 0, Math.min(PH, y0)); if (y0 > PH) band(u0, u1, PH, y0); band(u0, u1, Math.max(PH, y1), h); }
    // chair rail + skirting + cornice (rounded, proud of the wall)
    rbox(g, len, 0.09, 0.07, 0.025, oakDark, 0, PH + 0.03, 0.035); rbox(g, len, 0.16, 0.05, 0.02, oakDark, 0, 0.08, 0.025); rbox(g, len, 0.12, 0.1, 0.03, cream, 0, h - 0.06, 0.05);
    return g;
  };
  const WINL: [number, number, number, number] = [1.6, 2.8, 0.95, 2.75];   // left wall window (u from z1 end going to z0)
  const WINB: [number, number, number, number] = [0.7, 1.7, 0.95, 2.75];   // back wall window (u from x0)
  wall(W, 0, z0, 0, [WINB]); wall(D, x0, (z0 + z1) / 2, R, [WINL]); wall(D, x1, (z0 + z1) / 2, -R); wall(W, 0, z1, Math.PI);
  // windows: stone surround, leaded glass (emissive daylight), stone mullion + transom, deep sill
  const leaded = std("#000000", { emissive: "#ffffff", emissiveMap: leadedTex(), emissiveIntensity: 0.92 });
  const winLights: THREE.Light[] = [];
  const window = (cx: number, cz: number, ry: number, w: number, y0: number, y1: number) => {
    const g = new THREE.Group(); g.position.set(cx, 0, cz); g.rotation.y = ry; root.add(g); const hh = y1 - y0, yc = (y0 + y1) / 2;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), leaded); glass.position.set(0, yc, -0.12); g.add(glass);
    for (const s of [-1, 1]) rbox(g, 0.14, hh + 0.14, 0.3, 0.04, stoneM, s * (w / 2 + 0.03), yc, -0.06);   // jambs
    rbox(g, w + 0.34, 0.16, 0.36, 0.05, stoneM, 0, y1 + 0.06, -0.05); rbox(g, w + 0.4, 0.12, 0.42, 0.05, stoneM, 0, y0 - 0.06, 0.0);   // head + sill
    rbox(g, 0.1, hh, 0.16, 0.03, stoneM, 0, yc, -0.08); rbox(g, w, 0.09, 0.16, 0.03, stoneM, 0, y0 + hh * 0.68, -0.08);   // mullion + transom
    // reveal (the wall thickness) so no gap shows past the glass
    for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, hh), cream); m.position.set(s * w / 2, yc, -0.06); m.rotation.y = -s * R; g.add(m); }
    const sp = new THREE.SpotLight("#fff1d6", 10, 10, 0.75, 0.7, 1.3); sp.position.set(0, yc + 0.4, -0.6); g.add(sp); const tg = new THREE.Object3D(); tg.position.set(0, 0, 2.5); g.add(tg); sp.target = tg; winLights.push(sp);
  };
  window(x0 + 0.001, z1 - (WINL[0] + WINL[1]) / 2, R, WINL[1] - WINL[0], WINL[2], WINL[3]);
  window(x0 + (WINB[0] + WINB[1]) / 2, z0 + 0.001, 0, WINB[1] - WINB[0], WINB[2], WINB[3]);
  // ceiling + beams
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std("#e6d8bc", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(0, h, (z0 + z1) / 2); root.add(ceil);
  for (let x = x0 + 0.9; x < x1; x += 1.4) rbox(root, 0.22, 0.24, D, 0.04, oakDark, x, h - 0.12, (z0 + z1) / 2);
  // fireplace on the right wall: stone surround + mantel, dark sooty firebox (not black), logs, low fire
  const fp = new THREE.Group(); fp.position.set(x1, 0, SPOTS.fire.z); fp.rotation.y = -R; root.add(fp);
  rbox(fp, 1.7, 0.14, 0.42, 0.04, stoneM, 0, 1.38, 0.2); rbox(fp, 1.85, 0.08, 0.48, 0.03, oakDark, 0, 1.49, 0.22);   // lintel + mantel shelf
  for (const s of [-1, 1]) rbox(fp, 0.3, 1.32, 0.36, 0.05, stoneM, s * 0.7, 0.66, 0.18);
  rbox(fp, 1.3, 0.04, 0.3, 0.015, std("#5a4a3e", { roughness: 0.95 }), 0, 0.02, 0.32);   // hearth stone
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.05), std("#3e2e26", { roughness: 1 })); box.position.set(0, 0.65, 0.02); fp.add(box);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 1.3), std("#4a382e", { roughness: 1 })); sw.position.set(s * 0.55, 0.65, 0.18); sw.rotation.y = -s * R; fp.add(sw); }
  const logM = std("#6a4428", { roughness: 0.9 });
  for (const [x, y, a] of [[-0.18, 0.1, 0.15], [0.16, 0.1, -0.2], [0, 0.22, 0.05]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.7, 10), logM); l.rotation.set(0, a, R); l.position.set(x, y, 0.25); fp.add(l); }
  const fire: THREE.Object3D[] = [];
  const flameM = [std("#000000", { emissive: "#ff9a2e", emissiveIntensity: 1.6, transparent: true, opacity: 0.92 }), std("#000000", { emissive: "#ffd36a", emissiveIntensity: 1.5, transparent: true, opacity: 0.95 })];
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.09 - i * 0.008, 0.36 - i * 0.03, 10), flameM[i % 2]); f.position.set(-0.24 + i * 0.12, 0.42 - (i % 2) * 0.03, 0.28 + (i % 2) * 0.03); fp.add(f); fire.push(f); }
  const fireLight = new THREE.PointLight("#ffa04a", 3.0, 5, 1.6); fireLight.position.set(x1 - 0.6, 0.6, SPOTS.fire.z); root.add(fireLight);
  // a framed portrait over the fireplace (warm painted canvas, no face detail)
  rbox(fp, 0.9, 0.7, 0.05, 0.02, std("#b08a3a", { metalness: 0.5, roughness: 0.4 }), 0, 2.2, 0.03);
  rbox(fp, 0.74, 0.54, 0.03, 0.01, std("#6a5a3a", { roughness: 0.9 }), 0, 2.2, 0.05);
  // ---- the desk (heavy oak, turned legs) + its things
  const desk = new THREE.Group(); desk.position.copy(SPOTS.desk); root.add(desk);
  rbox(desk, 1.6, 0.08, 0.85, 0.03, oak, 0, DESK_Y - 0.04, 0); rbox(desk, 1.44, 0.14, 0.72, 0.02, oakDark, 0, DESK_Y - 0.15, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = lathe(turned(DESK_Y - 0.08, 0.065), oakDark); lg.position.set(sx * 0.7, 0, sz * 0.34); desk.add(lg); }
  rbox(desk, 1.36, 0.05, 0.05, 0.02, oakDark, 0, 0.12, 0.3); rbox(desk, 1.36, 0.05, 0.05, 0.02, oakDark, 0, 0.12, -0.3);   // stretchers
  const book = (x: number, z: number, ry: number, col: string, open: boolean, th = 0.06, w = 0.3, d = 0.22) => {
    const g = new THREE.Group(); g.position.set(x, DESK_Y, z); g.rotation.y = ry; desk.add(g);
    if (open) { rbox(g, w * 2 + 0.02, 0.02, d + 0.02, 0.008, std(col, { roughness: 0.7 }), 0, 0.01, 0);
      for (const s of [-1, 1]) { const pg = rbox(g, w, 0.03, d, 0.01, std("#f4ead0", { map: parchTex(), roughness: 0.9 }), s * w / 2, 0.035, 0); pg.rotation.z = -s * 0.08; } }
    else { rbox(g, w, th, d, 0.012, std(col, { roughness: 0.7 }), 0, th / 2, 0); rbox(g, w - 0.03, th - 0.016, d + 0.004, 0.005, std("#efe4c8"), 0.012, th / 2, 0); }
  };
  book(-0.12, 0.08, 0.05, "#7a2a22", true); book(0.52, -0.2, 0.3, "#2e4a3a", false, 0.07); book(0.5, -0.2, 0.15, "#6a2a4a", false, 0.06); book(-0.62, -0.18, -0.2, "#3a3a6a", false, 0.08);
  // inkpot + quill
  const ink = lathe([[0, 0], [0.045, 0], [0.05, 0.03], [0.04, 0.06], [0.02, 0.07], [0.022, 0.08], [0, 0.08]], std("#2a2e3a", { roughness: 0.25, metalness: 0.1 })); ink.position.set(0.3, DESK_Y, 0.12); desk.add(ink);
  const quill = new THREE.Group(); quill.position.set(0.3, DESK_Y + 0.06, 0.12); quill.rotation.set(0.35, 0, -0.45); desk.add(quill);
  const vane = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), std("#fbf8f0", { roughness: 0.8 })); vane.scale.set(0.35, 2.6, 0.12); vane.position.y = 0.17; quill.add(vane);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.36, 6), std("#e8dcc0")); shaft.position.y = 0.12; quill.add(shaft);
  // rolled papers
  for (const [x, z, a] of [[-0.55, 0.22, 0.4], [-0.45, 0.28, 0.2]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 12), std("#efe2c2", { roughness: 0.9 })); p.rotation.set(0, a, R); p.position.set(x, DESK_Y + 0.03, z); p.castShadow = true; desk.add(p); }
  // brass candlestick + lit candle
  const cs = lathe([[0, 0], [0.08, 0], [0.08, 0.015], [0.03, 0.04], [0.02, 0.2], [0.035, 0.22], [0.035, 0.235], [0, 0.235]], brass); cs.position.set(-0.6, DESK_Y, 0.05); desk.add(cs);
  const cnd = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.16, 12), std("#f6efd8", { roughness: 0.6 })); cnd.position.set(-0.6, DESK_Y + 0.31, 0.05); desk.add(cnd);
  const candle = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), std("#000000", { emissive: "#ffcc66", emissiveIntensity: 1.4 })); candle.scale.set(1, 2.1, 1); candle.position.set(-0.6, DESK_Y + 0.42, 0.05); desk.add(candle);
  const candleLight = new THREE.PointLight("#ffc070", 0.8, 2.2, 1.5); candleLight.position.set(-0.6, DESK_Y + 0.5, 0.15); desk.add(candleLight);
  // ---- the prince's chair (behind the desk) and the whipping stool
  const chair = new THREE.Group(); chair.position.copy(SPOTS.princeSeat); root.add(chair);
  rbox(chair, 0.5, 0.06, 0.46, 0.02, oak, 0, CHAIR_Y - 0.03, 0); rbox(chair, 0.48, 0.05, 0.42, 0.02, std("#8e2824", { roughness: 0.9 }), 0, CHAIR_Y + 0.02, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = lathe(turned(CHAIR_Y - 0.06, 0.03), oakDark, 10); lg.position.set(sx * 0.21, 0, sz * 0.19); chair.add(lg); }
  for (const sx of [-1, 1]) rbox(chair, 0.05, 0.62, 0.05, 0.02, oakDark, sx * 0.21, CHAIR_Y + 0.3, -0.21);
  rbox(chair, 0.48, 0.32, 0.04, 0.02, std("#8e2824", { roughness: 0.9 }), 0, CHAIR_Y + 0.38, -0.21); rbox(chair, 0.52, 0.07, 0.06, 0.025, oak, 0, CHAIR_Y + 0.63, -0.21);
  const stool = new THREE.Group(); stool.position.copy(SPOTS.stool); root.add(stool);
  const seat = lathe([[0, 0], [0.24, 0], [0.26, 0.025], [0.24, 0.055], [0, 0.055]], oak, 24); seat.position.y = STOOL_Y - 0.055; stool.add(seat);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.3, lg = lathe(turned(STOOL_Y - 0.03, 0.028), oakDark, 10); lg.position.set(Math.cos(a) * 0.15, 0, Math.sin(a) * 0.15); lg.rotation.set(Math.sin(a) * 0.12, 0, -Math.cos(a) * 0.12); stool.add(lg); }
  // ---- globe on a turned stand
  const gl = new THREE.Group(); gl.position.copy(SPOTS.globe); root.add(gl);
  const gs = lathe([[0, 0], [0.22, 0], [0.22, 0.03], [0.06, 0.06], [0.04, 0.3], [0.07, 0.5], [0.04, 0.72], [0.1, 0.78], [0, 0.78]], oakDark); gl.add(gs);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 20), std("#ffffff", { map: globeTex(), roughness: 0.55 })); globe.position.y = 1.04; globe.rotation.z = 0.4; globe.castShadow = true; gl.add(globe);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.014, 8, 40), brass); ring.position.y = 1.04; ring.rotation.set(0, R, 0.4); gl.add(ring);
  // ---- bookshelf on the back wall (right half): oak frame, shelves, rows of old books
  const bs = new THREE.Group(); bs.position.set(1.7, 0, z0 + 0.2); root.add(bs);
  rbox(bs, 1.8, 2.3, 0.04, 0.01, oakDark, 0, 1.15, -0.16);
  for (const s of [-1, 1]) rbox(bs, 0.08, 2.4, 0.38, 0.025, oak, s * 0.9, 1.2, 0);
  rbox(bs, 1.9, 0.1, 0.42, 0.03, oak, 0, 2.42, 0.01);
  const spines = ["#7a2a22", "#2e4a3a", "#6a4a2a", "#3a3a6a", "#8a6a3a", "#5a2a3a", "#4a5a3a", "#9a5a2a"];
  for (let sh = 0; sh < 5; sh++) { const y = 0.12 + sh * 0.46; rbox(bs, 1.74, 0.05, 0.34, 0.015, oak, 0, y, 0);
    let x = -0.82; while (x < 0.78) { const w = 0.05 + r() * 0.05, hh = 0.26 + r() * 0.12, lean = r() < 0.08 ? 0.18 : 0; if (x + w > 0.8) break;
      const b = rbox(bs, w, hh, 0.24, 0.01, std(spines[Math.floor(r() * spines.length)], { roughness: 0.75 }), x + w / 2, y + 0.025 + hh / 2, 0.02); b.rotation.z = lean; x += w + 0.006 + lean * 0.3; } }
  // a small side table by the window with a brass lamp-candle and a vase
  const tb = new THREE.Group(); tb.position.set(x0 + 0.5, 0, 0.6); root.add(tb);
  rbox(tb, 0.6, 0.05, 0.5, 0.02, oak, 0, 0.72, 0); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const lg = lathe(turned(0.7, 0.03), oakDark, 10); lg.position.set(sx * 0.24, 0, sz * 0.19); tb.add(lg); }
  const vase = lathe([[0, 0], [0.06, 0], [0.09, 0.1], [0.05, 0.2], [0.06, 0.24], [0, 0.24]], std("#3a5a8a", { roughness: 0.3 })); vase.position.set(0.05, 0.745, 0); tb.add(vase);
  root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && m.material !== leaded) { m.castShadow = m.castShadow || false; m.receiveShadow = true; } });
  const tick = (t: number) => {
    fire.forEach((f, i) => { const k = 1 + 0.12 * Math.sin(t * 7.3 + i * 1.7) + 0.06 * Math.sin(t * 13.1 + i); f.scale.set(1, k, 1); });
    fireLight.intensity = 3.0 * (1 + 0.06 * Math.sin(t * 6.1) + 0.04 * Math.sin(t * 11.3));
    candle.scale.set(1, 2.1 + 0.15 * Math.sin(t * 9.1), 1); candleLight.intensity = 0.8 * (1 + 0.05 * Math.sin(t * 8.7));
  };
  return { root, fire, fireLight, candle, candleLight, winLights, tick };
};
