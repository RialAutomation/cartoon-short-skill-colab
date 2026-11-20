// SET #12: TRAIN STATION (LIBRARY_PLAN.md item 12; first used by the Train Pushers Short).
// Two styles from one build:
//  - "tokyo": a rush-hour JR commuter platform (warm beige tiles, yellow tactile strip, white line, door marks,
//    pillars, hanging station-name sign, clock, vending machine, kiosk, benches, canopy with beams + warm lamps) and
//    an E235-style commuter train (rounded stainless body, green bands, 4 double sliding doors per side with tall
//    windows + rubber edges + door lamps, big windows, black sloped glass front, headlights, orange LED sign,
//    roof vents + pantograph, bogies on rails). Inside: green moquette benches, stainless dividers + poles, hand straps,
//    luggage racks, hanging ad posters, ad frames, LCD screens, ceiling light panels, grey speckled floor.
//  - "nyc": the same set as a 1920s New York subway: cream tile walls with a mosaic band + name tablet, dark-green iron
//    columns, caged bare bulbs, wooden turnstiles, a maroon riveted car with small arched windows and rattan seats.
// Library: library/vehicles/quaternius_public_transport/Train.glb (CC0) is the starting point: its proportions set the
// car's section, and its wheel/underframe part (the "Black" mesh below the floor) is reused, restyled, on the bogies.
// The body is rebuilt rounded (bevelled extrusion), the interior and the station by hand (the packs have neither).
// One call: `const ts = await loadTrainStation(url, env, { style: "tokyo" })`; add `ts.root`.
// World frame: platform top y = 0 (= the car floor), platform from the edge z = 0 back to z = 7.5, track along x,
// car centre line at z = -1.6 (doors on the +z side face the platform). `ts.setDoors(k)` 0 = shut .. 1 = open.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { cloudHD } from "../../common/paint";

export const PACKS = { PT: "quaternius_public_transport/" };
const R = Math.PI / 2, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export type Style = "tokyo" | "nyc";
/** car geometry (m): length, half width, body bottom, roof shoulder, roof top; door + window layout along x */
export const CAR = { L: 15, hw: 1.45, y0: -0.62, ys: 2.4, yt: 2.78, zc: -1.6 };
export const DOOR = { w: 1.32, h: 2.05, n: 4 };
export const doorX = (i: number) => -CAR.L / 2 + CAR.L * (i + 0.5) / DOOR.n;
const WIN = { y0: 0.95, y1: 1.95 };

const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const rbox = (p: THREE.Object3D, w: number, h: number, d: number, r: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.max(1e-3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3))), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
let SEED = 3; const rnd = () => { SEED = (SEED * 16807) % 2147483647; return (SEED - 1) / 2147483646; };
const ctex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const JP = '"IPAGothic", "IPAPGothic", sans-serif';

