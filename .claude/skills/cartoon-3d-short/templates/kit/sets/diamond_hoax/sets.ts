// The Great Diamond Hoax - the sets. LOOK = Lighthouse / Wishing Well: solid rounded cartoon-3D, soft painted textures,
// warm glow only where real lamps are (night). Every object keeps its own natural colour (no overall tint).
// A. the 1872 San Francisco BANK OFFICE (night interior, glow ON)   B. the remote MESA diamond field (day / night)
import * as THREE from "three";
import { V, rnd, paintTex, blotch, stones, std, mesh, lathe, roundedBox, glow, pool, signTex, makeLamp } from "./paint";
import type { Tex } from "./paint";

// ---------------- extra painted textures for this video
export const loadTex2 = (T: Tex) => {
  T.panel = paintTex(512, 512, 31, (x, r, w, h) => { x.fillStyle = "#5a321c"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const y = r() * h; x.strokeStyle = r() > 0.5 ? `rgba(40,20,10,${0.2 + r() * 0.2})` : `rgba(150,96,56,${0.12 + r() * 0.12})`; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(0, y); for (let k = 1; k <= 16; k++) x.lineTo((k / 16) * w, y + 5 * Math.sin(k * 0.7 + i)); x.stroke(); } });
  T.damask = paintTex(512, 512, 33, (x, r, w, h) => { x.fillStyle = "#2f4a3a"; x.fillRect(0, 0, w, h); blotch(x, r, w, h, 20, () => "rgba(20,36,26,0.25)", 40, 120);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const cx = i * w / 4 + (j % 2) * w / 8 + w / 8, cy = j * h / 4 + h / 8; x.fillStyle = "rgba(200,170,100,0.28)";
      x.beginPath(); x.moveTo(cx, cy - 40); x.bezierCurveTo(cx + 30, cy - 20, cx + 30, cy + 20, cx, cy + 40); x.bezierCurveTo(cx - 30, cy + 20, cx - 30, cy - 20, cx, cy - 40); x.fill();
      x.beginPath(); x.arc(cx, cy, 8, 0, 7); x.fillStyle = "rgba(220,190,120,0.35)"; x.fill(); } });
  T.leather = paintTex(256, 256, 35, (x, r, w, h) => { x.fillStyle = "#2f6a42"; x.fillRect(0, 0, w, h); blotch(x, r, w, h, 40, (r) => r() > 0.5 ? "rgba(20,50,30,0.3)" : "rgba(120,170,120,0.15)", 10, 40); });
  T.rug = paintTex(1024, 1024, 37, (x, r, w, h) => { x.fillStyle = "#8a2a24"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d8a850"; x.lineWidth = 26; x.strokeRect(40, 40, w - 80, h - 80); x.strokeStyle = "#2a3a5a"; x.lineWidth = 40; x.strokeRect(100, 100, w - 200, h - 200);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const cx = 220 + i * 146, cy = 220 + j * 146; x.fillStyle = (i + j) % 2 ? "#d8a850" : "#e8d8b0"; x.beginPath(); x.moveTo(cx, cy - 40); x.lineTo(cx + 40, cy); x.lineTo(cx, cy + 40); x.lineTo(cx - 40, cy); x.closePath(); x.fill();
      x.fillStyle = "#5a1a18"; x.beginPath(); x.arc(cx, cy, 12, 0, 7); x.fill(); } blotch(x, r, w, h, 40, () => "rgba(40,10,8,0.12)", 40, 140); });
  T.iron = paintTex(256, 256, 39, (x, r, w, h) => { x.fillStyle = "#2a332e"; x.fillRect(0, 0, w, h); blotch(x, r, w, h, 40, (r) => r() > 0.5 ? "rgba(10,14,12,0.3)" : "rgba(90,110,100,0.15)", 10, 50); });
  // the mesa: warm red-brown earth with grit, pebbles and small cracks
  T.earth = paintTex(1024, 1024, 41, (x, r, w, h) => { x.fillStyle = "#a8643c"; x.fillRect(0, 0, w, h);
    blotch(x, r, w, h, 90, (r) => r() > 0.5 ? `rgba(196,128,80,${0.25 + r() * 0.2})` : `rgba(120,64,36,${0.2 + r() * 0.2})`, 30, 140);
    for (let i = 0; i < 50; i++) { x.strokeStyle = "rgba(90,44,24,0.45)"; x.lineWidth = 1.5 + r() * 1.5; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 50; py += (r() - 0.5) * 50; x.lineTo(px, py); } x.stroke(); }
    for (let i = 0; i < 4000; i++) { const c = r(); x.fillStyle = c > 0.6 ? "rgba(230,180,130,0.5)" : c > 0.3 ? "rgba(90,48,28,0.5)" : "rgba(160,150,140,0.45)"; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 3.2, 0, 7); x.fill(); } });
  T.earthFar = paintTex(512, 512, 43, (x, r, w, h) => { x.fillStyle = "#b07048"; x.fillRect(0, 0, w, h); blotch(x, r, w, h, 60, (r) => r() > 0.5 ? "rgba(200,140,90,0.3)" : "rgba(130,70,40,0.25)", 20, 90);
    for (let i = 0; i < 300; i++) { x.fillStyle = r() > 0.5 ? "rgba(110,120,80,0.35)" : "rgba(90,50,30,0.3)"; x.beginPath(); x.arc(r() * w, r() * h, 2 + r() * 4, 0, 7); x.fill(); } });
  T.strata = paintTex(512, 1024, 45, (x, r, w, h) => { let y = 0; const cols = ["#b8603a", "#c87a4a", "#a85232", "#d8946a", "#9a4a2e", "#c06a42", "#e0a478"]; while (y < h) { const bh = 30 + r() * 90; x.fillStyle = cols[Math.floor(r() * cols.length)]; x.fillRect(0, y, w, bh); y += bh; }
    blotch(x, r, w, h, 60, (r) => r() > 0.5 ? "rgba(80,36,20,0.2)" : "rgba(240,190,140,0.15)", 20, 90);
    for (let i = 0; i < 40; i++) { x.strokeStyle = "rgba(70,30,16,0.4)"; x.lineWidth = 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (r() - 0.5) * 20; py += 20 + r() * 30; x.lineTo(px, py); } x.stroke(); } });
  T.rock = paintTex(256, 256, 47, (x, r, w, h) => { x.fillStyle = "#9a5a3a"; x.fillRect(0, 0, w, h); blotch(x, r, w, h, 40, (r) => r() > 0.5 ? "rgba(190,120,80,0.35)" : "rgba(70,34,20,0.35)", 8, 40);
    for (let i = 0; i < 20; i++) { x.strokeStyle = "rgba(50,24,14,0.6)"; x.lineWidth = 2; x.beginPath(); let px = r() * w, py = r() * h; x.moveTo(px, py); for (let k = 0; k < 3; k++) { px += (r() - 0.5) * 40; py += (r() - 0.5) * 40; x.lineTo(px, py); } x.stroke(); } });
  T.planks2 = paintTex(1024, 1024, 49, (x, r, w, h) => { const n = 9; for (let i = 0; i < n; i++) { x.fillStyle = ["#6a4026", "#74482c", "#5e3820", "#7a4e30"][Math.floor(r() * 4)]; x.fillRect(0, i * h / n, w, h / n);
      for (let k = 0; k < 16; k++) { const yy = i * h / n + r() * h / n; x.strokeStyle = `rgba(40,20,10,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 2; x.beginPath(); x.moveTo(0, yy); x.bezierCurveTo(w * 0.3, yy + 6, w * 0.6, yy - 6, w, yy + 3); x.stroke(); }
      x.fillStyle = "rgba(30,14,6,0.75)"; x.fillRect(0, i * h / n, w, 5); } });
  void stones;
};

// ---------------- A. THE BANK OFFICE (local: floor y = 0, back wall z = -3, desk at the middle, camera from +z)
export const BANK = { W: 7.4, ZB: -3.2, ZF: 5.2, H: 4.0, DESK: V(0.1, 0, -0.6), DW: 1.6, DD: 0.95, DH: 0.82, DOOR: { x: 1.35, w: 1.1, h: 2.4 } };
/** a row of false-front buildings (local: fronts face +z at z = 0), lit windows, awnings, signs, gas lamps on the boardwalk */
const makeStreet = (T: Tex, lights: THREE.PointLight[], seed: number, signs: string[], depth: number) => {
  const street = new THREE.Group(); const plaster = ["#c8a878", "#b88a60", "#d0b890", "#a87850", "#9a7a5a"];
  const gd = mesh(new THREE.PlaneGeometry(44, depth + 4), std({ map: T.dirt, color: "#a89070" }), false); gd.rotation.x = -Math.PI / 2; gd.position.set(0, -0.01, (depth - 4) / 2); street.add(gd);
  const bw0 = mesh(new THREE.BoxGeometry(44, 0.2, 1.6), std({ map: T.planks2, color: "#d8b898" })); bw0.position.set(0, 0.1, 0.8); street.add(bw0);   // boardwalk
  for (let i = 0; i < 7; i++) { const x = -10.8 + i * 3.6, bw = 3.4, bh = 4.4 + rnd(seed + i) * 1.8; const b = new THREE.Group(); b.position.set(x, 0, -1.5); street.add(b);
    const body = mesh(roundedBox(bw, bh, 3, 0.05), std({ map: T.planks, color: plaster[(i + seed) % 5] })); body.position.y = bh / 2; b.add(body);
    const ff = mesh(roundedBox(bw + 0.1, 1.1, 0.15, 0.04), std({ map: T.planks, color: plaster[(i + seed + 2) % 5] })); ff.position.set(0, bh + 0.5, 1.5); b.add(ff);   // false front
    const sgn = signs[(i + seed) % signs.length]; if (sgn) { const st = signTex(512, 128, (x, w, h) => { x.fillStyle = "#3a2a1e"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d8b060"; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = "#f0dca8"; x.font = "bold 64px 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText(sgn, w / 2, 86); });
      const sm = mesh(new THREE.PlaneGeometry(2.6, 0.65), std({ map: st, emissive: "#ffffff", emissiveMap: st, emissiveIntensity: 0.12 }), false); sm.position.set(0, bh + 0.45, 1.6); b.add(sm); }
    for (const wx of [-0.85, 0.85]) for (const wy of [1.4, 3.3]) { if (wy > bh - 0.6) continue; const lit = rnd(seed * 13 + i * 7 + wx * 3 + wy) > 0.3;
      const wm = mesh(new THREE.PlaneGeometry(0.7, 1.0), std({ color: lit ? "#ffd8a0" : "#3a3440", emissive: lit ? "#ffaa50" : "#000000", emissiveIntensity: lit ? 1.6 : 0 }), false); wm.position.set(wx, wy, 1.56); b.add(wm);
      const wf = mesh(roundedBox(0.84, 1.14, 0.06, 0.02), std({ color: "#3a2a1e" }), false); wf.position.set(wx, wy, 1.5); b.add(wf); }
    const aw = mesh(roundedBox(bw, 0.08, 1.4, 0.03), std({ map: T.planks, color: "#8a6a4a" })); aw.position.set(0, 2.6, 2.2); aw.rotation.x = 0.12; b.add(aw);
    for (const px of [-bw / 2 + 0.1, bw / 2 - 0.1]) { const post = mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), std({ map: T.wood, color: "#8a6a4a" })); post.position.set(px, 1.3, 2.85); b.add(post); } }
  for (const x of [-7, -1.8, 3.6, 9]) { const l = makeLamp(lights, false); l.position.set(x, 0, 2.0); l.scale.setScalar(0.9); street.add(l); }
  return street; };
export const makeBank = (T: Tex) => {
  const g = new THREE.Group(); const lights: THREE.PointLight[] = []; const { W, H, ZB, ZF } = BANK; const D = ZF - ZB, ZC = (ZF + ZB) / 2;
  const wood = std({ map: T.panel, roughness: 0.55 }), darkW = std({ map: T.panel, color: "#a08070", roughness: 0.5 }), brass = std({ color: "#c8963a", metalness: 0.55, roughness: 0.35, emissive: "#3a2208", emissiveIntensity: 0.3 });
  // floor (dark planks) + rug
  const fl = mesh(new THREE.PlaneGeometry(W, D), std({ map: T.planks2, roughness: 0.7 }), false); fl.rotation.x = -Math.PI / 2; fl.position.z = ZC; (T.planks2 as THREE.Texture).repeat.set(2, 2); g.add(fl);
  const rug = mesh(new THREE.PlaneGeometry(3.6, 2.6), std({ map: T.rug, roughness: 0.95 }), false); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.006, -0.3); g.add(rug);
  // walls: dark wood wainscot (raised panels) + green damask wallpaper above, crown moulding, ceiling with beams
  type Hole = { x: number; y: number; w: number; h: number };
  const wall = (w: number, pos: THREE.Vector3, ry: number, holes: Hole[] = [], door?: { x: number; w: number; h: number }) => {
    const wg = new THREE.Group(); wg.position.copy(pos); wg.rotation.y = ry; g.add(wg);
    const sh = new THREE.Shape(); sh.moveTo(-w / 2, 1.2); sh.lineTo(w / 2, 1.2); sh.lineTo(w / 2, H); sh.lineTo(-w / 2, H); sh.closePath();
    for (const h of holes) { const p = new THREE.Path(); p.moveTo(h.x - h.w / 2, h.y - h.h / 2); p.lineTo(h.x - h.w / 2, h.y + h.h / 2); p.lineTo(h.x + h.w / 2, h.y + h.h / 2); p.lineTo(h.x + h.w / 2, h.y - h.h / 2); p.closePath(); sh.holes.push(p); }
    const pg = new THREE.ShapeGeometry(sh); const uv = pg.attributes.uv as THREE.BufferAttribute, pp = pg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 1.1, pp.getY(i) / 1.1);
    wg.add(mesh(pg, std({ map: T.damask, roughness: 0.9 }), false));
    const segs: [number, number][] = door ? [[-w / 2, door.x - door.w / 2 - 0.12], [door.x + door.w / 2 + 0.12, w / 2]] : [[-w / 2, w / 2]];
    for (const [x0, x1] of segs) { const sw = x1 - x0, cx = (x0 + x1) / 2; if (sw < 0.05) continue;
      const wain = mesh(roundedBox(sw, 1.2, 0.08, 0.02), wood, false); wain.position.set(cx, 0.6, 0.02); wg.add(wain);
      for (let x = x0 + 0.5; x < x1 - 0.3; x += 0.9) { const pnl = mesh(roundedBox(0.7, 0.75, 0.04, 0.03), darkW, false); pnl.position.set(x + 0.1, 0.6, 0.07); wg.add(pnl); }
      const rail = mesh(roundedBox(sw, 0.08, 0.12, 0.03), wood, false); rail.position.set(cx, 1.22, 0.05); wg.add(rail);
      const base = mesh(roundedBox(sw, 0.14, 0.1, 0.03), wood, false); base.position.set(cx, 0.07, 0.07); wg.add(base); }
    const crown = mesh(roundedBox(w, 0.18, 0.16, 0.05), wood, false); crown.position.set(0, H - 0.09, 0.06); wg.add(crown);
    return wg; };
  const addWindow = (wg: THREE.Group, WIN: Hole, curtains = true) => { const fr = std({ map: T.panel, color: "#c0a090" }); const wx = WIN.x, wy = WIN.y;
    for (const [x, y, w, h] of [[wx, wy + WIN.h / 2, WIN.w + 0.2, 0.12], [wx, wy - WIN.h / 2, WIN.w + 0.3, 0.14], [wx - WIN.w / 2, wy, 0.12, WIN.h], [wx + WIN.w / 2, wy, 0.12, WIN.h], [wx, wy, 0.06, WIN.h], [wx, wy + 0.2, WIN.w, 0.06]] as [number, number, number, number][]) {
      const m = mesh(roundedBox(w, h, 0.2, 0.025), fr); m.position.set(x, y, 0.02); wg.add(m); }
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(WIN.w, WIN.h), new THREE.MeshStandardMaterial({ color: "#ffffff", transparent: true, opacity: 0.08, roughness: 0.05, depthWrite: false })); glass.position.set(wx, wy, 0.01); wg.add(glass);
    if (curtains) { for (const s of [-1, 1]) { const cg = new THREE.CylinderGeometry(0.22, 0.34, 2.6, 16, 6, true); const p = cg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + 0.12 * Math.sin(a * 7); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k * 0.4); } cg.computeVertexNormals();
        const c = mesh(cg, std({ color: "#7a1e22", roughness: 0.85, side: THREE.DoubleSide })); c.position.set(wx + s * (WIN.w / 2 + 0.22), 2.35, 0.18); wg.add(c); }
      const rod = mesh(new THREE.CylinderGeometry(0.03, 0.03, WIN.w + 1.2, 8), brass); rod.rotation.z = Math.PI / 2; rod.position.set(wx, 3.62, 0.2); wg.add(rod); }
    return glass; };
  const WIN = { x: -0.1, y: 2.2, w: 1.7, h: 1.7 }, DR = BANK.DOOR;
  const back = wall(W, V(0, 0, ZB), 0, [WIN, { x: DR.x, y: DR.h / 2 + 0.6, w: DR.w, h: DR.h + 1.2 }], DR); addWindow(back, WIN);
  const FWIN = { x: 0, y: 2.15, w: 1.8, h: 1.6 }; const front = wall(W, V(0, 0, ZF), Math.PI, [FWIN]); const fglass = addWindow(front, FWIN, false); fglass.visible = false;
  wall(D, V(-W / 2, 0, ZC), Math.PI / 2); wall(D, V(W / 2, 0, ZC), -Math.PI / 2);
  const ceil = mesh(new THREE.PlaneGeometry(W, D), std({ map: T.panel, color: "#806050" }), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, ZC); g.add(ceil);
  for (let x = -W / 2 + 1; x < W / 2; x += 1.6) { const b = mesh(roundedBox(0.22, 0.24, D, 0.04), wood); b.position.set(x, H - 0.12, ZC); g.add(b); }
  // the back DOOR: frame + two glazed oak leaves on hinges (they swing IN when the prospectors burst through)
  const doorL = new THREE.Group(), doorR = new THREE.Group();
  { const fr = std({ map: T.panel, color: "#c0a090" }); for (const [x, y, w, h] of [[DR.x - DR.w / 2 - 0.06, DR.h / 2, 0.14, DR.h + 0.1], [DR.x + DR.w / 2 + 0.06, DR.h / 2, 0.14, DR.h + 0.1], [DR.x, DR.h + 0.06, DR.w + 0.26, 0.14]] as [number, number, number, number][]) { const m = mesh(roundedBox(w, h, 0.24, 0.03), fr); m.position.set(x, y, 0.02); back.add(m); }
    const lw = DR.w / 2 - 0.01; const ow = std({ map: T.panel, color: "#d0a080" });
    for (const [hg, s] of [[doorL, 1], [doorR, -1]] as [THREE.Group, number][]) { hg.position.set(DR.x - s * DR.w / 2, 0, 0.02); back.add(hg);
      const leaf = mesh(roundedBox(lw, DR.h, 0.06, 0.02), ow); leaf.position.set(s * lw / 2, DR.h / 2, 0); hg.add(leaf);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(lw - 0.16, 0.9), new THREE.MeshStandardMaterial({ color: "#ffd8a0", transparent: true, opacity: 0.35, emissive: "#a06a30", emissiveIntensity: 0.4 })); gl.position.set(s * lw / 2, DR.h - 0.65, 0.035); hg.add(gl);
      const knob = mesh(new THREE.SphereGeometry(0.035, 10, 8), brass); knob.position.set(s * (lw - 0.08), 1.05, 0.06); hg.add(knob); }
    const st = signTex(512, 96, (x, w, h) => { x.fillStyle = "#1e1a16"; x.fillRect(0, 0, w, h); x.fillStyle = "#e8c050"; x.font = "bold 56px 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText("PRESIDENT", w / 2, 68); });
    const pl = mesh(new THREE.PlaneGeometry(0.9, 0.17), std({ map: st }), false); pl.position.set(DR.x, DR.h + 0.32, 0.05); back.add(pl); }
  const facadeLights: THREE.PointLight[] = [];
  // the street BEHIND the back wall (seen through the window + the door) and the street in FRONT (the fly-in), with the
  // bank's own front: brick facade, cornice, gold-lettered BANK OF CALIFORNIA board, pilasters
  const streetB = makeStreet(T, lights, 0, ["SALOON", "", "HOTEL", "ASSAYER", "", "GROCER", "BARBER"], 4.3); streetB.position.set(0, 0, ZB - 4.4); g.add(streetB);
  const streetF = makeStreet(T, lights, 3, ["HOTEL", "", "WELLS & CO.", "", "TAILOR", "SALOON", ""], 13.8); streetF.position.set(0, 0, ZF + 14); streetF.rotation.y = Math.PI; g.add(streetF);
  { const fac = new THREE.Group(); fac.position.set(0, 0, ZF + 0.12); g.add(fac);
    const sh = new THREE.Shape(); sh.moveTo(-W / 2 - 0.3, 0); sh.lineTo(W / 2 + 0.3, 0); sh.lineTo(W / 2 + 0.3, H + 1.2); sh.lineTo(-W / 2 - 0.3, H + 1.2); sh.closePath();
    const h = new THREE.Path(); h.moveTo(FWIN.x - FWIN.w / 2, FWIN.y - FWIN.h / 2); h.lineTo(FWIN.x + FWIN.w / 2, FWIN.y - FWIN.h / 2); h.lineTo(FWIN.x + FWIN.w / 2, FWIN.y + FWIN.h / 2); h.lineTo(FWIN.x - FWIN.w / 2, FWIN.y + FWIN.h / 2); h.closePath(); sh.holes.push(h);
    const fg = new THREE.ShapeGeometry(sh); const uv = fg.attributes.uv as THREE.BufferAttribute, pp = fg.attributes.position as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, pp.getX(i) / 2.2, pp.getY(i) / 1.4);
    fac.add(mesh(fg, std({ map: T.brick, roughness: 0.9 }), false));
    const stone = std({ color: "#d8ccb4", roughness: 0.8 });
    for (const x of [-W / 2 - 0.1, -1.6, 1.6, W / 2 + 0.1]) { const pi = mesh(roundedBox(0.4, H + 1.2, 0.2, 0.04), stone); pi.position.set(x, (H + 1.2) / 2, 0.1); fac.add(pi); }
    const corn = mesh(roundedBox(W + 1.0, 0.35, 0.45, 0.06), stone); corn.position.set(0, H + 1.2, 0.2); fac.add(corn);
    const bs = signTex(1024, 160, (x, w, hh) => { x.fillStyle = "#1e1a16"; x.fillRect(0, 0, w, hh); x.strokeStyle = "#d8a840"; x.lineWidth = 10; x.strokeRect(8, 8, w - 16, hh - 16); x.fillStyle = "#f0c860"; x.font = "bold 70px 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText("BANK OF CALIFORNIA", w / 2, 112); });
    const bsm = mesh(new THREE.PlaneGeometry(2.2, 0.36), std({ map: bs, emissive: "#ffffff", emissiveMap: bs, emissiveIntensity: 0.15 }), false); bsm.position.set(0, 3.6, 0.22); fac.add(bsm);
    { const DX = -2.45; const dg = mesh(new THREE.PlaneGeometry(1.2, 2.5), std({ color: "#ffd8a0", emissive: "#ffa850", emissiveIntensity: 1.2 }), false); dg.position.set(DX, 1.45, 0.02); fac.add(dg);
      for (const [x, y, w, h] of [[DX - 0.66, 1.35, 0.14, 2.7], [DX + 0.66, 1.35, 0.14, 2.7], [DX, 2.75, 1.46, 0.16]] as [number, number, number, number][]) { const m = mesh(roundedBox(w, h, 0.18, 0.03), stone); m.position.set(x, y, 0.08); fac.add(m); }
      for (const s2 of [-1, 1]) { const lf = mesh(roundedBox(0.58, 2.4, 0.06, 0.02), std({ map: T.panel, color: "#d0a080" })); lf.position.set(DX + s2 * 0.88, 1.4, 0.3); lf.rotation.y = s2 * 1.2; fac.add(lf); }
      const dgl = glow("#ffb868", 2.4, 0.35); dgl.position.set(DX, 1.5, 0.3); fac.add(dgl); }
    for (const wx of [1.9, 2.9]) { const wm = mesh(new THREE.PlaneGeometry(0.75, 1.3), std({ color: "#ffd8a0", emissive: "#ffaa50", emissiveIntensity: 1.5 }), false); wm.position.set(wx, 2.15, 0.02); fac.add(wm);
      const wf = mesh(roundedBox(0.9, 1.45, 0.08, 0.02), std({ color: "#3a2a1e" }), false); wf.position.set(wx, 2.15, 0.0); fac.add(wf); }
    for (const x of [-2.6, 2.6]) { const L = new THREE.PointLight("#ffb25e", 10, 9, 1.5); L.position.set(x, 3.1, 1.8); fac.add(L); facadeLights.push(L); }
    const sill = mesh(roundedBox(FWIN.w + 0.3, 0.12, 0.3, 0.03), stone); sill.position.set(FWIN.x, FWIN.y - FWIN.h / 2 - 0.06, 0.12); fac.add(sill);
    const walk = mesh(new THREE.BoxGeometry(W + 6, 0.2, 2.2), std({ map: T.planks2, color: "#d8b898" })); walk.position.set(0, 0.1, 1.1); fac.add(walk);
    for (const x of [-2.6, 2.6]) { const l = makeLamp(lights, false); l.position.set(x, 0.2, 1.6); l.scale.setScalar(0.9); fac.add(l); }
    for (const s of [-1, 1]) { const nb = mesh(roundedBox(4.6, 5.6, 6, 0.05), std({ map: T.planks, color: s > 0 ? "#b88a60" : "#c8a878" })); nb.position.set(s * (W / 2 + 2.6), 2.8, -2.9); fac.add(nb);
      for (const wx of [-1, 1]) { const wm = mesh(new THREE.PlaneGeometry(0.8, 1.1), std({ color: "#ffd8a0", emissive: "#ffaa50", emissiveIntensity: 1.5 }), false); wm.position.set(s * (W / 2 + 2.6) + wx, 3.4, 0.11); fac.add(wm); } } }
  // THE DESK: big carved partners' desk, green leather top, pedestals with brass-pulled drawers, carved apron
  const desk = new THREE.Group(); desk.position.copy(BANK.DESK); g.add(desk);
  { const { DW, DD, DH } = BANK; const dw = std({ map: T.panel, color: "#c89878", roughness: 0.5 });
    const top = mesh(roundedBox(DW, 0.07, DD, 0.03), dw); top.position.y = DH - 0.035; desk.add(top);
    const lth = mesh(roundedBox(DW - 0.24, 0.01, DD - 0.22, 0.004), std({ map: T.leather, roughness: 0.7 })); lth.position.y = DH + 0.002; desk.add(lth);
    for (const s of [-1, 1]) { const ped = mesh(roundedBox(0.62, DH - 0.07, DD - 0.06, 0.03), dw); ped.position.set(s * (DW / 2 - 0.34), (DH - 0.07) / 2, 0); desk.add(ped);
      for (let k = 0; k < 3; k++) { const y = 0.14 + k * 0.23; const dr = mesh(roundedBox(0.5, 0.19, 0.03, 0.02), std({ map: T.panel, color: "#d8a888" })); dr.position.set(s * (DW / 2 - 0.34), y, DD / 2 - 0.02); desk.add(dr);
        const pull = mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 12, Math.PI), brass); pull.position.set(s * (DW / 2 - 0.34), y - 0.01, DD / 2 + 0.005); pull.rotation.z = Math.PI; desk.add(pull); } }
    const apron = mesh(roundedBox(DW - 1.3, 0.16, 0.04, 0.02), std({ map: T.panel, color: "#d8a888" })); apron.position.set(0, DH - 0.15, DD / 2 - 0.02); desk.add(apron);
    for (let i = 0; i < 5; i++) { const ro = mesh(new THREE.SphereGeometry(0.025, 8, 6), brass); ro.position.set(-0.28 + i * 0.14, DH - 0.15, DD / 2 + 0.005); desk.add(ro); } }
  // desk props: BANKER'S LAMP (brass + green glass shade, warm pool), ledgers, inkwell + quill, gold scale, papers
  const lampP = V(-0.5, BANK.DH, -0.26); const lampG = new THREE.Group(); lampG.position.copy(lampP); desk.add(lampG);
  { lampG.add(mesh(lathe([[0, 0], [0.11, 0], [0.11, 0.02], [0.04, 0.04], [0.02, 0.06], [0, 0.06]], 20), brass));
    const st = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 8), brass); st.position.y = 0.22; lampG.add(st);
    const shg = new THREE.CylinderGeometry(0.085, 0.085, 0.34, 24, 1, true, -Math.PI / 2, Math.PI); shg.rotateX(-Math.PI / 2); shg.rotateY(Math.PI / 2);
    const sh = mesh(shg, std({ color: "#2e7a4a", emissive: "#1e5a32", emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.25 })); sh.position.y = 0.4; lampG.add(sh);
    for (const s2 of [-1, 1]) { const cap = mesh(new THREE.CircleGeometry(0.085, 20, 0, Math.PI), std({ color: "#2e7a4a", side: THREE.DoubleSide })); cap.rotation.y = Math.PI / 2; cap.position.set(s2 * 0.17, 0.4, 0); lampG.add(cap); }
    const rim = mesh(new THREE.TorusGeometry(0.085, 0.006, 6, 20, Math.PI), brass); rim.rotation.y = Math.PI / 2; rim.position.set(0.17, 0.4, 0); lampG.add(rim);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), new THREE.MeshStandardMaterial({ color: "#fff0c8", emissive: "#ffc060", emissiveIntensity: 3 })); bulb.position.y = 0.36; bulb.scale.set(2.2, 0.7, 0.7); lampG.add(bulb);
    const gl = glow("#ffc070", 0.7, 0.5); gl.position.y = 0.33; lampG.add(gl); }
  const lampL = new THREE.PointLight("#ffbe70", 7, 6, 1.4); lampL.position.copy(lampP).add(V(0, 0.32, 0.1)); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -0.002; desk.add(lampL); lights.push(lampL);
  { const lp = pool(1.4, "#ffb060", 0.45); lp.position.copy(lampP).add(V(0.3, 0.008, 0.1)); desk.add(lp); }
  { const bookC = ["#6a2a22", "#2a3e5a", "#3e5a2e", "#5a3a22"]; for (let i = 0; i < 3; i++) { const b = mesh(roundedBox(0.34, 0.06, 0.26, 0.012), std({ color: bookC[i], roughness: 0.7 })); b.position.set(0.66, BANK.DH + 0.03 + i * 0.062, -0.22); b.rotation.y = 0.1 * (i - 1); desk.add(b);
      const pg = mesh(roundedBox(0.32, 0.045, 0.24, 0.005), std({ color: "#efe4c8" })); pg.position.copy(b.position).add(V(0.01, 0, 0)); pg.rotation.y = b.rotation.y; desk.add(pg); }
    const ink = mesh(lathe([[0, 0], [0.05, 0], [0.055, 0.03], [0.03, 0.06], [0.018, 0.075], [0, 0.075]], 16), std({ color: "#1a2a3a", roughness: 0.15 })); ink.position.set(0.32, BANK.DH, -0.3); desk.add(ink);
    const quill = mesh(new THREE.ConeGeometry(0.02, 0.28, 6), std({ color: "#f2ecde" })); quill.position.set(0.34, BANK.DH + 0.18, -0.3); quill.rotation.z = -0.35; desk.add(quill);
    // the gold balance scale
    const sc = new THREE.Group(); sc.position.set(-0.08, BANK.DH, -0.36); desk.add(sc); sc.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.025, 16), brass)); const pole = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), brass); pole.position.y = 0.15; sc.add(pole);
    const beam = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 6), brass); beam.rotation.z = Math.PI / 2; beam.position.y = 0.3; sc.add(beam);
    for (const s of [-1, 1]) { const pan = mesh(new THREE.SphereGeometry(0.06, 14, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), brass); pan.position.set(s * 0.15, 0.17, 0); sc.add(pan); const ch = mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.13, 4), brass); ch.position.set(s * 0.15, 0.235, 0); sc.add(ch); }
    for (let i = 0; i < 3; i++) { const pp = mesh(new THREE.PlaneGeometry(0.21, 0.28), std({ color: "#f2e8d0", side: THREE.DoubleSide })); pp.rotation.x = -Math.PI / 2; pp.rotation.z = 0.3 * i - 0.2; pp.position.set(-0.15 + i * 0.07, BANK.DH + 0.006 + i * 0.001, 0.12); desk.add(pp); } }
  // THE SAFE: giant iron safe, gold trim + painted scrollwork, dial, spoked handle (back right)
  const safe = new THREE.Group(); safe.position.set(2.75, 0, ZB + 0.85); safe.rotation.y = -0.5; g.add(safe);
  const safeDoor = new THREE.Group();
  { const gold = std({ color: "#d8a840", metalness: 0.5, roughness: 0.35, emissive: "#6a4410", emissiveIntensity: 0.45 }); const ir = std({ map: T.iron, metalness: 0.3, roughness: 0.55 });
    for (const [w, h, d, x, y, z] of [[1.3, 1.9, 0.12, 0, 1.05, -0.44], [0.12, 1.9, 1.0, -0.59, 1.05, 0], [0.12, 1.9, 1.0, 0.59, 1.05, 0], [1.3, 0.14, 1.0, 0, 1.93, 0], [1.3, 0.14, 1.0, 0, 0.17, 0]] as [number, number, number, number, number, number][]) { const pn = mesh(roundedBox(w, h, d, 0.04), ir); pn.position.set(x, y, z); safe.add(pn); }
    const lining = mesh(new THREE.PlaneGeometry(1.06, 1.62), std({ color: "#6a2a24", roughness: 0.9 }), false); lining.position.set(0, 1.05, -0.37); safe.add(lining); const plinth = mesh(roundedBox(1.4, 0.12, 1.1, 0.04), ir); plinth.position.y = 0.06; safe.add(plinth);
    for (const x of [-0.55, 0.55]) { const ft = mesh(new THREE.SphereGeometry(0.07, 10, 8), gold); ft.position.set(x, 0.05, 0.45); safe.add(ft); }
    safeDoor.position.set(-0.55, 1.05, 0.5); safe.add(safeDoor);
    const dr = mesh(roundedBox(1.1, 1.7, 0.08, 0.05), ir); dr.position.set(0.55, 0, 0.04); safeDoor.add(dr);
    const scroll = signTex(512, 768, (x, w, h) => { x.fillStyle = "#2a332e"; x.fillRect(0, 0, w, h); x.strokeStyle = "#d8a840"; x.lineWidth = 10; x.strokeRect(30, 30, w - 60, h - 60); x.lineWidth = 4; x.strokeRect(54, 54, w - 108, h - 108);
      x.fillStyle = "#3e5a4a"; x.fillRect(80, 80, w - 160, 150); x.fillStyle = "#e8c050"; x.font = "bold 64px 'DejaVu Serif', serif"; x.textAlign = "center"; x.fillText("BANK OF", w / 2, 145); x.fillText("CALIFORNIA", w / 2, 210);
      for (const [cx, cy] of [[90, 300], [w - 90, 300], [90, h - 90], [w - 90, h - 90]]) { x.strokeStyle = "#d8a840"; x.lineWidth = 5; x.beginPath(); for (let k = 0; k < 40; k++) { const a = k * 0.4, r = 4 + k * 0.8; k ? x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : x.moveTo(cx, cy); } x.stroke(); } });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.55), std({ map: scroll, roughness: 0.5, emissive: "#ffffff", emissiveMap: scroll, emissiveIntensity: 0.08 })); face.position.set(0.55, 0, 0.082); safeDoor.add(face);
    const dial = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.04, 28), gold); dial.rotation.x = Math.PI / 2; dial.position.set(0.55, 0.12, 0.11); safeDoor.add(dial);
    const knob = mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 16), ir); knob.rotation.x = Math.PI / 2; knob.position.set(0.55, 0.12, 0.14); safeDoor.add(knob);
    const hub = mesh(new THREE.SphereGeometry(0.04, 10, 8), gold); hub.position.set(0.55, -0.32, 0.13); safeDoor.add(hub);
    for (let i = 0; i < 4; i++) { const sp = mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.36, 6), gold); sp.position.copy(hub.position); sp.rotation.z = i * Math.PI / 4 + 0.3; safeDoor.add(sp); const bb = mesh(new THREE.SphereGeometry(0.025, 8, 6), gold); bb.position.copy(hub.position).add(V(Math.cos(i * Math.PI / 4 + 0.3 + Math.PI / 2) * 0.18, Math.sin(i * Math.PI / 4 + 0.3 + Math.PI / 2) * 0.18, 0)); safeDoor.add(bb); }
    for (const y of [-0.6, 0.6]) { const hg = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 10), gold); hg.position.set(0, y, 0.05); safeDoor.add(hg); }
    // inside: shelves of gold coin stacks + banknote bundles (seen when it swings open)
    
    // inside: two shelves of glowing gold coin stacks and banknote bundles + a warm glow that shows when it swings open
    const note = signTex(256, 128, (x, w, h) => { x.fillStyle = "#cfe0b8"; x.fillRect(0, 0, w, h); x.strokeStyle = "#4a7a4a"; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); x.fillStyle = "#3a6a3a"; x.font = "bold 60px serif"; x.textAlign = "center"; x.fillText("$100", w / 2, 84); x.fillStyle = "#e8d8a0"; x.fillRect(w / 2 - 20, 0, 40, h); });
    for (const y of [0.55, 1.15]) { const sh = mesh(roundedBox(1.0, 0.04, 0.8, 0.01), std({ color: "#4a3a2a" })); sh.position.set(0, y, 0.05); safe.add(sh);
      for (let i = 0; i < 4; i++) { const bn = mesh(roundedBox(0.2, 0.08, 0.1, 0.01), std({ map: note, emissive: "#ffffff", emissiveMap: note, emissiveIntensity: 0.15 })); bn.position.set(-0.36 + i * 0.24, y + 0.06, 0.15); safe.add(bn); }
      for (let i = 0; i < 5; i++) { const cs = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12 + 0.06 * rnd(i + y * 10), 18), std({ color: "#e8b440", metalness: 0.45, roughness: 0.3, emissive: "#8a5a10", emissiveIntensity: 0.7 })); cs.position.set(-0.36 + i * 0.18, y + 0.1, -0.12); safe.add(cs); } }
    const sg = glow("#ffc060", 1.6, 0.45); sg.position.set(0, 1.0, 0.3); safe.add(sg); safe.userData.glow = sg; const sl = new THREE.PointLight("#ffc060", 0, 3.0, 1.2); sl.position.set(0, 1.0, 0.65); safe.add(sl); safe.userData.light = sl; }
  // bookcase (back left), wall clock, framed painting, coat rack, potted fern, brass spittoon, side chair, gas wall sconces
  { const bc = new THREE.Group(); bc.position.set(-2.4, 0, ZB + 0.3); g.add(bc); const dw = std({ map: T.panel, color: "#b08868" });
    const sides = mesh(roundedBox(1.5, 2.6, 0.45, 0.03), dw); sides.position.y = 1.3; bc.add(sides);
    const bookC = ["#7a2a22", "#2a4a6a", "#4a6a2e", "#8a6a2a", "#5a2e4a", "#2e2a26", "#9a4a2a"];
    for (let s2 = 0; s2 < 5; s2++) { const y = 0.25 + s2 * 0.48; const sh = mesh(roundedBox(1.36, 0.04, 0.4, 0.01), dw); sh.position.set(0, y, 0.04); bc.add(sh);
      let x = -0.62; let i = 0; while (x < 0.6) { const bw = 0.05 + rnd(s2 * 30 + i) * 0.05, bh = 0.26 + rnd(s2 * 40 + i) * 0.12; const b = mesh(roundedBox(bw, bh, 0.3, 0.008), std({ color: bookC[Math.floor(rnd(s2 * 50 + i) * 7)], roughness: 0.75 }), false); b.position.set(x + bw / 2, y + 0.02 + bh / 2, 0.06); if (rnd(i + s2) > 0.85) b.rotation.z = 0.2; bc.add(b); x += bw + 0.008; i++; } } }
  { const ck = new THREE.Group(); ck.position.set(-1.6, 3.15, ZB + 0.06); g.add(ck); ck.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 32).rotateX(Math.PI / 2), std({ map: T.panel, color: "#c89070" })));
    const cf = signTex(256, 256, (x) => { x.fillStyle = "#f2e6c8"; x.beginPath(); x.arc(128, 128, 120, 0, 7); x.fill(); x.fillStyle = "#2a2018"; x.font = "bold 30px serif"; x.textAlign = "center"; ["XII", "III", "VI", "IX"].forEach((n, i) => { const a = i * Math.PI / 2 - Math.PI / 2; x.fillText(n, 128 + Math.cos(a) * 90, 138 + Math.sin(a) * 90); });
      x.strokeStyle = "#2a2018"; x.lineWidth = 8; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + 50, 128 - 30); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 - 10, 128 - 85); x.stroke(); });
    const fc = new THREE.Mesh(new THREE.CircleGeometry(0.25, 32), std({ map: cf })); fc.position.z = 0.045; ck.add(fc); }
  { const pt = signTex(512, 360, (x, w, h) => { const sk = x.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, "#6a8ab8"); sk.addColorStop(0.6, "#e8c090"); x.fillStyle = sk; x.fillRect(0, 0, w, h); x.fillStyle = "#a85a3a"; x.beginPath(); x.moveTo(0, h); x.lineTo(60, 200); x.lineTo(200, 190); x.lineTo(240, h); x.fill(); x.fillStyle = "#c87a4a"; x.beginPath(); x.moveTo(200, h); x.lineTo(300, 230); x.lineTo(470, 220); x.lineTo(w, h); x.fill(); x.fillStyle = "#6a7a4a"; x.fillRect(0, h - 40, w, 40); });
    const pic = new THREE.Group(); pic.position.set(-W / 2 + 0.06, 2.5, 0.6); pic.rotation.y = Math.PI / 2; g.add(pic); pic.add(mesh(roundedBox(1.3, 0.95, 0.06, 0.03), brass)); const cv = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.8), std({ map: pt })); cv.position.z = 0.035; pic.add(cv); }
  { const cr = new THREE.Group(); cr.position.set(-3.1, 0, 1.2); g.add(cr); const dw = std({ color: "#4a2a18" }); const p = mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.9, 8), dw); p.position.y = 0.95; cr.add(p);
    for (let i = 0; i < 3; i++) { const l = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), dw); l.position.set(Math.cos(i * 2.1) * 0.15, 0.15, Math.sin(i * 2.1) * 0.15); l.rotation.set(Math.sin(i * 2.1) * 0.6, 0, -Math.cos(i * 2.1) * 0.6); cr.add(l); }
    const hat = mesh(lathe([[0, 0.12], [0.1, 0.12], [0.11, 0.02], [0.18, 0.01], [0.18, 0], [0, 0]], 20), std({ color: "#1e1c20" })); hat.position.set(0.12, 1.75, 0); hat.rotation.z = 0.3; cr.add(hat); }
  { const fern = new THREE.Group(); fern.position.set(3.1, 0, 1.9); g.add(fern); fern.add(mesh(lathe([[0, 0], [0.2, 0], [0.24, 0.4], [0.26, 0.45], [0, 0.45]], 20), std({ color: "#b8603a" })));
    for (let i = 0; i < 14; i++) { const a = i * 2.4; const lf = mesh(new THREE.SphereGeometry(0.1, 8, 6), std({ color: i % 2 ? "#3e7a3a" : "#4a8a42" })); lf.scale.set(0.5, 0.3, 2.6); lf.position.set(Math.cos(a) * 0.22, 0.6 + rnd(i) * 0.2, Math.sin(a) * 0.22); lf.rotation.y = -a; lf.rotation.x = 0.5; fern.add(lf); } }
  { const sp = mesh(lathe([[0, 0], [0.13, 0], [0.16, 0.08], [0.1, 0.16], [0.14, 0.2], [0.11, 0.21]], 20), brass); sp.position.set(-1.6, 0, 0.5); g.add(sp); }
  // brass GAS CHANDELIER over the desk: four glowing frosted globes (warm fill for the whole room)
  { const ch = new THREE.Group(); ch.position.set(0.1, BANK.H - 0.05, -0.2); g.add(ch); const rod = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.8, 8), brass); rod.position.y = -0.4; ch.add(rod);
    const hub = mesh(lathe([[0, 0], [0.1, 0.02], [0.12, 0.1], [0.05, 0.2], [0, 0.22]], 16), brass); hub.position.y = -0.95; ch.add(hub);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; const arm = mesh(new THREE.TorusGeometry(0.22, 0.012, 6, 16, Math.PI / 2), brass); arm.position.set(Math.cos(a) * 0.22, -0.85, Math.sin(a) * 0.22); arm.rotation.y = -a; ch.add(arm);
      const gb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), new THREE.MeshStandardMaterial({ color: "#ffe8c0", emissive: "#ffa850", emissiveIntensity: 1.25, roughness: 0.35 })); gb.scale.set(1, 1.15, 1); gb.position.set(Math.cos(a) * 0.44, -0.78, Math.sin(a) * 0.44); ch.add(gb);
      const cup = mesh(lathe([[0.02, 0], [0.045, 0.01], [0.05, 0.04], [0.035, 0.05]], 16), brass); cup.position.set(Math.cos(a) * 0.44, -0.88, Math.sin(a) * 0.44); ch.add(cup);
      const gl = glow("#ffb868", 0.75, 0.45); gl.position.copy(gb.position); ch.add(gl); }
    const L = new THREE.PointLight("#ffb868", 9, 9, 1.4); L.position.y = -1.0; ch.add(L); lights.push(L); }
  const sconces: THREE.Group[] = [];
  for (const [x, z, ry] of [[-W / 2 + 0.05, -1.2, Math.PI / 2], [W / 2 - 0.05, 0.6, -Math.PI / 2], [-W / 2 + 0.05, 2.6, Math.PI / 2], [W / 2 - 0.05, 2.6, -Math.PI / 2], [2.35, ZB + 0.05, 0]] as [number, number, number][]) {
    // brass gas wall SCONCE: back plate, curled arm, a tulip of warm amber glass, soft amber glow
    const sc = new THREE.Group(); sc.position.set(x, 2.5, z); sc.rotation.y = ry; g.add(sc);
    const plate = mesh(lathe([[0, 0], [0.07, 0], [0.06, 0.02], [0, 0.03]], 16), brass); plate.rotation.x = Math.PI / 2; plate.position.y = -0.05; sc.add(plate);
    const arm = mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 12, Math.PI / 2), brass); arm.rotation.y = Math.PI / 2; arm.position.set(0, 0.05, 0.02); sc.add(arm);
    const cup = mesh(lathe([[0.015, 0], [0.035, 0.01], [0.04, 0.035]], 12), brass); cup.position.set(0, -0.06, 0.12); sc.add(cup);
    const gb = new THREE.Mesh(lathe([[0.03, 0], [0.06, 0.04], [0.075, 0.1], [0.07, 0.15], [0.06, 0.17]], 16), new THREE.MeshStandardMaterial({ color: "#ffcf80", emissive: "#e8902a", emissiveIntensity: 1.1, roughness: 0.35, side: THREE.DoubleSide })); gb.position.set(0, -0.03, 0.12); sc.add(gb);
    const gl = glow("#ffb050", 0.6, 0.4); gl.position.set(0, 0.06, 0.14); sc.add(gl); const L = new THREE.PointLight("#ffb060", 2.4, 4.5, 1.6); L.position.set(0, 0.1, 0.3); sc.add(L); lights.push(L); sconces.push(sc); }
  return { g, lights, lampG, lampL, safe, safeDoor, desk, doorL, doorR, front, fglass, facadeLights };
};

// ---------------- B. THE MESA (local: dig site at the origin; mesas + buttes on the horizon; a creek)
export const groundY = (x: number, z: number) => 0.18 * Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.17) + 0.12 * Math.sin(x * 0.53 + z * 0.37) * (Math.min(1, Math.hypot(x, z) / 6)) + (Math.hypot(x, z) > 30 ? (Math.hypot(x, z) - 30) * 0.02 : 0);
export const makeMesa = (T: Tex) => {
  const g = new THREE.Group();
  const gg = new THREE.PlaneGeometry(260, 260, 200, 200); gg.rotateX(-Math.PI / 2); const p = gg.attributes.position as THREE.BufferAttribute; const uv = gg.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, groundY(x, z)); uv.setXY(i, x / 3.2, z / 3.2); } gg.computeVertexNormals();
  const ground = mesh(gg, std({ map: T.earth, roughness: 1 }), false); (T.earth as THREE.Texture).wrapS = (T.earth as THREE.Texture).wrapT = THREE.RepeatWrapping; g.add(ground);
  // the creek: a winding strip of water behind the dig site
  { const pts: THREE.Vector3[] = []; for (let i = 0; i <= 40; i++) { const z = -60 + i * 3; pts.push(V(9 + 3 * Math.sin(z * 0.08), 0, z)); }
    const shape: number[] = []; const idx: number[] = []; pts.forEach((q, i) => { const w = 1.1 + 0.3 * Math.sin(i); shape.push(q.x - w, groundY(q.x - w, q.z) + 0.03, q.z, q.x + w, groundY(q.x + w, q.z) + 0.03, q.z); if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(shape, 3)); cg.setIndex(idx); cg.computeVertexNormals();
    const water = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ color: "#4a7a9a", roughness: 0.15, metalness: 0.1, transparent: true, opacity: 0.88, polygonOffset: true, polygonOffsetFactor: -2 })); g.add(water);
    for (let i = 0; i < 40; i++) { const q = pts[i]; for (const s of [-1, 1]) { const r = mesh(new THREE.IcosahedronGeometry(0.15 + rnd(i * 3 + s) * 0.2, 0), std({ map: T.rock, color: "#c0a090" })); r.position.set(q.x + s * (1.3 + rnd(i) * 0.3), groundY(q.x, q.z) + 0.05, q.z + rnd(i * 5) * 2); g.add(r); } } }
  // distant mesas + buttes: flat-topped, layered red rock, cliff faces with talus slopes
  const butte = (x: number, z: number, rx: number, rz: number, h: number, seed: number) => { const b = new THREE.Group(); b.position.set(x, groundY(x, z) - 0.5, z); g.add(b);
    const tier = (sx: number, sz: number, hh: number, y0: number, sd: number, taper: number) => {
      const n = 40; const sh = new THREE.Shape(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; const k = 1 + 0.14 * Math.sin(a * 3 + sd) + 0.08 * Math.sin(a * 7 + sd * 2) + 0.05 * Math.sin(a * 13 + sd * 3); i ? sh.lineTo(Math.cos(a) * sx * k, Math.sin(a) * sz * k) : sh.moveTo(Math.cos(a) * sx * k, Math.sin(a) * sz * k); }
      const eg = new THREE.ExtrudeGeometry(sh, { depth: hh, steps: 4, bevelEnabled: true, bevelThickness: hh * 0.06, bevelSize: Math.min(sx, sz) * 0.06, bevelSegments: 3, curveSegments: 4 }); eg.rotateX(-Math.PI / 2);
      const ep = eg.attributes.position as THREE.BufferAttribute, euv = eg.attributes.uv as THREE.BufferAttribute;
      for (let i = 0; i < ep.count; i++) { const px = ep.getX(i), py = ep.getY(i), pz = ep.getZ(i); const k = 1 - taper * Math.max(0, py / hh) + 0.03 * Math.sin(py * 0.9 + px * 0.2); ep.setX(i, px * k); ep.setZ(i, pz * k);
        euv.setXY(i, (Math.atan2(pz, px) + Math.PI) / (Math.PI * 2) * Math.round(2 + sx / 12), (py + y0) / (h * 1.3)); }
      eg.computeVertexNormals(); const m = mesh(eg, std({ map: T.strata, roughness: 0.95 }), false); m.position.y = y0; b.add(m); };
    tier(rx, rz, h * 0.62, 0, seed, 0.12); tier(rx * 0.72, rz * 0.7, h * 0.4, h * 0.6, seed + 4, 0.18);
    const tal = mesh(new THREE.CylinderGeometry(Math.max(rx, rz) * 1.0, Math.max(rx, rz) * 1.45, h * 0.3, 32, 1), std({ map: T.earthFar, color: "#e0a888" }), false); tal.scale.set(1, 1, rz / rx); tal.position.y = h * 0.14; b.add(tal);
    return b; };
  butte(-70, -170, 34, 16, 20, 1); butte(-10, -200, 22, 12, 26, 2); butte(45, -180, 40, 18, 16, 3); butte(110, -130, 16, 10, 22, 4); butte(-130, -110, 24, 16, 14, 5); butte(20, -120, 7, 5, 10, 6); butte(-60, 170, 40, 20, 20, 7); butte(150, 40, 30, 16, 16, 8); butte(-170, 30, 26, 14, 18, 9);
  // sagebrush clumps (silvery grey-green), rocks, a few dry grass tufts
  const sage = (x: number, z: number, s: number, seed: number) => { const c = new THREE.Group(); c.position.set(x, groundY(x, z), z); g.add(c); const cols = ["#8a9a72", "#7a8c66", "#9aa882", "#6e8060"];
    for (let i = 0; i < 7; i++) { const a = rnd(seed + i) * 6.28, r = rnd(seed + i * 3) * 0.3 * s; const b = mesh(new THREE.IcosahedronGeometry((0.22 + rnd(seed + i * 5) * 0.12) * s, 1), std({ color: cols[i % 4], roughness: 1 })); b.position.set(Math.cos(a) * r, (0.22 + rnd(seed + i * 7) * 0.15) * s, Math.sin(a) * r); b.scale.set(1, 0.8, 1); c.add(b); }
    for (let i = 0; i < 4; i++) { const st = mesh(new THREE.CylinderGeometry(0.01 * s, 0.02 * s, 0.25 * s, 4), std({ color: "#5a4a3a" })); st.position.set((rnd(seed + i) - 0.5) * 0.2 * s, 0.1 * s, (rnd(seed + i * 2) - 0.5) * 0.2 * s); st.rotation.z = (rnd(seed + i * 9) - 0.5); c.add(st); } return c; };
  const rock = (x: number, z: number, s: number, seed: number) => { const geo = new THREE.IcosahedronGeometry(s, 1); const rp = geo.attributes.position as THREE.BufferAttribute; for (let i = 0; i < rp.count; i++) { const k = 0.8 + 0.35 * rnd(seed * 17 + i); rp.setXYZ(i, rp.getX(i) * k, rp.getY(i) * k * 0.7, rp.getZ(i) * k); } geo.computeVertexNormals();
    const r = mesh(geo, std({ map: T.rock, roughness: 0.95, flatShading: true })); r.position.set(x, groundY(x, z) + s * 0.25, z); r.rotation.y = rnd(seed) * 6; g.add(r); return r; };
  for (let i = 0; i < 140; i++) { const a = rnd(i * 3) * 6.28, r = 3.4 + rnd(i * 7) * 45; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x - 9) < 2.5) continue; sage(x, z, 0.7 + rnd(i) * 0.9, i * 11); }
  for (let i = 0; i < 60; i++) { const a = rnd(i * 5 + 1) * 6.28, r = 3 + rnd(i * 9) * 40; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x - 9) < 2.5) continue; rock(x, z, 0.2 + rnd(i * 2) * 0.6, i); }
  const bigRock = rock(-1.9, -1.6, 0.75, 99); const lanternRock = rock(0.15, -0.45, 0.32, 77);
  // the anthill: a little cone of fine red dirt with a hole on top
  const ant = new THREE.Group(); ant.position.set(-0.28, groundY(-0.28, 0.8), 0.8); g.add(ant);
  { ant.add(mesh(lathe([[0, 0.24], [0.06, 0.23], [0.12, 0.19], [0.26, 0.09], [0.4, 0.015], [0.45, 0]], 28), std({ map: T.earth, color: "#ffe0c8" }), false)); const hole = new THREE.Mesh(new THREE.CircleGeometry(0.03, 12), std({ color: "#2a140a" })); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.243; ant.add(hole); }
  // dug holes with dirt mounds (where the expert has been digging)
  const hole = (x: number, z: number, r: number) => { const y = groundY(x, z); const h = new THREE.Mesh(new THREE.CircleGeometry(r, 24), std({ map: T.earth, color: "#7a5040", roughness: 1 })); h.rotation.x = -Math.PI / 2; h.position.set(x, y + 0.012, z); g.add(h);
    const m = mesh(lathe([[r * 0.95, 0.01], [r * 1.15, 0.05], [r * 1.5, 0.06], [r * 1.9, 0.025], [r * 2.2, 0]], 24), std({ map: T.earth, color: "#f0d8c8" }), false); m.position.set(x, y, z); g.add(m); return h; };
  hole(0.45, 0.35, 0.28); hole(-1.4, 0.2, 0.22); hole(1.2, 1.3, 0.2);
  return { g, ground, ant, bigRock, lanternRock };
};
