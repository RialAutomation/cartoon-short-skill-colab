// Hand-modelled vehicles (the GitHub CC0 car models were low-poly toys): rounded, bevelled, shiny paint with soft
// sky reflections (MeshStandardMaterial + scene.environment), glass set into the body, real tyres with hubcaps.
//  - buildCruiser(): a 1980s American police cruiser (full-size four-door sedan): black hood / fenders / trunk / roof,
//    white doors with a star badge, red + blue light bar, push bar, quad headlights, tail lights, chrome bumpers.
//  - buildJeepCJ(): an early-80s Jeep CJ, olive green: flat-sided tub, flat hood, rounded flared fenders, seven-slot
//    grille with round headlights, fold-up windscreen frame, roll bar, spare tyre on the back.
// Axes: length along z (front toward -z), width along x, wheels on y = 0. Returns { g, bar } (bar = light-bar lenses).
import * as THREE from "three";
import { ctex } from "./paint";
import { rbox } from "./planegeo";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
// painted finishes (our look: soft Phong + painted canvas maps, never plain flat colour)
const paintTex = () => ctex("ll3_carpaint", 256, 256, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.45, "#f1f1f1"); gr.addColorStop(0.55, "#dcdcdc"); gr.addColorStop(1, "#c8c8c8"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(255,255,255,0.18)"; g.fillRect(0, 30 + i * 40 + r() * 8, 256, 4); }
  for (let i = 0; i < 600; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.03})`; g.fillRect(r() * 256, r() * 256, 2, 2); }
});
const chromeTex = () => ctex("ll3_chrome", 128, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.4, "#c9ced6"); gr.addColorStop(0.5, "#7d848e"); gr.addColorStop(0.65, "#e9edf2"); gr.addColorStop(1, "#9aa0a8"); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
const rubberTex = () => ctex("ll3_rubber", 128, 128, (g, r) => { g.fillStyle = "#26272a"; g.fillRect(0, 0, 128, 128); for (let y = 0; y < 128; y += 8) { g.fillStyle = "rgba(255,255,255,0.05)"; g.fillRect(0, y, 128, 3); } for (let i = 0; i < 200; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.2})`; g.fillRect(r() * 128, r() * 128, 2, 2); } });
const std = (c: string, rough = 0.28, metal = 0.1, env = 0.9) => { void metal; void env; return new THREE.MeshPhongMaterial({ color: c, map: paintTex(), shininess: rough < 0.4 ? 90 : 25, specular: rough < 0.4 ? "#b8b8b8" : "#333333" }); };
const chromeM = () => new THREE.MeshPhongMaterial({ map: chromeTex(), shininess: 120, specular: "#ffffff" });
const glassM = () => new THREE.MeshPhongMaterial({ color: "#2a3846", shininess: 140, specular: "#e8f0ff", map: paintTex() });
const rubberM = () => new THREE.MeshLambertMaterial({ map: rubberTex() });

/** side profile (x = along the car, y = up) extruded across the width (z) with rounded bevels, then turned so the
 *  length runs along world z; colour per vertex via paint(xAlong, y, side) */