// ------------------------------------------------------------------ the car body (rounded, bevelled extrusion)
/** the car cross-section (z, y): straight lower sides, slight tumblehome, a curved roof */
const section = (inset = 0) => {
  const s = new THREE.Shape(), hw = CAR.hw - inset, y0 = CAR.y0 + inset, ys = CAR.ys - inset * 0.5, yt = CAR.yt - inset;
  s.moveTo(-hw + 0.08, y0); s.lineTo(hw - 0.08, y0); s.quadraticCurveTo(hw, y0, hw, y0 + 0.1);
  s.lineTo(hw, ys - 0.25); s.quadraticCurveTo(hw, ys, hw - 0.18, ys + 0.12); s.quadraticCurveTo(0, yt + 0.12, -hw + 0.18, ys + 0.12);
  s.quadraticCurveTo(-hw, ys, -hw, ys - 0.25); s.lineTo(-hw, y0 + 0.1); s.quadraticCurveTo(-hw, y0, -hw + 0.08, y0);
  return s;
};
/** openings in the side walls (car frame x, y): door openings + windows between them */
const openings = () => {
  const o: [number, number, number, number][] = [];   // x0, x1, y0, y1
  for (let i = 0; i < DOOR.n; i++) { const x = doorX(i); o.push([x - DOOR.w / 2, x + DOOR.w / 2, 0.02, DOOR.h]); }
  for (let i = 0; i <= DOOR.n; i++) { const a = i === 0 ? -CAR.L / 2 + 0.55 : doorX(i - 1) + DOOR.w / 2 + 0.3, b = i === DOOR.n ? CAR.L / 2 - 0.55 : doorX(i) - DOOR.w / 2 - 0.3; if (b - a > 0.5) o.push([a, b, WIN.y0, WIN.y1]); }
  return o;
};
/** cut the openings out of a material on both sides (|z| > zMin): per-pixel discard in car-local coordinates */
const cutOpenings = <T extends THREE.Material>(m: T, zMin: number) => {
  const O = openings();
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vCarP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvCarP = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vCarP;").replace("void main() {",
      "void main() {\n  if (abs(vCarP.z) > " + zMin.toFixed(3) + ") { " + O.map(([a, b, c, d]) => `if (vCarP.x > ${a.toFixed(3)} && vCarP.x < ${b.toFixed(3)} && vCarP.y > ${c.toFixed(3)} && vCarP.y < ${d.toFixed(3)}) discard;`).join(" ") + " }");
  };
  m.customProgramCacheKey = () => "carcut" + zMin; return m;
};
/** brushed stainless with soft vertical streaks (tokyo) / riveted maroon steel (nyc) */
const skinTex = (style: Style) => ctex(1024, 512, (g) => {
  if (style === "tokyo") { g.fillStyle = "#c9cdd2"; g.fillRect(0, 0, 1024, 512); for (let k = 0; k < 700; k++) { const x = rnd() * 1024; g.fillStyle = `rgba(${rnd() < 0.5 ? "255,255,255" : "90,96,104"},${0.05 + rnd() * 0.06})`; g.fillRect(x, 0, 1 + rnd() * 3, 512); } }
  else { g.fillStyle = "#7a2a26"; g.fillRect(0, 0, 1024, 512); for (let k = 0; k < 1500; k++) { g.fillStyle = `rgba(40,10,8,${0.05 + rnd() * 0.06})`; g.fillRect(rnd() * 1024, rnd() * 512, 4, 4); }
    g.fillStyle = "rgba(30,8,6,0.55)"; for (let x = 8; x < 1024; x += 32) { for (const y of [40, 250, 470]) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } }
    g.fillStyle = "rgba(255,220,200,0.1)"; for (let x = 0; x < 1024; x += 128) g.fillRect(x, 0, 3, 512); }
});
type Car = { g: THREE.Group; leaves: { g: THREE.Group; x0: number; dir: number }[] };
/** one car: rounded body, openings, glass, rubber frames, bands, doors, interior, roof kit, bogies, optional front */
const makeCar = (style: Style, env: THREE.Texture | undefined, o: { front?: boolean; underframe?: THREE.Object3D | null; interior?: boolean } = {}): Car => {
  const g = new THREE.Group(), tok = style === "tokyo";
  const skin = skinTex(style); skin.repeat.set(CAR.L / 6, 1);
  const bodyM = cutOpenings(new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: skin, metalness: tok ? 0.55 : 0.2, roughness: tok ? 0.32 : 0.45, clearcoat: tok ? 0.4 : 0.6, envMap: env, envMapIntensity: 0.9 }), CAR.hw - 0.12);
  const geo = new THREE.ExtrudeGeometry(section(0.08), { depth: CAR.L - 0.3, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.08, bevelSegments: 4, curveSegments: 18 });   // inset = bevel: the outer skin lands on the nominal section
  geo.translate(0, 0, -(CAR.L - 0.3) / 2); geo.rotateY(R);   // extrusion along x, section in (z, y)
  const body = new THREE.Mesh(geo, bodyM); body.castShadow = body.receiveShadow = true; g.add(body);
  // inner liner (seen from inside): cream panels, same openings
  const liner = new THREE.ExtrudeGeometry(section(0.07), { depth: CAR.L - 0.5, bevelEnabled: false, curveSegments: 18 }); liner.translate(0, 0, -(CAR.L - 0.5) / 2); liner.rotateY(R);
  const linerM = cutOpenings(std(tok ? "#efe8da" : "#c8a878", { side: THREE.BackSide, roughness: 0.8 }), CAR.hw - 0.2);
  const ln = new THREE.Mesh(liner, linerM); ln.receiveShadow = true; g.add(ln);
  // glass in the windows (tinted, reflective) + rubber frames round every opening
  const glassM = new THREE.MeshPhysicalMaterial({ color: tok ? "#d8e6ee" : "#e8dcc0", transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.1, envMap: env, depthWrite: false, side: THREE.DoubleSide });
  const rubber = std("#22252a", { roughness: 0.7 });
  for (const [a, b, c, d] of openings()) for (const s of [-1, 1]) {
    const isDoor = c < 0.1, z = s * (CAR.hw + 0.005);
    if (!isDoor) { const p = new THREE.Mesh(new THREE.PlaneGeometry(b - a, d - c), glassM); p.position.set((a + b) / 2, (c + d) / 2, s * (CAR.hw - 0.04)); p.renderOrder = 3; g.add(p); }
    const fr = (x: number, y: number, w: number, h: number) => rbox(g, w, h, 0.05, 0.02, rubber, x, y, z);
    if (tok || isDoor) { fr((a + b) / 2, d + 0.025, b - a + 0.06, 0.05); if (!isDoor) fr((a + b) / 2, c - 0.025, b - a + 0.06, 0.05); fr(a - 0.025, (c + d) / 2, 0.05, d - c + 0.05); fr(b + 0.025, (c + d) / 2, 0.05, d - c + 0.05); }
    else { // nyc: small arched windows inside the big opening (a wooden frame with 2-3 arched panes)
      const n = Math.max(2, Math.round((b - a) / 0.75)); for (let i = 0; i < n; i++) { const x = a + (b - a) * (i + 0.5) / n, w = (b - a) / n - 0.12;
        const pane = new THREE.Shape(); pane.moveTo(-w / 2, -0.4); pane.lineTo(w / 2, -0.4); pane.lineTo(w / 2, 0.2); pane.absarc(0, 0.2, w / 2, 0, Math.PI, false); pane.lineTo(-w / 2, -0.4);
        const hole = new THREE.Shape(); hole.moveTo(-1, -1); hole.lineTo(1, -1); hole.lineTo(1, 1); hole.lineTo(-1, 1); hole.lineTo(-1, -1);
        const frameShape = new THREE.Shape(); frameShape.moveTo(-(b - a) / n / 2, -0.5); frameShape.lineTo((b - a) / n / 2, -0.5); frameShape.lineTo((b - a) / n / 2, 0.52); frameShape.lineTo(-(b - a) / n / 2, 0.52); frameShape.lineTo(-(b - a) / n / 2, -0.5); frameShape.holes.push(pane);
        const fm = new THREE.Mesh(new THREE.ExtrudeGeometry(frameShape, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }), std("#6a2420", { roughness: 0.5 })); fm.position.set(x, (c + d) / 2 - 0.02, z - (s > 0 ? 0.0 : 0.05)); if (s < 0) fm.rotation.y = Math.PI; g.add(fm); void hole; } }
  }
  // bands: tokyo = solid green band below the windows + a thin one above the doors; nyc = a cream pinstripe
  const band = std(tok ? "#2e9a4e" : "#d8c48a", { roughness: 0.4, metalness: 0.2 });
  for (const s of [-1, 1]) { const z = s * (CAR.hw + 0.012);
    let x = -CAR.L / 2 + 0.25; for (let i = 0; i <= DOOR.n; i++) { const xe = i === DOOR.n ? CAR.L / 2 - 0.25 : doorX(i) - DOOR.w / 2 - 0.06; if (xe > x) rbox(g, xe - x, tok ? 0.2 : 0.05, 0.03, 0.012, band, (x + xe) / 2, tok ? 0.72 : 0.84, z); x = i < DOOR.n ? doorX(i) + DOOR.w / 2 + 0.06 : x; }
    if (tok) rbox(g, CAR.L - 0.5, 0.05, 0.03, 0.01, band, 0, DOOR.h + 0.12, z); }
  // doors: two leaves per opening (both sides), tall windows, black rubber meeting edges, a door lamp above
  const leaves: Car["leaves"] = [];
  const leafM = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: skin, metalness: tok ? 0.55 : 0.2, roughness: tok ? 0.3 : 0.45, envMap: env, envMapIntensity: 0.9 });
  const lampM = new THREE.MeshStandardMaterial({ color: "#ff9a40", emissive: "#ff7a20", emissiveIntensity: 0.6 });
  for (let i = 0; i < DOOR.n; i++) for (const s of [-1, 1]) for (const dir of [-1, 1]) {
    const lw = DOOR.w / 2, lg = new THREE.Group(), x0 = doorX(i) + dir * lw / 2; lg.position.set(x0, 0, s * (CAR.hw - 0.02)); g.add(lg);
    const lf = new THREE.Shape(); lf.moveTo(-lw / 2, 0.02); lf.lineTo(lw / 2, 0.02); lf.lineTo(lw / 2, DOOR.h); lf.lineTo(-lw / 2, DOOR.h); lf.lineTo(-lw / 2, 0.02);
    const wy0 = tok ? 0.95 : 1.05, wy1 = tok ? 1.9 : 1.75; const hl = new THREE.Path(); hl.moveTo(-lw / 2 + 0.1, wy0); hl.lineTo(lw / 2 - 0.1, wy0); hl.lineTo(lw / 2 - 0.1, wy1); hl.lineTo(-lw / 2 + 0.1, wy1); hl.lineTo(-lw / 2 + 0.1, wy0); lf.holes.push(hl);
    const lm = new THREE.Mesh(new THREE.ExtrudeGeometry(lf, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }), tok ? leafM : std("#6a2420", { roughness: 0.5 })); lm.position.z = -0.02; lm.castShadow = true; lg.add(lm);
    const gp = new THREE.Mesh(new THREE.PlaneGeometry(lw - 0.2, wy1 - wy0), glassM); gp.position.set(0, (wy0 + wy1) / 2, 0.0); gp.renderOrder = 3; gp.name = "doorglass"; lg.add(gp);
    rbox(lg, 0.04, DOOR.h - 0.04, 0.07, 0.015, rubber, -dir * (lw / 2 - 0.01), DOOR.h / 2, 0.0);   // the rubber edge where the leaves meet
    if (tok) rbox(lg, lw - 0.06, 0.2, 0.02, 0.01, band, 0, 0.72, s * 0.03);
    leaves.push({ g: lg, x0, dir });
    if (dir === 1 && tok) { const lamp = rbox(g, 0.14, 0.05, 0.04, 0.015, lampM, doorX(i), DOOR.h + 0.2, s * (CAR.hw + 0.02)); void lamp; }
  }
  // roof: vents (rounded boxes), an air-conditioning hump, gutters
  const roofM = std(tok ? "#9aa0a8" : "#4a2a24", { roughness: 0.5, metalness: 0.3 });
  for (const x of [-CAR.L / 2 + 2.5, 0, CAR.L / 2 - 2.5]) rbox(g, 1.6, 0.28, 1.5, 0.12, roofM, x, CAR.yt + 0.05, 0);
  for (let x = -CAR.L / 2 + 1; x < CAR.L / 2 - 1; x += 1.5) rbox(g, 0.4, 0.08, 0.3, 0.04, roofM, x, CAR.yt - 0.02, 0.85);
  // underframe boxes + bogies (the library train's wheel/underframe part, restyled dark grey, on each bogie)
  const under = std("#3a3d42", { roughness: 0.7, metalness: 0.3 });
  for (let x = -3.5; x <= 3.5; x += 2.3) rbox(g, 1.6, 0.4, 1.8, 0.06, under, x, CAR.y0 - 0.2, 0);
  for (const bx of [-CAR.L / 2 + 2.2, CAR.L / 2 - 2.2]) {
    const bg = new THREE.Group(); bg.position.set(bx, CAR.y0 - 0.55, 0); g.add(bg);
    rbox(bg, 2.4, 0.3, 2.2, 0.08, under, 0, 0.12, 0);
    for (const wx of [-0.75, 0.75]) for (const wz of [-0.72, 0.72]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 28).rotateX(R), std("#56595e", { metalness: 0.6, roughness: 0.4 })); w.position.set(wx, -0.08, wz); w.castShadow = true; bg.add(w);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.18, 16).rotateX(R), std("#2a2c30")); hub.position.set(wx, -0.08, wz); bg.add(hub); }
    for (const sz of [-1, 1]) for (const sx of [-0.35, 0.35]) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.25, 12), std("#a8743f", { roughness: 0.5 })); sp.position.set(sx, 0.38, sz * 0.75); bg.add(sp); }
    if (o.underframe) { const u = o.underframe.clone(true); u.position.set(0, -0.15, 0); bg.add(u); }
  }
  if (o.front) {   // the head end at +x: black sloped glass face, headlights low, an orange LED destination sign, number
    const fx = CAR.L / 2 + 0.12;
    const face = new THREE.Group(); face.position.set(fx, 0, 0); g.add(face);
    const black = new THREE.MeshPhysicalMaterial({ color: "#14161a", roughness: 0.08, metalness: 0.3, clearcoat: 1, envMap: env, envMapIntensity: 1.2 });
    const fp = rbox(face, 0.3, CAR.ys - 0.1, CAR.hw * 2 - 0.1, 0.12, tok ? black : std("#6a2420"), 0.0, (CAR.ys + CAR.y0) / 2 + 0.2, 0); fp.rotation.z = tok ? 0.12 : 0;
    const led = ctex(512, 96, (c) => { c.fillStyle = "#120a04"; c.fillRect(0, 0, 512, 96); c.fillStyle = "#ffa030"; c.font = `bold 52px ${JP}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(tok ? "山手線  新川" : "LOCAL", 256, 50); });
    const ls = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.24), new THREE.MeshStandardMaterial({ map: led, emissive: "#ffffff", emissiveMap: led, emissiveIntensity: 0.6 })); ls.position.set(0.2, CAR.ys - 0.15, 0); ls.rotation.y = R; face.add(ls);
    const hlM = new THREE.MeshStandardMaterial({ color: "#fff6e0", emissive: "#fff0c8", emissiveIntensity: 0.5 });
    for (const z of [-0.95, 0.95]) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), hlM); h.scale.set(0.5, 1, 1.3); h.position.set(0.18, 0.15, z); face.add(h); }
    if (tok) { const pg = new THREE.Group(); pg.position.set(CAR.L / 2 - 3, CAR.yt + 0.2, 0); g.add(pg); const rod = std("#5a5e64", { metalness: 0.6 });   // a single-arm pantograph
      const a1 = rbox(pg, 1.3, 0.05, 0.05, 0.02, rod, 0.35, 0.35, 0); a1.rotation.z = 0.55; const a2 = rbox(pg, 1.2, 0.05, 0.05, 0.02, rod, 0.4, 0.95, 0); a2.rotation.z = -0.5; rbox(pg, 0.12, 0.06, 1.6, 0.03, rod, -0.05, 1.22, 0); }
  }
  if (o.interior !== false) g.add(makeInterior(style));
  return { g, leaves };
};

// ------------------------------------------------------------------ inside the car
const moquette = (style: Style) => ctex(256, 256, (g) => { g.fillStyle = style === "tokyo" ? "#2e7a5e" : "#c8a868"; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 3000; k++) { g.fillStyle = `rgba(${style === "tokyo" ? (rnd() < 0.5 ? "90,170,140" : "20,60,50") : (rnd() < 0.5 ? "230,200,140" : "140,100,50")},0.35)`; g.fillRect(rnd() * 256, rnd() * 256, 3, 3); }
  if (style === "nyc") { g.strokeStyle = "rgba(120,80,40,0.5)"; g.lineWidth = 3; for (let i = 0; i < 256; i += 12) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); } } });
const adTex = (i: number) => ctex(256, 180, (g) => { const P = [["#f6d24a", "#d0402e", "ラーメン", "RAMEN"], ["#9fd3ef", "#2f62b4", "旅行", "TRAVEL"], ["#f4b0c0", "#c8305a", "新発売", "NEW!"], ["#c8e6a0", "#2e8a4a", "お茶", "GREEN TEA"], ["#f2e6c8", "#7a3a1a", "英会話", "ENGLISH"]][i % 5];
  g.fillStyle = P[0]; g.fillRect(0, 0, 256, 180); g.fillStyle = P[1]; g.font = `bold 52px ${JP}`; g.textAlign = "center"; g.fillText(P[2], 128, 76); g.font = 'bold 30px Arial'; g.fillText(P[3], 128, 124);
  g.fillStyle = "rgba(255,255,255,0.75)"; g.beginPath(); g.arc(210, 150, 18, 0, 7); g.fill(); });
const makeInterior = (style: Style) => {
  const g = new THREE.Group(), tok = style === "tokyo", L = CAR.L - 0.6;
  const floorT = ctex(512, 512, (c) => { c.fillStyle = tok ? "#9a9894" : "#6a5038"; c.fillRect(0, 0, 512, 512); for (let k = 0; k < 9000; k++) { const v = tok ? 110 + rnd() * 70 : 80 + rnd() * 40; c.fillStyle = `rgba(${v},${v - (tok ? 0 : 20)},${v - (tok ? 4 : 40)},0.4)`; c.fillRect(rnd() * 512, rnd() * 512, 3, 3); }
    if (!tok) { c.fillStyle = "rgba(40,25,10,0.5)"; for (let x = 0; x < 512; x += 64) c.fillRect(x, 0, 4, 512); } }); floorT.repeat.set(L / 2, 1.5);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(L, CAR.hw * 2 - 0.16), std("#ffffff", { map: floorT, roughness: 0.8 })); fl.rotation.x = -R; fl.position.y = 0.005; fl.receiveShadow = true; g.add(fl);
  const seatT = moquette(style); seatT.repeat.set(4, 1);
  const seatM = std("#ffffff", { map: seatT, roughness: 0.95 }), steel = std("#c8ccd2", { metalness: 0.8, roughness: 0.25 });
  // long benches between the doors along both walls, stainless end dividers
  for (const s of [-1, 1]) for (let i = 0; i <= DOOR.n; i++) {
    const a = i === 0 ? -L / 2 + 0.2 : doorX(i - 1) + DOOR.w / 2 + 0.25, b = i === DOOR.n ? L / 2 - 0.2 : doorX(i) - DOOR.w / 2 - 0.25; if (b - a < 0.6) continue;
    const z = s * (CAR.hw - 0.37);
    rbox(g, b - a, 0.14, 0.5, 0.06, seatM, (a + b) / 2, 0.44, z); rbox(g, b - a, 0.5, 0.12, 0.05, seatM, (a + b) / 2, 0.78, s * (CAR.hw - 0.14));
    rbox(g, b - a, 0.36, 0.42, 0.04, std(tok ? "#8a8e94" : "#5a3a24", { metalness: tok ? 0.4 : 0 }), (a + b) / 2, 0.19, z + s * 0.04);
    for (const x of [a, b]) { if (tok) { const dv = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 8, 20, Math.PI), steel); dv.position.set(x, 0.75, z); dv.rotation.y = R; g.add(dv); }
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, CAR.ys - 0.1, 12), tok ? steel : std("#b8923a", { metalness: 0.7, roughness: 0.3 })); pole.position.set(x, (CAR.ys - 0.1) / 2, s * (CAR.hw - 0.75)); pole.castShadow = true; g.add(pole); }
    // luggage rack above the seats (tokyo: metal mesh shelf; nyc: brass rail)
    rbox(g, b - a, 0.03, 0.32, 0.01, tok ? std("#b8bcc2", { metalness: 0.6, roughness: 0.4 }) : std("#b8923a", { metalness: 0.6 }), (a + b) / 2, 1.92, s * (CAR.hw - 0.26));
    // ad frames above the windows
    if (tok) for (let x = a + 0.4; x < b - 0.3; x += 0.75) { const ad = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.32), new THREE.MeshStandardMaterial({ map: adTex(Math.floor(rnd() * 5)), roughness: 0.6 })); ad.position.set(x, 2.12, s * (CAR.hw - 0.17)); ad.rotation.y = s > 0 ? Math.PI : 0; g.add(ad); }
  }
  // hand straps on two silver rails (white triangle / round loops), hanging paper ad posters, LCD screens, light panels
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, L - 0.4, 10).rotateZ(R), tok ? steel : std("#b8923a", { metalness: 0.7 })); rail.position.set(0, 2.2, s * 0.62); g.add(rail);
    for (let x = -L / 2 + 0.4; x < L / 2 - 0.3; x += 0.32) {
      const st = rbox(g, 0.03, 0.26, 0.012, 0.005, std(tok ? "#e8e8e4" : "#5a3a24"), x, 2.06, s * 0.62); void st;
      const loop = new THREE.Mesh(tok && Math.round(x / 0.32) % 2 ? new THREE.TorusGeometry(0.07, 0.016, 8, 3) : new THREE.TorusGeometry(0.065, 0.016, 8, 18), std(tok ? "#f4f2ec" : "#c8a868", { roughness: 0.5 }));
      loop.position.set(x, 1.86, s * 0.62); loop.rotation.y = R; g.add(loop);
    }
  }
  if (tok) {
    // small hanging paper ads: a pair across the aisle every 1.6 m, high up near the ceiling (never a big board blocking the view)
    for (let x = -L / 2 + 1.0; x < L / 2 - 2.6; x += 1.6) for (const zz of [-0.28, 0.28]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.27), new THREE.MeshStandardMaterial({ map: adTex(1 + Math.floor(rnd() * 4)), side: THREE.DoubleSide, roughness: 0.7 })); p.position.set(x, 2.42, zz); p.rotation.y = R; g.add(p);
      const clip = rbox(g, 0.03, 0.02, 0.42, 0.008, steel, x, 2.565, zz); void clip; }
    for (let i = 0; i < DOOR.n; i++) for (const s of [-1, 1]) { const lcd = ctex(256, 96, (c) => { c.fillStyle = "#101418"; c.fillRect(0, 0, 256, 96); c.fillStyle = "#3a8a5a"; c.fillRect(6, 6, 244, 24); c.fillStyle = "#f4f4ee"; c.font = `bold 22px ${JP}`; c.fillText("次は 新川  NEXT SHINKAWA", 10, 26); c.fillStyle = "#f6d24a"; c.fillRect(10, 50, 236, 6); c.fillStyle = "#c9ccd0"; c.fillRect(10, 66, 120, 6); });
      const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.23), new THREE.MeshStandardMaterial({ map: lcd, emissive: "#ffffff", emissiveMap: lcd, emissiveIntensity: 0.35 })); sc.position.set(doorX(i), DOOR.h + 0.2, s * (CAR.hw - 0.1)); sc.rotation.y = s > 0 ? Math.PI : 0; g.add(sc); }
  }
  for (let x = -L / 2 + 0.6; x < L / 2 - 0.4; x += 1.6) for (const s of [-1, 1]) {
    if (tok) rbox(g, 1.4, 0.04, 0.24, 0.02, new THREE.MeshStandardMaterial({ color: "#fff8ec", emissive: "#fff2dc", emissiveIntensity: 0.55 }), x, CAR.ys + 0.1, s * 0.4);
    else { const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshStandardMaterial({ color: "#fff0c8", emissive: "#ffcf80", emissiveIntensity: 1.0 })); bulb.position.set(x, CAR.ys + 0.15, s * 0.3); g.add(bulb); }
  }
  for (let x = -L / 2 + 1.5; x < L / 2; x += 4) { const L1 = new THREE.PointLight(tok ? "#fff4e4" : "#ffd9a0", tok ? 3 : 2.4, 5, 1.6); L1.position.set(x, 2.1, 0); g.add(L1); }
  return g;
};

// ------------------------------------------------------------------ the platform
/** warm beige platform tiles with darker grout and scuffs */
const platformTex = (style: Style) => ctex(1024, 1024, (g) => {
  const n = 4, s = 1024 / n, tok = style === "tokyo";
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = tok ? ["#d9cbb2", "#d3c4aa", "#ddd0b8", "#cfc0a6"][(i * 3 + j) % 4] : ["#8a8478", "#837d71", "#8e887c"][(i + j) % 3]; g.fillRect(i * s, j * s, s, s);
    for (let k = 0; k < 160; k++) { g.fillStyle = `rgba(${90 + rnd() * 60},${80 + rnd() * 50},${60 + rnd() * 40},${0.08 + rnd() * 0.1})`; g.fillRect(i * s + rnd() * s, j * s + rnd() * s, 3 + rnd() * 4, 2 + rnd() * 3); } }
  g.fillStyle = tok ? "rgba(140,120,95,0.85)" : "rgba(60,55,48,0.8)"; for (let i = 0; i <= n; i++) { g.fillRect(i * s - 6, 0, 12, 1024); g.fillRect(0, i * s - 6, 1024, 12); }
  for (let k = 0; k < 14; k++) { const x = rnd() * 1024, y = rnd() * 1024, r = 30 + rnd() * 80; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(80,65,50,0.14)"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
});
/** yellow tactile strip: raised dots (texture shading; the near part also gets real bumps) */
const tactileTex = () => ctex(256, 256, (g) => { g.fillStyle = "#e8c22a"; g.fillRect(0, 0, 256, 256);
  for (let x = 16; x < 256; x += 32) for (let y = 16; y < 256; y += 32) { const gr = g.createRadialGradient(x - 3, y - 3, 1, x, y, 11); gr.addColorStop(0, "#fff0a0"); gr.addColorStop(0.6, "#f0cc30"); gr.addColorStop(1, "#b89418"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 11, 0, 7); g.fill(); } });
const stationSign = () => ctex(1024, 340, (g) => {
  g.fillStyle = "#f8f6f0"; g.fillRect(0, 0, 1024, 340); g.fillStyle = "#2e9a4e"; g.fillRect(0, 250, 1024, 30);
  g.fillStyle = "#1a1a1e"; g.font = `bold 150px ${JP}`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText("新川", 512, 175);
  g.font = 'bold 56px Arial, sans-serif'; g.fillText("Shinkawa", 512, 238); g.font = `bold 34px ${JP}`; g.textAlign = "left"; g.fillText("← 大塚  Otsuka", 30, 322); g.textAlign = "right"; g.fillText("Kanda 神田 →", 994, 322);
  g.fillStyle = "#2e9a4e"; g.beginPath(); g.roundRect(30, 30, 110, 70, 12); g.fill(); g.fillStyle = "#fff"; g.font = 'bold 44px Arial'; g.textAlign = "center"; g.fillText("JY", 85, 80);
});
const nycTablet = () => ctex(1024, 300, (g) => {
  g.fillStyle = "#3a6a8a"; g.fillRect(0, 0, 1024, 300); for (let x = 0; x < 1024; x += 16) for (let y = 0; y < 300; y += 16) { g.fillStyle = `rgba(${rnd() < 0.5 ? "255,255,255" : "0,0,0"},0.06)`; g.fillRect(x + 1, y + 1, 14, 14); }
  g.fillStyle = "#d8b45a"; g.fillRect(16, 16, 992, 20); g.fillRect(16, 264, 992, 20); g.fillStyle = "#efe6d0"; g.fillRect(70, 60, 884, 180);
  g.fillStyle = "#2a3a5a"; g.font = '900 120px Georgia, "Times New Roman", serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FULTON ST", 512, 156);
});
const nycWallTex = () => ctex(1024, 1024, (g) => { g.fillStyle = "#e8e0cc"; g.fillRect(0, 0, 1024, 1024);
  for (let x = 0; x < 1024; x += 32) for (let y = 0; y < 1024; y += 16) { g.fillStyle = ["#efe8d6", "#e6dcc6", "#f2ecdc"][(x / 32 + y / 16) % 3]; g.fillRect(x + 1, y + 1, 30, 14); }
  g.fillStyle = "#3a6a8a"; g.fillRect(0, 300, 1024, 60); g.fillStyle = "#c8a04a"; for (let x = 0; x < 1024; x += 48) { g.beginPath(); g.moveTo(x, 330); g.lineTo(x + 24, 305); g.lineTo(x + 48, 330); g.lineTo(x + 24, 355); g.fill(); }
  g.fillStyle = "#8a3a2a"; g.fillRect(0, 290, 1024, 8); g.fillRect(0, 362, 1024, 8); });
/** vending machine: rounded body, a lit display of drink cans in rows, buttons, a coin slot, a pickup flap */
const makeVending = () => {
  const g = new THREE.Group(); rbox(g, 1.0, 1.85, 0.75, 0.06, std("#2f62b4", { roughness: 0.4 }), 0, 0.925, 0);
  const disp = ctex(256, 320, (c) => { c.fillStyle = "#f4f6f4"; c.fillRect(0, 0, 256, 320); const cols = ["#d0402e", "#2e9a4e", "#f2b33a", "#2f62b4", "#e8702a", "#7a3a1a", "#f4f1e8"];
    for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const x = 14 + i * 40, y = 16 + r * 76; c.fillStyle = cols[(r * 3 + i) % 7]; c.beginPath(); c.roundRect(x, y, 30, 54, 6); c.fill(); c.fillStyle = "rgba(255,255,255,0.55)"; c.fillRect(x + 4, y + 6, 6, 40); c.fillStyle = "#2a2a2a"; c.fillRect(x + 6, y + 60, 18, 6); } });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 1.0), new THREE.MeshStandardMaterial({ map: disp, emissive: "#ffffff", emissiveMap: disp, emissiveIntensity: 0.4 })); d.position.set(0, 1.28, 0.378); g.add(d);
  rbox(g, 0.82, 0.3, 0.04, 0.02, std("#1e2024"), 0, 0.42, 0.38); rbox(g, 0.18, 0.4, 0.04, 0.02, std("#d8dadc", { metalness: 0.6 }), 0.33, 0.78, 0.39);
  return g;
};
/** wooden slat bench on cast-iron legs */
const makeBench = (style: Style) => { const g = new THREE.Group(), wood = std(style === "tokyo" ? "#c08a50" : "#7a5030", { roughness: 0.6 }), iron = std(style === "tokyo" ? "#4a6a5a" : "#1e3a2a", { roughness: 0.5, metalness: 0.3 });
  for (const x of [-0.75, 0.75]) { rbox(g, 0.07, 0.45, 0.45, 0.025, iron, x, 0.225, 0); rbox(g, 0.07, 0.45, 0.07, 0.025, iron, x, 0.67, -0.2); }
  for (let i = 0; i < 3; i++) rbox(g, 1.75, 0.05, 0.13, 0.02, wood, 0, 0.47, 0.15 - i * 0.15); for (let i = 0; i < 2; i++) rbox(g, 1.75, 0.11, 0.04, 0.02, wood, 0, 0.66 + i * 0.16, -0.22); return g; };
/** a station clock on a bracket (two faces) */
const makeClock = (style: Style) => { const g = new THREE.Group(); const face = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.1, 32).rotateZ(R), std("#fbf8f0")); g.add(face);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 8, 32), std(style === "tokyo" ? "#2a2c30" : "#b8923a", { metalness: 0.5 })); rim.rotation.y = R; g.add(rim);
  // the dial on both faces: hour ticks + numbers 12 / 3 / 6 / 9 (+ small ones), under the hands
  const dial = ctex(512, 512, (c) => { c.fillStyle = "#fbf8f0"; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.fillStyle = "#1a1a1a"; c.textAlign = "center"; c.textBaseline = "middle";
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0; c.save(); c.rotate(a); c.fillRect(-(big ? 7 : 3), -236, big ? 14 : 6, big ? 34 : 16); c.restore(); }
    for (let h = 1; h <= 12; h++) { const a = (h / 12) * Math.PI * 2; c.font = h % 3 === 0 ? "bold 64px Arial" : "bold 44px Arial"; c.fillText(String(h), Math.sin(a) * 160, -Math.cos(a) * 160 + 4); } });
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.CircleGeometry(0.28, 40), new THREE.MeshStandardMaterial({ map: dial, roughness: 0.5 })); d.position.x = s * 0.0515; d.rotation.y = s * R; g.add(d); }
  for (const s of [-1, 1]) for (const [l, a] of [[0.17, 0.4], [0.24, -2.0]] as [number, number][]) { const hd = new THREE.Mesh(new THREE.BoxGeometry(0.012, l, 0.02), std("#1a1a1a")); hd.position.set(s * 0.064, Math.cos(a) * l / 2, Math.sin(a) * l / 2); hd.rotation.x = -a; g.add(hd); }
  return g; };
/** kiosk: a small stall with a striped awning edge, magazines, drinks, a counter */
const makeKiosk = () => { const g = new THREE.Group();
  rbox(g, 1.9, 1.0, 1.1, 0.05, std("#c08a50", { roughness: 0.55 }), 0, 0.5, 0); rbox(g, 2.0, 0.06, 1.2, 0.03, std("#efe6d4"), 0, 1.03, 0);
  rbox(g, 1.9, 1.15, 0.9, 0.05, std("#e8e2d4"), 0, 1.6, -0.1); rbox(g, 2.1, 0.25, 1.3, 0.06, std("#d0402e", { roughness: 0.5 }), 0, 2.3, 0);
  const mags = ctex(512, 256, (c) => { c.fillStyle = "#f4f0e6"; c.fillRect(0, 0, 512, 256); for (let i = 0; i < 8; i++) { c.fillStyle = ["#d0402e", "#2f62b4", "#f2b33a", "#2e9a4e"][i % 4]; c.fillRect(8 + i * 63, 14, 54, 100); c.fillStyle = "#fff"; c.fillRect(14 + i * 63, 24, 42, 14); c.fillStyle = ["#2e9a4e", "#e8702a", "#7a3a1a", "#d0402e"][i % 4]; c.fillRect(8 + i * 63, 140, 54, 100); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshStandardMaterial({ map: mags, roughness: 0.6 })); m.position.set(0, 1.55, 0.36); g.add(m);
  const t = ctex(512, 96, (c) => { c.fillStyle = "#d0402e"; c.fillRect(0, 0, 512, 96); c.fillStyle = "#fff"; c.font = `bold 56px ${JP}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("売店 KIOSK", 256, 50); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.22), new THREE.MeshStandardMaterial({ map: t })); sign.position.set(0, 2.3, 0.66); g.add(sign); return g; };

