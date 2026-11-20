// The Teleport Heist, second batch of sets + props (hand-built, warm storybook look, night):
// GARY'S GARAGE WORKSHOP (pegboard + tools, workbench clutter, hanging bulb, roller door, shelves) with the three FAILED
// INVENTIONS (toaster-robot that sparks + falls apart, jet-pack that sputters, umbrella-copter that collapses), the
// TELEPORTER gadget (3D, for close-ups) + a 3D MITTEN HAND that presses its button, the NIGHT ROOFTOP, the POLICE PRESS
// ROOM (backdrop with seal, podium with a cluster of mics, soft camera flashes), a wall CALENDAR that flips, the gold COPY
// SCAN, the cereal BOWL, stacked DUFFEL bags.
import * as THREE from "three";
import { V, std, mesh, roundedBox, signTex, glow, pool, rnd, lathe } from "./world";
import type { TT } from "./teleport";

const R = (s: number) => { let st = s * 9301 + 49297; return () => { st = (st * 16807) % 2147483647; return (st - 1) / 2147483646; }; };
const noise = (x: CanvasRenderingContext2D, w: number, h: number, r: () => number, n: number, a: number) => {
  for (let i = 0; i < n; i++) { const rr = 6 + r() * 50, px = r() * w, py = r() * h; const g = x.createRadialGradient(px, py, 0, px, py, rr); const c = r() > 0.5 ? "255,240,215" : "60,40,25";
    g.addColorStop(0, `rgba(${c},${a * (0.4 + r() * 0.6)})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } };
const rep = (t: THREE.Texture, a: number, b: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(a, b); c.needsUpdate = true; return c; };

// ================================================================== the TELEPORTER (palm-sized, scuffed, taped, one big glowing button)
export const makeGadget = () => {
  const g = new THREE.Group();
  const caseT = signTex(256, 256, (x, w, h) => { x.fillStyle = "#7e786e"; x.fillRect(0, 0, w, h); const r = R(5); noise(x, w, h, r, 40, 0.18);
    for (let i = 0; i < 60; i++) { x.strokeStyle = `rgba(60,50,40,${0.15 + r() * 0.2})`; x.lineWidth = 1 + r() * 2; x.beginPath(); const px = r() * w, py = r() * h; x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 30, py + (r() - 0.5) * 8); x.stroke(); }
    for (const [px, py] of [[14, 14], [w - 14, 14], [14, h - 14], [w - 14, h - 14]]) { x.fillStyle = "#6a645a"; x.beginPath(); x.arc(px, py, 7, 0, 7); x.fill(); x.strokeStyle = "#3a342c"; x.lineWidth = 2; x.beginPath(); x.moveTo(px - 5, py); x.lineTo(px + 5, py); x.stroke(); } });
  const body = mesh(roundedBox(0.13, 0.08, 0.035, 0.012, 3), std({ map: caseT, roughness: 0.6, metalness: 0.2 })); g.add(body);
  // grey duct tape wraps
  const tape = std({ color: "#8e9294", roughness: 0.8 });
  for (const x of [-0.045, 0.05]) { const t = mesh(new THREE.BoxGeometry(0.022, 0.084, 0.039), tape); t.position.x = x; t.rotation.z = x > 0 ? 0.08 : -0.05; g.add(t); }
  // little screen (gold-green glow) + the big button
  const scrT = signTex(128, 64, (x, w, h) => { x.fillStyle = "#1a2a18"; x.fillRect(0, 0, w, h); x.fillStyle = "#c8f080"; x.font = "bold 22px monospace"; x.fillText("> GO", 10, 40); x.fillStyle = "rgba(200,240,128,0.4)"; for (let y = 4; y < h; y += 6) x.fillRect(0, y, w, 1); });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.026), new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false })); screen.position.set(-0.03, 0.012, 0.0181); g.add(screen);
  const btnM = std({ color: "#d89a30", emissive: "#ffb040", emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.2 });
  const btn = mesh(new THREE.CylinderGeometry(0.017, 0.019, 0.012, 24), btnM); btn.rotation.x = Math.PI / 2; btn.position.set(0.032, -0.006, 0.022); g.add(btn);
  const rim = mesh(new THREE.TorusGeometry(0.02, 0.003, 8, 24), std({ color: "#4a443c", metalness: 0.4 })); rim.position.set(0.032, -0.006, 0.018); g.add(rim);
  const halo = glow("#ffc060", 0.12, 0); halo.position.set(0.032, -0.006, 0.03); g.add(halo);
  // taped wires looping off the side (red + blue + yellow)
  for (const [c, dy, k] of [["#c03028", 0.018, 1], ["#2c5a9a", 0.0, 1.3], ["#d8b030", -0.018, 0.8]] as [string, number, number][]) {
    const w = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-0.064, dy, 0), V(-0.085, dy + 0.01 * k, 0.01), V(-0.09, dy - 0.02, 0.02), V(-0.07, dy - 0.03 * k, 0.012), V(-0.058, dy - 0.022, 0.006)]), 16, 0.0028, 6), std({ color: c, roughness: 0.6 })); g.add(w); }
  const antenna = mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.06, 6), std({ color: "#6a645a", metalness: 0.5 })); antenna.position.set(0.055, 0.065, -0.005); antenna.rotation.z = -0.2; g.add(antenna);
  const tip = mesh(new THREE.SphereGeometry(0.006, 10, 8), std({ color: "#ff4030", emissive: "#ff3020", emissiveIntensity: 0.8 })); tip.position.set(0.061, 0.094, -0.005); g.add(tip);
  const light = new THREE.PointLight("#ffb050", 0, 1.6, 1.6); light.position.set(0.032, 0, 0.12); g.add(light);
  /** k 0..1 = how lit the button is; press 0..1 = how far it is pushed in */
  const set = (k: number, press = 0) => { btnM.emissiveIntensity = 0.25 + 3.2 * k; halo.material.opacity = 0.9 * k; halo.scale.setScalar(0.08 + 0.1 * k); light.intensity = 1.2 * k; btn.position.z = 0.022 - 0.006 * press; };
  return { g, set, btnLocal: V(0.032, -0.006, 0.028) };
};
/** a 3D cartoon MITTEN hand (black, rounded, the cast's hand) with a thumb that presses down; origin = palm centre, +z = toward camera */
export const makeMitten = () => {
  // in the GADGET's own coordinates (put it at the gadget's position + rotation): the black mitt holds the box from behind and
  // below, the fingers curl under its bottom edge, the thumb comes over the right side down onto the big button
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: "#121214" });   // flat black like the cast's mitten hands
  const palm = mesh(new THREE.SphereGeometry(0.07, 22, 16), m); palm.scale.set(1.35, 1.0, 0.55); palm.position.set(0.025, -0.025, -0.05); g.add(palm);
  const fing = mesh(new THREE.CapsuleGeometry(0.026, 0.1, 8, 14), m); fing.rotation.z = Math.PI / 2; fing.position.set(0.0, -0.058, 0.0); g.add(fing);
  const wrist = mesh(new THREE.CapsuleGeometry(0.03, 0.06, 8, 12), m); wrist.position.set(0.1, -0.09, -0.05); wrist.rotation.z = 0.8; g.add(wrist);
  const thumb = new THREE.Group(); thumb.position.set(0.085, 0.0, 0.0); g.add(thumb);
  const th = mesh(new THREE.CapsuleGeometry(0.02, 0.045, 8, 12), m); th.rotation.z = Math.PI / 2 - 0.25; th.position.set(-0.035, 0.0, 0.0); thumb.add(th);
  /** k 0..1: the thumb swings in over the button and pushes it down */
  const setPress = (k: number) => { thumb.position.z = 0.012 + 0.03 * Math.min(1, k * 1.6); thumb.position.y = -0.004; thumb.rotation.y = -0.35 + 0.35 * k; thumb.position.z -= 0.006 * Math.max(0, k - 0.6) / 0.4; };
  return { g, setPress };
};

// ================================================================== GARY'S GARAGE WORKSHOP (origin = floor centre; back wall at z0)
export const GAR = { x0: -3.2, x1: 3.2, z0: -2.4, z1: 3.6, h: 2.9 };
export const BENCH = V(0.3, 0.92, -1.95);     // bench top centre
export const makeGarage = (T: TT, apt = false) => {
  const g = new THREE.Group(); const G = GAR, W = G.x1 - G.x0, D = G.z1 - G.z0;
  const conc = signTex(512, 512, (x, w, h) => { x.fillStyle = "#9a8e7e"; x.fillRect(0, 0, w, h); const r = R(71); noise(x, w, h, r, 90, 0.16);
    for (let i = 0; i < 6; i++) { x.fillStyle = "rgba(70,56,44,0.18)"; x.beginPath(); x.ellipse(r() * w, r() * h, 30 + r() * 60, 20 + r() * 40, r() * 3, 0, 7); x.fill(); }   // oil stains
    x.fillStyle = "rgba(60,48,38,0.45)"; x.fillRect(0, h / 2 - 2, w, 4); });
  const fl = mesh(new THREE.PlaneGeometry(W, D), std({ map: rep(conc, W / 3, D / 3), roughness: 0.7 }), false); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, (G.z0 + G.z1) / 2); g.add(fl);
  // walls: warm painted plank walls; pegboard panel behind the bench
  const planks = signTex(512, 512, (x, w, h) => { const n = 8; const r = R(73); for (let i = 0; i < n; i++) { x.fillStyle = ["#b8936a", "#c09c72", "#ac8860", "#c4a278"][Math.floor(r() * 4)]; x.fillRect(i * w / n, 0, w / n, h);
      for (let k = 0; k < 10; k++) { x.strokeStyle = "rgba(90,60,30,0.18)"; x.lineWidth = 1 + r() * 2; const px = i * w / n + r() * w / n; x.beginPath(); x.moveTo(px, 0); x.lineTo(px + 3, h); x.stroke(); }
      x.fillStyle = "rgba(50,30,15,0.6)"; x.fillRect(i * w / n, 0, 4, h); } });
  const wm = (w: number) => std({ map: rep(planks, w / 2.4, G.h / 2.4), roughness: 0.85 });
  const wall = (w: number, pos: THREE.Vector3, ry: number) => { const m = mesh(new THREE.PlaneGeometry(w, G.h), wm(w), false); m.position.copy(pos); m.rotation.y = ry; g.add(m); };
  wall(W, V(0, G.h / 2, G.z0), 0); wall(D, V(G.x0, G.h / 2, (G.z0 + G.z1) / 2), Math.PI / 2); wall(D, V(G.x1, G.h / 2, (G.z0 + G.z1) / 2), -Math.PI / 2); wall(W, V(0, G.h / 2, G.z1), Math.PI);
  const ceil = mesh(new THREE.PlaneGeometry(W, D), std({ color: "#6a5a48" }), false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, G.h, (G.z0 + G.z1) / 2); g.add(ceil);
  for (let i = -2; i <= 2; i++) { const j = mesh(new THREE.BoxGeometry(0.1, 0.16, D), std({ map: T.oak, color: "#8a6a48" })); j.position.set(i * 1.4, G.h - 0.08, (G.z0 + G.z1) / 2); g.add(j); }
  const peg = signTex(1024, 512, (x, w, h) => { x.fillStyle = "#c8a878"; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(70,50,30,0.55)"; for (let y = 16; y < h; y += 32) for (let xx = 16; xx < w; xx += 32) { x.beginPath(); x.arc(xx, y, 4, 0, 7); x.fill(); }
    // painted tool silhouettes (wrench, hammer, saw, pliers) as the outline board
    const tools: [number, number, number, number][] = [[120, 120, 40, 200], [260, 100, 180, 60], [520, 90, 220, 90], [820, 130, 50, 180], [340, 300, 60, 160], [640, 300, 160, 50]];
    x.fillStyle = "rgba(60,40,24,0.25)"; tools.forEach(([a, b, c, d]) => { x.fillRect(a, b, c, d); }); });
  const pegM = mesh(new THREE.PlaneGeometry(3.4, 1.4), std({ map: peg, roughness: 0.9 }), false); pegM.position.set(0.3, 1.75, G.z0 + 0.02); g.add(pegM);
  // tools hung on the pegboard (3D, simple + readable)
  const steel = std({ color: "#b8b4ac", metalness: 0.5, roughness: 0.35 }), red = std({ color: "#b8382a", roughness: 0.5 }), wood = std({ map: T.oak, color: "#b8885a" });
  const hang = (o: THREE.Object3D, x: number, y: number, rz = 0) => { o.position.set(x, y, G.z0 + 0.05); o.rotation.z = rz; g.add(o); };
  { const w = new THREE.Group(); const sh = mesh(roundedBox(0.04, 0.3, 0.015, 0.006, 2), steel); w.add(sh); const hd = mesh(new THREE.TorusGeometry(0.04, 0.014, 8, 16, 4.6), steel); hd.position.y = 0.17; hd.rotation.z = 0.8; w.add(hd); hang(w, -1.0, 1.75, 0.15); }
  { const h = new THREE.Group(); const hd = mesh(roundedBox(0.16, 0.05, 0.05, 0.01, 2), steel); hd.position.y = 0.16; h.add(hd); const hl = mesh(roundedBox(0.035, 0.32, 0.03, 0.01, 2), wood); h.add(hl); hang(h, -0.55, 1.8, -0.1); }
  { const s = new THREE.Group(); const bl = mesh(new THREE.BoxGeometry(0.5, 0.12, 0.004), steel); s.add(bl); const hd = mesh(roundedBox(0.12, 0.13, 0.025, 0.02, 2), red); hd.position.x = 0.3; s.add(hd); hang(s, 0.25, 2.05, 0.05); }
  { const p = new THREE.Group(); for (const s2 of [-1, 1]) { const a = mesh(roundedBox(0.03, 0.22, 0.02, 0.01, 2), red); a.position.x = s2 * 0.02; a.rotation.z = s2 * 0.15; p.add(a); } hang(p, 1.0, 1.75); }
  for (let i = 0; i < 5; i++) { const sd = mesh(roundedBox(0.03, 0.2, 0.03, 0.01, 2), [red, std({ color: "#e0b030" }), std({ color: "#2c5a9a" })][i % 3]); hang(sd, 1.35 + i * 0.12, 1.55); }
  // workbench (thick wooden top, legs, a shelf below with boxes) + vice + clutter
  const bench = new THREE.Group(); bench.position.set(BENCH.x, 0, BENCH.z); g.add(bench);
  { const top = mesh(roundedBox(2.6, 0.07, 0.75, 0.02, 2), std({ map: T.oak, color: "#c8945a", roughness: 0.6 })); top.position.y = 0.885; bench.add(top);
    for (const x of [-1.2, 1.2]) for (const z of [-0.3, 0.3]) { const l = mesh(roundedBox(0.08, 0.86, 0.08, 0.01, 2), std({ map: T.oak, color: "#8a5a34" })); l.position.set(x, 0.43, z); bench.add(l); }
    const sh = mesh(roundedBox(2.45, 0.04, 0.65, 0.01, 2), std({ map: T.oak, color: "#9a6a40" })); sh.position.y = 0.2; bench.add(sh);
    const r = R(91); for (let i = 0; i < 6; i++) { const bx = mesh(roundedBox(0.3 + r() * 0.2, 0.18 + r() * 0.1, 0.35, 0.02, 2), std({ color: ["#c8a070", "#b88a58", "#d8b888"][i % 3], roughness: 0.9 })); bx.position.set(-1.0 + i * 0.4, 0.33, 0); bench.add(bx); }
    const vice = mesh(roundedBox(0.16, 0.12, 0.14, 0.02, 2), std({ color: "#3a5a7a", metalness: 0.3, roughness: 0.5 })); vice.position.set(-1.1, 0.98, 0.25); bench.add(vice);
    const lampArm = new THREE.Group(); lampArm.position.set(1.05, 0.92, -0.2); bench.add(lampArm);
    const la1 = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 8), std({ color: "#2e5a4a" })); la1.position.set(0, 0.22, 0); la1.rotation.z = 0.3; lampArm.add(la1);
    const sh2 = mesh(new THREE.ConeGeometry(0.09, 0.12, 20, 1, true), std({ color: "#2e5a4a", side: THREE.DoubleSide })); sh2.position.set(-0.12, 0.45, 0.05); sh2.rotation.z = 2.4; lampArm.add(sh2);
    const bl = glow("#ffcf88", 0.35, 0.8); bl.position.set(-0.16, 0.4, 0.05); lampArm.add(bl);
    const LL = new THREE.PointLight("#ffbe78", 1.4, 3.0, 1.5); LL.position.set(-0.2, 0.35, 0.15); lampArm.add(LL);
    // clutter: coffee mug, screws tray, coiled wire, blueprint paper
    const bp = mesh(new THREE.PlaneGeometry(0.5, 0.36), std({ map: signTex(256, 180, (x, w, h) => { x.fillStyle = "#2a5a8a"; x.fillRect(0, 0, w, h); x.strokeStyle = "#cfe0f0"; x.lineWidth = 2; x.strokeRect(10, 10, w - 20, h - 20); x.beginPath(); x.arc(w / 2, h / 2, 40, 0, 7); x.moveTo(30, 40); x.lineTo(110, 120); x.stroke(); }) }), false);
    bp.rotation.x = -Math.PI / 2; bp.rotation.z = 0.2; bp.position.set(-0.55, 0.922, 0.05); bench.add(bp);
    const mug = mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.1, 14), std({ color: "#c84a3a" })); mug.position.set(0.75, 0.97, 0.2); bench.add(mug);
    const coil = mesh(new THREE.TorusGeometry(0.07, 0.012, 8, 24), std({ color: "#c03028" })); coil.rotation.x = Math.PI / 2; coil.position.set(-0.85, 0.93, -0.15); bench.add(coil); }
  // the hanging bulb over the bench (warm, lit at night) + its light pool
  const bulb = new THREE.Group(); bulb.position.set(0.1, G.h, -1.4); g.add(bulb);
  { const cord = mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.7, 6), std({ color: "#2a2420" })); cord.position.y = -0.35; bulb.add(cord);
    const shade = mesh(new THREE.ConeGeometry(0.18, 0.14, 24, 1, true), std({ color: "#3a5a48", side: THREE.DoubleSide, roughness: 0.5 })); shade.position.y = -0.74; bulb.add(shade);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.8, 1.0), toneMapped: false })); b.position.y = -0.8; bulb.add(b);
    const h = glow("#ffc070", 1.0, 0.6); h.position.y = -0.82; bulb.add(h); const L = new THREE.PointLight("#ffb870", 6, 7, 1.4); L.position.y = -0.9; bulb.add(L);
    const pl = pool(1.6, "#ffb060", 0.4); pl.position.set(0, -G.h + 0.012, 0); bulb.add(pl); }
  // roller garage door on the right wall (ribbed panels) + metal shelves with paint cans + boxes on the left
  // Shrink Ray: the apartment version has a real wooden front door on the right wall (hinged, opens inward) + a sunny window
  let door: THREE.Group | null = null;
  if (apt) { const dw = 1.0, dh = 2.15, dz = -1.45; door = new THREE.Group(); door.position.set(G.x1 - 0.06, 0, dz); door.rotation.y = -Math.PI / 2; g.add(door);
    const dm = std({ map: T.oak, color: "#8a5232", roughness: 0.55 });
    const leaf = mesh(roundedBox(dw, dh, 0.06, 0.02, 2), dm); leaf.position.set(dw / 2, dh / 2, 0); door.add(leaf);
    for (const y of [0.55, 1.5]) { const pnl = mesh(roundedBox(dw * 0.7, 0.62, 0.02, 0.02, 2), std({ map: T.oak, color: "#9a6240" })); pnl.position.set(dw / 2, y, 0.035); door.add(pnl); }
    const kn = mesh(new THREE.SphereGeometry(0.035, 12, 8), std({ color: "#d8a850", metalness: 0.6, roughness: 0.3 })); kn.position.set(dw - 0.1, 1.0, 0.07); door.add(kn);
    // the doorway: frame + the warm sunlit hall behind (seen when the door opens)
    const frM = std({ color: "#ece0c8" }); for (const [w, h, z, y] of [[0.1, dh + 0.1, dz - 0.05, dh / 2], [0.1, dh + 0.1, dz + dw + 0.05, dh / 2], [dw + 0.2, 0.1, dz + dw / 2, dh + 0.05]] as number[][]) { const b = mesh(roundedBox(0.14, h, w, 0.02, 2), frM); b.position.set(G.x1 - 0.04, y, z); g.add(b); }
    const hall = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ map: signTex(128, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#fff0c8"); gr.addColorStop(1, "#e8b870"); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = "rgba(160,110,60,0.35)"; x.fillRect(0, h * 0.82, w, h * 0.18); }) }));
    hall.position.set(G.x1 + 0.02, dh / 2, dz + dw / 2); hall.rotation.y = -Math.PI / 2; g.add(hall);
    const sunW = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), new THREE.MeshBasicMaterial({ map: signTex(128, 96, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#9cc4e8"); gr.addColorStop(1, "#f4d8a0"); x.fillStyle = gr; x.fillRect(0, 0, w, h); x.fillStyle = "#e8d4b0"; x.fillRect(w / 2 - 2, 0, 4, h); x.fillRect(0, h / 2 - 2, w, 4); }) }));
    sunW.position.set(G.x1 - 0.02, 1.75, 1.4); sunW.rotation.y = -Math.PI / 2; g.add(sunW);
    for (const [w, h, z, y] of [[0.08, 0.9, 0.85, 1.75], [0.08, 0.9, 1.95, 1.75], [1.2, 0.08, 1.4, 2.2], [1.3, 0.1, 1.4, 1.3]] as number[][]) { const b = mesh(roundedBox(0.1, h, w, 0.02, 2), frM); b.position.set(G.x1 - 0.05, y, z); g.add(b); } }
  if (!apt) { const doorT = signTex(256, 512, (x, w, h) => { x.fillStyle = "#cfc6b4"; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { x.fillStyle = "rgba(80,70,60,0.35)"; x.fillRect(0, y, w, 3); x.fillStyle = "rgba(255,250,240,0.3)"; x.fillRect(0, y + 3, w, 2); } });
    const d = mesh(new THREE.PlaneGeometry(3.0, 2.3), std({ map: doorT, roughness: 0.6, metalness: 0.2 }), false); d.position.set(G.x1 - 0.02, 1.15, 0.9); d.rotation.y = -Math.PI / 2; g.add(d); }
  { const sh = new THREE.Group(); sh.position.set(G.x0 + 0.3, 0, 0.2); sh.rotation.y = Math.PI / 2; g.add(sh); const pm = std({ color: "#5a5a58", metalness: 0.4, roughness: 0.5 });
    for (const x of [-0.7, 0.7]) for (const z of [-0.2, 0.2]) { const p = mesh(roundedBox(0.04, 2.0, 0.04, 0.01, 2), pm); p.position.set(x, 1.0, z); sh.add(p); }
    const r = R(93); for (const y of [0.15, 0.7, 1.25, 1.8]) { const b = mesh(roundedBox(1.46, 0.03, 0.46, 0.01, 2), pm); b.position.y = y; sh.add(b);
      let x = -0.62; while (x < 0.6) { const c = r(); const w = 0.14 + r() * 0.18; const o = c < 0.5 ? mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.2, 16), std({ color: ["#c8382a", "#e0b030", "#3a6a9a", "#e8e4dc"][Math.floor(r() * 4)], metalness: 0.3, roughness: 0.4 }))
          : mesh(roundedBox(w, 0.2 + r() * 0.1, 0.32, 0.02, 2), std({ color: ["#c8a070", "#b88a58"][Math.floor(r() * 2)], roughness: 0.9 })); o.position.set(x + w / 2, y + 0.12, 0); sh.add(o); x += w + 0.05; } } }
  return { g, bench, bulb, door };
};

// ---------------------------------------------------------------- the FAILED INVENTIONS
/** a toaster-robot: chrome toaster body with two slots + bread, a dome head with bulb eyes, spring arms, little legs.
 *  apart(k) 0..1 = falls apart (head pops off, arms spring away, toast pops, body tips) */
export const makeToasterBot = () => {
  const g = new THREE.Group(); const chrome = std({ color: "#d8d2c4", metalness: 0.55, roughness: 0.28 }), dark = std({ color: "#3a3430" }), red = std({ color: "#c03a2a", roughness: 0.5 });
  const body = new THREE.Group(); body.position.y = 0.2; g.add(body);
  const b = mesh(roundedBox(0.34, 0.24, 0.2, 0.06, 4), chrome); body.add(b);
  for (const x of [-0.07, 0.07]) { const sl = mesh(roundedBox(0.04, 0.02, 0.16, 0.008, 2), dark); sl.position.set(x, 0.121, 0); body.add(sl); }
  const toast = [-0.07, 0.07].map((x) => { const t2 = mesh(roundedBox(0.035, 0.12, 0.13, 0.02, 2), std({ color: "#d89a50", roughness: 0.9 })); t2.position.set(x, 0.1, 0); body.add(t2); return t2; });
  const lever = mesh(roundedBox(0.03, 0.03, 0.05, 0.01, 2), red); lever.position.set(0.18, 0.02, 0); body.add(lever);
  const head = new THREE.Group(); head.position.set(0, 0.42, 0); g.add(head);
  { const h = mesh(new THREE.SphereGeometry(0.1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), chrome); head.add(h); const nk = mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.06, 8), dark); nk.position.y = -0.03; head.add(nk);
    for (const x of [-0.04, 0.04]) { const e = mesh(new THREE.SphereGeometry(0.022, 12, 8), std({ color: "#ffd070", emissive: "#ffb030", emissiveIntensity: 1.2 })); e.position.set(x, 0.04, 0.085); head.add(e); }
    const ant = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.08, 6), dark); ant.position.y = 0.13; head.add(ant); }
  const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.18, 0.28, 0); g.add(a);
    const sp = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 14 }, (_, i) => V(s * i * 0.012, -i * 0.006, 0.02 * Math.sin(i * 1.6)))), 40, 0.006, 6), chrome); a.add(sp);
    const cl = mesh(new THREE.SphereGeometry(0.025, 10, 8), red); cl.position.set(s * 0.17, -0.08, 0); a.add(cl); return a; });
  const legs = [-1, 1].map((s) => { const l = mesh(roundedBox(0.05, 0.1, 0.06, 0.015, 2), dark); l.position.set(s * 0.1, 0.05, 0); g.add(l); return l; });
  const sparkM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.4, 1.2), toneMapped: false });
  const sparks = Array.from({ length: 14 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.001, 0.05, 4), sparkM); m.geometry.rotateX(Math.PI / 2); g.add(m); return m; });
  const flash = glow("#ffd890", 0.6, 0); flash.position.y = 0.3; g.add(flash);
  const apart = (k: number, t: number) => { const a = Math.max(0, k);
    head.position.set(0.12 * a, 0.42 + 0.5 * a - 1.2 * a * a, 0.1 * a); head.rotation.set(a * 3, 0, a * 2);
    arms.forEach((ar, i) => { const s = i ? 1 : -1; ar.position.set(s * (0.18 + 0.3 * a), 0.28 + 0.2 * a - 0.48 * a * a, 0.05 * a); ar.rotation.z = s * a * 2.4; });
    toast.forEach((tt, i) => { tt.position.y = 0.1 + 0.45 * a - 0.5 * a * a * (i ? 1.2 : 0.9); tt.rotation.x = a * (i ? 4 : -3); });
    body.rotation.z = -0.5 * a; body.position.y = 0.2 - 0.05 * a; legs.forEach((l, i) => (l.rotation.z = (i ? 1 : -1) * 0.6 * a));
    const sp = k > -0.6 && k < 0.6; sparks.forEach((s, i) => { s.visible = sp; const ph = ((t * 2.2 + rnd(i)) % 0.4) / 0.4, an = rnd(i * 3) * 6.28; s.position.set(Math.cos(an) * 0.1 * (1 + ph * 3), 0.3 + ph * 0.3 - ph * ph * 0.4, Math.sin(an) * 0.1 * (1 + ph * 3));
      s.lookAt(g.localToWorld(V(Math.cos(an) * 2, 1.2, Math.sin(an) * 2))); });
    flash.material.opacity = sp ? 0.5 + 0.3 * Math.sin(t * 40) * 0.5 : 0; };
  apart(-1, 0);
  return { g, apart };
};
/** a home-made JET-PACK (two soda-bottle tanks on a backboard, straps, nozzles); flame(k) + smoke puffs */
export const makeJetpack = () => {
  const g = new THREE.Group(); const tankM = std({ color: "#c84a2e", metalness: 0.35, roughness: 0.4 }), board = std({ color: "#5a4a3a" }), noz = std({ color: "#5a5652", metalness: 0.6, roughness: 0.3 });
  const bd = mesh(roundedBox(0.36, 0.46, 0.04, 0.03, 3), board); g.add(bd);
  for (const x of [-0.13, 0.13]) { const tk = mesh(lathe([[0, -0.26], [0.07, -0.25], [0.085, -0.18], [0.085, 0.16], [0.05, 0.24], [0.02, 0.27], [0, 0.27]], 20), tankM); tk.position.set(x, 0, 0.07); g.add(tk);
    const nz = mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.08, 16), noz); nz.position.set(x, -0.3, 0.07); g.add(nz);
    const tp = mesh(new THREE.BoxGeometry(0.18, 0.04, 0.005), std({ color: "#8e9294" })); tp.position.set(x, 0.05, 0.157); g.add(tp); }
  const fM = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.6, 0.5), toneMapped: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const flames = [-0.13, 0.13].map((x) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.3, 12), fM); f.rotation.x = Math.PI; f.position.set(x, -0.48, 0.07); g.add(f); return f; });
  const smoke = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex(), color: "#8a8078", transparent: true, depthWrite: false, opacity: 0 })); g.add(s); return s; });
  /** k = thrust 0..1 (sputters), t time */
  const set = (k: number, t: number, sputter = 0) => { flames.forEach((f, i) => { const fl = k * (0.6 + 0.4 * Math.sin(t * 50 + i * 2)); f.scale.set(1, Math.max(0.01, fl), 1); f.visible = fl > 0.03; f.position.y = -0.34 - 0.15 * fl; });
    smoke.forEach((s, i) => { const ph = ((t * 1.6 + i / 10) % 1); const on = sputter > 0 ? sputter : 0; s.material.opacity = on * 0.55 * (1 - ph); s.position.set((i % 2 ? 0.13 : -0.13) + 0.1 * Math.sin(i * 3 + t), -0.4 - ph * 0.6, 0.1 + ph * 0.2); s.scale.setScalar(0.12 + ph * 0.4); }); };
  set(0, 0);
  return { g, set };
};
let SMOKE: THREE.Texture | null = null;
const smokeTex = () => SMOKE ?? (SMOKE = signTex(128, 128, (x) => { for (let i = 0; i < 6; i++) { const cx = 40 + (i % 3) * 24, cy = 44 + Math.floor(i / 3) * 30, r = 30; const gr = x.createRadialGradient(cx, cy, 0, cx, cy, r); gr.addColorStop(0, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = gr; x.fillRect(0, 0, 128, 128); } }));
/** an UMBRELLA-COPTER: a striped umbrella canopy on a pole with a little motor; spin + collapse(k) folds the ribs down */
export const makeUmbrella = () => {
  const g = new THREE.Group(); const pole = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.9, 8), std({ color: "#5a4a3a" })); pole.position.y = 0.45; g.add(pole);
  const motor = mesh(roundedBox(0.1, 0.1, 0.1, 0.02, 2), std({ color: "#3a6a8a", metalness: 0.3 })); motor.position.y = 0.85; g.add(motor);
  const rot = new THREE.Group(); rot.position.y = 0.92; g.add(rot);
  const n = 8; const panels: THREE.Mesh[] = []; const cols = ["#d8402e", "#f2e6c8"];
  for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2; const geo = new THREE.BufferGeometry(); const R0 = 0.55;
    geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.12, 0, Math.cos(a0) * R0, 0, Math.sin(a0) * R0, Math.cos(a1) * R0, 0, Math.sin(a1) * R0], 3)); geo.computeVertexNormals();
    const p = mesh(geo, std({ color: cols[i % 2], side: THREE.DoubleSide, roughness: 0.8 })); rot.add(p); panels.push(p); }
  const set = (spin: number, collapse: number) => { rot.rotation.y = spin; rot.scale.set(1 - 0.75 * collapse, 1 + 2.5 * collapse, 1 - 0.75 * collapse); };
  return { g, set };
};

// ================================================================== the NIGHT ROOFTOP (city lights all round)
export const makeRooftop = () => {
  const g = new THREE.Group();
  const gravel = signTex(512, 512, (x, w, h) => { x.fillStyle = "#6a6058"; x.fillRect(0, 0, w, h); const r = R(77); for (let i = 0; i < 3000; i++) { x.fillStyle = r() > 0.5 ? "rgba(200,180,160,0.4)" : "rgba(40,30,24,0.4)"; x.beginPath(); x.arc(r() * w, r() * h, 1 + r() * 2, 0, 7); x.fill(); } });
  const fl = mesh(new THREE.PlaneGeometry(14, 14), std({ map: rep(gravel, 5, 5), roughness: 0.95 }), false); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const par = std({ color: "#8a6a58", roughness: 0.8 });
  for (const [x, z, w, d] of [[0, -5, 10, 0.3], [-5, 0, 0.3, 10], [5, 0, 0.3, 10]]) { const p = mesh(roundedBox(w, 0.9, d, 0.04, 2), par); p.position.set(x, 0.45, z); g.add(p); }
  const ac = mesh(roundedBox(1.2, 0.9, 0.8, 0.06, 3), std({ color: "#a8a8a0", metalness: 0.3, roughness: 0.5 })); ac.position.set(2.6, 0.45, -2.4); g.add(ac);
  const fan = mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 20), std({ color: "#4a4a48" })); fan.position.set(2.6, 0.92, -2.4); g.add(fan);
  // water tower on legs (classic city roof)
  { const wt = new THREE.Group(); wt.position.set(-3.0, 0, -3.6); g.add(wt); const wood2 = std({ color: "#7a5a3a", roughness: 0.9 });
    const tank = mesh(lathe([[0, 0], [0.9, 0], [0.9, 1.6], [0.6, 2.1], [0, 2.3]], 24), wood2); tank.position.y = 1.4; wt.add(tank);
    for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const l = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.4, 8), std({ color: "#3a3430" })); l.position.set(x, 0.7, z); wt.add(l); } }
  const cityT = signTex(2048, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#0e1838"); gr.addColorStop(0.55, "#2a2850"); gr.addColorStop(1, "#8a5a50"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    const r = R(81); for (let i = 0; i < 120; i++) { x.fillStyle = "rgba(255,245,220,0.8)"; x.fillRect(r() * w, r() * h * 0.4, 2, 2); }
    let px = 0; while (px < w) { const bw = 40 + r() * 110, bh = 120 + r() * 330; x.fillStyle = ["#1c1a30", "#24203a", "#18162a"][Math.floor(r() * 3)]; x.fillRect(px, h - bh, bw, bh);
      for (let yy = h - bh + 10; yy < h - 6; yy += 15) for (let xx = px + 6; xx < px + bw - 8; xx += 12) if (r() < 0.45) { x.fillStyle = r() < 0.7 ? "#ffc870" : "#ffe6b0"; x.fillRect(xx, yy, 6, 8); } px += bw + 5; }
    const gm = x.createRadialGradient(w * 0.7, h * 0.18, 0, w * 0.7, h * 0.18, 60); gm.addColorStop(0, "rgba(255,248,225,1)"); gm.addColorStop(0.3, "rgba(255,240,200,0.9)"); gm.addColorStop(0.32, "rgba(255,230,180,0.25)"); gm.addColorStop(1, "rgba(255,220,160,0)"); x.fillStyle = gm; x.fillRect(w * 0.7 - 60, h * 0.18 - 60, 120, 120); });
  const city = new THREE.Mesh(new THREE.CylinderGeometry(28, 28, 22, 48, 1, true), new THREE.MeshBasicMaterial({ map: cityT, side: THREE.BackSide, toneMapped: true })); city.position.y = 4; g.add(city);
  const L = new THREE.PointLight("#ffd0a0", 3, 10, 1.4); L.position.set(0, 3, 2); g.add(L);
  const moonL = new THREE.DirectionalLight("#b8c0e8", 0.6); moonL.position.set(5, 8, -3); g.add(moonL);
  return { g };
};

// ================================================================== the POLICE PRESS ROOM (podium + mics, seal backdrop, soft flashes)
export const PODIUM = V(0, 0, -0.6);
export const makePress = (T: TT) => {
  const g = new THREE.Group();
  const fl = mesh(new THREE.PlaneGeometry(12, 10), std({ color: "#5a4636", roughness: 0.6 }), false); fl.rotation.x = -Math.PI / 2; g.add(fl);
  const carpet = mesh(new THREE.PlaneGeometry(5, 3), std({ color: "#7a2a2a", roughness: 0.95 }), false); carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.004, -0.8); g.add(carpet);
  const bd = signTex(1024, 512, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#22385a"); gr.addColorStop(1, "#16263e"); x.fillStyle = gr; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const cx = 90 + i * 170 + (j % 2) * 85, cy = 90 + j * 160; x.fillStyle = "rgba(232,196,90,0.25)"; x.beginPath();
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 14 : 34; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.fill(); }
    x.fillStyle = "#e8c45a"; x.font = "bold 46px AlfaSlab, serif"; x.textAlign = "center"; x.fillText("CITY POLICE", w / 2, h - 40); });
  const back = mesh(new THREE.PlaneGeometry(7, 3.5), std({ map: bd, roughness: 0.8 }), false); back.position.set(0, 1.75, -2.2); g.add(back);
  // flags either side
  for (const [x, c] of [[-2.2, "#2c4a8a"], [2.2, "#8a2c2a"]] as [number, string][]) { const p = mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 8), std({ color: "#d8b050", metalness: 0.5 })); p.position.set(x, 1.2, -1.9); g.add(p);
    const f = mesh(new THREE.PlaneGeometry(0.7, 0.9, 6, 1), std({ color: c, side: THREE.DoubleSide, roughness: 0.8 })); f.position.set(x + 0.36, 1.9, -1.9); g.add(f); }
  // podium (wood, rounded, seal on the front) + a cluster of mics on stalks
  const pod = new THREE.Group(); pod.position.copy(PODIUM); g.add(pod);
  { const body = mesh(roundedBox(0.75, 1.0, 0.45, 0.05, 3), std({ map: T.oak, color: "#9a6a40", roughness: 0.5 })); body.position.y = 0.5; pod.add(body);
    const top = mesh(roundedBox(0.85, 0.05, 0.55, 0.02, 2), std({ map: T.oak, color: "#7a4a28" })); top.position.y = 1.03; top.rotation.x = -0.12; pod.add(top);
    const seal = mesh(new THREE.CircleGeometry(0.16, 32), std({ map: signTex(128, 128, (x, w, h) => { x.fillStyle = "#e8c45a"; x.beginPath(); x.arc(w / 2, h / 2, 60, 0, 7); x.fill(); x.fillStyle = "#22385a"; x.beginPath(); x.arc(w / 2, h / 2, 46, 0, 7); x.fill(); x.fillStyle = "#e8c45a";
      x.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 14 : 34; x.lineTo(w / 2 + Math.cos(a) * rr, h / 2 + Math.sin(a) * rr); } x.fill(); }), metalness: 0.2 }), false); seal.position.set(0, 0.6, 0.226); pod.add(seal);
    const micCols = ["#2a2a2c", "#c03028", "#2c5a9a", "#e0b030", "#2a2a2c"]; micCols.forEach((c, i) => { const a = (i - 2) * 0.22; const st = mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 6), std({ color: "#3a3a3a" })); st.position.set(Math.sin(a) * 0.12, 1.2, 0.12); st.rotation.set(0.5, 0, -a); pod.add(st);
      const hd = mesh(new THREE.SphereGeometry(0.035, 12, 10), std({ color: c, roughness: 0.8 })); hd.scale.set(1, 1.3, 1); hd.position.set(Math.sin(a) * 0.12 + Math.sin(-a) * 0.17 * -1, 1.36, 0.26); pod.add(hd); }); }
  const key = new THREE.SpotLight("#ffe0b8", 18, 9, 0.6, 0.6, 1.4); key.position.set(-1.5, 3.6, 2.5); key.target.position.copy(PODIUM).add(V(0, 1.2, 0)); g.add(key); g.add(key.target);
  const fill = new THREE.PointLight("#ffcc99", 3, 8, 1.4); fill.position.set(1.8, 2.4, 1.5); g.add(fill);
  // soft camera flashes (from the reporters' cameras): a warm-white glow that pops and fades over ~0.25 s, never a strobe
  const flashes = Array.from({ length: 4 }, () => { const s = glow("#fff4e0", 0.9, 0); g.add(s); return s; });
  const flashL = new THREE.PointLight("#fff0dc", 0, 6, 1.5); g.add(flashL);
  const tickFlash = (t: number, spots: THREE.Vector3[], times: number[]) => { let best = 0; flashes.forEach((s, i) => { s.material.opacity = 0; });
    times.forEach((t0, i) => { const a = t - t0; if (a < 0 || a > 0.28) return; const k = Math.exp(-a * 12) * (a < 0.03 ? a / 0.03 : 1); const s = flashes[i % flashes.length]; s.position.copy(spots[i % spots.length]); s.material.opacity = 0.85 * k; s.scale.setScalar(0.5 + 0.4 * k); if (k > best) { best = k; flashL.position.copy(spots[i % spots.length]); } });
    flashL.intensity = 4 * best; };
  return { g, pod, tickFlash };
};

// ================================================================== small things
/** a wall CALENDAR with a big date; flip(k) tears/turns the top page, day number set by page() */
export const makeCalendar = () => {
  const g = new THREE.Group(); const tex = (n: number) => signTex(256, 320, (x, w, h) => { x.fillStyle = "#f6efe0"; x.fillRect(0, 0, w, h); x.fillStyle = "#c0302a"; x.fillRect(0, 0, w, 70); x.fillStyle = "#fff4e0"; x.font = "bold 40px AlfaSlab, serif"; x.textAlign = "center"; x.fillText("MAY", w / 2, 50);
    x.fillStyle = "#2a1c14"; x.font = "bold 150px AlfaSlab, serif"; x.fillText(String(n), w / 2, 230); x.font = "bold 26px sans-serif"; x.fillText(["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"][n % 7], w / 2, 290); });
  const texs = Array.from({ length: 31 }, (_, i) => tex(i + 1));
  const back = mesh(roundedBox(0.44, 0.56, 0.02, 0.01, 2), std({ color: "#5a3a24" })); g.add(back);
  const under = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshStandardMaterial({ map: texs[1], roughness: 0.9 })); under.position.z = 0.012; g.add(under);
  const pivot = new THREE.Group(); pivot.position.set(0, 0.25, 0.016); g.add(pivot);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshStandardMaterial({ map: texs[0], roughness: 0.9, side: THREE.DoubleSide })); top.position.y = -0.25; pivot.add(top);
  /** day d (1..31) on the top page; k 0..1 the top page flipping up and over */
  const set = (d: number, k: number) => { const i = Math.max(0, Math.min(30, d - 1)); (top.material as THREE.MeshStandardMaterial).map = texs[i]; (under.material as THREE.MeshStandardMaterial).map = texs[Math.min(30, i + 1)]; pivot.rotation.x = -3.0 * k; top.visible = k < 0.98; };
  return { g, set };
};
/** the gold COPY SCAN: a glowing horizontal band + scan lines sweeping down over a person (y from top to bottom) */
export const makeScan = () => {
  const g = new THREE.Group(); const tx = signTex(64, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,210,120,0)"); gr.addColorStop(0.5, "rgba(255,230,160,1)"); gr.addColorStop(1, "rgba(255,210,120,0)"); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
  const band = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.35), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color(2.2, 1.6, 0.7), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); g.add(band);
  const lineM = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.0, 0.9), transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.012), lineM); g.add(line);
  const grid = Array.from({ length: 8 }, (_, i) => { const l = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.004), lineM); l.position.y = 0.06 * (i + 1); g.add(l); return l; });
  const set = (y: number, k: number) => { band.position.y = y; line.position.y = y; grid.forEach((l, i) => { l.position.y = y + 0.05 * (i + 1); l.material.opacity = 0.5 * k * (1 - i / 8); }); band.material.opacity = k; lineM.opacity = 0.9 * k; g.visible = k > 0.01; };
  return { g, set };
};
/** a stack of fat duffel bags (montage "bags piling up") */
export const makeBagPile = (makeOne: () => { g: THREE.Group; setFill: (k: number) => void }, n = 7) => {
  const g = new THREE.Group(); const bags = Array.from({ length: n }, (_, i) => { const b = makeOne(); b.setFill(1); const L = Math.floor(i / 3); b.g.position.set(((i % 3) - 1) * 0.7 + L * 0.2, L * 0.4, (i % 2) * 0.1); b.g.rotation.y = (rnd(i) - 0.5) * 0.4; b.g.scale.setScalar(0.85); g.add(b.g); return b.g; });
  /** count k = how many bags are there (the last one drops in from above) */
  const set = (k: number) => bags.forEach((b, i) => { const L = Math.floor(i / 3), base = L * 0.4; const a = k - i; b.visible = a > 0; b.position.y = base + (a < 1 ? 1.2 * (1 - a) * (1 - a) : 0); });
  return { g, set };
};