const extrudeSide = (s: THREE.Shape, width: number, bevel: number, paint?: (x: number, y: number) => THREE.Color) => {
  const g = new THREE.ExtrudeGeometry(s, { depth: width - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 24 });
  g.translate(0, 0, -(width - 2 * bevel) / 2);
  if (paint) { const p = g.attributes.position, c: number[] = []; for (let i = 0; i < p.count; i++) { const col = paint(p.getX(i), p.getY(i)); c.push(col.r, col.g, col.b); } g.setAttribute("color", new THREE.Float32BufferAttribute(c, 3)); }
  g.rotateY(-Math.PI / 2);          // shape x (along) -> world z
  g.computeVertexNormals();
  return g;
};
/** a tyre (rounded tread) + hubcap; axle along x */
const wheel = (R: number, w: number, hub: "chrome" | "steel") => {
  const g = new THREE.Group();
  const prof: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + (i / 16) * Math.PI; prof.push(new THREE.Vector2(R - 0.06 + Math.cos(a) * 0.06 + (Math.abs(Math.sin(a)) < 0.7 ? 0.0 : 0), (w / 2) * Math.sin(a))); }
  const inner = R * 0.62; prof.unshift(new THREE.Vector2(inner, -w / 2)); prof.push(new THREE.Vector2(inner, w / 2));
  const tg = new THREE.LatheGeometry(prof, 40); tg.rotateZ(Math.PI / 2);
  g.add(new THREE.Mesh(tg, rubberM()));
  const hp: THREE.Vector2[] = [new THREE.Vector2(0.001, w / 2 + 0.02), new THREE.Vector2(inner * 0.35, w / 2 + 0.015), new THREE.Vector2(inner * 0.8, w / 2 - 0.005), new THREE.Vector2(inner + 0.01, w / 2 - 0.03), new THREE.Vector2(inner + 0.01, -w / 2 + 0.03), new THREE.Vector2(0.001, -w / 2 + 0.03)];
  const hg = new THREE.LatheGeometry(hp.map((p) => new THREE.Vector2(p.x, p.y)), 32); hg.rotateZ(-Math.PI / 2);
  const hm = hub === "chrome" ? chromeM() : std("#c9c6bc", 0.4, 0.5);
  g.add(new THREE.Mesh(hg, hm));
  if (hub === "steel") for (let i = 0; i < 5; i++) { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 8), chromeM()); n.rotation.z = Math.PI / 2; const a = (i / 5) * 6.28; n.position.set(w / 2 + 0.02, Math.cos(a) * 0.07, Math.sin(a) * 0.07); g.add(n); }
  g.traverse((o) => { (o as THREE.Mesh).castShadow = true; (o as THREE.Mesh).receiveShadow = true; });
  return g;
};
const starTex = () => ctex("ll_star", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256);
  g.fillStyle = "#f4f2ea"; g.beginPath(); g.arc(128, 128, 120, 0, 6.29); g.fill(); g.strokeStyle = "#1c1c1f"; g.lineWidth = 8; g.stroke();
  g.fillStyle = "#d8a93a"; g.strokeStyle = "#6a4a12"; g.lineWidth = 6; g.beginPath();
  for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i / 14) * Math.PI * 2, rr = i % 2 ? 46 : 104; g.lineTo(128 + Math.cos(a) * rr, 128 + Math.sin(a) * rr); }
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#1c1c1f"; g.beginPath(); g.arc(128, 128, 20, 0, 6.29); g.fill();
});