// ------------------------------------------------------------------ the newspaper prop
/** folded newsprint: a made-up paper name, the TUSHY PUSHERS headline, a halftone photo block, grey text columns */
export const newspaperTex = (headline = "TUSHY PUSHERS", paper = "THE MORNING CLARION") => ctex(1024, 1400, (g) => {
  g.fillStyle = "#efe8d6"; g.fillRect(0, 0, 1024, 1400); for (let k = 0; k < 6000; k++) { g.fillStyle = `rgba(120,100,70,${0.03 + rnd() * 0.04})`; g.fillRect(rnd() * 1024, rnd() * 1400, 2, 2); }
  g.fillStyle = "#1a1a1a"; g.font = '900 96px "Times New Roman", Georgia, serif'; g.textAlign = "center"; { let fs = 96; while (g.measureText(paper).width > 940 && fs > 40) g.font = `900 ${fs -= 4}px "Times New Roman", Georgia, serif`; g.fillText(paper, 512, 120); }
  g.fillRect(40, 140, 944, 6); g.font = 'bold 26px Georgia, serif'; g.fillText("TOKYO EDITION  ·  TUESDAY  ·  10 YEN", 512, 180); g.fillRect(40, 196, 944, 3);
  { let fs = 170; const ff = (n: number) => `900 ${n}px Impact, "Arial Black", Arial, sans-serif`; g.font = ff(fs); while (g.measureText(headline).width > 930 && fs > 60) g.font = ff(fs -= 4); g.fillText(headline, 512, 380); }
  g.font = 'italic bold 40px Georgia, serif'; g.fillText("Station staff in white gloves cram commuters aboard", 512, 450, 940);
  // halftone photo block: a train door with heads squashed in it
  g.fillStyle = "#7a7a74"; g.fillRect(60, 490, 560, 380); g.fillStyle = "#4a4a46"; g.fillRect(90, 520, 220, 330); g.fillRect(330, 520, 260, 330);
  for (let x = 66; x < 616; x += 9) for (let y = 496; y < 866; y += 9) { g.fillStyle = `rgba(20,20,20,${0.15 + 0.25 * Math.sin(x * 0.05) * Math.cos(y * 0.04) ** 2})`; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
  g.fillStyle = "#e9e2d0"; for (const [x, y] of [[170, 640], [250, 620], [410, 650], [500, 630]]) { g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); g.strokeStyle = "#1a1a1a"; g.lineWidth = 4; g.stroke(); }
  g.fillStyle = "#1a1a1a"; g.font = 'italic 24px Georgia, serif'; g.textAlign = "left"; g.fillText("Rush hour at Shinkawa: \"Please, a little further.\"", 60, 905);
  const col = (x: number, y: number, w: number, n: number) => { g.fillStyle = "#8a867c"; for (let i = 0; i < n; i++) g.fillRect(x, y + i * 26, w * (i % 7 === 6 ? 0.6 : 1), 12); };
  col(650, 500, 320, 15); col(60, 940, 280, 16); col(370, 940, 280, 16); col(680, 940, 290, 16);
  g.fillStyle = "#1a1a1a"; g.font = 'bold 30px Georgia, serif'; g.fillText("Polite to the last push", 650, 480);
});
export const makeNewspaper = () => {
  const g = new THREE.Group(), t = newspaperTex();
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide });
  const geo = new THREE.PlaneGeometry(0.62, 0.85, 12, 6), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.025 * Math.cos((x / 0.62) * Math.PI) - 0.04 * (Math.abs(x) / 0.31) ** 2); }   // soft curl + a centre fold
  geo.computeVertexNormals(); const page = new THREE.Mesh(geo, m); page.castShadow = true; g.add(page);
  return g;
};

