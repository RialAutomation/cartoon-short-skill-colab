// Ep. 2, more places and props: the CLASSROOM (third grade: copied homework; high school: his 4 in history), the PIZZA
// box with one slice left, the 18th PARTY decorations (for the kitchen at night), the SCOOTER (his, mint green), the
// DESK + exam CALENDAR in your room, the SUITCASE, the WALL CLOCK. Rounded solid shapes, natural tones, no scenery ink.
import * as THREE from "three";
import { Models, V, std, rbox, at, put, plaster } from "../sets";
import { ctex } from "../common/paint";

const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => ctex(key, w, h, draw);
const shadowAll = (o: THREE.Object3D) => o.traverse((m) => { const me = m as THREE.Mesh; if (me.isMesh) { me.castShadow = true; me.receiveShadow = true; } });

// ------------------------------------------------------------------ CLASSROOM ----------
/** centred at (CLX, 0, 0): chalkboard on the back wall z = 0, big windows on the left wall (daylight), double desks in rows */
export const CLX = 150;
export type Classroom = { root: THREE.Group; desk: THREE.Vector3; deskTop: number; seatL: THREE.Vector3; seatR: THREE.Vector3; board: THREE.Vector3 };
const lino = () => tex("ls2_lino", 512, 512, (g, r) => { g.fillStyle = "#cdbf9e"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 196 + r() * 14; g.fillStyle = `rgb(${v},${v - 12},${v - 40})`; g.fillRect(i * 128 + 3, j * 128 + 3, 122, 122); }
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(120,100,70,${0.05 + r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 3, 3); } });
const chalk = (big: boolean) => tex("ls2_chalk" + big, 1024, 512, (g, r) => {
  g.fillStyle = "#2f4a3c"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(230,240,230,${0.03 + r() * 0.04})`; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 60 + r() * 120, 12 + r() * 20, r(), 0, 7); g.fill(); }
  g.fillStyle = "rgba(244,246,238,0.92)"; g.textAlign = "left";
  if (!big) { g.font = "bold 64px DejaVu Sans"; g.fillText("Classe 3ª B", 60, 110); g.font = "48px DejaVu Sans"; g.fillText("Compiti:  pag. 42  es. 1 - 2 - 3", 60, 220); g.fillText("7 + 5 = 12      9 x 3 = 27", 60, 320);
    g.strokeStyle = "rgba(244,246,238,0.9)"; g.lineWidth = 6; g.beginPath(); g.arc(860, 300, 70, 0, 7); g.stroke(); g.beginPath(); g.arc(838, 285, 8, 0, 7); g.arc(882, 285, 8, 0, 7); g.fill(); g.beginPath(); g.arc(860, 305, 36, 0.2, Math.PI - 0.2); g.stroke(); }
  else { g.font = "bold 64px DejaVu Sans"; g.fillText("STORIA - verifica", 60, 110); g.font = "46px DejaVu Sans"; g.fillText("1. Il Risorgimento", 60, 210); g.fillText("2. L'unità d'Italia (1861)", 60, 290); g.fillText("3. Garibaldi e i Mille", 60, 370); }
});
const mapItaly = () => tex("ls2_map", 512, 640, (g) => {
  g.fillStyle = "#cfe4ee"; g.fillRect(0, 0, 512, 640); g.fillStyle = "#e8dcb0";
  g.beginPath(); const P = [[180, 60], [330, 40], [360, 110], [300, 160], [290, 230], [340, 330], [400, 400], [440, 470], [420, 500], [380, 470], [360, 520], [330, 500], [300, 420], [240, 340], [200, 260], [170, 170], [150, 110]];
  P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); g.strokeStyle = "#8a7a50"; g.lineWidth = 4; g.stroke();
  g.beginPath(); g.ellipse(330, 580, 60, 26, -0.2, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(140, 420, 26, 50, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#c8322a"; g.beginPath(); g.arc(270, 290, 8, 0, 7); g.fill(); g.fillStyle = "#2a2a30"; g.font = "bold 40px DejaVu Sans"; g.textAlign = "center"; g.fillText("ITALIA", 256, 630 - 14);
  g.strokeStyle = "#7a5a3a"; g.lineWidth = 14; g.strokeRect(0, 0, 512, 640);
});
export const buildClassroom = (M: Models, older = false): Classroom => {
  const root = new THREE.Group(), H = 3.0, X0 = CLX - 3, X1 = CLX + 3, Z1 = 7.5;
  const ft = lino(); ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set((X1 - X0) / 2, Z1 / 2);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#ffffff", { map: ft, roughness: 0.7 })); fl.rotation.x = -Math.PI / 2; fl.position.set(CLX, 0, Z1 / 2); fl.receiveShadow = true; root.add(fl);
  const wt = plaster("ls2_clwall", "#efe3c4", "rgba(170,150,100,A)");
  const wall = (w: number, h: number, x: number, y: number, z: number, ry: number, col = "#ffffff") => { const t = wt.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 1.6, h / 1.6); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), std(col, { map: t, roughness: 0.95 })); at(m, x, y, z, ry); m.receiveShadow = true; root.add(m); return m; };
  wall(X1 - X0, H, CLX, H / 2, 0, 0); wall(Z1, H, X1, H / 2, Z1 / 2, -Math.PI / 2); wall(X1 - X0, H, CLX, H / 2, Z1, Math.PI);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1), std("#f4efe4")); ceil.rotation.x = Math.PI / 2; ceil.position.set(CLX, H, Z1 / 2); root.add(ceil);
  // coat hooks with jackets on the back wall
  for (let i = 0; i < 6; i++) { const c = rbox(0.3, 0.55, 0.08, std(["#d8432e", "#3e6fae", "#f0c030", "#4a9a5a", "#8a5ab0", "#e8e0cc"][i], { roughness: 0.9 }), 0.04); c.position.set(CLX - 2.2 + i * 0.6, 1.25, Z1 - 0.06); root.add(c); }
  // green dado band on the walls (classic Italian school)
  root.add(at(rbox(X1 - X0, 1.1, 0.02, std("#a8c2a0", { roughness: 0.8 }), 0.005), CLX, 0.55, 0.012));
  // left wall with three tall windows (daylight, sky + trees behind)
  const WZ = [1.4, 3.6, 5.8], WH0 = 0.9, WH1 = 2.6, ww = 1.4;
  let z = 0; for (const wz of WZ) { wall(wz - ww / 2 - z, H, X0, H / 2, (z + wz - ww / 2) / 2, Math.PI / 2); wall(ww, WH0, X0, WH0 / 2, wz, Math.PI / 2); wall(ww, H - WH1, X0, (H + WH1) / 2, wz, Math.PI / 2); z = wz + ww / 2; }
  wall(Z1 - z, H, X0, H / 2, (z + Z1) / 2, Math.PI / 2);
  const sky = tex("ls2_clsky", 1024, 512, (g, r) => { const s = g.createLinearGradient(0, 0, 0, 512); s.addColorStop(0, "#6aa2d8"); s.addColorStop(1, "#d6e8f0"); g.fillStyle = s; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 6; i++) { const x = r() * 1024, y = 60 + r() * 140; g.fillStyle = "rgba(255,255,255,0.9)"; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 30 - 60, y + Math.sin(k) * 8, 46, 26, 0, 0, 7); g.fill(); } }
    for (let i = 0; i < 30; i++) { g.fillStyle = ["#4f8a46", "#5d9a50", "#477e40"][i % 3]; g.beginPath(); g.ellipse(i * 36, 400 + r() * 40, 60, 90, 0, 0, 7); g.fill(); } });
  const view = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), new THREE.MeshBasicMaterial({ map: sky })); view.position.set(X0 - 2.5, 1.9, 3.6); view.rotation.y = Math.PI / 2; root.add(view);
  const frameM = std("#f4efe4", { roughness: 0.6 });
  for (const wz of WZ) { for (const [w, h, y, zz] of [[0.1, WH1 - WH0, (WH0 + WH1) / 2, wz - ww / 2], [0.1, WH1 - WH0, (WH0 + WH1) / 2, wz + ww / 2], [0.06, WH1 - WH0, (WH0 + WH1) / 2, wz]] as number[][]) root.add(at(rbox(0.1, h, w, frameM, 0.015), X0 + 0.03, y, zz));
    root.add(at(rbox(0.16, 0.06, ww + 0.1, frameM, 0.015), X0 + 0.06, WH0, wz)); root.add(at(rbox(0.1, 0.08, ww + 0.1, frameM, 0.015), X0 + 0.03, WH1, wz)); }
  const sun = new THREE.PointLight("#fff0d8", 2.0, 9, 1.2); sun.position.set(X0 + 0.6, 2.4, 3.6); root.add(sun);
  // chalkboard + wooden frame + chalk tray, the teacher's desk, a map of Italy, a clock
  const boardTex = chalk(older);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.2), std("#ffffff", { map: boardTex, roughness: 0.9 })); board.position.set(CLX + 0.3, 1.65, 0.045); root.add(board);
  root.add(at(rbox(2.96, 1.36, 0.03, std("#8a5a34"), 0.01), CLX + 0.3, 1.65, 0.012)); root.add(at(rbox(2.9, 0.04, 0.1, std("#8a5a34"), 0.01), CLX + 0.3, 1.02, 0.06));
  const tdesk = rbox(1.4, 0.06, 0.7, std("#9a6a3c", { roughness: 0.6 }), 0.02); tdesk.position.set(CLX + 1.4, 0.78, 1.0); root.add(tdesk);
  root.add(at(rbox(1.36, 0.7, 0.04, std("#86592f"), 0.01), CLX + 1.4, 0.4, 1.32));
  root.add(put(M, "furn/book_set", CLX + 1.2, 0.81, 1.0, { s: 0.3 }));
  const map = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), std("#ffffff", { map: mapItaly(), roughness: 0.9 })); map.position.set(X1 - 0.015, 1.7, 2.0); map.rotation.y = -Math.PI / 2; root.add(map);
  // rows of double desks (banchi) + chairs; ours is the front-left one
  const kidH = older ? 0.76 : 0.62, wood = std("#c29a62", { roughness: 0.55 }), metal = std("#5a6e7e", { roughness: 0.5, metalness: 0.2 });
  const deskAt = (x: number, zz: number) => { const g = new THREE.Group();
    const top = rbox(1.2, 0.04, 0.55, wood, 0.012); top.position.y = kidH; g.add(top);
    for (const dx of [-0.55, 0.55]) for (const dz of [-0.22, 0.22]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, kidH, 8), metal); l.position.set(dx, kidH / 2, dz); g.add(l); }
    const shelf = rbox(1.1, 0.02, 0.4, metal, 0.008); shelf.position.y = kidH - 0.12; g.add(shelf);
    for (const dx of [-0.3, 0.3]) { const seat = rbox(0.38, 0.03, 0.36, wood, 0.01); seat.position.set(dx, kidH * 0.68, 0.48); g.add(seat); const bk = rbox(0.38, 0.28, 0.025, wood, 0.01); bk.position.set(dx, kidH * 0.68 + 0.26, 0.66); g.add(bk);
      for (const sx of [-0.16, 0.16]) for (const sz of [0.34, 0.62]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, kidH * 0.68, 8), metal); l.position.set(dx + sx, kidH * 0.34, sz); g.add(l); } }
    g.position.set(x, 0, zz); shadowAll(g); root.add(g); return g; };
  const D = V(CLX - 0.9, 0, 2.4); deskAt(D.x, D.z); deskAt(CLX + 0.6, 2.4); deskAt(CLX - 0.9, 4.0); deskAt(CLX + 0.6, 4.0);
  // backpacks hanging on the chairs, a drawing wall (third grade) or a poster (high school)
  for (const [x, c] of [[D.x - 0.3, "#d8432e"], [D.x + 0.3, "#3e6fae"], [CLX + 0.3, "#4a9a5a"]] as [number, string][]) { const b = rbox(0.28, 0.34, 0.14, std(c, { roughness: 0.85 }), 0.05); b.position.set(x, kidH * 0.68 + 0.18, D.z + 0.76); root.add(b); }
  if (!older) for (let i = 0; i < 5; i++) { const col = ["#f4d06a", "#9ad0e8", "#f4a6a0", "#b8e0a0", "#e8c0f0"][i]; const d = tex("ls2_kd" + i, 256, 200, (g) => { g.fillStyle = "#fbf8ee"; g.fillRect(0, 0, 256, 200); g.fillStyle = col; g.beginPath(); g.arc(128, 90, 50, 0, 7); g.fill(); g.strokeStyle = "#4a9a40"; g.lineWidth = 8; g.beginPath(); g.moveTo(0, 180); g.lineTo(256, 180); g.stroke(); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.28), std("#ffffff", { map: d, roughness: 0.9 })); m.position.set(X1 - 0.015, 1.55 + (i % 2) * 0.35, 3.6 + Math.floor(i / 2) * 0.45); m.rotation.y = -Math.PI / 2; root.add(m); }
  return { root, desk: D, deskTop: kidH + 0.02, seatL: V(D.x - 0.3, 0, D.z + 0.48), seatR: V(D.x + 0.3, 0, D.z + 0.48), board: V(CLX + 0.3, 1.65, 0.03) };
};

/** an exercise book lying open on a desk (lines + sums in pencil), or a graded test with a big red mark */
export const notebook = (key: string, w: number, d: number, mark?: string) => {
  const t = tex("ls2_nb" + key, 512, 360, (g) => { g.fillStyle = "#fbfaf4"; g.fillRect(0, 0, 512, 360); g.strokeStyle = "rgba(90,130,190,0.45)"; g.lineWidth = 2; for (let y = 40; y < 360; y += 28) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    g.strokeStyle = "rgba(200,80,80,0.5)"; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, 360); g.stroke();
    g.fillStyle = "#4a4a58"; g.font = "26px DejaVu Sans"; g.textAlign = "left";
    if (!mark) { ["7 + 5 = 12", "9 x 3 = 27", "15 - 8 = 7", "6 x 4 = 24"].forEach((s, i) => g.fillText(s, 20, 62 + i * 56)); ["Pag. 42", "es. 1  ok", "es. 2  ok", "es. 3  ok"].forEach((s, i) => g.fillText(s, 280, 62 + i * 56)); }
    else { g.font = "bold 30px DejaVu Sans"; g.fillText("Verifica di STORIA", 20, 50); g.font = "22px DejaVu Sans"; ["1. Il Risorgimento ...", "2. L'unità d'Italia ...", "3. Garibaldi ..."].forEach((s, i) => g.fillText(s, 20, 110 + i * 56));
      g.strokeStyle = "#d02a24"; g.lineWidth = 7; g.beginPath(); g.arc(400, 210, 82, 0, 7); g.stroke(); g.fillStyle = "#d02a24"; g.font = "bold 120px DejaVu Sans"; g.textAlign = "center"; g.fillText(mark, 400, 252); }
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.006, d), [std("#efe9dc"), std("#efe9dc"), std("#ffffff", { map: t, roughness: 0.9 }), std("#efe9dc"), std("#efe9dc"), std("#efe9dc")]); m.castShadow = true; m.receiveShadow = true; return m;
};

// ------------------------------------------------------------------ PIZZA ----------
/** an open pizza box with `left` slices still in it (of 8); returns the group + the last slice mesh (hide it when taken) */
export const pizzaBox = (left = 1) => {
  const g = new THREE.Group(), card = std("#d8b07a", { roughness: 0.9 }), S = 0.42;
  const base = rbox(S, 0.03, S, card, 0.006); base.position.y = 0.015; g.add(base);
  const grease = tex("ls2_grease", 256, 256, (c, r) => { c.fillStyle = "#e0bc88"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(170,110,50,${0.15 + r() * 0.15})`; c.beginPath(); c.arc(128 + (r() - 0.5) * 150, 128 + (r() - 0.5) * 150, 10 + r() * 22, 0, 7); c.fill(); } });
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(S - 0.02, S - 0.02), std("#ffffff", { map: grease, roughness: 0.9 })); inside.rotation.x = -Math.PI / 2; inside.position.y = 0.036; g.add(inside);
  const lid = rbox(S, 0.012, S, card, 0.004); lid.position.set(0, 0.03 + S / 2, -S / 2 - 0.01); lid.rotation.x = -1.35; lid.position.set(0, 0.2, -S / 2 - 0.02); g.add(lid);
  const top = tex("ls2_pizza", 256, 256, (c, r) => { c.fillStyle = "#c8452c"; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(250,236,190,${0.6 + r() * 0.4})`; c.beginPath(); c.ellipse(r() * 256, r() * 256, 14 + r() * 12, 9 + r() * 8, r() * 3, 0, 7); c.fill(); }
    for (let i = 0; i < 6; i++) { c.fillStyle = "#3e7a34"; c.beginPath(); c.ellipse(r() * 256, r() * 256, 10, 5, r() * 3, 0, 7); c.fill(); } });
  const slices: THREE.Mesh[] = [];
  for (let k = 0; k < left; k++) {
    const a0 = k * Math.PI / 4 + 0.03, geo = new THREE.CylinderGeometry(0.18, 0.18, 0.018, 12, 1, false, a0, Math.PI / 4 - 0.06);
    const sl = new THREE.Mesh(geo, [std("#d8a050", { roughness: 0.8 }), std("#ffffff", { map: top, roughness: 0.7 }), std("#d8a050")]); sl.position.set(0, 0.047, 0.02); sl.castShadow = true; g.add(sl); slices.push(sl);
    const crust = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.014, 6, 10, Math.PI / 4 - 0.06), std("#d89a48", { roughness: 0.8 })); crust.rotation.x = -Math.PI / 2; crust.rotation.z = -a0 - (Math.PI / 4 - 0.06) + Math.PI / 2; crust.position.set(0, 0.052, 0.02); sl.add(crust); crust.position.set(0, 0.01, 0);
  }
  shadowAll(g);
  return { g, slices };
};

// ------------------------------------------------------------------ PARTY (kitchen at night) ----------
/** balloons, a "18" balloon, a banner, a cake with candles, string lights, all added into a kitchen root */
export const partyDecor = (root: THREE.Group, T: THREE.Vector3, top: number, KX0: number) => {
  const cols = ["#d8432e", "#f0c030", "#3e8fd8", "#4aa86a", "#e87ab0", "#f4f0e6"];
  const balloons: THREE.Group[] = [];
  for (let i = 0; i < 12; i++) { const b = new THREE.Group(), c = cols[i % cols.length];
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.15, 20, 16), std(c, { roughness: 0.35 })); s.scale.y = 1.18; b.add(s);
    const knot = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.04, 8), std(c)); knot.position.y = -0.18; knot.rotation.x = Math.PI; b.add(knot);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.9, 4), std("#f4f0e6")); str.position.y = -0.65; b.add(str);
    b.position.set(KX0 - 2.2 + (i % 6) * 0.85 + (i > 5 ? 0.4 : 0), 2.45 - (i % 3) * 0.12, 0.3 + (i > 5 ? 0.15 : 0)); shadowAll(b); root.add(b); balloons.push(b); }
  // the "18" foil balloon: a gold card shape (rounded number outlines) on a stick by the table
  const eight = tex("ls2_18", 512, 400, (g) => { g.lineJoin = "round"; g.font = "bold 330px DejaVu Sans"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 34; g.strokeStyle = "#a8781e"; g.strokeText("18", 256, 210); const gr = g.createLinearGradient(0, 40, 0, 380); gr.addColorStop(0, "#ffe9a0"); gr.addColorStop(0.5, "#e8b440"); gr.addColorStop(1, "#c88a20"); g.fillStyle = gr; g.fillText("18", 256, 210);
    g.fillStyle = "rgba(255,255,255,0.55)"; g.beginPath(); g.ellipse(170, 120, 30, 60, 0.3, 0, 7); g.fill(); });
  const e18 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.7), new THREE.MeshStandardMaterial({ map: eight, transparent: true, alphaTest: 0.3, roughness: 0.3, metalness: 0.3, emissive: new THREE.Color("#5a3a10"), emissiveIntensity: 0.3, side: THREE.DoubleSide }));
  e18.position.set(KX0 + 1.75, 2.15, 0.55); root.add(e18);
  // banner across the back wall: "BUON 18°!" on bunting flags
  const ban = tex("ls2_banner", 1024, 160, (g) => { const fl = ["#d8432e", "#f0c030", "#3e8fd8", "#4aa86a", "#e87ab0"]; const L = "BUON 18!"; for (let i = 0; i < L.length; i++) { const x = 30 + i * 122; g.fillStyle = fl[i % fl.length]; g.beginPath(); g.moveTo(x, 10); g.lineTo(x + 110, 10); g.lineTo(x + 55, 150); g.closePath(); g.fill();
    g.fillStyle = "#ffffff"; g.font = "bold 70px DejaVu Sans"; g.textAlign = "center"; g.fillText(L[i], x + 55, 85); } });
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.38), new THREE.MeshStandardMaterial({ map: ban, transparent: true, alphaTest: 0.2, roughness: 0.9, side: THREE.DoubleSide })); bm.position.set(KX0 - 0.1, 2.55, 0.05); root.add(bm);
  // the cake on the table with 18 candles (flames glow)
  const cake = new THREE.Group(), sponge = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 32), std("#f4ead8", { roughness: 0.7 })); sponge.position.y = 0.08; cake.add(sponge);
  const icing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 8, 32), std("#e87ab0", { roughness: 0.5 })); icing.rotation.x = Math.PI / 2; icing.position.y = 0.155; cake.add(icing);
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.015, 32), std("#f8f6f0", { roughness: 0.4 })); cake.add(plate);
  const flames: THREE.Mesh[] = [];
  for (let k = 0; k < 18; k++) { const a = (k / 18) * Math.PI * 2, rr = k % 2 ? 0.14 : 0.09, c = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.07, 6), std(cols[k % 5])); c.position.set(Math.cos(a) * rr, 0.195, Math.sin(a) * rr); cake.add(c);
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffcf70").multiplyScalar(2.2) })); f.scale.y = 1.7; f.position.set(c.position.x, 0.245, c.position.z); cake.add(f); flames.push(f); }
  const cl = new THREE.PointLight("#ffbf70", 1.2, 2.2, 1.6); cl.position.set(0, 0.4, 0); cake.add(cl);
  cake.position.set(T.x + 0.1, top, T.z); shadowAll(cake); root.add(cake);
  // string lights along the top of the back wall
  for (let i = 0; i < 22; i++) { const k = i / 21, x = KX0 - 2.4 + k * 4.8, y = 2.75 - Math.abs(Math.sin(k * Math.PI * 3)) * 0.2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(["#ffcf86", "#ffb0a0", "#a8e0ff"][i % 3]).multiplyScalar(1.35) })); b.position.set(x, y, 0.06); root.add(b); }
  return { balloons, cake, flames };
};

// ------------------------------------------------------------------ WALL CLOCK ----------
export const wallClock = (key: string) => {
  const cv = document.createElement("canvas"); cv.width = 256; cv.height = 256; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const draw = (h: number, m: number) => { const g = cv.getContext("2d")!; g.fillStyle = "#f8f4ea"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = "#2a2a30"; g.lineWidth = 10; g.stroke();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.lineWidth = 6; g.beginPath(); g.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); g.lineTo(128 + Math.sin(a) * 114, 128 - Math.cos(a) * 114); g.stroke(); }
    const hand = (a: number, L: number, w: number) => { g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); g.stroke(); };
    hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 62, 12); g.strokeStyle = "#c8322a"; hand(m / 60 * Math.PI * 2, 92, 7); g.fillStyle = "#2a2a30"; g.beginPath(); g.arc(128, 128, 10, 0, 7); g.fill(); t.needsUpdate = true; };
  draw(10, 50);
  const grp = new THREE.Group(), rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), std("#8a5a34", { roughness: 0.5 })); rim.rotation.x = Math.PI / 2; grp.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.18, 32), new THREE.MeshBasicMaterial({ map: t })); face.position.z = 0.026; grp.add(face);
  void key; return { grp, draw };
};

// ------------------------------------------------------------------ SCOOTER ----------
/** his scooter: mint green, round front shield, floorboard, rear cowl, seat for two, small wheels. Faces +x (front). */
export const makeScooter = () => {
  const g = new THREE.Group(), paint = std("#8fd0b8", { roughness: 0.4, metalness: 0.05 }), dark = std("#24242a", { roughness: 0.7 }), chrome = std("#c8ccd2", { roughness: 0.3, metalness: 0.5 });
  const wheel = (x: number) => { const w = new THREE.Group(); const ty = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.06, 12, 24), dark); w.add(ty); const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.07, 18), chrome); rim.rotation.x = Math.PI / 2; w.add(rim); w.position.set(x, 0.22, 0); g.add(w); return w; };
  const wf = wheel(0.62), wb = wheel(-0.6);
  // floorboard + rear cowl (a fat rounded body over the back wheel) + front shield
  const floor = rbox(0.62, 0.07, 0.34, paint, 0.03); floor.position.set(0.05, 0.3, 0); g.add(floor);
  const cowl = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 18), paint); cowl.scale.set(1.35, 0.72, 0.62); cowl.position.set(-0.48, 0.5, 0); g.add(cowl);
  const shield = rbox(0.09, 0.66, 0.42, paint, 0.04); shield.position.set(0.44, 0.62, 0); shield.rotation.z = 0.22; g.add(shield);
  const fender = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2), paint); fender.scale.set(1.2, 0.8, 0.7); fender.position.set(0.62, 0.32, 0); g.add(fender);
  const stem = rbox(0.07, 0.42, 0.08, paint, 0.03); stem.position.set(0.52, 0.98, 0); stem.rotation.z = 0.22; g.add(stem);
  const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.5, 4, 8), dark); bar.rotation.x = Math.PI / 2; bar.position.set(0.47, 1.18, 0); g.add(bar);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), std("#f4f0e0", { emissive: new THREE.Color("#fff2c8"), emissiveIntensity: 0.3, roughness: 0.2 })); head.scale.x = 0.6; head.position.set(0.56, 1.14, 0); g.add(head);
  const seat = rbox(0.62, 0.1, 0.3, std("#6a4a32", { roughness: 0.8 }), 0.05); seat.position.set(-0.38, 0.8, 0); g.add(seat);
  for (const s of [-1, 1]) { const mir = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), chrome); mir.position.set(0.46, 1.3, s * 0.2); g.add(mir); }
  // the scratch along its side (shown after the scrape)
  const scr = tex("ls2_scratch", 512, 128, (c, r) => { c.clearRect(0, 0, 512, 128); c.strokeStyle = "rgba(240,244,240,0.95)"; c.lineCap = "round"; for (let i = 0; i < 14; i++) { c.lineWidth = 2 + r() * 3; const y = 40 + r() * 50; c.beginPath(); c.moveTo(20 + r() * 60, y); c.lineTo(420 + r() * 80, y + (r() - 0.5) * 20); c.stroke(); }
    c.strokeStyle = "rgba(90,90,96,0.8)"; for (let i = 0; i < 6; i++) { c.lineWidth = 2; const y = 50 + r() * 30; c.beginPath(); c.moveTo(60 + r() * 60, y); c.lineTo(380 + r() * 60, y + (r() - 0.5) * 10); c.stroke(); } });
  const scratch = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.16), new THREE.MeshStandardMaterial({ map: scr, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.6 }));
  scratch.position.set(-0.45, 0.5, 0.225); scratch.visible = false; g.add(scratch);
  shadowAll(g);
  return { g, wheels: [wf, wb], scratch, seatY: 0.85 };
};

// ------------------------------------------------------------------ YOUR ROOM extras ----------
/** a desk against the left wall of your room with books, a warm desk lamp and the June exam calendar above it */
export const studyCorner = (M: Models, root: THREE.Group, X0: number) => {
  const D = V(X0 + 0.42, 0, 3.2);
  root.add(put(M, "furn/table_medium", D.x, 0, D.z, { s: [0.5, 0.62, 0.7], ry: Math.PI / 2, tint: "#d8b890" }));
  const top = 0.75;
  root.add(put(M, "furn/book_set", D.x - 0.05, top, D.z - 0.3, { s: 0.32, ry: Math.PI / 2 }));
  root.add(put(M, "furn/lamp_table", D.x - 0.12, top, D.z + 0.4, { s: 0.3, tint: "#f6ead8" }));
  const L = new THREE.PointLight("#ffb466", 2.4, 3.5, 1.5); L.position.set(D.x + 0.05, top + 0.36, D.z + 0.4); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.bias = -0.002; L.shadow.normalBias = 0.04; L.shadow.radius = 3;  root.add(L);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd49a").multiplyScalar(1.6) })); gl.position.copy(L.position); root.add(gl);
  // an open history book on the desk
  const page = tex("ls2_histbook", 512, 340, (g) => { g.fillStyle = "#f6f0e0"; g.fillRect(0, 0, 512, 340); g.fillStyle = "#2a2a30"; g.font = "bold 30px DejaVu Sans"; g.fillText("STORIA", 24, 44); g.font = "20px DejaVu Sans";
    for (let i = 0; i < 8; i++) { g.fillStyle = "rgba(60,60,70,0.55)"; g.fillRect(24, 70 + i * 30, 200 - (i % 3) * 20, 8); g.fillRect(280, 70 + i * 30, 200 - (i % 2) * 30, 8); }
    g.fillStyle = "#c8a060"; g.fillRect(290, 190, 190, 120); g.fillStyle = "#2a2a30"; g.font = "18px DejaVu Sans"; g.fillText("Garibaldi, 1860", 300, 330); });
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.3), [std("#8a3a34"), std("#8a3a34"), std("#ffffff", { map: page, roughness: 0.9 }), std("#8a3a34"), std("#f0e8d8"), std("#f0e8d8")]); book.position.set(D.x + 0.05, top + 0.016, D.z + 0.02); book.rotation.y = Math.PI / 2; book.castShadow = true; root.add(book);
  // the calendar: GIUGNO, the 18th circled "TU", the 19th circled "LUI"
  const cal = tex("ls2_june", 512, 640, (g) => { g.fillStyle = "#f8f4ea"; g.fillRect(0, 0, 512, 640); g.fillStyle = "#3e6f8e"; g.fillRect(0, 0, 512, 110); g.fillStyle = "#ffffff"; g.font = "bold 60px DejaVu Sans"; g.textAlign = "center"; g.fillText("GIUGNO", 256, 78);
    g.fillStyle = "#555"; g.font = "28px DejaVu Sans"; for (let d = 1; d <= 30; d++) { const i = d - 1, x = 46 + (i % 7) * 70, y = 170 + Math.floor(i / 7) * 92; g.fillStyle = "#555"; g.fillText(String(d), x, y); }
    const mark = (d: number, col: string, txt: string) => { const i = d - 1, x = 46 + (i % 7) * 70, y = 170 + Math.floor(i / 7) * 92; g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y - 10, 32, 30, 0, 0, 7); g.stroke(); g.fillStyle = col; g.font = "bold 26px DejaVu Sans"; g.fillText(txt, x, y + 52); };
    mark(18, "#d02a24", "TU"); mark(19, "#2f6eb8", "LUI"); g.fillStyle = "#d02a24"; g.font = "bold 34px DejaVu Sans"; g.fillText("ESAMI DI MATURITÀ", 256, 620); });
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.55), std("#ffffff", { map: cal, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2 })); cm.position.set(X0 + 0.015, 1.55, D.z); cm.rotation.y = Math.PI / 2; root.add(cm);
  return { desk: D, top, calendar: cm.position.clone(), book: book.position.clone() };
};

/** an open suitcase on the bed with folded clothes inside */
export const suitcase = () => {
  const g = new THREE.Group(), shell = std("#c8553a", { roughness: 0.5 });
  const base = rbox(0.7, 0.18, 0.46, shell, 0.04); base.position.y = 0.09; g.add(base);
  const inner = rbox(0.64, 0.02, 0.4, std("#d8d0c0"), 0.01); inner.position.y = 0.175; g.add(inner);
  const lid = rbox(0.7, 0.05, 0.46, shell, 0.03); lid.position.set(0, 0.25, -0.28); lid.rotation.x = -1.25; g.add(lid);
  [["#e8e0cc", -0.18], ["#5d7a96", 0.06], ["#b46a4a", 0.22]].forEach(([c, x]) => { const f = rbox(0.2, 0.06, 0.3, std(c as string, { roughness: 0.95 }), 0.025); f.position.set(x as number, 0.21, 0); g.add(f); });
  shadowAll(g); return g;
};
