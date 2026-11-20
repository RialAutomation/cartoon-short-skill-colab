// The Casino Discount sets (hand-built, warm storybook glow, night interior): the HIGH-LIMIT SALON (red-and-gold carpet,
// mahogany wainscot + burgundy damask, gold-framed mirrors, marble columns, coffered ceiling, crystal CHANDELIERS),
// the kidney BLACKJACK TABLE (green felt, padded rail, brass trim, chip tray, card shoe, pendant lamp), CHIPS (normal stacks
// + GIANT towers), PLAYING CARDS, the gold-trimmed RULE SHEET (unrolls, lines glow), the brass CHIP SCALE, the sealed
// AGREEMENT (glows, opens), the big gold DOLLAR COIN that splits 80/20, the casino MARQUEE sign (swappable names).
import * as THREE from "three";
import { V, std, mesh, roundedBox, signTex, glow, pool, lathe } from "./world";

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const R = (s: number) => { let st = s * 9301 + 49297; return () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; }; };
const tex = (w: number, h: number, rep: [number, number], draw: (x: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void, seed = 1) => {
  const r = R(seed); const t = signTex(w, h, (x, ww, hh) => draw(x, ww, hh, r)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const noise = (x: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, a: number, light = "255,240,215", dark = "60,40,25") => {
  for (let i = 0; i < n; i++) { const rr = 6 + r() * 60, px = r() * w, py = r() * h; const g = x.createRadialGradient(px, py, 0, px, py, rr); const c = r() > 0.5 ? light : dark;
    g.addColorStop(0, `rgba(${c},${a * (0.4 + r() * 0.6)})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } };

// ================================================================== textures
export const casinoTex = () => ({
  // red carpet with a gold medallion + diamond lattice pattern (tile = 1.6 m)
  carpet: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#6e1418"; x.fillRect(0, 0, w, h); noise(x, w, h, r, 160, 0.14, "255,190,150", "30,4,6");
    x.strokeStyle = "rgba(196,140,64,0.45)"; x.lineWidth = 3;
    for (let i = -1; i <= 2; i++) { x.beginPath(); x.moveTo(i * w / 2, 0); x.lineTo(i * w / 2 + w / 2, h / 2); x.lineTo(i * w / 2, h); x.lineTo(i * w / 2 - w / 2, h / 2); x.closePath(); x.stroke(); }
    for (const [cx, cy] of [[w / 2, h / 2], [0, 0], [w, 0], [0, h], [w, h]]) { x.fillStyle = "#c8943e"; x.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, rr = k % 2 ? 26 : 52; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill();
      x.fillStyle = "#5a1010"; x.beginPath(); x.arc(cx, cy, 16, 0, 7); x.fill(); x.fillStyle = "#e0b060"; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); }
    for (const [cx, cy] of [[w / 2, 0], [0, h / 2], [w, h / 2], [w / 2, h]]) { x.fillStyle = "#a8702e"; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; x.beginPath(); x.ellipse(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22, 16, 7, a, 0, 7); x.fill(); } }
    for (let i = 0; i < 3000; i++) { x.fillStyle = r() > 0.5 ? "rgba(255,210,170,0.06)" : "rgba(30,0,0,0.08)"; x.fillRect(r() * w, r() * h, 2, 2); } }, 3),
  // burgundy damask wallpaper with gold fleur motifs (tile = 1.2 m)
  damask: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#5e1a22"; x.fillRect(0, 0, w, h); noise(x, w, h, r, 80, 0.1, "255,200,170", "30,5,8");
    const fleur = (cx: number, cy: number, s: number) => { x.fillStyle = "rgba(196,140,70,0.55)"; x.beginPath(); x.ellipse(cx, cy, 14 * s, 44 * s, 0, 0, 7); x.fill();
      for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(cx + sd * 30 * s, cy + 10 * s, 12 * s, 34 * s, sd * 0.7, 0, 7); x.fill(); x.beginPath(); x.arc(cx + sd * 46 * s, cy - 22 * s, 9 * s, 0, 7); x.fill(); }
      x.fillStyle = "rgba(120,30,36,0.9)"; x.beginPath(); x.ellipse(cx, cy, 6 * s, 26 * s, 0, 0, 7); x.fill(); };
    fleur(w / 4, h / 4, 1.2); fleur(3 * w / 4, 3 * h / 4, 1.2); fleur(3 * w / 4, h / 4, 0.7); fleur(w / 4, 3 * h / 4, 0.7); }, 5),
  // dark polished mahogany (wainscot panels, table apron): grain + soft panel bevels
  mahog: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#4a2414"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) { const y = r() * h; x.strokeStyle = r() > 0.5 ? "rgba(140,70,40,0.25)" : "rgba(20,8,4,0.3)"; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(0, y); for (let k = 0; k <= 8; k++) x.lineTo(k * w / 8, y + Math.sin(k * 1.3 + i) * 4); x.stroke(); }
    noise(x, w, h, r, 40, 0.12, "220,140,90", "20,8,4"); }, 7),
  // wainscot panel face (raised panels with a gold pinstripe)
  panel: tex(512, 256, [1, 1], (x, w, h, r) => { x.fillStyle = "#3e1c10"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) { const y = r() * h; x.strokeStyle = r() > 0.5 ? "rgba(140,70,40,0.22)" : "rgba(15,5,2,0.3)"; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + (r() - 0.5) * 6); x.stroke(); }
    for (const px of [16, w / 2 + 8]) { x.fillStyle = "rgba(255,190,130,0.12)"; x.fillRect(px, 18, w / 2 - 24, 8); x.fillStyle = "rgba(0,0,0,0.3)"; x.fillRect(px, h - 26, w / 2 - 24, 8);
      x.strokeStyle = "rgba(200,150,70,0.7)"; x.lineWidth = 3; x.strokeRect(px + 14, 34, w / 2 - 52, h - 68); } }, 9),
  // cream marble with soft grey-gold veins
  marble: tex(512, 512, [1, 1], (x, w, h, r) => { x.fillStyle = "#e6dccb"; x.fillRect(0, 0, w, h); noise(x, w, h, r, 60, 0.12, "255,250,240", "150,130,110");
    for (let i = 0; i < 14; i++) { x.strokeStyle = `rgba(${130 + r() * 40},${110 + r() * 30},${90},${0.25 + r() * 0.3})`; x.lineWidth = 1 + r() * 2.5; x.beginPath(); let px = r() * w, py = 0; x.moveTo(px, py);
      while (py < h) { px += (r() - 0.5) * 40; py += 20 + r() * 30; x.lineTo(px, py); } x.stroke(); } }, 11),
  // green felt with a soft nap + the printed gold arc line + betting circles
  felt: (col: string) => signTex(1024, 640, (x, w, h) => { const r = R(13); x.fillStyle = col; x.fillRect(0, 0, w, h); noise(x, w, h, r, 300, 0.07, "255,255,230", "0,20,10");
    x.strokeStyle = "rgba(232,196,110,0.85)"; x.lineWidth = 5; x.beginPath(); x.ellipse(w / 2, 40, w * 0.38, h * 0.55, 0, 0.12 * Math.PI, 0.88 * Math.PI); x.stroke();
    x.beginPath(); x.ellipse(w / 2, 40, w * 0.30, h * 0.42, 0, 0.14 * Math.PI, 0.86 * Math.PI); x.stroke();
    for (let i = 0; i < 5; i++) { const a = (0.22 + i * 0.14) * Math.PI, cx = w / 2 + Math.cos(a) * w * 0.4, cy = 40 + Math.sin(a) * h * 0.72; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 34, 0, 7); x.stroke(); } }),
  // brushed gold (frames, capitals, trims): a warm gradient with soft streaks
  gold: tex(256, 256, [1, 1], (x, w, h, r) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#d8a848"); g.addColorStop(0.5, "#f0cc78"); g.addColorStop(1, "#b88830"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 80; i++) { x.fillStyle = r() > 0.5 ? "rgba(255,240,200,0.15)" : "rgba(120,80,20,0.15)"; x.fillRect(0, r() * h, w, 1 + r() * 2); } }, 15),
  // warm mirror (no real reflection: a soft warm gradient with highlight streaks + faint room shapes)
  mirror: signTex(256, 384, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#6a5040"); g.addColorStop(0.45, "#a88a66"); g.addColorStop(1, "#4a3428"); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(255,230,180,0.18)"; x.beginPath(); x.moveTo(w * 0.2, 0); x.lineTo(w * 0.45, 0); x.lineTo(w * 0.1, h); x.lineTo(-w * 0.15, h); x.fill();
    for (const [cx, cy] of [[w * 0.3, h * 0.2], [w * 0.75, h * 0.28]]) { const q = x.createRadialGradient(cx, cy, 0, cx, cy, 40); q.addColorStop(0, "rgba(255,230,170,0.7)"); q.addColorStop(1, "rgba(255,200,120,0)"); x.fillStyle = q; x.fillRect(cx - 40, cy - 40, 80, 80); } }),
  // coffered ceiling panel
  ceil: tex(256, 256, [1, 1], (x, w, h, r) => { x.fillStyle = "#3a1e12"; x.fillRect(0, 0, w, h); x.fillStyle = "#56301c"; x.fillRect(22, 22, w - 44, h - 44); x.fillStyle = "#6a3c22"; x.fillRect(40, 40, w - 80, h - 80);
    x.strokeStyle = "rgba(210,160,80,0.7)"; x.lineWidth = 3; x.strokeRect(40, 40, w - 80, h - 80); noise(x, w, h, r, 20, 0.1); }, 17),
  leather: tex(256, 256, [1, 1], (x, w, h, r) => { x.fillStyle = "#3a1c12"; x.fillRect(0, 0, w, h); noise(x, w, h, r, 120, 0.12, "200,120,80", "10,4,2"); }, 19),
  velvet: tex(256, 256, [1, 1], (x, w, h, r) => { x.fillStyle = "#8a1420"; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = r() > 0.5 ? "rgba(255,120,120,0.12)" : "rgba(30,0,0,0.2)"; x.fillRect(r() * w, 0, 3 + r() * 8, h); } }, 21),
});
export type CT = ReturnType<typeof casinoTex>;

// ================================================================== chips
// chip colours: [base, stripe, inlay]
export const CHIP_COL: Record<string, [string, string, string]> = {
  gold: ["#d8a434", "#fff4d8", "#f6e2a0"], black: ["#26201e", "#f0e8d8", "#d8c070"], red: ["#b8262a", "#fff2e2", "#f0d8b0"],
  purple: ["#5e2e6e", "#f6ecd8", "#e0c890"], green: ["#2e6e48", "#fff0dc", "#e8d4a0"], blue: ["#2a4c8a", "#fff0dc", "#e8d4a0"],
};
const CHIP_SIDE = new Map<string, THREE.Texture>(), CHIP_TOP = new Map<string, THREE.Texture>();
/** side texture: one chip per 32 px row, 6 edge stripe blocks, dark seam between chips; v repeats = chip count */
const chipSide = (c: string) => { if (CHIP_SIDE.has(c)) return CHIP_SIDE.get(c)!; const [b, s] = CHIP_COL[c];
  const t = signTex(256, 64, (x, w, h) => { x.fillStyle = b; x.fillRect(0, 0, w, h); x.fillStyle = s; for (let i = 0; i < 6; i++) x.fillRect(i * w / 6 + 8, 6, w / 12, h - 12);
    x.fillStyle = "rgba(255,240,210,0.25)"; x.fillRect(0, 6, w, 4); x.fillStyle = "rgba(10,6,4,0.75)"; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 4, w, 4); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; CHIP_SIDE.set(c, t); return t; };
const chipTop = (c: string) => { if (CHIP_TOP.has(c)) return CHIP_TOP.get(c)!; const [b, s, inl] = CHIP_COL[c];
  const t = signTex(256, 256, (x, w, h) => { const cx = w / 2, cy = h / 2; x.fillStyle = b; x.beginPath(); x.arc(cx, cy, 127, 0, 7); x.fill();
    x.fillStyle = s; for (let i = 0; i < 6; i++) { const a0 = i / 6 * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.cos(a0 - 0.18) * 127, cy + Math.sin(a0 - 0.18) * 127); x.arc(cx, cy, 127, a0 - 0.18, a0 + 0.18); x.arc(cx, cy, 98, a0 + 0.18, a0 - 0.18, true); x.fill(); }
    x.strokeStyle = "rgba(255,240,200,0.6)"; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, 92, 0, 7); x.stroke();
    x.fillStyle = inl; x.beginPath(); x.arc(cx, cy, 80, 0, 7); x.fill(); x.strokeStyle = b; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, 66, 0, 7); x.stroke();
    x.fillStyle = b; x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 18 : 42; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); });
  CHIP_TOP.set(c, t); return t; };
const MATS = new Map<string, THREE.Material[]>();
/** chip materials [side, top, bottom]; glow = warm emissive sparkle (hero chips) */
export const chipMats = (c: string, n: number) => { const k = c + n; if (MATS.has(k)) return MATS.get(k)!;
  const side = chipSide(c).clone(); side.repeat.set(1, n); side.needsUpdate = true;
  const em = new THREE.Color(CHIP_COL[c][0]).multiplyScalar(0.18);
  const m = [std({ map: side, roughness: 0.55, emissive: em }), std({ map: chipTop(c), roughness: 0.5, emissive: em }), std({ map: chipTop(c), roughness: 0.6 })];
  MATS.set(k, m); return m; };
/** a stack of n chips (radius r, chip height h); the cylinder's base sits at y = 0 */
export const chipStack = (c: string, n: number, r = 0.03, h = 0.0075) => { const g = new THREE.CylinderGeometry(r, r, n * h, 32, 1); g.translate(0, n * h / 2, 0);
  const m = mesh(g, chipMats(c, n) as unknown as THREE.Material); return m; };
/** a stack built from loose chips (slightly staggered, for towers and stacks that topple/settle) */
export const looseStack = (c: string, n: number, r = 0.03, h = 0.0075, seed = 1, wob = 0.08) => { const g = new THREE.Group(); const rr = R(seed); let y = 0; const per = 5;
  for (let i = 0; i < n; i += per) { const k = Math.min(per, n - i); const s = chipStack(c, k, r, h); s.position.set((rr() - 0.5) * r * wob, y, (rr() - 0.5) * r * wob); s.rotation.y = rr() * 6; g.add(s); y += k * h; }
  g.userData.h = y; return g; };
/** a GIANT exaggerated chip tower (radius ~0.3-0.5 m, metres tall): segments of chips, gently staggered, glints on the rims */
export const giantTower = (c: string, height: number, r = 0.42, seed = 1) => { const g = new THREE.Group(); const rr = R(seed); const h = r * 0.16; const n = Math.round(height / h);
  let y = 0; for (let i = 0; i < n; i += 4) { const k = Math.min(4, n - i); const s = chipStack(c, k, r, h); s.position.set((rr() - 0.5) * r * 0.12, y, (rr() - 0.5) * r * 0.12); s.rotation.y = rr() * 6; g.add(s); y += k * h; }
  const top = glow("#ffd890", r * 2.2, 0.35); top.position.y = y + 0.05; g.add(top);
  g.userData.h = y; return g; };

// ================================================================== cards
const SUITS: Record<string, [string, string]> = { H: ["♥", "#c41e2a"], S: ["♠", "#1e1a1a"], D: ["♦", "#c41e2a"], C: ["♣", "#1e1a1a"] };
const CARD_T = new Map<string, THREE.Texture>();
const cardFace = (id: string) => { if (CARD_T.has(id)) return CARD_T.get(id)!; const rank = id.slice(0, -1), [sym, col] = SUITS[id.slice(-1)];
  const t = signTex(320, 448, (x, w, h) => { x.fillStyle = "#fbf6ea"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d8ccb0"; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6);
    x.fillStyle = col; x.font = "bold 70px Georgia, serif"; x.textAlign = "center"; x.fillText(rank, 46, 76); x.font = "54px serif"; x.fillText(sym, 46, 130);
    x.save(); x.translate(w, h); x.rotate(Math.PI); x.font = "bold 70px Georgia, serif"; x.fillText(rank, 46, 76); x.font = "54px serif"; x.fillText(sym, 46, 130); x.restore();
    if (/^[0-9]+$/.test(rank)) { const n = Number(rank); const pos = (n === 8 ? [[0.33, 0.2], [0.67, 0.2], [0.5, 0.35], [0.33, 0.5], [0.67, 0.5], [0.5, 0.65], [0.33, 0.8], [0.67, 0.8]]
      : n === 6 ? [[0.33, 0.2], [0.67, 0.2], [0.33, 0.5], [0.67, 0.5], [0.33, 0.8], [0.67, 0.8]] : [[0.33, 0.18], [0.67, 0.18], [0.5, 0.29], [0.33, 0.4], [0.67, 0.4], [0.33, 0.6], [0.67, 0.6], [0.5, 0.71], [0.33, 0.82], [0.67, 0.82]].slice(0, n)) as [number, number][];
      x.font = "84px serif"; for (const [px, py] of pos) { x.save(); x.translate(px * w, py * h + 28); if (py > 0.55) { x.rotate(Math.PI); x.translate(0, 56); } x.fillText(sym, 0, 0); x.restore(); } }
    else { x.fillStyle = "#f0d070"; x.fillRect(70, 90, w - 140, h - 180); x.strokeStyle = col; x.lineWidth = 5; x.strokeRect(70, 90, w - 140, h - 180); x.fillStyle = col; x.font = "bold 150px Georgia, serif"; x.fillText(rank, w / 2, h / 2 + 52); } });
  CARD_T.set(id, t); return t; };
let CARD_BACK: THREE.Texture | null = null;
const cardBack = () => CARD_BACK ?? (CARD_BACK = signTex(320, 448, (x, w, h) => { x.fillStyle = "#fbf6ea"; x.fillRect(0, 0, w, h); x.fillStyle = "#9a1c24"; x.fillRect(16, 16, w - 32, h - 32);
  x.strokeStyle = "rgba(255,226,170,0.55)"; x.lineWidth = 3; for (let i = -h; i < w + h; i += 22) { x.beginPath(); x.moveTo(i, 16); x.lineTo(i + h, h); x.stroke(); x.beginPath(); x.moveTo(i + h, 16); x.lineTo(i, h); x.stroke(); }
  x.strokeStyle = "#f6e2b0"; x.lineWidth = 6; x.strokeRect(30, 30, w - 60, h - 60); }));
export const CARD_W = 0.1, CARD_H = 0.14;   // a little larger than real (readable on a phone)
/** a playing card lying flat (face up when rotation.x = -PI/2 is applied by the caller; group pivot at the card centre) */
export const makeCard = (id: string) => { const g = new THREE.Group(); const geo = roundedBox(CARD_W, 0.003, CARD_H, 0.0012, 2);
  const body = mesh(geo, std({ color: "#f4eee0", roughness: 0.6 }), true); g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 0.985, CARD_H * 0.985), std({ map: cardFace(id), roughness: 0.55, emissive: "#ffffff", emissiveIntensity: 0.06, emissiveMap: cardFace(id) }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.0016; g.add(face);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 0.985, CARD_H * 0.985), std({ map: cardBack(), roughness: 0.6 })); back.rotation.x = Math.PI / 2; back.position.y = -0.0016; g.add(back);
  g.userData.setId = (nid: string) => { const m = face.material as THREE.MeshStandardMaterial; m.map = cardFace(nid); m.emissiveMap = m.map; m.needsUpdate = true; };
  return g; };

// ================================================================== the blackjack table
export const TABLE_H = 0.8;
export const TBL = { back: -0.5, R: 1.18 };   // straight dealer edge at z = back; the player arc radius about (0, back)
export const makeTable = (T: CT) => { const g = new THREE.Group();
  const sh = new THREE.Shape(); const N = 48; sh.moveTo(-TBL.R, 0); for (let i = 0; i <= N; i++) { const a = Math.PI + i / N * Math.PI; sh.lineTo(Math.cos(a) * TBL.R, Math.sin(a) * TBL.R * 0.92); } sh.lineTo(-TBL.R, 0);
  // felt top (shape lies in xz: shape y -> -z... we map shape (x, y) to world (x, -y) so the arc bulges toward +z)
  const topGeo = new THREE.ShapeGeometry(sh, 48); topGeo.rotateX(-Math.PI / 2);
  { const uv = topGeo.attributes.uv as THREE.BufferAttribute, p = topGeo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + TBL.R) / (2 * TBL.R), 1 - p.getZ(i) / (TBL.R * 0.92)); }
  const feltM = std({ map: T.felt("#1f6a44"), roughness: 0.95 });
  const top = mesh(topGeo, feltM, false); top.position.set(0, TABLE_H, TBL.back); g.add(top);
  // apron (mahogany band below the top) + pedestal
  const ex = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: false, curveSegments: 48 }); ex.rotateX(-Math.PI / 2);
  const apron = mesh(ex, std({ map: T.mahog, color: "#9a6a50", roughness: 0.55 })); apron.position.set(0, TABLE_H - 0.152, TBL.back); apron.scale.set(0.985, 1, 0.985); g.add(apron);
  for (const x of [-0.6, 0.6]) { const ped = mesh(lathe([[0, 0], [0.22, 0], [0.24, 0.04], [0.09, 0.1], [0.07, 0.6], [0.12, 0.66], [0, 0.66]], 24), std({ map: T.mahog, color: "#8a5a40", roughness: 0.5 })); ped.position.set(x, 0, TBL.back + 0.35); g.add(ped); }
  // padded leather armrest along the arc + a brass strip
  const pts: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI; pts.push(V(Math.cos(a) * (TBL.R - 0.02), TABLE_H + 0.03, TBL.back - Math.sin(a) * (TBL.R - 0.02) * 0.92)); }
  const rail = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.055, 12), std({ map: T.leather, color: "#6a3a26", roughness: 0.45 })); rail.scale.set(1, 0.7, 1); rail.position.y = 0.012; g.add(rail);
  const pts2 = pts.map((p) => V(p.x * 0.955, TABLE_H + 0.012, TBL.back + (p.z - TBL.back) * 0.955));
  g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 80, 0.008, 8), std({ map: T.gold, color: "#ffd890", metalness: 0.35, roughness: 0.35, emissive: "#3a2808" }), false));
  // dealer edge: mahogany bumper
  const be = mesh(roundedBox(2 * TBL.R, 0.07, 0.08, 0.02, 3), std({ map: T.mahog, color: "#9a6a50", roughness: 0.5 })); be.position.set(0, TABLE_H + 0.0, TBL.back - 0.03); g.add(be);
  // chip tray at the dealer edge (wood box, rows of chips lying in slots -> upright short stacks read better)
  const tray = new THREE.Group(); tray.add(mesh(roundedBox(0.72, 0.05, 0.2, 0.015, 3), std({ map: T.mahog, color: "#7a4a34", roughness: 0.5 })));
  const cols = ["gold", "gold", "purple", "black", "black", "red", "red", "green"];
  cols.forEach((c, i) => { const s = chipStack(c, 9 + (i % 3) * 2, 0.026, 0.0068); s.position.set(-0.3 + i * 0.086, 0.02, 0); tray.add(s); });
  tray.position.set(0, TABLE_H + 0.02, TBL.back + 0.12); g.add(tray);
  // card shoe (6 decks): slanted dark box with a red card showing
  const shoe = new THREE.Group(); const sb = mesh(roundedBox(0.16, 0.12, 0.3, 0.02, 3), std({ color: "#2a1a14", roughness: 0.5 })); sb.position.y = 0.06; shoe.add(sb);
  const deck = mesh(new THREE.BoxGeometry(0.11, 0.07, 0.24), std({ color: "#f4eee0" })); deck.position.set(0, 0.1, -0.01); deck.rotation.x = 0.22; shoe.add(deck);
  const fc = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.13), std({ map: cardBack() })); fc.position.set(0, 0.11, 0.152); fc.rotation.x = -0.9; shoe.add(fc);
  shoe.position.set(0.7, TABLE_H, TBL.back + 0.2); shoe.rotation.y = -0.4; g.add(shoe);
  // discard holder (left) + the dealer placard (small brass stand, no text)
  const dh = mesh(roundedBox(0.12, 0.14, 0.17, 0.012, 2), std({ color: "#c89848", metalness: 0.3, roughness: 0.4, emissive: "#2a1c06" })); dh.position.set(-0.75, TABLE_H + 0.07, TBL.back + 0.15); g.add(dh);
  return { g, feltM, top, shoe, tray, dh };
};

// ================================================================== the salon (room + chandeliers + other tables + ropes + marquee)
export const ROOM = { x0: -7.5, x1: 7.5, z0: -4.2, z1: 9, h: 4.6 };
export type Chand = { g: THREE.Group; drops: THREE.Mesh[]; halos: THREE.Sprite[] };
export const makeChandelier = (s = 1) => { const g = new THREE.Group(); const brass = std({ color: "#d8a848", metalness: 0.4, roughness: 0.35, emissive: "#3a2408" });
  const crystal = std({ color: "#fff4dc", emissive: "#ffd8a0", emissiveIntensity: 0.9, roughness: 0.15, transparent: true, opacity: 0.92 });
  const chain = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 6), brass, false); chain.position.y = 0.45; g.add(chain);
  const body = mesh(lathe([[0, -0.35], [0.08, -0.3], [0.12, -0.12], [0.06, 0], [0.1, 0.1], [0, 0.16]], 16), brass, false); g.add(body);
  const drops: THREE.Mesh[] = []; const halos: THREE.Sprite[] = [];
  for (const [ring, rr, y, n] of [[0, 0.55, -0.1, 12], [1, 0.36, -0.32, 9], [2, 0.2, -0.5, 6]] as [number, number, number, number][]) {
    const arm = mesh(new THREE.TorusGeometry(rr, 0.014, 6, 40), brass, false); arm.rotation.x = Math.PI / 2; arm.position.y = y; g.add(arm);
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ring * 0.3; const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      const cand = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 8), std({ color: "#fff4e0", emissive: "#ffe8c0", emissiveIntensity: 0.6 }), false); cand.position.set(x, y + 0.05, z); g.add(cand);
      const flame = mesh(new THREE.SphereGeometry(0.022, 8, 6), std({ color: "#fff0c8", emissive: "#ffd890", emissiveIntensity: 3.0 }), false); flame.scale.y = 1.5; flame.position.set(x, y + 0.115, z); g.add(flame);
      const h = glow("#ffc070", 0.42, 0.55); h.position.set(x, y + 0.12, z); g.add(h); halos.push(h);
      for (let k = 0; k < 3; k++) { const d = mesh(new THREE.OctahedronGeometry(0.03, 0), crystal, false); d.scale.set(0.7, 1.4, 0.7); d.position.set(x * (1 - k * 0.04), y - 0.07 - k * 0.075, z * (1 - k * 0.04)); g.add(d); drops.push(d); } } }
  const big = glow("#ffcf88", 2.6, 0.45); big.position.y = -0.2; g.add(big); halos.push(big);
  g.scale.setScalar(s); return { g, drops, halos } as Chand; };

const NAMES: Record<string, { name: string; col: string; bulb: string }> = {
  high: { name: "HIGH LIMIT", col: "#7a1420", bulb: "#ffd890" }, ace: { name: "GILDED ACE", col: "#183a5e", bulb: "#ffe0a0" }, star: { name: "LUCKY STAR", col: "#5a1e5a", bulb: "#ffd0a0" },
};
/** the glowing marquee sign above the dealer (warm bulbs around a lettered board); setName swaps the casino */
export const makeMarquee = () => { const g = new THREE.Group(); const W = 2.6, H = 0.8;
  const texFor = (k: string) => signTex(1024, 316, (x, w, h) => { const N = NAMES[k]; const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, N.col); gr.addColorStop(1, "#1a0a0a"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#e8b860"; x.lineWidth = 14; x.strokeRect(46, 46, w - 92, h - 92); x.font = "bold 132px 'Alfa Slab One', Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle";
    x.shadowColor = "rgba(255,200,110,0.9)"; x.shadowBlur = 26; x.fillStyle = "#ffdc8a"; x.fillText(N.name, w / 2, h / 2 + 6); });
  const T: Record<string, THREE.Texture> = { high: texFor("high"), ace: texFor("ace"), star: texFor("star") };
  const fm = new THREE.MeshStandardMaterial({ map: T.high, emissive: "#ffffff", emissiveMap: T.high, emissiveIntensity: 0.85, roughness: 0.6 });
  const board = mesh(roundedBox(W, H, 0.1, 0.03, 3), std({ color: "#2a1608", roughness: 0.5 }), false); g.add(board);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.9, H * 0.78), fm); face.position.z = 0.052; g.add(face);
  const bulbM = std({ color: "#fff2d0", emissive: "#ffd890", emissiveIntensity: 2.2 });
  for (let i = 0; i < 26; i++) { const k = i / 26; let x: number, y: number; const P = 2 * (W + H), d = k * P;
    if (d < W) { x = -W / 2 + d; y = H / 2; } else if (d < W + H) { x = W / 2; y = H / 2 - (d - W); } else if (d < 2 * W + H) { x = W / 2 - (d - W - H); y = -H / 2; } else { x = -W / 2; y = -H / 2 + (d - 2 * W - H); }
    const b = mesh(new THREE.SphereGeometry(0.032, 10, 8), bulbM, false); b.position.set(x * 0.97, y * 0.92, 0.07); g.add(b); }
  const halo = glow("#ffc070", 4.2, 0.35); halo.position.z = 0.3; g.add(halo);
  return { g, setName: (k: string) => { fm.map = T[k]; fm.emissiveMap = T[k]; fm.needsUpdate = true; } }; };

export const makeSalon = (T: CT) => { const g = new THREE.Group(); const { x0, x1, z0, z1, h } = ROOM;
  const carpetT = T.carpet.clone(); carpetT.repeat.set((x1 - x0) / 1.1, (z1 - z0) / 1.1); carpetT.needsUpdate = true;
  const floor = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), std({ map: carpetT, roughness: 1.0, color: "#e8d8d0" }), false); floor.rotation.x = -Math.PI / 2; floor.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); g.add(floor);
  const cT = T.ceil.clone(); cT.repeat.set((x1 - x0) / 1.5, (z1 - z0) / 1.5); cT.needsUpdate = true;
  const ceil = mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), std({ map: cT, roughness: 0.8 }), false); ceil.rotation.x = Math.PI / 2; ceil.position.set((x0 + x1) / 2, h, (z0 + z1) / 2); g.add(ceil);
  // walls: wainscot (1.1 m) + dado gold rail + damask + crown moulding
  const wall = (len: number, pos: THREE.Vector3, ry: number) => { const w = new THREE.Group(); w.position.copy(pos); w.rotation.y = ry;
    const pT = T.panel.clone(); pT.repeat.set(len / 1.6, 1); pT.needsUpdate = true;
    const wa = mesh(new THREE.PlaneGeometry(len, 1.1), std({ map: pT, roughness: 0.55 }), false); wa.position.y = 0.55; w.add(wa);
    const dT = T.damask.clone(); dT.repeat.set(len / 1.2, (h - 1.1) / 1.2); dT.needsUpdate = true;
    const da = mesh(new THREE.PlaneGeometry(len, h - 1.1), std({ map: dT, roughness: 0.85 }), false); da.position.y = 1.1 + (h - 1.1) / 2; w.add(da);
    const rail = mesh(new THREE.BoxGeometry(len, 0.07, 0.06), std({ map: T.gold, color: "#e0b060", metalness: 0.3, roughness: 0.4 }), false); rail.position.set(0, 1.12, 0.03); w.add(rail);
    const crown = mesh(new THREE.BoxGeometry(len, 0.22, 0.14), std({ map: T.mahog, color: "#8a5a40", roughness: 0.5 }), false); crown.position.set(0, h - 0.11, 0.07); w.add(crown);
    const base = mesh(new THREE.BoxGeometry(len, 0.14, 0.05), std({ map: T.mahog, color: "#6a4030", roughness: 0.5 }), false); base.position.set(0, 0.07, 0.025); w.add(base);
    return w; };
  g.add(wall(x1 - x0, V((x0 + x1) / 2, 0, z0), 0));
  g.add(wall(z1 - z0, V(x0, 0, (z0 + z1) / 2), Math.PI / 2));
  g.add(wall(z1 - z0, V(x1, 0, (z0 + z1) / 2), -Math.PI / 2));
  g.add(wall(x1 - x0, V((x0 + x1) / 2, 0, z1), Math.PI));
  // gold-framed mirrors + wall sconces
  const mirror = (pos: THREE.Vector3, ry: number) => { const m = new THREE.Group(); m.position.copy(pos); m.rotation.y = ry;
    const fr = mesh(roundedBox(1.2, 1.8, 0.08, 0.03, 3), std({ map: T.gold, color: "#f0c070", metalness: 0.35, roughness: 0.35, emissive: "#2a1a06" }), false); m.add(fr);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.6), std({ map: T.mirror, roughness: 0.2, emissive: "#ffffff", emissiveMap: T.mirror, emissiveIntensity: 0.35 })); gl.position.z = 0.045; m.add(gl); return m; };
  const sconce = (pos: THREE.Vector3, ry: number) => { const s = new THREE.Group(); s.position.copy(pos); s.rotation.y = ry;
    const plate = mesh(lathe([[0, 0], [0.08, 0], [0.06, 0.03], [0, 0.03]], 16), std({ color: "#d8a848", metalness: 0.4, roughness: 0.35 }), false); plate.rotation.x = Math.PI / 2; s.add(plate);
    const arm = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), std({ color: "#d8a848", metalness: 0.4, roughness: 0.35 }), false); arm.rotation.x = Math.PI / 2; arm.position.z = 0.1; s.add(arm);
    const shade = mesh(lathe([[0.05, 0], [0.09, 0], [0.06, 0.13], [0.035, 0.13]], 16), std({ color: "#f0d8a8", emissive: "#ffc070", emissiveIntensity: 1.4, side: THREE.DoubleSide }), false); shade.position.set(0, 0.04, 0.2); s.add(shade);
    const h2 = glow("#ffbe68", 0.9, 0.7); h2.position.set(0, 0.1, 0.22); s.add(h2); return s; };
  for (const x of [-5.2, -2.6, 2.6, 5.2]) { g.add(mirror(V(x, 2.3, z0 + 0.05), 0)); for (const dx of [-0.9, 0.9]) g.add(sconce(V(x + dx, 2.45, z0 + 0.02), 0)); }
  for (const z of [-1.0, 2.5, 6.0]) { g.add(mirror(V(x0 + 0.05, 2.3, z), Math.PI / 2)); g.add(mirror(V(x1 - 0.05, 2.3, z), -Math.PI / 2));
    g.add(sconce(V(x0 + 0.02, 2.45, z + 1.0), Math.PI / 2)); g.add(sconce(V(x1 - 0.02, 2.45, z + 1.0), -Math.PI / 2)); }
  // marble columns with gold capitals + bases
  const colM = std({ map: T.marble, roughness: 0.35 }), capM = std({ map: T.gold, color: "#f0c070", metalness: 0.35, roughness: 0.35, emissive: "#2a1a06" });
  const column = (x: number, z: number) => { const c = new THREE.Group(); c.position.set(x, 0, z);
    c.add(mesh(lathe([[0, 0], [0.36, 0], [0.36, 0.12], [0.3, 0.16], [0.3, 0.24], [0, 0.24]], 24), capM));
    const sh = mesh(new THREE.CylinderGeometry(0.24, 0.27, h - 0.6, 24), colM); sh.position.y = 0.24 + (h - 0.6) / 2; c.add(sh);
    const cap = mesh(lathe([[0, 0], [0.27, 0], [0.34, 0.1], [0.4, 0.2], [0.42, 0.36], [0, 0.36]], 24), capM); cap.position.y = h - 0.36; c.add(cap); return c; };
  for (const [x, z] of [[-3.6, -2.2], [3.6, -2.2], [-6.2, 2.2], [6.2, 2.2], [-6.2, 6.6], [6.2, 6.6]]) g.add(column(x, z));
  // velvet ropes on brass posts (behind the table: onlookers stand behind them)
  const post = (x: number, z: number) => { const p = new THREE.Group(); p.position.set(x, 0, z); const bm = std({ color: "#e0b050", metalness: 0.45, roughness: 0.3, emissive: "#2a1a06" });
    p.add(mesh(lathe([[0, 0], [0.16, 0], [0.16, 0.03], [0.04, 0.06], [0.03, 0.92], [0.06, 0.95], [0.05, 1.02], [0, 1.04]], 20), bm)); return p; };
  const ropeM = std({ map: T.velvet, color: "#c02838", roughness: 0.7 });
  const rope = (a: THREE.Vector3, b: THREE.Vector3) => { const m = a.clone().lerp(b, 0.5); m.y -= 0.22; return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, m, b]), 20, 0.03, 8), ropeM); };
  const RP: [number, number][] = [[-2.6, -2.3], [-1.0, -2.6], [1.0, -2.6], [2.6, -2.3]];
  RP.forEach(([x, z]) => g.add(post(x, z))); for (let i = 0; i < RP.length - 1; i++) g.add(rope(V(RP[i][0], 0.95, RP[i][1]), V(RP[i + 1][0], 0.95, RP[i + 1][1])));
  // chairs around the room (empty, high-backed, burgundy leather) + two other dim tables for depth
  return { g, column, post, rope };
};

/** a high-backed casino chair (mahogany + burgundy leather) */
export const makeChair = (T: CT) => { const c = new THREE.Group(); const wood = std({ map: T.mahog, color: "#8a5a40", roughness: 0.5 }), lea = std({ map: T.leather, color: "#9a2a2a", roughness: 0.5 });
  const seat = mesh(roundedBox(0.5, 0.1, 0.48, 0.04, 3), lea); seat.position.y = 0.62; c.add(seat);
  const back = mesh(roundedBox(0.48, 0.62, 0.08, 0.04, 3), lea); back.position.set(0, 1.0, -0.22); back.rotation.x = -0.1; c.add(back);
  for (const [x, z] of [[-0.2, -0.18], [0.2, -0.18], [-0.2, 0.18], [0.2, 0.18]]) { const l = mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.58, 8), wood); l.position.set(x, 0.29, z); c.add(l); }
  const ring = mesh(new THREE.TorusGeometry(0.2, 0.012, 6, 24), std({ color: "#d8a848", metalness: 0.4, roughness: 0.35 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.28; c.add(ring);
  return c; };

/** the hanging pendant lamp over the table (green-gold glass shade, warm pool) */
export const makePendant = () => { const g = new THREE.Group();
  const shade = mesh(lathe([[0.02, 0], [0.12, -0.02], [0.42, -0.16], [0.45, -0.2], [0.02, -0.2]], 32), std({ color: "#4a2c18", roughness: 0.45, metalness: 0.25, side: THREE.DoubleSide }), false); g.add(shade);
  const rim = mesh(new THREE.TorusGeometry(0.45, 0.012, 6, 40), std({ color: "#e0b050", metalness: 0.45, roughness: 0.3, emissive: "#3a2408" }), false); rim.rotation.x = Math.PI / 2; rim.position.y = -0.2; g.add(rim);
  const inner = mesh(new THREE.CircleGeometry(0.43, 32), std({ color: "#fff0c8", emissive: "#ffd890", emissiveIntensity: 0.7 }), false); inner.rotation.x = Math.PI / 2; inner.position.y = -0.17; g.add(inner);
  const rod = mesh(new THREE.CylinderGeometry(0.01, 0.01, 2.0, 6), std({ color: "#c89848", metalness: 0.4, roughness: 0.35 }), false); rod.position.y = 1.0; g.add(rod);
  return g; };

// ================================================================== story props
/** the long gold-trimmed RULE SHEET: unrolls along +x from its left end; 5 handwritten rule lines that write on + glow */
export const SHEET = { L: 0.95, W: 0.36 };
export const makeRuleSheet = () => { const g = new THREE.Group();
  const paperT = signTex(1024, 384, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#f6ead0"); gr.addColorStop(1, "#ead8b0"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    x.strokeStyle = "#c8962e"; x.lineWidth = 12; x.strokeRect(14, 14, w - 28, h - 28); x.strokeStyle = "#e8c060"; x.lineWidth = 4; x.strokeRect(34, 34, w - 68, h - 68);
    for (const [cx, cy] of [[34, 34], [w - 34, 34], [34, h - 34], [w - 34, h - 34]]) { x.fillStyle = "#c8962e"; x.beginPath(); x.arc(cx, cy, 12, 0, 7); x.fill(); } });
  paperT.wrapS = THREE.ClampToEdgeWrapping;
  const pm = std({ map: paperT, roughness: 0.8, emissive: "#ffe0a0", emissiveIntensity: 0.08 });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1, SHEET.W), pm); paper.rotation.x = -Math.PI / 2; paper.receiveShadow = true; g.add(paper);
  const roll = mesh(new THREE.CylinderGeometry(0.035, 0.035, SHEET.W + 0.02, 16), std({ map: paperT, color: "#f0e0c0", roughness: 0.8 })); roll.rotation.x = Math.PI / 2; g.add(roll);
  // the 5 handwritten lines (dark ink squiggles) - each its own strip that grows left to right as he writes, then glows
  const lines: { m: THREE.Mesh; mat: THREE.MeshStandardMaterial; w: number }[] = [];
  for (let i = 0; i < 5; i++) { const w = 0.62 - (i % 2) * 0.12; const tt = signTex(512, 48, (x, ww, hh) => { const r = R(31 + i); x.strokeStyle = "#3a2410"; x.lineWidth = 5; x.lineCap = "round"; x.beginPath(); x.moveTo(6, hh / 2);
      for (let k = 0; k < 60; k++) { const px = 6 + k * (ww - 12) / 60; x.lineTo(px, hh / 2 + Math.sin(k * 1.9 + r() * 2) * (8 + r() * 8)); } x.stroke(); x.fillStyle = "#c8962e"; x.beginPath(); x.arc(4, hh / 2, 0, 0, 7); x.fill(); });
    const mat = new THREE.MeshStandardMaterial({ map: tt, transparent: true, roughness: 0.8, emissive: "#ffb040", emissiveIntensity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const geo = new THREE.PlaneGeometry(1, 0.04); geo.translate(0.5, 0, 0); const m = new THREE.Mesh(geo, mat); m.rotation.x = -Math.PI / 2; g.add(m); lines.push({ m, mat, w }); }
  const halo = glow("#ffcf80", 0.5, 0); g.add(halo);
  /** k = unrolled 0..1; written[i] = 0..1 (line i written), glowAt = line index glowing (or -1) */
  const set = (k: number, written: number[], glowI: number, glowK: number) => { const L = Math.max(0.02, SHEET.L * k);
    paper.scale.x = L; paper.position.set(L / 2, 0.002, 0); paperT.repeat.set(k, 1); paperT.offset.set(0, 0); roll.position.set(L, 0.035, 0); roll.rotation.y = 0; roll.visible = k < 0.99;
    lines.forEach((ln, i) => { const wk = cl(written[i] ?? 0); const startX = 0.12, z = -SHEET.W / 2 + 0.09 + i * 0.048; ln.m.visible = wk > 0.01 && startX + ln.w * wk < L;
      ln.m.scale.x = ln.w * wk; ln.m.position.set(startX, 0.004, z); (ln.mat.map as THREE.Texture).repeat.set(Math.max(0.01, wk), 1);
      ln.mat.emissiveIntensity = i === glowI ? 2.2 * glowK : 0.1; });
    halo.material.opacity = glowI >= 0 ? 0.55 * glowK : 0; halo.position.set(0.12 + 0.3, 0.03, -SHEET.W / 2 + 0.09 + Math.max(0, glowI) * 0.048); };
  return { g, set, pm };
};
export const penTip = (sheetStart: THREE.Vector3, line: number, k: number) => V(sheetStart.x + 0.12 + (0.62 - (line % 2) * 0.12) * k, sheetStart.y + 0.01, sheetStart.z - SHEET.W / 2 + 0.09 + line * 0.048);

/** a GOLD PEN (3D, rides in the hand / writes on the sheet) */
export const makePen = () => { const g = new THREE.Group(); const gm = std({ color: "#f0c060", metalness: 0.5, roughness: 0.3, emissive: "#5a3a08" });
  const b = mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.15, 12), gm); b.position.y = 0.09; g.add(b);
  const tip = mesh(new THREE.ConeGeometry(0.009, 0.025, 12), std({ color: "#2a1a10", metalness: 0.3, roughness: 0.4 })); tip.rotation.x = Math.PI; tip.position.y = 0.0025; g.add(tip);
  const cap = mesh(new THREE.CylinderGeometry(0.0095, 0.0095, 0.04, 12), std({ color: "#1e1a1a", roughness: 0.4 })); cap.position.y = 0.15; g.add(cap);
  const sp = glow("#ffd890", 0.12, 0.6); sp.position.y = 0.1; g.add(sp); return g; };

/** the brass CHIP SCALE: column, beam on a pivot, two pans on chains; setTilt(rad) (+ = left pan down) */
export const makeScale = () => { const g = new THREE.Group(); const bm = std({ color: "#e0b050", metalness: 0.45, roughness: 0.32, emissive: "#3a2408" });
  g.add(mesh(lathe([[0, 0], [0.22, 0], [0.22, 0.04], [0.12, 0.08], [0.045, 0.12], [0.035, 0.95], [0.06, 1.0], [0, 1.02]], 24), bm));
  const top = mesh(new THREE.SphereGeometry(0.05, 16, 12), bm); top.position.y = 1.05; g.add(top);
  const beam = new THREE.Group(); beam.position.y = 1.0; g.add(beam);
  const bar = mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.2, 12), bm); bar.rotation.z = Math.PI / 2; beam.add(bar);
  for (const x of [-0.6, 0.6]) { const k = mesh(new THREE.SphereGeometry(0.03, 12, 8), bm); k.position.x = x; beam.add(k); }
  const pointer = mesh(new THREE.ConeGeometry(0.02, 0.28, 8), bm); pointer.position.y = 0.14; beam.add(pointer);
  const pans = [-1, 1].map((sd) => { const p = new THREE.Group(); g.add(p);
    const dish = mesh(lathe([[0, 0], [0.26, 0.0], [0.3, 0.05], [0.31, 0.06], [0.27, 0.025], [0, 0.02]], 32), bm); p.add(dish);
    const chains = [0, 1, 2].map((i) => { const a = i / 3 * Math.PI * 2; const c = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.5, 4), bm, false); c.position.set(Math.cos(a) * 0.15, 0.25, Math.sin(a) * 0.15); c.rotation.z = -Math.cos(a) * 0.29; c.rotation.x = Math.sin(a) * 0.29; p.add(c); return c; });
    void chains; p.userData.sd = sd; return p; });
  const setTilt = (a: number) => { beam.rotation.z = a; pans.forEach((p) => { const sd = p.userData.sd as number; p.position.set(sd * 0.6 * Math.cos(a), 1.0 - sd * 0.6 * Math.sin(a) - 0.5, 0); }); };
  setTilt(0); return { g, setTilt, pans };
};

/** the sealed gold-trimmed AGREEMENT (folded paper, red wax seal): open(0..1) unfolds the top half; glow(0..1) */
export const makeAgreement = () => { const g = new THREE.Group(); const W = 0.3, H = 0.22;
  const t = signTex(512, 384, (x, w, h) => { x.fillStyle = "#f6ead2"; x.fillRect(0, 0, w, h); x.strokeStyle = "#c8962e"; x.lineWidth = 12; x.strokeRect(12, 12, w - 24, h - 24); x.strokeStyle = "#e8c060"; x.lineWidth = 3; x.strokeRect(30, 30, w - 60, h - 60);
    x.strokeStyle = "#4a3018"; x.lineWidth = 4; x.lineCap = "round"; for (let i = 0; i < 6; i++) { x.beginPath(); for (let k = 0; k < 40; k++) x.lineTo(60 + k * (w - 160 + (i % 2) * 40) / 40, 74 + i * 42 + Math.sin(k * 2.1 + i) * 5); x.stroke(); } });
  const pm = std({ map: t, roughness: 0.75, emissive: "#ffd890", emissiveIntensity: 0.05, emissiveMap: t, side: THREE.DoubleSide });
  const bot = new THREE.Mesh(new THREE.PlaneGeometry(W, H / 2), pm); bot.rotation.x = -Math.PI / 2; bot.position.set(0, 0.002, H / 4); bot.receiveShadow = true; g.add(bot);
  // the top half (hinge at z = 0), its uv = the top half of the page; folded = lying back over the bottom half (blank side up + seal)
  const tg = new THREE.PlaneGeometry(W, H / 2); { const uv = tg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + uv.getY(i) * 0.5); } tg.translate(0, H / 4, 0);
  const bg = bot.geometry as THREE.PlaneGeometry; { const uv = bg.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 0.5); }
  const hinge = new THREE.Group(); hinge.position.y = 0.004; g.add(hinge); const topM = new THREE.Mesh(tg, pm); hinge.add(topM);
  const seal = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.008, 20), std({ color: "#a01820", roughness: 0.4, emissive: "#3a0404" })); seal.position.set(0, H / 4, -0.007); seal.rotation.x = Math.PI / 2; hinge.add(seal);
  const ribbon = mesh(new THREE.BoxGeometry(W * 1.02, 0.03, 0.002), std({ color: "#c8962e", metalness: 0.3, roughness: 0.4 }), false); ribbon.position.set(0, H / 4, -0.003); hinge.add(ribbon);
  const halo = glow("#ffcf80", 0.9, 0); halo.position.y = 0.05; g.add(halo);
  const set = (open: number, gl: number) => { hinge.rotation.x = -Math.PI / 2 - (1 - open) * Math.PI * 0.995 + 0; topM.rotation.x = 0;
    pm.emissiveIntensity = 0.05 + 0.55 * gl; halo.material.opacity = 0.7 * gl; seal.visible = open < 0.5; ribbon.visible = open < 0.5; };
  set(0, 0); return { g, set };
};

/** a big gold DOLLAR COIN that splits into an 80 % piece and a 20 % wedge; set(split 0..1, slide offset of the wedge) */
export const makeCoin = () => { const g = new THREE.Group(); const r = 0.17, h = 0.03;
  // REAL golden dollar face (public-domain photo of the US $1 coin), rim darkened slightly so the edge reads
  const face = signTex(512, 512, (x, w, h2) => { const img = (globalThis as unknown as { __coinImg?: HTMLImageElement }).__coinImg; x.fillStyle = "#c8a048"; x.fillRect(0, 0, w, h2);
    if (img) { x.save(); x.beginPath(); x.arc(w / 2, h2 / 2, w / 2, 0, 7); x.clip(); x.drawImage(img, 0, 0, w, h2); x.restore(); } });
  const edgeT = signTex(256, 16, (x, w, h2) => { x.fillStyle = "#c89a40"; x.fillRect(0, 0, w, h2); x.fillStyle = "rgba(90,60,10,0.5)"; for (let i = 0; i < w; i += 4) x.fillRect(i, 0, 2, h2); }); edgeT.wrapS = THREE.RepeatWrapping; edgeT.repeat.set(8, 1);
  const m = [std({ map: edgeT, color: "#ffe0a0", metalness: 0.45, roughness: 0.35, emissive: "#4a3008" }), std({ map: face, metalness: 0.35, roughness: 0.35, emissive: "#ffffff", emissiveMap: face, emissiveIntensity: 0.22 }), std({ map: face, metalness: 0.35, roughness: 0.4 })];
  const big = mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, false, 0.2 * Math.PI * 2, 0.8 * Math.PI * 2), m as unknown as THREE.Material); g.add(big);
  const wedge = mesh(new THREE.CylinderGeometry(r, r, h, 24, 1, false, 0, 0.2 * Math.PI * 2), m as unknown as THREE.Material); g.add(wedge);
  // cut faces (so the split pieces read as solid gold)
  const cutM = std({ color: "#e0aa40", metalness: 0.4, roughness: 0.4, emissive: "#3a2406", side: THREE.DoubleSide });
  for (const [piece, a] of [[big, 0.2 * Math.PI * 2], [big, Math.PI * 2], [wedge, 0], [wedge, 0.2 * Math.PI * 2]] as [THREE.Mesh, number][]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(r, h), cutM); q.position.set(Math.sin(a) * r / 2, 0, Math.cos(a) * r / 2); q.rotation.y = a + Math.PI / 2; piece.add(q); }
  const halo = glow("#ffd080", 0.9, 0.45); g.add(halo);
  const set = (split: number, slide: THREE.Vector3) => { const a = 0.1 * Math.PI * 2; const d = 0.05 * split; wedge.position.set(Math.sin(a) * d + slide.x, slide.y, Math.cos(a) * d + slide.z); big.position.set(-Math.sin(a) * d * 0.3, 0, -Math.cos(a) * d * 0.3); };
  set(0, V(0, 0, 0)); return { g, set, halo, r, h };
};

export { pool, glow };

// ================================================================== chip heaps (instanced loose chips: mountains, payouts, the final sweep)
/** a heap ("mountain") of loose chips lying flat-ish on a mound: n chips per colour, radius rad, height ht. show(k) = how much of it exists (0..1, bottom up) */
export const makeHeap = (cols: string[], n: number, rad: number, ht: number, seed = 1, r = 0.03, h = 0.0075) => { const g = new THREE.Group(); const rr = R(seed);
  const geo = new THREE.CylinderGeometry(r, r, h, 20, 1); const per: { m: THREE.InstancedMesh; ys: number[] }[] = [];
  const dummy = new THREE.Object3D();
  for (const c of cols) { const im = new THREE.InstancedMesh(geo, chipMats(c, 1), n); im.castShadow = true; im.receiveShadow = true; const ys: number[] = [];
    for (let i = 0; i < n; i++) { const a = rr() * Math.PI * 2, d = Math.sqrt(rr()) * rad; const y = ht * Math.max(0, 1 - (d / rad) ** 1.6) * (0.6 + 0.4 * rr()) + h / 2;
      dummy.position.set(Math.cos(a) * d, y, Math.sin(a) * d); dummy.rotation.set((rr() - 0.5) * 0.9, rr() * 6, (rr() - 0.5) * 0.9); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); ys.push(y); }
    // sort by height so show(k) builds the heap from the bottom up
    const idx = ys.map((y, i) => i).sort((a, b) => ys[a] - ys[b]); const mats = idx.map((i) => { const m4 = new THREE.Matrix4(); im.getMatrixAt(i, m4); return m4; }); mats.forEach((m4, i) => im.setMatrixAt(i, m4));
    im.instanceMatrix.needsUpdate = true; g.add(im); per.push({ m: im, ys: idx.map((i) => ys[i]) }); }
  const halo = glow("#ffd080", rad * 3.2, 0.35); halo.position.y = ht * 0.6; g.add(halo);
  const show = (k: number) => { per.forEach((p) => { p.m.count = Math.max(0, Math.round(n * cl(k))); p.m.visible = p.m.count > 0; }); halo.visible = k > 0.1; };
  return { g, show, halo };
};
/** one loose chip (for rivers, hops, bounces) */
export const makeChip = (c: string, r = 0.03, h = 0.0075) => mesh(new THREE.CylinderGeometry(r, r, h, 20, 1), chipMats(c, 1) as unknown as THREE.Material);

// ================================================================== the three CASINO FRONTS at night (invented names, glowing marquees)
const STARS = () => signTex(1024, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0a0f2a"); g.addColorStop(0.7, "#1a1e44"); g.addColorStop(1, "#3a2a40"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const r = R(77); for (let i = 0; i < 420; i++) { const px = r() * w, py = r() * h * 0.8, s = r() < 0.08 ? 2.2 : 1 + r() * 0.8; x.fillStyle = `rgba(255,${235 + r() * 20},${200 + r() * 40},${0.5 + r() * 0.5})`; x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); } });
export const FRONTS = [{ name: "GILDED ACE", wall: "#e2d4b4", trim: "#c8962e", canopy: "#6a1a1e" }, { name: "LUCKY STAR", wall: "#9a3a2e", trim: "#f0c060", canopy: "#2a1840" }, { name: "MOONLIGHT PALACE", wall: "#2e4a72", trim: "#e8c878", canopy: "#14243a" }];
/** a window that glows warm at night, red curtains drawn to the sides */
const WIN_T = () => signTex(128, 160, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#ffe6a8"); g.addColorStop(1, "#ffb860"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.fillStyle = "#a01a22"; x.beginPath(); x.moveTo(0, 0); x.lineTo(42, 0); x.quadraticCurveTo(26, h * 0.5, 34, h); x.lineTo(0, h); x.fill(); x.beginPath(); x.moveTo(w, 0); x.lineTo(w - 42, 0); x.quadraticCurveTo(w - 26, h * 0.5, w - 34, h); x.lineTo(w, h); x.fill();
  x.fillStyle = "#7a1016"; x.fillRect(0, 0, w, 14); x.strokeStyle = "rgba(60,30,10,0.6)"; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); });
const BOARD_T = () => tex(512, 512, [1, 1], (x, w, h, r) => { for (let i = 0; i < 16; i++) { const y0 = i * h / 16; x.fillStyle = ["#a8794c", "#9a6c42", "#b0824f", "#94673e"][i % 4]; x.fillRect(0, y0, w, h / 16);
    for (let k = 0; k < 30; k++) { x.strokeStyle = r() > 0.5 ? "rgba(70,40,20,0.25)" : "rgba(220,170,110,0.18)"; x.lineWidth = 1; x.beginPath(); const yy = y0 + r() * h / 16; x.moveTo(0, yy); x.lineTo(w, yy + (r() - 0.5) * 3); x.stroke(); }
    x.fillStyle = "rgba(40,22,10,0.8)"; x.fillRect(0, y0, w, 3); for (let k = 0; k < 4; k++) { const xx = ((i * 97 + k * 131) % w); x.fillRect(xx, y0, 3, h / 16); x.fillStyle = "#3a2a1a"; x.beginPath(); x.arc(xx + 10, y0 + 8, 2, 0, 7); x.arc(xx + 10, y0 + h / 16 - 8, 2, 0, 7); x.fill(); x.fillStyle = "rgba(40,22,10,0.8)"; } } }, 91);
const makePalm = () => { const g = new THREE.Group(); const pot = mesh(roundedBox(0.7, 0.55, 0.7, 0.06, 2), std({ color: "#c8a060", roughness: 0.5, emissive: "#2a1a06" })); pot.position.y = 0.27; g.add(pot);
  const trunk = mesh(new THREE.CylinderGeometry(0.07, 0.11, 2.2, 10), std({ color: "#7a5a3a", roughness: 0.9 })); trunk.position.y = 1.6; trunk.rotation.z = 0.06; g.add(trunk);
  const leafM = std({ color: "#3a7a3a", roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const lf = mesh(new THREE.PlaneGeometry(1.3, 0.28, 6, 1), leafM); const pa = lf.geometry.attributes.position as THREE.BufferAttribute;
    for (let k = 0; k < pa.count; k++) { const xx = pa.getX(k) + 0.65; pa.setXYZ(k, xx, -0.35 * xx * xx, pa.getY(k) * (1 - xx / 1.4)); } lf.geometry.computeVertexNormals(); lf.position.set(0.12, 2.68, 0); lf.rotation.y = a; g.add(lf); }
  return g; };
const makeValet = () => { const g = new THREE.Group(); const pod = mesh(roundedBox(0.6, 1.05, 0.45, 0.05, 2), std({ color: "#3a2210", roughness: 0.5 })); pod.position.y = 0.52; g.add(pod);
  const t = signTex(256, 96, (x, w, h) => { x.fillStyle = "#1a0e08"; x.fillRect(0, 0, w, h); x.strokeStyle = "#e0b050"; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12); x.font = "bold 54px Georgia, serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#ffdc8a"; x.fillText("VALET", w / 2, h / 2 + 3); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.2), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.6 })); sg.position.set(0, 0.8, 0.231); g.add(sg);
  const lamp = mesh(new THREE.SphereGeometry(0.07, 10, 8), std({ color: "#fff0c8", emissive: "#ffc878", emissiveIntensity: 2.2 }), false); lamp.position.set(0.2, 1.15, 0); g.add(lamp);
  const umb = mesh(new THREE.ConeGeometry(0.75, 0.35, 16, 1, true), std({ color: "#b02028", roughness: 0.6, side: THREE.DoubleSide })); umb.position.set(0, 2.2, 0); g.add(umb);
  const pole = mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), std({ color: "#c8a060" })); pole.position.set(0, 1.6, 0); g.add(pole); return g; };
export const makeFronts = () => { const g = new THREE.Group();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 70), new THREE.MeshBasicMaterial({ map: STARS(), fog: false, toneMapped: false })); sky.position.set(10, 24, -40); g.add(sky);
  // the BOARDWALK: warm wooden planks running along the fronts, a railing on the ocean side, lamp posts with warm pools
  const bt = BOARD_T(); bt.repeat.set(30, 5); const board = mesh(new THREE.PlaneGeometry(90, 14), std({ map: bt, roughness: 0.7 }), false); board.rotation.x = -Math.PI / 2; board.position.set(10, 0.0, 6); g.add(board);
  const railM = std({ color: "#7a5432", roughness: 0.6 });
  { const r1 = mesh(new THREE.BoxGeometry(90, 0.1, 0.1), railM, false); r1.position.set(10, 1.0, 12.5); g.add(r1); for (let x = -34; x < 55; x += 2.2) { const p0 = mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), railM, false); p0.position.set(x, 0.5, 12.5); g.add(p0); } }
  const ironM = std({ color: "#2a2420", roughness: 0.5, metalness: 0.3 }), globeM = std({ color: "#fff2d0", emissive: "#ffc878", emissiveIntensity: 2.4 });
  for (const x of [-5.4, 5.2, 16.0, 27.2]) { const p0 = mesh(new THREE.CylinderGeometry(0.07, 0.11, 3.8, 10), ironM); p0.position.set(x, 1.9, 5.5); g.add(p0);
    const gl = mesh(new THREE.SphereGeometry(0.26, 16, 12), globeM, false); gl.position.set(x, 3.95, 5.5); g.add(gl); const h = glow("#ffc070", 2.2, 0.6); h.position.set(x, 3.95, 5.55); g.add(h);
    const lp = pool(3.0, "#ffb060", 0.55); lp.position.set(x, 0.012, 5.5); g.add(lp); }
  const winT = WIN_T(); const winM = new THREE.MeshStandardMaterial({ map: winT, emissive: "#ffffff", emissiveMap: winT, emissiveIntensity: 0.9 });
  const goldM = std({ color: "#e0b050", metalness: 0.4, roughness: 0.35, emissive: "#4a3008" }), colM = std({ color: "#efe4d0", roughness: 0.4 });
  const bulbM = std({ color: "#fff2d0", emissive: "#ffd890", emissiveIntensity: 2.4 });
  const bulbs = (b: THREE.Group, x0: number, x1: number, y0: number, y1: number, z: number, step = 0.4) => { const P: [number, number][] = [];
    for (let x = x0; x <= x1 + 1e-3; x += step) { P.push([x, y0], [x, y1]); } for (let y = y0 + step; y < y1; y += step) { P.push([x0, y], [x1, y]); }
    P.forEach(([x, y]) => { const s0 = mesh(new THREE.SphereGeometry(0.07, 8, 6), bulbM, false); s0.position.set(x, y, z); b.add(s0); }); };
  // three DIFFERENT buildings side by side along the boardwalk
  const X = [0, 10.5, 21.5];
  FRONTS.forEach((F, i) => { const b = new THREE.Group(); b.position.set(X[i], 0, 0); g.add(b);
    const W = [9, 8, 10][i], H = [9, 14, 11][i];
    const wallM = std({ color: F.wall, roughness: 0.8 }); const body = mesh(roundedBox(W, H, 5, 0.1, 2), wallM); body.position.set(0, H / 2, -2.5); b.add(body);
    // building-specific tops: stone cornice + balustrade (Ace), stepped tower (Star), art-deco steps + dome (Palace)
    if (i === 0) { const c = mesh(new THREE.BoxGeometry(W + 0.5, 0.5, 5.4), std({ color: F.trim, metalness: 0.3, roughness: 0.4 }), false); c.position.set(0, H, -2.5); b.add(c);
      for (let x = -W / 2 + 0.4; x < W / 2; x += 0.5) { const bl = mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8), colM, false); bl.position.set(x, H + 0.55, 0.0); b.add(bl); } }
    if (i === 1) { const t2 = mesh(roundedBox(W * 0.6, 3, 3.5, 0.1, 2), wallM); t2.position.set(0, H + 1.5, -2.5); b.add(t2); }
    if (i === 2) { for (let k = 0; k < 3; k++) { const st = mesh(roundedBox(W * (0.8 - k * 0.2), 1.0, 4, 0.08, 2), wallM); st.position.set(0, H + 0.5 + k, -2.5); b.add(st); }
      const dome = mesh(new THREE.SphereGeometry(1.1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std({ color: "#c8a858", metalness: 0.4, roughness: 0.35, emissive: "#3a2a08" })); dome.position.set(0, H + 3, -2.5); b.add(dome); }
    // glowing windows with curtains (rows above the canopy)
    const cols = Math.floor((W - 1.4) / 1.5);
    for (let r = 0; r < Math.floor((H - 5) / 1.8); r++) for (let c = 0; c < cols; c++) { const x = -(cols - 1) * 0.75 + c * 1.5, y = 5.5 + r * 1.8;
      const fr = mesh(new THREE.BoxGeometry(1.05, 1.35, 0.12), std({ color: F.trim, roughness: 0.5 }), false); fr.position.set(x, y, 0.02); b.add(fr);
      const w = new THREE.Mesh(i === 0 ? new THREE.PlaneGeometry(0.85, 1.15) : new THREE.PlaneGeometry(0.85, 1.15), winM); w.position.set(x, y, 0.09); b.add(w); }
    // entrance: columns, framed glowing doors with brass pulls, red carpet
    for (const x of [-2.6, -1.4, 1.4, 2.6]) { const c = mesh(new THREE.CylinderGeometry(0.18, 0.21, 3.0, 20), colM); c.position.set(x, 1.5, 1.8); b.add(c);
      const cap = mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.22, 20), goldM, false); cap.position.set(x, 3.0, 1.8); b.add(cap); }
    for (const x of [-0.6, 0.6]) { const fr = mesh(new THREE.BoxGeometry(1.1, 2.8, 0.1), std({ color: "#3a2210" }), false); fr.position.set(x, 1.4, 0.02); b.add(fr);
      const gl = mesh(new THREE.BoxGeometry(0.9, 2.5, 0.06), std({ color: "#ffe6b0", emissive: "#ffb860", emissiveIntensity: 1.1 }), false); gl.position.set(x, 1.35, 0.08); b.add(gl);
      const pull = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 8), goldM, false); pull.position.set(x > 0 ? x - 0.3 : x + 0.3, 1.3, 0.15); b.add(pull); }
    const carpet = mesh(new THREE.BoxGeometry(2.2, 0.03, 4.5), std({ color: "#9a1a22", roughness: 0.9 }), false); carpet.position.set(0, 0.02, 2.2); b.add(carpet);
    // the entrance CANOPY (no name: bulbs + a glow strip underneath)
    const canopy = mesh(roundedBox(6.6, 0.7, 2.6, 0.08, 2), std({ color: F.canopy, roughness: 0.5 }), false); canopy.position.set(0, 3.45, 1.2); b.add(canopy);
    bulbs(b, -3.2, 3.2, 3.2, 3.7, 2.53); const under = mesh(new THREE.BoxGeometry(6.2, 0.04, 2.2), std({ color: "#fff0c8", emissive: "#ffd080", emissiveIntensity: 1.3 }), false); under.position.set(0, 3.08, 1.2); b.add(under);
    // the MARQUEE sign with the name (shown once) and a full bulb border
    const sw = Math.min(W - 1, 7.2), sh = 1.5, sy = 4.6 + (i === 1 ? 0.2 : 0);
    const nameT = signTex(1024, 214, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, F.canopy); gr.addColorStop(1, "#120806"); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.strokeStyle = F.trim; x.lineWidth = 10; x.strokeRect(18, 18, w - 36, h - 36);
      x.font = `bold ${F.name.length > 12 ? 80 : 118}px 'Alfa Slab One', Georgia, serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.shadowColor = "rgba(255,200,110,1)"; x.shadowBlur = 26; x.fillStyle = "#ffe29a"; x.fillText(F.name, w / 2 + (i === 2 ? 50 : 0), h / 2 + 4);
      if (i === 1) { x.fillStyle = "#ffe29a"; const st = (cx: number) => { x.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 18 : 42; x.lineTo(cx + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } x.fill(); }; st(80); st(w - 80); }
      if (i === 2) { x.fillStyle = "#fff0b0"; x.beginPath(); x.arc(70, h / 2, 40, 0, 7); x.fill(); x.fillStyle = F.canopy; x.beginPath(); x.arc(88, h / 2 - 9, 36, 0, 7); x.fill(); } });
    const signB = mesh(roundedBox(sw + 0.3, sh + 0.3, 0.25, 0.06, 2), std({ color: "#1a0e08" }), false); signB.position.set(0, sy + sh / 2, 0.3); b.add(signB);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshStandardMaterial({ map: nameT, emissive: "#ffffff", emissiveMap: nameT, emissiveIntensity: 1.0 })); sign.position.set(0, sy + sh / 2, 0.44); b.add(sign);
    bulbs(b, -sw / 2 - 0.1, sw / 2 + 0.1, sy - 0.1, sy + sh + 0.1, 0.46, 0.36);
    const halo = glow("#ffc070", sw * 1.3, 0.35); halo.position.set(0, sy + sh / 2, 0.9); b.add(halo);
    // palm planters each side of the entrance + a valet stand (first two buildings)
    for (const x of [-3.6, 3.6]) { const pm = makePalm(); pm.position.set(x, 0, 2.6); b.add(pm); }
    if (i < 2) { const v = makeValet(); v.position.set(4.0, 0, 4.2); v.rotation.y = -0.3; b.add(v); }
    const lp = pool(3.6, "#ffb060", 0.55); lp.position.set(0, 0.013, 2.8); b.add(lp);
  });
  return g;
};

/** a tall casino STOOL (round padded leather seat on a brass-ringed mahogany pedestal); seat top at h */
export const makeStool = (T: CT, h = 0.84) => { const g = new THREE.Group(); const wood = std({ map: T.mahog, color: "#8a5a40", roughness: 0.5 }), lea = std({ map: T.leather, color: "#9a2a2a", roughness: 0.5 });
  const seat = mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.08, 24), lea); seat.position.y = h - 0.04; g.add(seat);
  const back = mesh(roundedBox(0.36, 0.28, 0.05, 0.03, 2), lea); back.position.set(0, h + 0.22, -0.2); g.add(back);
  const post = mesh(new THREE.CylinderGeometry(0.035, 0.05, h - 0.08, 10), wood); post.position.y = (h - 0.08) / 2; g.add(post);
  const ring = mesh(new THREE.TorusGeometry(0.17, 0.014, 6, 24), std({ color: "#d8a848", metalness: 0.4, roughness: 0.35 })); ring.rotation.x = Math.PI / 2; ring.position.y = h * 0.4; g.add(ring);
  const base = mesh(new THREE.CylinderGeometry(0.06, 0.24, 0.05, 20), wood); base.position.y = 0.025; g.add(base); return g; };