// ------------------------------------------------------------------ loading
export type TrainStation = { root: THREE.Group; style: Style; setDoors: (k: number, onlyNear?: number) => void; carX: number[];
  spots: { queue: THREE.Vector3[]; door: THREE.Vector3 }; views: Record<string, { pos: THREE.Vector3; look: THREE.Vector3; fov: number }>; setCutaway: (on: boolean) => void };
export const loadTrainStation = async (url: (file: string) => string, env?: THREE.Texture, o: { style?: Style; cars?: number } = {}): Promise<TrainStation> => {
  SEED = 3;
  const style = o.style ?? "tokyo", tok = style === "tokyo", nCars = o.cars ?? 3;
  // the library train: its under-floor "Black" part (wheels / underframe) is reused on the bogies, restyled
  let underframe: THREE.Object3D | null = null;
  try { const gl = await new GLTFLoader().loadAsync(url(PACKS.PT + "Train.glb")); const blk = gl.scene.getObjectByName("Black") as THREE.Mesh | undefined;
    if (blk) { const m = blk.clone(); m.material = std("#2e3034", { roughness: 0.6, metalness: 0.4 }); m.scale.set(0.9, 0.5, 0.4); m.rotation.y = R;
      (m.material as THREE.MeshStandardMaterial).clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), -0.05)]; underframe = m; } } catch { underframe = null; }
  const root = new THREE.Group();
  // ---- track bed: gravel, sleepers, rails; the platform edge wall
  const ballast = ctex(512, 512, (g) => { g.fillStyle = "#7a7268"; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 4000; k++) { const v = 90 + rnd() * 70; g.fillStyle = `rgb(${v},${v - 6},${v - 14})`; g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 4, 0, 7); g.fill(); } });
  ballast.repeat.set(30, 2.5);
  const bed = new THREE.Mesh(new THREE.PlaneGeometry(120, 7), std("#ffffff", { map: ballast, roughness: 1 })); bed.rotation.x = -R; bed.position.set(0, -1.25, CAR.zc); bed.receiveShadow = true; root.add(bed);
  const sleeperM = std("#6a5a48", { roughness: 0.9 }), railM = std("#8a8e94", { metalness: 0.7, roughness: 0.35 });
  for (let x = -60; x < 60; x += 0.65) rbox(root, 0.22, 0.12, 2.5, 0.03, sleeperM, x, -1.18, CAR.zc);
  for (const z of [-0.72, 0.72]) rbox(root, 120, 0.12, 0.08, 0.02, railM, 0, -1.07, CAR.zc + z);
  const edgeWall = rbox(root, 120, 1.25, 0.25, 0.04, std(tok ? "#b8b0a2" : "#6a645a", { roughness: 0.9 }), 0, -0.625, 0.12); void edgeWall;
  // ---- platform floor: tiles, the yellow tactile strip (+ real bumps near the action), white line, door marks
  const pt = platformTex(style); pt.repeat.set(60 / 2.4, 7.5 / 2.4);
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(60, 7.5), std("#ffffff", { map: pt, roughness: 0.7 })); pf.rotation.x = -R; pf.position.set(0, 0, 3.75 + 0.25); pf.receiveShadow = true; root.add(pf);
  rbox(root, 60, 0.06, 0.25, 0.02, std(tok ? "#e8e2d6" : "#8a8478"), 0, -0.02, 0.12);   // edge coping
  if (tok) {
    const tt = tactileTex(); tt.repeat.set(60 / 0.3, 1);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.32), std("#ffffff", { map: tt, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2 })); strip.rotation.x = -R; strip.position.set(0, 0.003, 0.78); root.add(strip);
    const bumps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), std("#efc82a", { roughness: 0.5 }), 4 * 400); let n = 0;
    for (let x = -12; x < 12 && n < 1600; x += 0.075) for (const z of [0.66, 0.74, 0.82, 0.9]) { bumps.setMatrixAt(n++, new THREE.Matrix4().makeTranslation(x, 0.003, z)); }
    bumps.count = n; bumps.instanceMatrix.needsUpdate = true; root.add(bumps);
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(60, 0.08), std("#f4f2ea", { polygonOffset: true, polygonOffsetFactor: -2 })); wl.rotation.x = -R; wl.position.set(0, 0.003, 0.42); root.add(wl);
  }
  // ---- the train: nCars cars in a row (head car at +x), doors opposite the door marks
  const carX: number[] = []; const cars: Car[] = [];
  for (let i = 0; i < nCars; i++) { const x = -i * (CAR.L + 0.7); carX.push(x); const c = makeCar(style, env, { front: i === 0, underframe, interior: i === 0 || i === 1 }); c.g.position.set(x, 0, CAR.zc); root.add(c.g); cars.push(c);
    if (i > 0) { const gang = rbox(root, 0.8, 2.2, 1.6, 0.08, std("#2a2c30", { roughness: 0.9 }), x + CAR.L / 2 + 0.35, 1.0, CAR.zc); void gang; } }
  // door marks + queue arrows on the platform at every door (tokyo)
  if (tok) for (const cx of carX) for (let i = 0; i < DOOR.n; i++) { const x = cx + doorX(i);
    const dm = ctex(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = "#f6f2ea"; c.fillRect(20, 20, 216, 18); c.fillRect(20, 218, 216, 18); c.fillStyle = "#2e9a4e"; c.beginPath(); c.roundRect(78, 70, 100, 100, 18); c.fill(); c.fillStyle = "#fff"; c.font = 'bold 64px Arial'; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(String(i + 1 + carX.indexOf(cx) * 4), 128, 124);
      c.fillStyle = "#f6f2ea"; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(128 + sx * 90, 150); c.lineTo(128 + sx * 120, 128); c.lineTo(128 + sx * 90, 106); c.fill(); } });
    const dmM = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshStandardMaterial({ map: dm, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -3 })); dmM.rotation.x = -R; dmM.position.set(x, 0.004, 1.75); root.add(dmM); }
  // ---- canopy roof: beams, warm lamps; pillars with signs; the station-name sign; clock; benches; vending; kiosk
  const roofY = 3.9, cz = 3.8;
  const canopyM = std(tok ? "#f2ece0" : "#d8d0bc", { roughness: 0.9 }), beamM = std(tok ? "#d8ccb6" : "#1e3a2a", { roughness: 0.6 });
  const canopy = new THREE.Group(); root.add(canopy);
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(60, 8.5), canopyM); roof.rotation.x = R; roof.position.set(0, roofY, cz); canopy.add(roof);
  for (let x = -30; x <= 30; x += 4) rbox(canopy, 0.25, 0.35, 8.5, 0.05, beamM, x, roofY - 0.17, cz);
  rbox(canopy, 60, 0.3, 0.3, 0.05, beamM, 0, roofY - 0.15, 0.4);
  const lampM = new THREE.MeshStandardMaterial({ color: "#fff4e0", emissive: "#ffd090", emissiveIntensity: 1.3 });
  for (let x = -28; x <= 28; x += 4) { if (tok) rbox(canopy, 1.6, 0.06, 0.22, 0.03, lampM, x + 2, roofY - 0.05, 2.0);
    else { const cage = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshStandardMaterial({ color: "#2a2a24", wireframe: true })); cage.position.set(x + 2, roofY - 0.45, 2.0); canopy.add(cage);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: "#fff0c8", emissive: "#ffc870", emissiveIntensity: 1.2 })); b.position.copy(cage.position); canopy.add(b);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.35, 6), std("#222")); cord.position.set(x + 2, roofY - 0.2, 2.0); canopy.add(cord); } }
  for (let x = -24; x <= 24; x += 8) { const L = new THREE.PointLight(tok ? "#ffe2b8" : "#ffd090", 9, 11, 1.4); L.position.set(x, roofY - 0.6, 2.4); root.add(L); }
  // hanging signs under the canopy (tokyo): yellow exit boards + car-position boards, on rods
  if (tok) for (let x = -26; x <= 26; x += 8) { const hs = new THREE.Group(); hs.position.set(x + 4, roofY - 0.62, 2.2); root.add(hs);
    const t = ctex(512, 128, (c) => { const ex = ((x / 8) & 1) === 0; c.fillStyle = ex ? "#f2c230" : "#1e2a40"; c.fillRect(0, 0, 512, 128); c.fillStyle = ex ? "#1a1a1a" : "#ffffff";
      c.font = `bold 58px ${JP}`; c.textAlign = "center"; c.fillText(ex ? "出口 Exit ⇨" : "乗車位置 Car 3", 256, 84); });
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), new THREE.MeshStandardMaterial({ map: t, emissive: "#ffffff", emissiveMap: t, emissiveIntensity: 0.25, roughness: 0.5 })); f.position.z = s * 0.032; if (s < 0) f.rotation.y = Math.PI; hs.add(f); }
    rbox(hs, 1.66, 0.46, 0.05, 0.02, std("#5a5e64", { metalness: 0.4 }), 0, 0, 0);
    for (const sx of [-0.6, 0.6]) rbox(hs, 0.03, 0.4, 0.03, 0.01, std("#5a5e64"), sx, 0.42, 0); }
  const pillarM = std(tok ? "#e2d8c6" : "#1e4a34", { roughness: tok ? 0.7 : 0.45, metalness: tok ? 0 : 0.4 });
  const PZ = 5.9;   // pillar line: near the back wall, so the queue zone and the camera lanes stay clear
  for (let x = -24; x <= 24; x += 8) {
    if (tok) { rbox(root, 0.55, roofY, 0.55, 0.08, pillarM, x, roofY / 2, PZ); rbox(root, 0.6, 0.35, 0.6, 0.06, std("#a8987e"), x, 0.17, PZ);
      const rs = ctex(256, 384, (c) => { c.fillStyle = "#2a3a5a"; c.fillRect(0, 0, 256, 384); c.fillStyle = "#2e9a4e"; c.fillRect(0, 0, 256, 50); c.fillStyle = "#fff"; c.font = `bold 34px ${JP}`; c.textAlign = "center"; c.fillText("山手線", 128, 38);
        c.font = `bold 40px ${JP}`; c.fillText("新川", 128, 130); c.font = 'bold 26px Arial'; c.fillText("SHINKAWA", 128, 170); c.fillStyle = "#f6d24a"; c.font = `bold 30px ${JP}`; c.fillText("1 ⇨ 東京", 128, 260); c.fillText("2 ⇦ 池袋", 128, 320); });
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.75), new THREE.MeshStandardMaterial({ map: rs, roughness: 0.5 })); sg.position.set(x, 1.75, PZ - 0.285); sg.rotation.y = Math.PI; root.add(sg);
      const sg2 = sg.clone(); sg2.position.z = PZ + 0.285 - 0.57; sg2.rotation.y = Math.PI; root.add(sg2); sg2.position.z = PZ - 0.286; sg2.rotation.y = 0; sg2.position.z = PZ - 0.28 - 0.001; }
    else for (const xx of [x - 0.25, x + 3.5]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, roofY, 16), pillarM); col.position.set(xx, roofY / 2, 0.95); col.castShadow = true; root.add(col);
      const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.16, 0.3, 16), pillarM); capT.position.set(xx, roofY - 0.2, 0.95); root.add(capT);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.3, 16), pillarM); base.position.set(xx, 0.15, 0.95); root.add(base); }
  }
  // the station-name sign hanging from the canopy (tokyo) / the mosaic name tablet on the back wall (nyc)
  if (tok) { const ns = new THREE.Group(); ns.position.set(-2, 3.1, 2.6); root.add(ns);
    rbox(ns, 2.9, 0.98, 0.1, 0.04, std("#d8dadc", { metalness: 0.5 }), 0, 0, 0);
    for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.93), new THREE.MeshStandardMaterial({ map: stationSign(), emissive: "#ffffff", emissiveMap: stationSign(), emissiveIntensity: 0.15, roughness: 0.5 })); f.position.z = s * 0.052; f.rotation.y = s < 0 ? Math.PI : 0; ns.add(f); }
    for (const sx of [-1.2, 1.2]) rbox(ns, 0.04, 0.4, 0.04, 0.015, std("#5a5e64"), sx, 0.68, 0); }
  // back wall of the platform: tokyo = warm tiled wall with big ad boards; nyc = cream tile with mosaic band + tablet
  const wallT = tok ? platformTex("tokyo") : nycWallTex(); wallT.repeat.set(tok ? 60 / 2.4 : 60 / 4, 1);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, roofY), std("#ffffff", { map: wallT, roughness: 0.75 })); wall.position.set(0, roofY / 2, 7.75); wall.rotation.y = Math.PI; root.add(wall);
  if (tok) for (let x = -26; x <= 26; x += 6.5) { const ad = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshStandardMaterial({ map: adTex(Math.floor(rnd() * 5)), roughness: 0.5 })); ad.position.set(x, 1.8, 7.7); ad.rotation.y = Math.PI; root.add(ad);
    rbox(root, 2.55, 1.55, 0.05, 0.02, std("#5a5e64"), x, 1.8, 7.72); }
  else for (const x of [-27.1, -14.5, -3.6, 10.7, 23.3]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.95), new THREE.MeshStandardMaterial({ map: nycTablet(), roughness: 0.6 })); t.position.set(x, 2.75, 7.7); t.rotation.y = Math.PI; root.add(t); }
  if (!tok) for (let x = -28; x <= 28; x += 3) { const cage = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), new THREE.MeshStandardMaterial({ color: "#2a2a24", wireframe: true })); cage.position.set(x + 1.5, 3.35, 7.5); root.add(cage);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.085, 12, 10), new THREE.MeshStandardMaterial({ color: "#fff0c8", emissive: "#ffc870", emissiveIntensity: 1.2 })); b.position.copy(cage.position); root.add(b);
    rbox(root, 0.05, 0.05, 0.28, 0.01, std("#2a2a24"), x + 1.5, 3.35, 7.62); }
  const clock = makeClock(style); clock.position.set(4.5, 3.25, 2.6); root.add(clock);
  rbox(root, 0.05, 0.4, 0.05, 0.015, std("#5a5e64"), 4.5, 3.65, 2.6);
  for (const x of [-9.5, 6.5]) { const b = makeBench(style); b.position.set(x, 0, 6.6); b.rotation.y = Math.PI; root.add(b); }
  if (tok) { const vm = makeVending(); vm.position.set(10.5, 0, 7.2); vm.rotation.y = Math.PI; root.add(vm); const vm2 = makeVending(); vm2.position.set(11.6, 0, 7.2); vm2.rotation.y = Math.PI; root.add(vm2);
    const k = makeKiosk(); k.position.set(-14.5, 0, 6.6); k.rotation.y = Math.PI; root.add(k); }
  else { // wooden turnstiles at the back
    for (let i = 0; i < 3; i++) { const t = new THREE.Group(); t.position.set(-13 + i * 1.1, 0, 6.6); root.add(t); rbox(t, 0.35, 0.95, 0.7, 0.06, std("#7a5030", { roughness: 0.5 }), 0, 0.475, 0);
      for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2, arm = rbox(t, 0.06, 0.06, 0.6, 0.025, std("#b8923a", { metalness: 0.6 }), 0.35 + Math.cos(a) * 0.04, 0.85 + Math.sin(a) * 0.12, Math.cos(a) * 0.1); arm.rotation.x = a * 0.4; } } }
  // ---- outside (tokyo: across the tracks, a sunny city; nyc: the dark tunnel wall)
  const outT = ctex(2048, 512, (g) => { if (tok) { const sk = g.createLinearGradient(0, 0, 0, 300); sk.addColorStop(0, "#6f9fd2"); sk.addColorStop(1, "#d8e8f2"); g.fillStyle = sk; g.fillRect(0, 0, 2048, 512);
      for (const [i, x, y, w] of [[2, 100, 20, 420], [5, 900, 50, 380], [7, 1500, 10, 460]] as [number, number, number, number][]) g.drawImage(cloudHD(i).image as HTMLCanvasElement, x, y, w, w / 2);
      for (let i = 0; i < 26; i++) { const x = i * 82, h = 120 + (i * 37) % 170; g.fillStyle = ["#c9bfae", "#b8b2a6", "#d8cdb8", "#a8a094"][i % 4]; g.fillRect(x, 512 - h - 60, 76, h); g.fillStyle = "rgba(90,110,130,0.45)"; for (let y = 512 - h - 50; y < 440; y += 22) for (let wx = x + 8; wx < x + 68; wx += 16) g.fillRect(wx, y, 9, 11); }
      g.fillStyle = "#6a8a5a"; g.fillRect(0, 452, 2048, 60); }
    else { g.fillStyle = "#3a342c"; g.fillRect(0, 0, 2048, 512); for (let x = 0; x < 2048; x += 64) { g.fillStyle = "#2a2620"; g.fillRect(x, 0, 10, 512); } g.fillStyle = "#e8e0cc"; g.fillRect(0, 260, 2048, 120); g.fillStyle = "#3a6a8a"; g.fillRect(0, 300, 2048, 30); } });
  const outM = new THREE.Mesh(new THREE.PlaneGeometry(90, 22), new THREE.MeshStandardMaterial({ color: "#000000", emissive: "#ffffff", emissiveMap: outT })); outM.position.set(0, 5, -9); outM.name = "outside"; root.add(outM);
  if (!tok) { // across the tracks: the white tiled station wall with the mosaic band, FULTON ST tablets and caged bulbs
    const wT = nycWallTex(); wT.repeat.set(60 / 4, 1);
    const fw = new THREE.Mesh(new THREE.PlaneGeometry(60, 7), std("#ffffff", { map: wT, roughness: 0.75 })); fw.position.set(0, 3.5, -4.6); root.add(fw);
    for (const x of [-25.2, -14.5, -1.4, 9.0, 20.5]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.78), new THREE.MeshStandardMaterial({ map: nycTablet(), roughness: 0.6 })); t.position.set(x, 4.75, -4.58); root.add(t); }
    for (let x = -28; x <= 28; x += 3) { const cage = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), new THREE.MeshStandardMaterial({ color: "#2a2a24", wireframe: true })); cage.position.set(x, 5.7, -4.3); root.add(cage);
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: "#fff0c8", emissive: "#ffc870", emissiveIntensity: 1.2 })); b.position.copy(cage.position); root.add(b); } }
  // ---- doors
  const setDoors = (k: number, onlyNear?: number) => { cars.forEach((c, ci) => c.leaves.forEach((l) => { if (onlyNear !== undefined && ci !== onlyNear) return; l.g.position.x = l.x0 + l.dir * Math.max(0, Math.min(1, k)) * (DOOR.w / 2 - 0.04); })); };
  setDoors(1);
  const queue: THREE.Vector3[] = []; for (let i = 0; i < DOOR.n; i++) for (let r = 0; r < 3; r++) for (const sx of [-0.45, 0.45]) queue.push(V(doorX(i) + sx, 0, 1.55 + r * 0.75));
  const views = {
    hook: { pos: V(doorX(1) + 0.2, 1.42, 3.4), look: V(doorX(1) + 0.2, 1.42, -0.2), fov: 54 },
    platform: { pos: V(9.5, 3.3, 7.1), look: V(-3.5, 0.9, 0.0), fov: 56 },
    inside: { pos: V(CAR.L / 2 - 0.5, 2.15, CAR.zc + 0.05), look: V(-CAR.L / 2 + 2, 0.45, CAR.zc), fov: 54 },
  };
  const setCutaway = (on: boolean) => { canopy.visible = !on; };
  return { root, style, setDoors, carX, spots: { queue, door: V(doorX(1), 0, 0) }, views, setCutaway };
};