const seatTex = () => ctex("ll3_vinyl", 256, 256, (g, r) => { g.fillStyle = "#4a3426"; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 32) { g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(x, 0, 4, 256); g.fillStyle = "rgba(255,230,200,0.1)"; g.fillRect(x + 6, 0, 6, 256); } for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.12})`; g.fillRect(r() * 256, r() * 256, 2, 2); } });

// ================= 1980s police cruiser =================
export const buildCruiser = () => {
  const g = new THREE.Group();
  const add = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const L = 5.3, W = 1.96, WB = 2.95, R = 0.36, FX = -1.42, RX = FX + WB;   // wheel centres along x (shape coords)
  const BLACK = new THREE.Color("#141518"), WHITE = new THREE.Color("#f2f2ee");
  // lower body: bumper to bumper with wheel arches cut out of the bottom
  const s = new THREE.Shape(), y0 = 0.3, belt = 0.92, arch = R + 0.07;
  s.moveTo(-L / 2, y0 + 0.08);
  s.lineTo(FX - arch - 0.05, y0); s.absarc(FX, y0 - 0.02, arch, Math.PI, 0, true);
  s.lineTo(RX - arch, y0); s.absarc(RX, y0 - 0.02, arch, Math.PI, 0, true);
  s.lineTo(L / 2 - 0.05, y0 + 0.02); s.quadraticCurveTo(L / 2 + 0.02, y0 + 0.2, L / 2, belt - 0.04);
  s.quadraticCurveTo(L / 2 - 0.1, belt + 0.02, L / 2 - 0.5, belt + 0.02);              // trunk lid
  s.lineTo(-L / 2 + 0.9, belt - 0.02);                                                  // body / hood
  s.quadraticCurveTo(-L / 2 + 0.1, belt - 0.05, -L / 2 + 0.02, belt - 0.14);
  s.quadraticCurveTo(-L / 2 - 0.02, y0 + 0.25, -L / 2, y0 + 0.08);
  const paint = (x: number, y: number) => (x < -1.0 || x > 1.62 || y > belt - 0.06 ? BLACK : WHITE);
  const bodyM = new THREE.MeshPhongMaterial({ vertexColors: true, map: paintTex(), shininess: 95, specular: "#c8c8c8" });
  add(new THREE.Mesh(extrudeSide(s, W, 0.09, paint), bodyM));
  // greenhouse (roof + pillars): black roof, glass inset
  const c = new THREE.Shape();
  c.moveTo(-0.95, belt - 0.02); c.quadraticCurveTo(-0.55, 1.35, -0.25, 1.42); c.lineTo(0.95, 1.43); c.quadraticCurveTo(1.25, 1.38, 1.62, belt - 0.0); c.lineTo(-0.95, belt - 0.02);
  add(new THREE.Mesh(extrudeSide(c, 1.62, 0.07, () => BLACK), bodyM));
  // glass: windshield, rear window and side windows (B-pillar) as thin bevelled panes just outside the greenhouse
  const gm = glassM();
  const pane = (pts: [number, number][], side: number) => {
    const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) sh.lineTo(p[0], p[1]);
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.012, bevelSegments: 2 });
    ge.rotateY(-Math.PI / 2); const m = add(new THREE.Mesh(ge, gm)); m.position.x = side * 0.82; return m;
  };
  for (const sd of [-1, 1]) { pane([[-0.78, belt + 0.07], [-0.42, 1.3], [0.22, 1.33], [0.22, belt + 0.07]], sd); pane([[0.34, belt + 0.07], [0.34, 1.33], [0.92, 1.33], [1.38, belt + 0.07]], sd); }
  { const ws = add(new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.62), gm)); ws.position.set(0, 1.18, -0.68); ws.rotation.x = -0.95; ws.rotation.order = "YXZ"; ws.rotation.y = Math.PI;
    const rw = add(new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.55), gm)); rw.position.set(0, 1.17, 1.3); rw.rotation.x = -1.0; }
  // door seams, handles, star badges on the front doors
  const seamM = std("#202226", 0.6);
  for (const sd of [-1, 1]) {
    for (const z of [-0.98, 0.3, 1.58]) { const sm = add(new THREE.Mesh(rbox(0.01, belt - y0 - 0.12, 0.012, 0.004), seamM)); sm.position.set(sd * (W / 2 + 0.003), (belt + y0) / 2 + 0.02, z); }
    for (const z of [0.12, 1.42]) { const h = add(new THREE.Mesh(rbox(0.025, 0.035, 0.16, 0.01), chromeM())); h.position.set(sd * (W / 2 + 0.01), belt - 0.12, z); }
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshPhongMaterial({ map: starTex(), transparent: true, shininess: 60, polygonOffset: true, polygonOffsetFactor: -2 }));
    st.position.set(sd * (W / 2 + 0.012), 0.66, -0.35); st.rotation.y = sd * Math.PI / 2; g.add(st);
  }
  // bumpers (chrome, rounded), grille, quad headlights, parking lights, tail lights
  const bf = add(new THREE.Mesh(rbox(W + 0.06, 0.2, 0.22, 0.07), chromeM())); bf.position.set(0, 0.42, -L / 2 - 0.02);
  const br = add(new THREE.Mesh(rbox(W + 0.06, 0.2, 0.22, 0.07), chromeM())); br.position.set(0, 0.44, L / 2 + 0.02);
  const gr = add(new THREE.Mesh(rbox(1.0, 0.2, 0.05, 0.02), std("#1a1b1e", 0.5))); gr.position.set(0, 0.68, -L / 2 - 0.0);
  for (let i = 0; i < 7; i++) { const b = add(new THREE.Mesh(rbox(0.96, 0.012, 0.02, 0.004), chromeM())); b.position.set(0, 0.6 + i * 0.026, -L / 2 - 0.03); }
  const hl = new THREE.MeshPhongMaterial({ color: "#fff6dc", emissive: "#6a6250", shininess: 120, specular: "#ffffff" });
  for (const sd of [-1, 1]) for (const k of [0, 1]) { const h = add(new THREE.Mesh(rbox(0.2, 0.13, 0.04, 0.02), hl)); h.position.set(sd * (0.62 + k * 0.23), 0.71, -L / 2 - 0.01); const rim = add(new THREE.Mesh(rbox(0.23, 0.16, 0.03, 0.02), chromeM())); rim.position.set(sd * (0.62 + k * 0.23), 0.71, -L / 2 + 0.005); }
  const tl = new THREE.MeshPhongMaterial({ color: "#c0221a", emissive: "#3a0805", shininess: 100, specular: "#ffffff" });
  for (const sd of [-1, 1]) { const t = add(new THREE.Mesh(rbox(0.5, 0.14, 0.04, 0.02), tl)); t.position.set(sd * 0.66, 0.72, L / 2 + 0.01); }
  // push bar
  { const pb = std("#1b1c1f", 0.4, 0.3);
    for (const sd of [-1, 1]) { const u = add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 12), pb)); u.position.set(sd * 0.42, 0.62, -L / 2 - 0.2); }
    for (const y of [0.52, 0.86]) { const h = add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 12), pb)); h.rotation.z = Math.PI / 2; h.position.set(0, y, -L / 2 - 0.2); } }
  // light bar: chrome base, red + blue domed lenses (pulse via bar[].material.emissive)
  const bar: THREE.MeshPhongMaterial[] = [];
  { const base = add(new THREE.Mesh(rbox(1.3, 0.07, 0.32, 0.03), chromeM())); base.position.set(0, 1.47, 0.25);
    for (const [x, col] of [[-0.38, "#e0251b"], [0.38, "#2154e0"]] as [number, string][]) {
      const m = new THREE.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: 0.3, shininess: 120, specular: "#ffffff", transparent: true, opacity: 0.93 }); bar.push(m);
      const d = add(new THREE.Mesh(rbox(0.52, 0.16, 0.28, 0.08), m)); d.position.set(x, 1.57, 0.25);
    }
    const mid = add(new THREE.Mesh(rbox(0.22, 0.12, 0.26, 0.05), std("#f2f2ee", 0.2))); mid.position.set(0, 1.56, 0.25); }
  // mirrors, antenna
  for (const sd of [-1, 1]) { const mr = add(new THREE.Mesh(rbox(0.06, 0.1, 0.16, 0.03), chromeM())); mr.position.set(sd * 1.05, 1.0, -0.72); }
  { const an = add(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.9, 6), chromeM())); an.position.set(0.6, 1.4, 2.0); }
  // wheels + dark wheel wells
  
  for (const zx of [FX, RX]) for (const sd of [-1, 1]) {
    const w = wheel(R, 0.24, "chrome"); w.position.set(sd * 0.82, R, zx); w.rotation.y = sd > 0 ? 0 : Math.PI; g.add(w);
    if (sd > 0) { const lg = new THREE.CylinderGeometry(R + 0.08, R + 0.08, W - 0.12, 28, 1, true, -Math.PI / 2, Math.PI); lg.rotateZ(Math.PI / 2); const wl = add(new THREE.Mesh(lg, new THREE.MeshLambertMaterial({ color: "#121316", side: THREE.DoubleSide }))); wl.position.set(0, y0 - 0.02, zx); }
  }
  // interior hint: dark cabin + seat backs (seen through the glass)
  { const cab = add(new THREE.Mesh(rbox(1.5, 0.45, 2.2, 0.1), std("#2a2c30", 0.9))); cab.position.set(0, belt + 0.12, 0.3); }
  return { g, bar };
};

// ================= early-80s Jeep CJ =================
export const buildJeepCJ = () => {
  const g = new THREE.Group();
  const add = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  const olive = std("#5b6638", 0.35, 0.1, 0.7), black = std("#1c1d1f", 0.7), chrome = chromeM();
  const L = 3.75, WB = 2.37, R = 0.39, FX = -1.1, RX = FX + WB;
  // tub + cowl + hood: flat-sided body with rounded edges
  const s = new THREE.Shape(), y0 = 0.5;
  s.moveTo(-1.75, y0); s.lineTo(1.9, y0); s.quadraticCurveTo(1.95, y0, 1.95, y0 + 0.08); s.lineTo(1.95, 1.08);
  s.lineTo(0.45, 1.08); s.quadraticCurveTo(0.3, 0.92, 0.1, 0.9);      // door cut-out (the CJ's open sides)
  s.lineTo(-0.35, 0.9); s.lineTo(-0.35, 1.12);                          // cowl
  s.lineTo(-1.72, 1.06); s.quadraticCurveTo(-1.78, 1.05, -1.78, 0.98); s.lineTo(-1.78, y0 + 0.1); s.quadraticCurveTo(-1.78, y0, -1.75, y0);
  add(new THREE.Mesh(extrudeSide(s, 1.42, 0.05), olive));
  // flared front fenders (flat top, curving down at the front) + rear flares
  for (const sd of [-1, 1]) {
    const f = new THREE.Shape(); f.moveTo(-1.85, 0.62); f.quadraticCurveTo(-1.82, 0.98, -1.55, 1.0); f.lineTo(-0.45, 1.0); f.quadraticCurveTo(-0.35, 0.95, -0.3, 0.62); f.lineTo(-0.45, 0.62);
    f.absarc(FX, 0.6, R + 0.1, 0, Math.PI, false); f.lineTo(-1.85, 0.62);
    const fg = extrudeSide(f, 0.32, 0.03); const m = add(new THREE.Mesh(fg, olive)); m.position.x = sd * 0.84;
    const rf = new THREE.Shape(); rf.absarc(0, 0, R + 0.16, 0, Math.PI, false); rf.absarc(0, 0, R + 0.08, Math.PI, 0, true);
    const rg = new THREE.ExtrudeGeometry(rf, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: 20 }); rg.rotateY(-Math.PI / 2);
    const rm = add(new THREE.Mesh(rg, black)); rm.position.set(sd * 0.8 + (sd > 0 ? 0.09 : -0.09) + 0.09, 0.6, RX); rm.position.x = sd * 0.72 + 0.09;
  }
  // grille: seven vertical slots + round headlights with chrome rims
  { const gr = add(new THREE.Mesh(rbox(0.06, 0.52, 1.16, 0.03), olive)); gr.position.set(0, 0.8, -1.8); gr.rotation.y = Math.PI / 2;
    for (let i = 0; i < 7; i++) { const sl = add(new THREE.Mesh(rbox(0.07, 0.3, 0.035, 0.015), black)); sl.position.set(-0.27 + i * 0.09, 0.82, -1.83); }
    const lens = new THREE.MeshPhongMaterial({ color: "#fff7e0", emissive: "#4a463a", shininess: 120, specular: "#ffffff" });
    for (const sd of [-1, 1]) { const rim = add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 10, 24), chrome)); rim.position.set(sd * 0.47, 0.82, -1.84);
      const ln = add(new THREE.Mesh(new THREE.SphereGeometry(0.095, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), lens)); ln.rotation.x = -Math.PI / 2; ln.position.set(sd * 0.47, 0.82, -1.83); } }
  // bumpers, windscreen frame + glass, roll bar, seats, spare tyre
  const bf = add(new THREE.Mesh(rbox(1.55, 0.14, 0.14, 0.03), black)); bf.position.set(0, 0.52, -1.98);
  const brp = add(new THREE.Mesh(rbox(1.5, 0.12, 0.12, 0.03), black)); brp.position.set(0, 0.52, 2.0);
  { const wf = new THREE.Group(); wf.position.set(0, 1.12, -0.36); wf.rotation.x = -0.12; g.add(wf);
    const fm = (w: number, h: number, x: number, y: number) => { const m = new THREE.Mesh(rbox(w, h, 0.05, 0.02), olive); m.position.set(x, y, 0); m.castShadow = true; wf.add(m); };
    fm(1.4, 0.06, 0, 0.0); fm(1.4, 0.06, 0, 0.5); fm(0.06, 0.56, -0.68, 0.25); fm(0.06, 0.56, 0.68, 0.25);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.44), new THREE.MeshPhongMaterial({ color: "#a9c4d6", transparent: true, opacity: 0.35, shininess: 140, specular: "#ffffff" })); gl.position.set(0, 0.25, 0); wf.add(gl); }
  { const rb = std("#26282b", 0.45, 0.3); const pts = [V(-0.66, 1.05, 0.55), V(-0.66, 1.85, 0.6), V(0.66, 1.85, 0.6), V(0.66, 1.05, 0.55)];
    const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.2); add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.035, 12), rb));
    for (const sd of [-1, 1]) add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(V(sd * 0.66, 1.82, 0.6), V(sd * 0.66, 1.05, 1.75)), 2, 0.03, 10), rb)); }
  { const vinyl = new THREE.MeshPhongMaterial({ map: seatTex(), shininess: 40, specular: "#555555" });
    for (const sd of [-1, 1]) { // bucket seat: a dished cushion + a curved, wrapping backrest with side bolsters
      const cp: THREE.Vector2[] = [[0.001, 0], [0.2, 0.0], [0.23, 0.04], [0.22, 0.1], [0.19, 0.12], [0.1, 0.08], [0.001, 0.08]].map(([a, b]) => new THREE.Vector2(a, b));
      const cush = add(new THREE.Mesh(new THREE.LatheGeometry(cp, 24), vinyl)); cush.scale.set(1, 1, 1.05); cush.position.set(sd * 0.35, 0.92, 0.2);
      const bg = new THREE.CylinderGeometry(0.24, 0.22, 0.55, 20, 1, true, Math.PI * 0.2, Math.PI * 1.6); const bk = add(new THREE.Mesh(bg, vinyl)); (bk.material as THREE.Material).side = THREE.DoubleSide; bk.position.set(sd * 0.35, 1.25, 0.3); bk.rotation.x = -0.15;
      const rim = add(new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.035, 8, 24, Math.PI * 1.6), vinyl)); rim.rotation.set(Math.PI / 2, 0, Math.PI * 0.2); rim.position.set(sd * 0.35, 1.52, 0.3);
    } }
  { const sp = wheel(R, 0.26, "steel"); sp.rotation.y = Math.PI / 2; sp.position.set(0.0, 0.98, 2.12); g.add(sp); }
  // wheels: knobby-ish tyres on steel wheels
  for (const zx of [FX, RX]) for (const sd of [-1, 1]) { const w = wheel(R, 0.28, "steel"); w.position.set(sd * 0.78, R, zx); w.rotation.y = sd > 0 ? 0 : Math.PI; g.add(w); }
  // tow point (rear bumper centre)
  return { g, tow: V(0, 0.52, 2.08) };
};
