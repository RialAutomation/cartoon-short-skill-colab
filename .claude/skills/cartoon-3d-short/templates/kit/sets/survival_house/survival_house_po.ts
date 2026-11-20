// Grid Down - the house inside + the small extra sets (kit: templates/kit/sets/survival_house/).
// One group per place, all hand-built with rounded shapes (no scenery outlines), late-afternoon power-out light:
//   KITCHEN  (stainless French-door fridge w/ bottom freezer drawer, white cabinets + wood tops, sink under a curtained
//            window, range, wood table with the food, open PANTRY shelves full of food, green camp lantern)
//   GARAGE   (concrete, pegboard + tools, metal shelf with bins, garage door with windows, red portable GENERATOR,
//            WATER HEATER in a closet with a white louvered door, blue 5-gallon jugs)
//   BATHROOM (tile floor, grey walls, window, towel, sink + mirror, TOILET with a liftable tank lid + seat lid)
//   PATIO    (folding table, green propane CAMP STOVE + boiling pot) - placed behind the outdoor house
//   GAS PUMP (dead pump, black screen, OUT OF ORDER paper, dark price sign) - a close-framed cut-away
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex, rep, planksHD } from "../../common/paint";
import { std, rbox, canvasTex } from "../suburb/suburb";

const R = Math.PI / 2;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cyl = (p: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 24) => {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const lathe = (p: THREE.Object3D, pts: number[][], m: THREE.Material, x: number, y: number, z: number, seg = 28) => {
  const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a, b]) => new THREE.Vector2(a, b)), seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
};
const tubeP = (p: THREE.Object3D, pts: number[][], r: number, m: THREE.Material, seg = 24) => {
  const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(([a, b, c]) => V(a, b, c))), seg, r, 10), m); o.castShadow = true; p.add(o); return o;
};
const decal = (p: THREE.Object3D, w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, x: number, y: number, z: number, ry = 0, px = 256) => {
  const W = px, H = Math.round((px * h) / w), t = canvasTex(W, H, (c) => draw(c, W, H));
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }));
  o.position.set(x, y, z); o.rotation.y = ry; p.add(o); return o;
};
const label = (c: CanvasRenderingContext2D, s: string, x: number, y: number, px: number, col: string, font = "900") => { c.font = `${font} ${px}px Arial Black, Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); };

// ------------------------------------------------------------------ materials (painted, warm)
const wallTex = (key: string, col: string) => ctex("wall" + key, 512, 512, (g, r) => {
  g.fillStyle = col; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "255,250,240" : "120,100,80"},${0.03 + r() * 0.04})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 4, 2 + r() * 4); }
});
const tileTex = () => ctex("bathTile", 512, 512, (g, r) => {
  g.fillStyle = "#d3d6d6"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const v = 240 + Math.floor(r() * 8); g.fillStyle = `rgb(${v},${v},${v - 3})`; g.fillRect(x * 256 + 12, y * 256 + 12, 232, 232); }
});
const concreteTex = () => ctex("garageConcrete", 512, 512, (g, r) => {
  g.fillStyle = "#b9b4aa"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(${r() > 0.5 ? "245,240,230" : "70,65,58"},${0.05 + r() * 0.08})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  for (let i = 0; i < 6; i++) { g.fillStyle = "rgba(90,80,70,0.07)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 40 + r() * 90, 20 + r() * 50, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "rgba(80,74,66,0.5)"; g.fillRect(0, 0, 512, 5); g.fillRect(0, 0, 5, 512);
});
const pegTex = () => ctex("pegboard", 512, 512, (g) => {
  g.fillStyle = "#c79e6c"; g.fillRect(0, 0, 512, 512);
  for (let y = 16; y < 512; y += 32) for (let x = 16; x < 512; x += 32) { g.fillStyle = "#7a5a36"; g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); }
});
const counterWood = () => new THREE.MeshStandardMaterial({ map: rep(softPlanks(), 0.8, 0.25), color: "#d39a62", roughness: 0.55 });
const softPlanks = () => ctex("softPlanks", 512, 512, (g) => { const img = planksHD().image as HTMLCanvasElement; g.filter = "blur(2.5px)"; g.drawImage(img, 0, 0, 512, 512); g.filter = "none"; g.globalAlpha = 0.45; g.fillStyle = "#b07a48"; g.fillRect(0, 0, 512, 512); g.globalAlpha = 1; });
const floorWood = (rx: number, ry: number) => new THREE.MeshStandardMaterial({ map: rep(softPlanks(), rx, ry), color: "#c8935a", roughness: 0.75 });
const steel = () => std("#c9cdd1", { metalness: 0.65, roughness: 0.28 });
const white = () => std("#f6f4ee", { roughness: 0.45 });

/** dusky late-afternoon view through a window: blue-grey sky gradient, soft clouds, pine silhouettes, a neighbour's roof */
const duskView = () => ctex("duskView", 512, 384, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 384); gr.addColorStop(0, "#5f7894"); gr.addColorStop(0.55, "#9fb0c0"); gr.addColorStop(1, "#d8c3a8"); g.fillStyle = gr; g.fillRect(0, 0, 512, 384);
  for (let i = 0; i < 7; i++) { g.fillStyle = "rgba(235,225,215,0.35)"; g.beginPath(); g.ellipse(r() * 512, 40 + r() * 120, 60 + r() * 60, 14 + r() * 10, 0, 0, 7); g.fill(); }
  g.fillStyle = "#6c6660"; g.beginPath(); g.moveTo(250, 300); g.lineTo(340, 238); g.lineTo(430, 300); g.fill(); g.fillStyle = "#8d7e70"; g.fillRect(262, 298, 156, 86);
  g.fillStyle = "#4f5a63"; g.fillRect(300, 320, 30, 30); g.fillRect(360, 320, 30, 30);
  for (let i = 0; i < 9; i++) { const x = i * 62 + r() * 30, h = 140 + r() * 90; g.fillStyle = i % 2 ? "#3f5a48" : "#4a6652"; g.beginPath(); g.moveTo(x, 384 - h); g.lineTo(x - 34, 384); g.lineTo(x + 34, 384); g.fill(); }
  g.fillStyle = "#5e7a50"; g.fillRect(0, 352, 512, 32);
});

// ------------------------------------------------------------------ room shell
type Shell = { g: THREE.Group };
const room = (g: THREE.Group, x0: number, x1: number, z0: number, z1: number, h: number, floor: THREE.Material, wallCol: string, opts: { noRight?: boolean; noLeft?: boolean } = {}) => {
  const W = x1 - x0, D = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floor); fl.rotation.x = -R; fl.position.set(cx, 0, cz); fl.receiveShadow = true; g.add(fl);
  const wm = new THREE.MeshStandardMaterial({ map: rep(wallTex(wallCol, wallCol), W / 2, h / 2), roughness: 0.92 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, h), wm); back.position.set(cx, h / 2, z0); back.receiveShadow = true; g.add(back);
  const sideM = new THREE.MeshStandardMaterial({ map: rep(wallTex(wallCol, wallCol), D / 2, h / 2), roughness: 0.92 });
  if (!opts.noLeft) { const l = new THREE.Mesh(new THREE.PlaneGeometry(D, h), sideM); l.rotation.y = R; l.position.set(x0, h / 2, cz); l.receiveShadow = true; g.add(l); }
  if (!opts.noRight) { const rr = new THREE.Mesh(new THREE.PlaneGeometry(D, h), sideM); rr.rotation.y = -R; rr.position.set(x1, h / 2, cz); rr.receiveShadow = true; g.add(rr); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std("#f3eee4", { roughness: 0.95 })); ceil.rotation.x = R; ceil.position.set(cx, h, cz); g.add(ceil);
  const base = std("#f7f4ec", { roughness: 0.5 });
  rbox(g, W, 0.1, 0.03, 0.01, base, cx, 0.05, z0 + 0.016);
  if (!opts.noLeft) rbox(g, 0.03, 0.1, D, 0.01, base, x0 + 0.016, 0.05, cz);
  if (!opts.noRight) rbox(g, 0.03, 0.1, D, 0.01, base, x1 - 0.016, 0.05, cz);
};
/** a window in a back wall (z = zw, facing +z): white frame + mullions, a painted dusky view behind */
const windowIn = (g: THREE.Group, x: number, y: number, zw: number, w: number, h: number, curtains: string | null) => {
  const view = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.2, h + 0.2), new THREE.MeshBasicMaterial({ map: duskView(), toneMapped: false, color: "#d9dde2", fog: false }));
  view.position.set(x, y, zw + 0.004); view.renderOrder = 1; g.add(view);
  const wf = white();
  rbox(g, w + 0.16, 0.08, 0.1, 0.02, wf, x, y + h / 2 + 0.04, zw + 0.04); rbox(g, w + 0.28, 0.07, 0.16, 0.02, wf, x, y - h / 2 - 0.03, zw + 0.07);
  for (const s of [-1, 1]) rbox(g, 0.08, h + 0.12, 0.1, 0.02, wf, x + s * (w / 2 + 0.03), y, zw + 0.04);
  rbox(g, 0.05, h, 0.05, 0.015, wf, x, y, zw + 0.03); rbox(g, w, 0.05, 0.05, 0.015, wf, x, y + 0.02, zw + 0.03);
  if (curtains) {
    const cm = std(curtains, { roughness: 0.95, side: THREE.DoubleSide });
    cyl(g, 0.015, 0.015, w + 0.7, std("#6a4a2e", { metalness: 0.3 }), x, y + h / 2 + 0.16, zw + 0.12).rotation.z = R;
    for (const s of [-1, 1]) {   // gathered curtain panels with soft vertical folds
      const geo = new THREE.PlaneGeometry(0.42, h + 0.32, 12, 1), pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.025 * Math.sin(pos.getX(i) * 40));
      geo.computeVertexNormals(); const c = new THREE.Mesh(geo, cm); c.position.set(x + s * (w / 2 + 0.12), y - 0.02, zw + 0.12); c.castShadow = true; g.add(c);
    }
  }
  return view;
};

// ------------------------------------------------------------------ hero props
export type Fridge = { g: THREE.Group; doorL: THREE.Group; doorR: THREE.Group; drawer: THREE.Group; handleL: THREE.Vector3; drawerFront: THREE.Vector3; leftover: THREE.Object3D };
/** stainless French-door fridge with a bottom freezer drawer. Origin: floor, centre of the front face's x, back at z=-0.75 */
export const makeFridge = (env?: THREE.Texture): Fridge => {
  const g = new THREE.Group(), st = steel(), W = 0.95, H = 1.86, D = 0.72, dark = std("#2a2c30", { roughness: 0.5 });
  if (env) st.envMap = env;
  const inside = std("#e9ebe8", { roughness: 0.6 });
  // cabinet: sides, top, back, divider; dark-ish open interior (light OFF)
  rbox(g, 0.04, H, D, 0.015, st, -W / 2 + 0.02, H / 2, -D / 2); rbox(g, 0.04, H, D, 0.015, st, W / 2 - 0.02, H / 2, -D / 2);
  rbox(g, W, 0.05, D, 0.015, st, 0, H - 0.025, -D / 2); rbox(g, W - 0.04, H, 0.03, 0.01, inside, 0, H / 2, -D + 0.02);
  rbox(g, W - 0.06, 0.04, D - 0.04, 0.01, inside, 0, 0.62, -D / 2);   // floor of the fridge section
  for (const y of [0.98, 1.3, 1.58]) { const sh = new THREE.Mesh(new RoundedBoxGeometry(W - 0.08, 0.015, D - 0.12, 2, 0.005), std("#dfe8ea", { roughness: 0.15, transparent: true, opacity: 0.7 })); sh.position.set(0, y, -D / 2 - 0.02); g.add(sh); }
  // contents: milk jug, egg carton, leftovers boxes, greens, jars
  lathe(g, [[0, 0], [0.07, 0], [0.075, 0.15], [0.05, 0.2], [0.025, 0.24], [0.025, 0.26], [0, 0.26]], std("#fbfbf6", { roughness: 0.4 }), -0.28, 0.64, -0.4);
  cyl(g, 0.028, 0.028, 0.03, std("#2f6fd0"), -0.28, 0.915, -0.4);
  rbox(g, 0.3, 0.07, 0.12, 0.02, std("#d8c7a2"), 0.15, 0.68, -0.32);
  for (let i = 0; i < 5; i++) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), std("#f4ead6")); e.scale.y = 1.25; e.position.set(0.05 + i * 0.05, 0.73, -0.32); g.add(e); }
  const leftover = new THREE.Group(); leftover.position.set(-0.15, 1.0, -0.36); g.add(leftover);
  rbox(leftover, 0.2, 0.08, 0.14, 0.02, std("#e8eef0", { roughness: 0.2, transparent: true, opacity: 0.85 }), 0, 0.04, 0); rbox(leftover, 0.21, 0.025, 0.15, 0.01, std("#4a9a5a"), 0, 0.09, 0);
  rbox(g, 0.18, 0.07, 0.13, 0.02, std("#e8eef0", { roughness: 0.2, transparent: true, opacity: 0.85 }), 0.2, 1.03, -0.36); rbox(g, 0.19, 0.022, 0.14, 0.01, std("#d0402e"), 0.2, 1.075, -0.36);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), std(i % 2 ? "#5aa043" : "#7cbc4c", { roughness: 0.8 })); l.scale.set(1.2, 0.7, 1); l.position.set(-0.3 + i * 0.07, 1.36, -0.4); g.add(l); }
  for (const [x, c] of [[0.05, "#c94a2a"], [0.17, "#e0b040"], [0.29, "#7a3a2a"]] as [number, string][]) { cyl(g, 0.04, 0.04, 0.12, std(c, { roughness: 0.3 }), x, 1.37, -0.38); cyl(g, 0.042, 0.042, 0.03, std("#f2f0ea"), x, 1.445, -0.38); }
  // doors (each 0.47 wide, 1.22 tall), hinged at the outer edges; a door shelf with bottles on the inside
  const mkDoor = (s: number) => {
    const piv = new THREE.Group(); piv.position.set(s * (W / 2), 0.64, 0.005); g.add(piv);
    const d = rbox(piv, W / 2 - 0.006, 1.2, 0.07, 0.025, st, -s * (W / 4), 0.6, 0.0); void d;
    cyl(piv, 0.013, 0.013, 0.62, std("#e2e4e6", { metalness: 0.85, roughness: 0.2 }), -s * (W / 2 - 0.06), 0.62, 0.075, 12);
    for (const yy of [0.33, 0.91]) rbox(piv, 0.02, 0.025, 0.05, 0.008, std("#d8dadc", { metalness: 0.8 }), -s * (W / 2 - 0.06), yy, 0.05);
    rbox(piv, W / 2 - 0.08, 0.05, 0.08, 0.01, inside, -s * (W / 4), 0.3, -0.07); rbox(piv, W / 2 - 0.08, 0.05, 0.08, 0.01, inside, -s * (W / 4), 0.75, -0.07);
    for (let k = 0; k < 3; k++) lathe(piv, [[0, 0], [0.03, 0], [0.03, 0.14], [0.012, 0.19], [0, 0.19]], std(["#e6c84a", "#d0402e", "#5aa043"][k], { roughness: 0.3 }), -s * (0.1 + k * 0.1), 0.33, -0.07, 14);
    return piv;
  };
  const doorL = mkDoor(-1), doorR = mkDoor(1);
  // freezer drawer (front 0.95 x 0.6), slides out in +z, a frosty bin with frozen boxes
  const drawer = new THREE.Group(); drawer.position.set(0, 0, 0.005); g.add(drawer);
  rbox(drawer, W - 0.012, 0.6, 0.07, 0.025, st, 0, 0.32, 0);
  cyl(drawer, 0.013, 0.013, 0.7, std("#e2e4e6", { metalness: 0.85, roughness: 0.2 }), 0, 0.56, 0.075, 12).rotation.z = R;
  rbox(drawer, W - 0.1, 0.36, 0.6, 0.02, std("#e4ecf0", { roughness: 0.4 }), 0, 0.26, -0.33);
  for (const [x, c] of [[-0.25, "#3f7fd0"], [0.0, "#e0a030"], [0.24, "#d04a3a"]] as [number, string][]) rbox(drawer, 0.2, 0.08, 0.26, 0.015, std(c, { roughness: 0.5 }), x, 0.47, -0.3);
  rbox(g, W, 0.04, 0.05, 0.01, dark, 0, 0.625, -0.03);   // the gap line between drawer and doors
  rbox(g, W + 0.002, 0.08, 0.04, 0.01, dark, 0, 0.04, -0.06);   // toe kick
  return { g, doorL, doorR, drawer, handleL: V(-W / 2 + 0.06, 1.26, 0.09), drawerFront: V(0, 0.56, 0.1), leftover };
};

/** green camping lantern (warm glowing globe). Origin: base on the table. */
export const makeLantern = () => {
  const g = new THREE.Group(), grn = std("#3f5a32", { roughness: 0.5 }), dk = std("#2a3424", { roughness: 0.5 });
  lathe(g, [[0, 0], [0.09, 0], [0.095, 0.02], [0.09, 0.08], [0.07, 0.09], [0, 0.09]], grn, 0, 0, 0);
  const glow = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.07, 0.17, 20), new THREE.MeshStandardMaterial({ color: "#fff1c8", emissive: "#ffcf78", emissiveIntensity: 1.6, roughness: 0.2 })); glow.position.y = 0.175; g.add(glow);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.4; cyl(g, 0.007, 0.007, 0.18, dk, Math.cos(a) * 0.075, 0.175, Math.sin(a) * 0.075, 8); }
  lathe(g, [[0, 0], [0.085, 0], [0.06, 0.05], [0.025, 0.07], [0, 0.07]], grn, 0, 0.26, 0);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 20, Math.PI), dk); h.position.y = 0.33; g.add(h);
  const light = new THREE.PointLight("#ffc874", 2.2, 3.6, 1.6); light.position.y = 0.2; g.add(light);
  g.traverse((m) => { (m as THREE.Mesh).castShadow = false; });
  return { g, light, glow };
};

/** blue 5-gallon water jug with a dark-blue cap (full or empty) */
export const makeBigJug = () => {
  const g = new THREE.Group();
  lathe(g, [[0, 0], [0.13, 0], [0.14, 0.02], [0.14, 0.08], [0.135, 0.1], [0.14, 0.12], [0.14, 0.26], [0.135, 0.28], [0.14, 0.3], [0.14, 0.36], [0.1, 0.42], [0.04, 0.45], [0.035, 0.48], [0, 0.48]],
    new THREE.MeshPhysicalMaterial({ color: "#8fc4ec", roughness: 0.12, transmission: 0, transparent: true, opacity: 0.78 }), 0, 0, 0);
  lathe(g, [[0, 0], [0.12, 0], [0.125, 0.33], [0, 0.33]], std("#5aa3dc", { roughness: 0.2, transparent: true, opacity: 0.55 }), 0, 0.01, 0);
  cyl(g, 0.042, 0.042, 0.04, std("#1f4a9a", { roughness: 0.4 }), 0, 0.49, 0, 16);
  return g;
};
/** clear plastic gallon jug with a handle (water level settable 0..1) */
export const makeGallonJug = () => {
  const g = new THREE.Group(), clear = new THREE.MeshPhysicalMaterial({ color: "#e4f0f6", roughness: 0.15, transparent: true, opacity: 0.8 });
  rbox(g, 0.16, 0.24, 0.16, 0.04, clear, 0, 0.12, 0);
  lathe(g, [[0, 0], [0.07, 0], [0.04, 0.05], [0.025, 0.06], [0, 0.06]], clear, 0, 0.24, 0);
  cyl(g, 0.026, 0.026, 0.025, std("#f2f2ee"), 0, 0.31, 0, 14);
  const water = rbox(g, 0.145, 0.2, 0.145, 0.03, std("#5aa8e0", { roughness: 0.1 }), 0, 0.1, 0);
  const setLevel = (k: number) => { water.visible = k > 0.02; water.scale.y = Math.max(0.02, k); water.position.y = 0.005 + 0.1 * Math.max(0.02, k); };
  setLevel(1); return { g, setLevel };
};

export type Heater = { g: THREE.Group; dial: THREE.Group; valve: THREE.Group; spout: THREE.Vector3; dialPos: THREE.Vector3; valvePos: THREE.Vector3; side: THREE.Vector3 };
/** tank water heater like the user's ref: tall grey stainless cylinder, copper + grey pipes into the ceiling, white
 *  "40 GALLONS" label, two warning stickers, gas control box with an OFF / ON dial, red-handled brass drain valve,
 *  sitting in a drip pan. Origin: floor centre. */
export const makeHeater = (env?: THREE.Texture, ceiling = 2.7): Heater => {
  const g = new THREE.Group(), r = 0.3, h = 1.5, st = std("#b9bec4", { metalness: 0.55, roughness: 0.32 });
  if (env) st.envMap = env;
  cyl(g, 0.38, 0.38, 0.06, std("#9a9c9e", { metalness: 0.4, roughness: 0.4 }), 0, 0.03, 0, 32);   // drip pan
  lathe(g, [[0, 0.06], [r - 0.01, 0.06], [r, 0.09], [r, h - 0.05], [r - 0.04, h], [0.12, h + 0.06], [0, h + 0.07]], st, 0, 0, 0, 40);
  lathe(g, [[0, 0], [r + 0.012, 0], [r + 0.012, 0.035], [0, 0.035]], std("#7d8288", { metalness: 0.5, roughness: 0.4 }), 0, h - 0.18, 0, 40);   // top band
  lathe(g, [[0, 0], [r + 0.012, 0], [r + 0.012, 0.03], [0, 0.03]], std("#7d8288", { metalness: 0.5, roughness: 0.4 }), 0, 0.2, 0, 40);
  // pipes: copper hot / cold up into the ceiling with red / blue bands, a grey flue in the middle
  const cu = std("#c47a46", { metalness: 0.6, roughness: 0.3 }), grey = std("#8e9298", { metalness: 0.5, roughness: 0.35 });
  for (const [x, band] of [[-0.14, "#2f6fd0"], [0.14, "#d0402e"]] as [number, string][]) { cyl(g, 0.022, 0.022, ceiling - h, cu, x, h + (ceiling - h) / 2, -0.05, 14); cyl(g, 0.03, 0.03, 0.06, std(band), x, h + 0.25, -0.05, 14); cyl(g, 0.035, 0.035, 0.05, std("#c9a24a", { metalness: 0.7, roughness: 0.3 }), x, h + 0.08, -0.05, 14); }
  cyl(g, 0.06, 0.06, ceiling - h, grey, 0, h + (ceiling - h) / 2, 0.02, 20);
  // labels: 40 GALLONS + two warning stickers + rating plate (on the curved front, as small flat decals just proud of it)
  const lab = decal(g, 0.24, 0.2, (c, W, H) => { c.fillStyle = "#fbfbf8"; c.fillRect(0, 0, W, H); c.strokeStyle = "#222"; c.lineWidth = 6; c.strokeRect(4, 4, W - 8, H - 8); label(c, "40", W / 2, H * 0.4, H * 0.42, "#1a1a1a"); label(c, "GALLONS", W / 2, H * 0.78, H * 0.17, "#1a1a1a"); }, 0, 1.12, r + 0.006);
  void lab;
  const warn = (x: number, y: number, ww: number, hh: number) => decal(g, ww, hh, (c, W, H) => { c.fillStyle = "#f4f2e6"; c.fillRect(0, 0, W, H); c.fillStyle = "#f2c417"; c.fillRect(0, 0, W, H * 0.22); c.fillStyle = "#d0241c"; c.fillRect(W * 0.1, H * 0.05, W * 0.8, H * 0.12);
    c.fillStyle = "#6a6a6a"; for (let i = 0; i < 7; i++) c.fillRect(W * 0.1, H * (0.32 + i * 0.09), W * (0.6 + 0.25 * ((i * 37) % 10) / 10), H * 0.035); }, x, y, Math.sqrt(r * r - x * x) + 0.006, Math.asin(x / r), 128);
  warn(-0.17, 0.8, 0.12, 0.2); warn(0.17, 0.72, 0.09, 0.15);
  // gas control box + OFF/ON dial (front, low)
  const ctrl = new THREE.Group(); ctrl.position.set(0, 0.72, r + 0.02); g.add(ctrl);
  rbox(ctrl, 0.22, 0.17, 0.07, 0.02, std("#4a4d52", { roughness: 0.5 }), 0, 0, 0.0);
  decal(ctrl, 0.2, 0.05, (c, W, H) => { c.fillStyle = "#4a4d52"; c.fillRect(0, 0, W, H); label(c, "OFF     ON", W / 2, H / 2, H * 0.8, "#f4f2ea"); }, 0, 0.055, 0.037, 0, 256);
  const dial = new THREE.Group(); dial.position.set(0, -0.012, 0.04); ctrl.add(dial);
  cyl(dial, 0.034, 0.034, 0.03, std("#d0402e", { roughness: 0.4 }), 0, 0, 0, 20).rotation.x = R;
  rbox(dial, 0.012, 0.05, 0.02, 0.005, std("#f4f2ea"), 0, 0.012, 0.018);
  cyl(g, 0.012, 0.012, 0.25, cu, -0.08, 0.55, r + 0.03, 10);   // gas line
  // drain valve: brass spigot with a red handle near the bottom (right-front)
  const valve = new THREE.Group(); valve.position.set(0.16, 0.46, Math.sqrt(r * r - 0.16 * 0.16) + 0.0); valve.rotation.y = Math.asin(0.16 / r); g.add(valve);
  const brass = std("#c9a24a", { metalness: 0.75, roughness: 0.28 });
  cyl(valve, 0.022, 0.022, 0.09, brass, 0, 0, 0.045, 14).rotation.x = R;
  cyl(valve, 0.032, 0.032, 0.05, brass, 0, 0, 0.09, 14).rotation.x = R;
  cyl(valve, 0.018, 0.022, 0.07, brass, 0, -0.04, 0.11, 14);
  const hdl = new THREE.Group(); hdl.position.set(0, 0.045, 0.09); valve.add(hdl);
  cyl(hdl, 0.008, 0.008, 0.05, brass, 0, 0.0, 0, 8);
  rbox(hdl, 0.11, 0.022, 0.03, 0.01, std("#d0241c", { roughness: 0.4 }), 0, 0.03, 0);
  return { g, dial, valve: hdl, spout: V(0.16 + 0.11 * Math.sin(Math.asin(0.16 / r)) * 1.0, 0.205, Math.sqrt(r * r - 0.0256) + 0.1), dialPos: V(0, 0.408, r + 0.08), valvePos: V(0.2, 0.36, r + 0.06), side: V(-r, 1.0, 0.0) };
};

/** louvered white closet door (hinged at its left edge: pivot group, rotate -y to open) */
const louverDoor = (w: number, h: number) => {
  const piv = new THREE.Group(), wm = white(), d = new THREE.Group(); d.position.x = w / 2; piv.add(d);
  for (const s of [-1, 1]) rbox(d, 0.07, h, 0.04, 0.012, wm, s * (w / 2 - 0.035), h / 2, 0);
  for (const y of [0.05, h / 2, h - 0.05]) rbox(d, w, 0.08, 0.04, 0.012, wm, 0, y, 0);
  for (const [a, b] of [[0.1, h / 2 - 0.05], [h / 2 + 0.05, h - 0.1]]) for (let y = a; y < b; y += 0.07) { const sl = rbox(d, w - 0.12, 0.05, 0.012, 0.004, std("#efede6", { roughness: 0.5 }), 0, y + 0.03, 0); sl.rotation.x = 0.55; }
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), std("#c9a24a", { metalness: 0.7, roughness: 0.3 })); knob.position.set(w / 2 - 0.08, 1.0, 0.04); d.add(knob);
  return piv;
};

export type Gen = { g: THREE.Group };
/** red portable generator: red fuel tank on a black tubular frame, grey engine, pull-start, control panel, wheels, handle */
export const makeGenerator = (): Gen => {
  const g = new THREE.Group(), blk = std("#1e1f22", { roughness: 0.4, metalness: 0.3 }), red = std("#d23a2a", { roughness: 0.3 }), grey = std("#7c8086", { metalness: 0.4, roughness: 0.45 });
  const L = 0.72, Wd = 0.5, H = 0.56;
  // tubular frame: two bent loops (rounded corners) + cross bars
  for (const s of [-1, 1]) tubeP(g, [[-L / 2, 0.06, s * Wd / 2], [-L / 2, H - 0.04, s * Wd / 2], [-L / 2 + 0.05, H, s * Wd / 2], [L / 2 - 0.05, H, s * Wd / 2], [L / 2, H - 0.04, s * Wd / 2], [L / 2, 0.06, s * Wd / 2]], 0.018, blk, 40);
  for (const x of [-L / 2, L / 2]) for (const y of [0.06, H]) cyl(g, 0.018, 0.018, Wd, blk, x, y, 0, 10).rotation.x = R;
  // fuel tank (rounded red) + cap + gauge
  rbox(g, L * 0.78, 0.17, Wd * 0.82, 0.07, red, 0, H - 0.05, 0);
  cyl(g, 0.04, 0.04, 0.03, std("#1a1a1a"), 0.12, H + 0.045, 0.03, 18); cyl(g, 0.025, 0.025, 0.012, std("#f2f2ee"), -0.14, H + 0.04, 0.05, 18);
  // engine: grey block + black recoil housing with a pull-start handle, muffler
  rbox(g, 0.3, 0.26, 0.3, 0.05, grey, -0.1, 0.24, 0);
  cyl(g, 0.11, 0.11, 0.06, blk, -0.1, 0.25, Wd / 2 - 0.08, 22).rotation.x = R;
  rbox(g, 0.07, 0.02, 0.025, 0.01, std("#1a1a1a"), -0.1, 0.25, Wd / 2 - 0.035);
  cyl(g, 0.06, 0.06, 0.2, std("#5a5c60", { metalness: 0.6, roughness: 0.4 }), 0.18, 0.3, -0.08, 18).rotation.z = R;
  // control panel with outlets + a red switch (front side, +z)
  const pan = new THREE.Group(); pan.position.set(0.2, 0.27, Wd / 2 - 0.05); g.add(pan);
  rbox(pan, 0.22, 0.2, 0.03, 0.02, std("#e9e6dc"), 0, 0, 0);
  for (const x of [-0.05, 0.05]) { rbox(pan, 0.06, 0.07, 0.012, 0.01, std("#2a2a2a"), x, -0.03, 0.017); }
  rbox(pan, 0.04, 0.03, 0.015, 0.006, red, -0.06, 0.06, 0.018); cyl(pan, 0.015, 0.015, 0.012, std("#2a2a2a"), 0.06, 0.06, 0.018, 12).rotation.x = R;
  // wheels + folding handle
  for (const s of [-1, 1]) { const w = cyl(g, 0.085, 0.085, 0.05, std("#161616", { roughness: 0.8 }), -L / 2 + 0.06, 0.085, s * (Wd / 2 + 0.04), 24); w.rotation.x = R; cyl(g, 0.04, 0.04, 0.055, std("#9a9da2", { metalness: 0.6 }), -L / 2 + 0.06, 0.085, s * (Wd / 2 + 0.045), 16).rotation.x = R; }
  tubeP(g, [[L / 2, H - 0.05, -Wd / 2 + 0.05], [L / 2 + 0.12, H + 0.06, -Wd / 2 + 0.05], [L / 2 + 0.12, H + 0.06, Wd / 2 - 0.05], [L / 2, H - 0.05, Wd / 2 - 0.05]], 0.016, blk, 30);
  for (const s of [-1, 1]) rbox(g, 0.05, 0.05, 0.05, 0.02, std("#161616"), L / 2 - 0.05, 0.025, s * 0.18);
  return { g };
};

export type Toilet = { g: THREE.Group; tankLid: THREE.Object3D; seatLid: THREE.Group; water: THREE.Mesh; tablet: THREE.Mesh; waterTop: THREE.Vector3; bowlTop: THREE.Vector3 };
/** white toilet built like the real thing: bowl + seat + lid (hinged), tank with a removable lid; inside the tank clear
 *  water, an overflow tube, a float on an arm and a flapper with its chain. Origin: floor, the tank's back at z = 0. */
export const makeToilet = (): Toilet => {
  const g = new THREE.Group(), por = std("#fbfbf9", { roughness: 0.22 });
  // base / pedestal + bowl
  lathe(g, [[0, 0], [0.13, 0], [0.12, 0.05], [0.1, 0.2], [0.12, 0.3], [0, 0.3]], por, 0, 0, 0.42, 30).scale.set(1, 1, 1.3);
  const bowl = lathe(g, [[0.0, 0.12], [0.08, 0.13], [0.15, 0.2], [0.19, 0.3], [0.2, 0.38], [0.205, 0.4], [0.19, 0.405], [0.17, 0.39], [0.13, 0.32], [0.06, 0.26], [0, 0.25]], por, 0, 0, 0.43, 40);
  bowl.scale.set(1, 1, 1.32);
  const bw = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), std("#bfe0ee", { roughness: 0.05, transparent: true, opacity: 0.8 })); bw.rotation.x = -R; bw.scale.set(1, 1.3, 1); bw.position.set(0, 0.29, 0.45); g.add(bw);
  // seat ring + lid (hinge at the back of the bowl)
  const seat = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 10, 36), por); seat.rotation.x = R; seat.scale.set(1, 1.28, 0.6); seat.position.set(0, 0.42, 0.45); seat.castShadow = true; g.add(seat);
  const seatLid = new THREE.Group(); seatLid.position.set(0, 0.43, 0.22); g.add(seatLid);
  const lidM = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.025, 36), por); lidM.scale.set(1, 1, 1.3); lidM.position.set(0, 0.01, 0.235); lidM.castShadow = true; seatLid.add(lidM);
  // tank: walls (hollow) + water + inner parts
  const TW = 0.46, TD = 0.2, TH = 0.4, ty = 0.42;
  rbox(g, TW, 0.04, TD, 0.015, por, 0, ty + 0.02, TD / 2);
  for (const s of [-1, 1]) rbox(g, 0.03, TH, TD, 0.012, por, s * (TW / 2 - 0.015), ty + TH / 2, TD / 2);
  rbox(g, TW, TH, 0.03, 0.012, por, 0, ty + TH / 2, 0.015); rbox(g, TW, TH, 0.03, 0.012, por, 0, ty + TH / 2, TD - 0.015);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.06, TD - 0.06), new THREE.MeshStandardMaterial({ color: "#cfe8f2", roughness: 0.05, transparent: true, opacity: 0.85 }));
  water.rotation.x = -R; water.position.set(0, ty + TH - 0.08, TD / 2); g.add(water);
  const inner = std("#e4eef2", { roughness: 0.4 });
  cyl(g, 0.012, 0.012, TH - 0.08, std("#e8e2d0"), 0.08, ty + (TH - 0.06) / 2, TD / 2, 10);   // overflow tube
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), std("#2a2a2a", { roughness: 0.6 })); fl.position.set(-0.12, ty + TH - 0.085, TD / 2); g.add(fl);   // float ball
  cyl(g, 0.006, 0.006, 0.14, std("#a9adb2", { metalness: 0.7 }), -0.05, ty + TH - 0.08, TD / 2, 6).rotation.z = R;
  cyl(g, 0.012, 0.012, TH - 0.06, std("#8a8e94"), -0.0, ty + (TH - 0.06) / 2, TD / 2 + 0.03, 10);
  cyl(g, 0.045, 0.045, 0.02, std("#c03a2a", { roughness: 0.5 }), 0.02, ty + 0.05, TD / 2, 16);   // flapper
  for (let i = 0; i < 8; i++) { const lk = new THREE.Mesh(new THREE.TorusGeometry(0.008, 0.002, 4, 8), std("#b0b4b8", { metalness: 0.8 })); lk.position.set(0.02, ty + 0.08 + i * 0.03, TD / 2); lk.rotation.y = i % 2 ? R : 0; g.add(lk); }
  void inner;
  const tablet = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 18), std("#1f5ad0", { roughness: 0.6 })); tablet.visible = false; g.add(tablet);
  const tankLid = new THREE.Group(); tankLid.position.set(0, ty + TH + 0.015, TD / 2); g.add(tankLid);
  rbox(tankLid, TW + 0.03, 0.04, TD + 0.03, 0.015, por, 0, 0, 0);
  cyl(tankLid, 0.012, 0.012, 0.04, std("#c9cdd1", { metalness: 0.8 }), -TW / 2 + 0.04, 0.0, TD / 2 + 0.02, 10).rotation.z = R;   // flush lever (front-left)
  return { g, tankLid, seatLid, water, tablet, waterTop: V(0, ty + TH - 0.08, TD / 2), bowlTop: V(0, 0.42, 0.45) };
};

/** green two-burner propane camp stove (lid up as a windscreen) with a steel pot of water, bubbles + steam */
export const makeCampStove = () => {
  const g = new THREE.Group(), grn = std("#3f7a3a", { roughness: 0.4 }), st = std("#c9cdd1", { metalness: 0.6, roughness: 0.3 }), blk = std("#1e1f22", { roughness: 0.5 });
  rbox(g, 0.56, 0.1, 0.3, 0.02, grn, 0, 0.05, 0);
  const lid = rbox(g, 0.56, 0.3, 0.02, 0.01, grn, 0, 0.25, -0.15); void lid;
  for (const s of [-1, 1]) { const w = rbox(g, 0.02, 0.2, 0.28, 0.008, grn, s * 0.28, 0.2, 0); void w; }
  rbox(g, 0.52, 0.01, 0.26, 0.004, std("#5a5c5e", { metalness: 0.5 }), 0, 0.105, 0);
  for (const x of [-0.13, 0.13]) { cyl(g, 0.05, 0.05, 0.015, blk, x, 0.115, 0.02, 18); for (let i = 0; i < 4; i++) { const b = rbox(g, 0.13, 0.008, 0.01, 0.003, blk, x, 0.125, 0.02); b.rotation.y = (i * Math.PI) / 4; } }
  for (const x of [-0.13]) { const fl = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.05, 16, 1, true), new THREE.MeshBasicMaterial({ color: "#5aa0ff", transparent: true, opacity: 0.75, side: THREE.DoubleSide })); fl.position.set(x, 0.14, 0.02); g.add(fl); }
  for (const x of [-0.13, 0.13]) { const kn = cyl(g, 0.022, 0.022, 0.02, std("#1e1f22"), x, 0.05, 0.16, 14); kn.rotation.x = R; }
  rbox(g, 0.5, 0.012, 0.012, 0.004, std("#c9cdd1", { metalness: 0.6 }), 0, 0.1, 0.152);
  // propane bottle on the side
  lathe(g, [[0, 0], [0.05, 0], [0.05, 0.16], [0.03, 0.2], [0, 0.2]], std("#2f8a3a", { roughness: 0.35 }), 0.36, 0.0, 0.05, 20).rotation.z = -R;
  cyl(g, 0.015, 0.015, 0.06, st, 0.3, 0.05, 0.05, 10).rotation.z = R;
  // pot on the left burner: steel lathe, water surface, bubbles
  const pot = new THREE.Group(); pot.position.set(-0.13, 0.13, 0.02); g.add(pot);
  lathe(pot, [[0, 0], [0.11, 0], [0.115, 0.01], [0.115, 0.15], [0.12, 0.155], [0.11, 0.155], [0.105, 0.012], [0, 0.012]], new THREE.MeshStandardMaterial({ color: "#c9cdd1", metalness: 0.6, roughness: 0.3, side: THREE.DoubleSide }), 0, 0, 0, 32);
  for (const s of [-1, 1]) { const hdl = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 12, Math.PI), blk); hdl.position.set(s * 0.125, 0.13, 0); hdl.rotation.set(0, s > 0 ? R : -R, 0); pot.add(hdl); }
  const surf = new THREE.Mesh(new THREE.CircleGeometry(0.105, 28), std("#b9dcef", { roughness: 0.08 })); surf.rotation.x = -R; surf.position.y = 0.125; pot.add(surf);
  const bubbles: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), std("#eaf6fc", { roughness: 0.05 })); pot.add(b); bubbles.push(b); }
  const steamT = ctex("steam", 128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 2, 64, 64, 60); gr.addColorStop(0, "rgba(255,255,255,0.75)"); gr.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  const steam: THREE.Sprite[] = [];
  for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamT, transparent: true, depthWrite: false })); pot.add(s); steam.push(s); }
  const set = (t: number) => {
    bubbles.forEach((b, i) => { const ph = (t * 2.2 + i * 0.37) % 1, a = i * 2.4; const rr = 0.02 + ((i * 37) % 70) / 1000; b.position.set(Math.cos(a) * rr, 0.125 + 0.006 * Math.sin(ph * Math.PI), Math.sin(a) * rr); b.scale.setScalar(0.5 + 0.9 * Math.sin(ph * Math.PI)); });
    steam.forEach((s, i) => { const ph = (t * 0.45 + i / 7) % 1; s.position.set(0.03 * Math.sin(i * 2 + t), 0.16 + ph * 0.26, 0.02 * Math.cos(i)); s.scale.setScalar(0.08 + ph * 0.14); (s.material as THREE.SpriteMaterial).opacity = 0.45 * Math.sin(ph * Math.PI); });
  };
  set(0); return { g, set, potTop: V(-0.13, 0.27, 0.02) };
};

/** dead gas pump under a canopy: rounded body, black screen, OUT OF ORDER paper, hose + nozzle, dark price sign */
export const makeGasPump = (env?: THREE.Texture) => {
  const g = new THREE.Group(), wh = std("#eceae4", { roughness: 0.4 }), red = std("#c8322a", { roughness: 0.35 }), dk = std("#222428", { roughness: 0.3 }), st = std("#b9bdc2", { metalness: 0.6, roughness: 0.3 });
  if (env) st.envMap = env;
  rbox(g, 1.6, 0.18, 0.9, 0.05, std("#b5b0a6", { roughness: 0.9 }), 0, 0.09, 0);   // island
  rbox(g, 0.85, 1.75, 0.45, 0.08, wh, 0, 0.18 + 0.875, 0);
  rbox(g, 0.87, 0.3, 0.47, 0.08, red, 0, 0.18 + 1.6, 0);
  rbox(g, 0.87, 0.12, 0.47, 0.04, red, 0, 0.3, 0);
  const scr = rbox(g, 0.46, 0.3, 0.02, 0.02, std("#0e0f12", { roughness: 0.15 }), 0, 1.42, 0.23); void scr;
  rbox(g, 0.52, 0.36, 0.015, 0.02, dk, 0, 1.42, 0.222);
  for (let i = 0; i < 3; i++) rbox(g, 0.1, 0.05, 0.03, 0.01, std(["#e8c040", "#3a9a4a", "#2f6fd0"][i]), -0.15 + i * 0.15, 1.12, 0.245);
  for (let r2 = 0; r2 < 3; r2++) for (let c = 0; c < 3; c++) rbox(g, 0.045, 0.035, 0.02, 0.008, std("#a4a8ae", { roughness: 0.6 }), -0.07 + c * 0.07, 0.9 - r2 * 0.05, 0.245);
  // the OUT OF ORDER paper taped over the screen + tape strips
  const paper = decal(g, 0.42, 0.3, (c, W, H) => { c.fillStyle = "#fbfaf2"; c.fillRect(0, 0, W, H); c.strokeStyle = "#d0241c"; c.lineWidth = 10; c.strokeRect(10, 10, W - 20, H - 20);
    label(c, "OUT OF", W / 2, H * 0.36, H * 0.24, "#c81e1a"); label(c, "ORDER", W / 2, H * 0.68, H * 0.26, "#c81e1a"); }, 0.02, 1.33, 0.247, 0, 512);
  paper.rotation.z = -0.06;
  for (const s of [-1, 1]) { const tp = decal(g, 0.1, 0.03, (c, W, H) => { c.fillStyle = "rgba(240,236,220,0.85)"; c.fillRect(0, 0, W, H); }, s * 0.2, 1.47 + s * 0.012, 0.249, 0, 64); tp.rotation.z = s * 0.5; }
  // nozzle holster + hose
  rbox(g, 0.12, 0.2, 0.1, 0.03, dk, 0.48, 0.95, 0.05);
  const noz = new THREE.Group(); noz.position.set(0.5, 1.0, 0.12); g.add(noz); rbox(noz, 0.05, 0.16, 0.06, 0.02, dk, 0, 0, 0); cyl(noz, 0.012, 0.012, 0.16, st, 0.0, -0.06, 0.08, 10).rotation.x = 1.1;
  tubeP(g, [[0.5, 0.9, 0.12], [0.62, 0.6, 0.3], [0.58, 0.35, 0.32], [0.45, 0.6, 0.24], [0.42, 1.7, 0.12]], 0.022, std("#1a1a1a", { roughness: 0.6 }), 50);
  // canopy column + underside, dark price sign behind
  cyl(g, 0.16, 0.16, 4.2, std("#e6e3dc", { roughness: 0.5 }), -1.2, 2.1, -0.6, 24);
  rbox(g, 9, 0.5, 6, 0.08, std("#f2f0ea", { roughness: 0.6 }), 0, 4.45, 0); rbox(g, 9.1, 0.3, 6.1, 0.06, red, 0, 4.6, 0);
  const sign = new THREE.Group(); sign.position.set(2.6, 0, -5.5); g.add(sign);
  cyl(sign, 0.1, 0.1, 3.2, st, 0, 1.6, 0, 16);
  rbox(sign, 1.5, 1.6, 0.2, 0.06, std("#2a2c30", { roughness: 0.4 }), 0, 3.6, 0);
  for (let i = 0; i < 3; i++) rbox(sign, 1.2, 0.36, 0.02, 0.02, std("#141518", { roughness: 0.2 }), 0, 3.15 + i * 0.45, 0.105);
  rbox(sign, 1.5, 0.3, 0.22, 0.06, red, 0, 4.45, 0);
  return { g };
};

/** wooden utility pole with cross arm, insulators, a grey transformer can and its bushings (from the Lawnchair Larry kit, restyled) */
export const makePole = (h = 9) => {
  const g = new THREE.Group(), wood = std("#7a5a3e", { roughness: 0.9 }), gr = std("#8e959c", { metalness: 0.5, roughness: 0.35 });
  cyl(g, 0.12, 0.17, h, wood, 0, h / 2, 0, 18);
  rbox(g, 2.4, 0.14, 0.14, 0.03, std("#6e5038", { roughness: 0.9 }), 0, h - 0.6, 0);
  const ins = std("#7fb0a2", { roughness: 0.2 }), tops: THREE.Vector3[] = [];
  for (const dx of [-1.05, -0.4, 0.4, 1.05]) { lathe(g, [[0.001, 0], [0.06, 0], [0.075, 0.04], [0.05, 0.07], [0.07, 0.1], [0.04, 0.14], [0.03, 0.18], [0.001, 0.19]], ins, dx, h - 0.53, 0, 16); tops.push(V(dx, h - 0.33, 0)); }
  const tr = new THREE.Group(); tr.position.set(0, h - 2.0, 0.36); g.add(tr);
  cyl(tr, 0.3, 0.3, 0.9, gr, 0, 0, 0, 24); lathe(tr, [[0, 0], [0.3, 0], [0.25, 0.08], [0, 0.12]], gr, 0, 0.45, 0, 24);
  for (const dx of [-0.11, 0.11]) lathe(tr, [[0.001, 0], [0.04, 0], [0.05, 0.03], [0.035, 0.06], [0.045, 0.09], [0.02, 0.15], [0.001, 0.15]], ins, dx, 0.52, 0, 12);
  for (let k = 0; k < 10; k++) { const s = cyl(g, 0.016, 0.016, 0.28, std("#8a8f96", { metalness: 0.6 }), k % 2 ? 0.17 : -0.17, 2.4 + k * 0.5, 0, 6); s.rotation.z = R; }
  return { g, tops, trans: V(0, h - 1.45, 0.36), transTop: V(0, h - 1.4, 0.36) };
};

// ------------------------------------------------------------------ the interior sets
export type Interior = {
  root: THREE.Group; kitchen: THREE.Group; garage: THREE.Group; bath: THREE.Group;
  fridge: Fridge; lantern: ReturnType<typeof makeLantern>; heater: Heater; closetDoor: THREE.Group; toilet: Toilet;
  tableItems: Record<string, THREE.Object3D>; canStack: THREE.Group; topCan: THREE.Object3D; riceBowl: THREE.Group; riceHeap: THREE.Mesh;
  faucetDrops: THREE.Mesh[]; clockHands: THREE.Group[]; clock: THREE.Group; gen: Gen; innerDoor: THREE.Group; faucetHandle: THREE.Group; spout: THREE.Vector3; jugUnder: ReturnType<typeof makeGallonJug>; stream: THREE.Mesh; lights: THREE.Light[];
  P: { fridge: THREE.Vector3; table: THREE.Vector3; pantry: THREE.Vector3; sink: THREE.Vector3; heater: THREE.Vector3; gen: THREE.Vector3; toilet: THREE.Vector3 };
};
const soupCan = (col = "#c8322a") => {
  const g = new THREE.Group();
  const t = ctex("soupLabel" + col, 256, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 256, 128); c.fillStyle = "#fbf6ea"; c.fillRect(0, 70, 256, 58); if (col === "#c8322a") { label(c, "SOUP", 64, 40, 34, "#fbf6ea"); label(c, "SOUP", 192, 40, 34, "#fbf6ea"); c.fillStyle = "#d8402a"; c.beginPath(); c.arc(64, 98, 16, 0, 7); c.arc(192, 98, 16, 0, 7); c.fill(); }
    else { c.fillStyle = "#e8d070"; for (const x of [64, 192]) { c.beginPath(); c.ellipse(x, 98, 22, 12, 0, 0, 7); c.fill(); } } });
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.1, 24, 1, true), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })); lab.position.y = 0.06; lab.rotation.y = -Math.PI / 2; lab.castShadow = true; g.add(lab);
  const tin = std("#c9cdd1", { metalness: 0.7, roughness: 0.3 });
  for (const y of [0.006, 0.114]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.012, 24), tin); r.position.y = y; g.add(r); }
  return g;
};
const pbJar = () => {
  const g = new THREE.Group();
  const t = ctex("pbLabel", 256, 128, (c) => { c.fillStyle = "#c08850"; c.fillRect(0, 0, 256, 128); c.fillStyle = "#fbf2dc"; c.fillRect(0, 22, 256, 84); label(c, "PEANUT", 64, 48, 24, "#5a3218"); label(c, "BUTTER", 64, 80, 24, "#5a3218"); label(c, "PEANUT", 192, 48, 24, "#5a3218"); label(c, "BUTTER", 192, 80, 24, "#5a3218"); });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.11, 24), new THREE.MeshStandardMaterial({ map: t, roughness: 0.35 })); b.position.y = 0.055; b.rotation.y = -Math.PI / 2; b.castShadow = true; g.add(b);
  cyl(g, 0.052, 0.052, 0.03, std("#c8322a", { roughness: 0.4 }), 0, 0.125, 0, 24);
  return g;
};
const box = (col: string, w: number, h: number, d: number, stripe = "#fbf6ea") => {
  const g = new THREE.Group(), t = ctex("box" + col, 128, 128, (c) => { c.fillStyle = col; c.fillRect(0, 0, 128, 128); c.fillStyle = stripe; c.fillRect(0, 48, 128, 30); c.fillStyle = "#e8c050"; c.beginPath(); c.ellipse(64, 100, 22, 10, 0, 0, 7); c.fill(); });
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }); const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.008), m); o.position.y = h / 2; o.castShadow = true; g.add(o); return g;
};
/** white paper rice sack with a wheat drawing + RICE (stands on the table) */
const riceSack = () => {
  const g = new THREE.Group(), t = ctex("riceSack", 256, 320, (c) => { c.fillStyle = "#f6f2e8"; c.fillRect(0, 0, 256, 320); label(c, "RICE", 128, 90, 70, "#1a1a1a"); c.strokeStyle = "#c8a060"; c.lineWidth = 6; c.beginPath(); c.moveTo(80, 300); c.quadraticCurveTo(140, 220, 200, 150); c.stroke();
    c.fillStyle = "#d8b070"; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(110 + i * 15, 262 - i * 20, 9, 16, 0.8, 0, 7); c.fill(); c.beginPath(); c.ellipse(130 + i * 15, 272 - i * 20, 9, 16, -0.3, 0, 7); c.fill(); } });
  const geo = new RoundedBoxGeometry(0.24, 0.32, 0.12, 3, 0.04), o = new THREE.Mesh(geo, [std("#ece6d8"), std("#ece6d8"), std("#ece6d8"), std("#ece6d8"), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 }), std("#ece6d8")]);
  o.position.y = 0.16; o.castShadow = true; g.add(o); return g;
};
const beansBag = () => {
  const g = new THREE.Group(), t = ctex("beansBag", 256, 320, (c) => { c.fillStyle = "#2a52a8"; c.fillRect(0, 0, 256, 320); label(c, "DRIED", 128, 60, 52, "#ffffff"); label(c, "BEANS", 128, 118, 52, "#ffffff");
    c.fillStyle = "#e8e2d4"; c.beginPath(); c.ellipse(128, 230, 90, 62, 0, 0, 7); c.fill(); c.fillStyle = "#a0583a"; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(60 + ((i * 37) % 136), 185 + ((i * 53) % 90), 10, 7, i, 0, 7); c.fill(); } });
  const o = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.26, 0.07, 3, 0.03), [std("#2a52a8"), std("#2a52a8"), std("#2a52a8"), std("#2a52a8"), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), std("#2a52a8")]);
  o.position.y = 0.13; o.castShadow = true; g.add(o); return g;
};
const canOpener3D = () => {
  const g = new THREE.Group(), st = std("#c9cdd1", { metalness: 0.75, roughness: 0.25 }), bk = std("#1e1f22", { roughness: 0.5 });
  for (const s of [-1, 1]) { const a = rbox(g, 0.2, 0.015, 0.022, 0.006, bk, 0.08, 0.008, s * 0.016); a.rotation.y = s * 0.08; }
  rbox(g, 0.06, 0.02, 0.06, 0.008, st, -0.04, 0.012, 0); cyl(g, 0.022, 0.022, 0.016, st, -0.04, 0.03, 0, 14);
  rbox(g, 0.07, 0.012, 0.016, 0.005, bk, -0.04, 0.042, 0.03);
  return g;
};

export const makeInterior = (env?: THREE.Texture): Interior => {
  const root = new THREE.Group(), lights: THREE.Light[] = [];
  const envd = (o: THREE.Object3D) => o.traverse((m) => { const s = (m as THREE.Mesh).material as THREE.MeshStandardMaterial; if (s && "envMap" in s && env && !s.envMap && !(s as unknown as THREE.MeshBasicMaterial).isMeshBasicMaterial) { s.envMap = env; s.envMapIntensity = 0.35; } });
  // ================= KITCHEN (x -3.3..3.3, z -2.4..3.2, h 2.75)
  const kitchen = new THREE.Group(); root.add(kitchen);
  const H = 2.75, Z0 = -2.4;
  room(kitchen, -3.3, 3.3, Z0, 3.4, H, floorWood(3, 3), "#e8d6b8");
  const cab = white(), top = counterWood(), handleM = std("#8a8e94", { metalness: 0.7, roughness: 0.3 });
  const run = (x0: number, x1: number) => {   // base cabinets with doors + wood top along the back wall
    const w = x1 - x0, cx = (x0 + x1) / 2;
    rbox(kitchen, w, 0.86, 0.6, 0.02, cab, cx, 0.45, Z0 + 0.3);
    rbox(kitchen, w + 0.04, 0.05, 0.66, 0.015, top, cx, 0.905, Z0 + 0.33);
    rbox(kitchen, w, 0.1, 0.55, 0.01, std("#3a3530"), cx, 0.05, Z0 + 0.27);
    const n = Math.max(1, Math.round(w / 0.5));
    for (let i = 0; i < n; i++) { const x = x0 + (i + 0.5) * (w / n);
      rbox(kitchen, w / n - 0.03, 0.56, 0.02, 0.01, std("#fbfaf6", { roughness: 0.4 }), x, 0.42, Z0 + 0.605);
      const dr = Math.abs(x + 1.095) < 0.02;   // the flashlight drawer is built in the scene (it slides out)
      if (!dr) rbox(kitchen, w / n - 0.03, 0.17, 0.02, 0.01, std("#fbfaf6", { roughness: 0.4 }), x, 0.79, Z0 + 0.605);
      cyl(kitchen, 0.008, 0.008, 0.1, handleM, x + (i % 2 ? -1 : 1) * (w / n / 2 - 0.06), 0.55, Z0 + 0.63, 8);
      if (!dr) cyl(kitchen, 0.008, 0.008, 0.12, handleM, x, 0.79, Z0 + 0.63, 8).rotation.z = R; }
  };
  run(-3.3, -0.85); run(-0.15, 0.25);
  // backsplash tiles (thick grout so it never shimmers)
  const bsT = ctex("backsplash", 512, 256, (g) => { g.fillStyle = "#c9c2b4"; g.fillRect(0, 0, 512, 256); for (let y = 0; y < 4; y++) for (let x = -1; x < 5; x++) { g.fillStyle = (x + y) % 3 ? "#f2eee4" : "#ece6d8"; g.fillRect(x * 128 + (y % 2) * 64 + 6, y * 64 + 6, 116, 52); } });
  const bs = new THREE.Mesh(new THREE.PlaneGeometry(3.45, 0.55), new THREE.MeshStandardMaterial({ map: rep(bsT, 3.45 / 1.0, 1), roughness: 0.4 })); bs.position.set(-1.58, 1.205, Z0 + 0.006); kitchen.add(bs);
  // sink under the window (steel basin + chrome faucet with a lever handle)
  const sinkX = -1.9;
  rbox(kitchen, 0.62, 0.03, 0.42, 0.02, std("#9da2a8", { metalness: 0.6, roughness: 0.25 }), sinkX, 0.915, Z0 + 0.33);
  rbox(kitchen, 0.56, 0.02, 0.36, 0.02, std("#6e7378", { metalness: 0.6, roughness: 0.3 }), sinkX, 0.92, Z0 + 0.33);
  const chrome = std("#dfe3e6", { metalness: 0.9, roughness: 0.12 }); if (env) chrome.envMap = env;
  cyl(kitchen, 0.025, 0.03, 0.06, chrome, sinkX, 0.95, Z0 + 0.1, 16);
  tubeP(kitchen, [[sinkX, 0.95, Z0 + 0.1], [sinkX, 1.28, Z0 + 0.1], [sinkX, 1.3, Z0 + 0.2], [sinkX, 1.2, Z0 + 0.3]], 0.016, chrome, 30);
  const spout = V(sinkX, 1.18, Z0 + 0.3);
  const faucetHandle = new THREE.Group(); faucetHandle.position.set(sinkX + 0.09, 1.0, Z0 + 0.1); kitchen.add(faucetHandle);
  cyl(faucetHandle, 0.022, 0.022, 0.05, chrome, 0, 0, 0, 14); rbox(faucetHandle, 0.14, 0.02, 0.025, 0.008, chrome, 0.06, 0.03, 0);
  const faucetDrops: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), std("#8fcdf0", { roughness: 0.05 })); d.scale.y = 1.4; d.visible = false; kitchen.add(d); faucetDrops.push(d); }
  windowIn(kitchen, sinkX, 1.82, Z0, 1.25, 0.95, "#efe6d2");
  // range (oven) between the runs
  const ov = new THREE.Group(); ov.position.set(-0.5, 0, Z0 + 0.32); kitchen.add(ov);
  rbox(ov, 0.7, 0.9, 0.62, 0.03, std("#e9e6df", { roughness: 0.35 }), 0, 0.45, 0);
  rbox(ov, 0.6, 0.42, 0.02, 0.02, std("#2a2c30", { roughness: 0.15 }), 0, 0.42, 0.31); cyl(ov, 0.012, 0.012, 0.5, handleM, 0, 0.7, 0.34, 8).rotation.z = R;
  rbox(ov, 0.7, 0.02, 0.62, 0.01, std("#1e1f22", { roughness: 0.3 }), 0, 0.91, 0);
  for (const [x, z] of [[-0.17, -0.13], [0.17, -0.13], [-0.17, 0.13], [0.17, 0.13]]) cyl(ov, 0.1, 0.1, 0.012, std("#3a3c40", { roughness: 0.5 }), x, 0.925, z, 20);
  rbox(ov, 0.7, 0.12, 0.06, 0.02, std("#e9e6df"), 0, 1.0, -0.28); for (let i = 0; i < 4; i++) cyl(ov, 0.02, 0.02, 0.02, std("#2a2a2a"), -0.24 + i * 0.16, 1.0, -0.24, 12).rotation.x = R;
  // upper cabinets over the left run
  for (const x of [-3.0, -2.55]) { rbox(kitchen, 0.44, 0.7, 0.34, 0.02, cab, x, 1.95, Z0 + 0.17); cyl(kitchen, 0.008, 0.008, 0.1, handleM, x + 0.16, 1.72, Z0 + 0.35, 8); }
  // things on the counters: plant, cutting board, bowl, utensil crock, paper towels
  const plant = new THREE.Group(); plant.position.set(-2.85, 0.93, Z0 + 0.3); kitchen.add(plant);
  lathe(plant, [[0, 0], [0.09, 0], [0.11, 0.14], [0, 0.14]], std("#e8e4dc", { roughness: 0.5 }), 0, 0, 0);
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), std(i % 2 ? "#4f8a3a" : "#68a648", { roughness: 0.8 })); l.scale.set(0.5, 1.4, 0.35); l.position.set(Math.cos(a) * 0.07, 0.24 + (i % 3) * 0.04, Math.sin(a) * 0.07); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); plant.add(l); }
  rbox(kitchen, 0.36, 0.02, 0.24, 0.01, std("#b8844e", { roughness: 0.6 }), -1.15, 0.94, Z0 + 0.35);
  cyl(kitchen, 0.06, 0.055, 0.14, std("#d8d0c0"), -0.02, 1.0, Z0 + 0.22, 16); for (let i = 0; i < 3; i++) cyl(kitchen, 0.008, 0.008, 0.18, std(["#6a4a2e", "#2a2a2a", "#8a8e94"][i]), -0.04 + i * 0.02, 1.12, Z0 + 0.22, 6);
  cyl(kitchen, 0.06, 0.06, 0.24, std("#fbfaf4"), 0.15, 1.05, Z0 + 0.15, 18);
  // FRIDGE (stainless French door) right of the range run
  const fridge = makeFridge(env); fridge.g.position.set(0.8, 0, Z0 + 0.78); kitchen.add(fridge.g);
  // PANTRY: open wooden shelving full of food, x 1.45 .. 3.2
  const pan = new THREE.Group(); pan.position.set(2.33, 0, Z0 + 0.22); kitchen.add(pan);
  const pw = std("#b07a46", { roughness: 0.6 }), pW = 1.6;
  for (const s of [-1, 1]) rbox(pan, 0.05, 2.1, 0.4, 0.015, pw, s * (pW / 2), 1.05, 0);
  const shelfY = [0.12, 0.6, 1.05, 1.5, 1.95];
  for (const y of shelfY) rbox(pan, pW, 0.04, 0.4, 0.012, pw, 0, y, 0);
  rbox(pan, pW, 2.1, 0.02, 0.01, std("#d6b48a", { roughness: 0.8 }), 0, 1.05, -0.19);
  const reds = ["#c8322a", "#3f8a3a", "#c8322a", "#e0a030", "#c8322a", "#3f8a3a"];
  // shelf 1 (0.6): rows of soup + veg cans (stacked 2 high in places)
  for (let i = 0; i < 12; i++) { const c = soupCan(reds[i % 6]); c.position.set(-0.7 + i * 0.12, 0.62, i % 2 ? 0.05 : -0.04); pan.add(c); if (i % 3 === 0) { const c2 = soupCan(reds[(i + 2) % 6]); c2.position.set(-0.7 + i * 0.12, 0.74, i % 2 ? 0.05 : -0.04); pan.add(c2); } }
  // shelf 2 (1.05): peanut butter jars + big jars + crackers boxes
  for (let i = 0; i < 5; i++) { const j = pbJar(); j.position.set(-0.68 + i * 0.12, 1.07, 0.04); pan.add(j); }
  for (let i = 0; i < 3; i++) { const b = box(["#d8a030", "#c8322a", "#2f6fd0"][i], 0.18, 0.28, 0.07); b.position.set(0.0 + i * 0.22, 1.07, 0.0); pan.add(b); }
  // shelf 3 (1.5): jars (pasta, oats), more cans
  for (let i = 0; i < 4; i++) { lathe(pan, [[0, 0], [0.065, 0], [0.065, 0.2], [0.05, 0.22], [0, 0.22]], new THREE.MeshPhysicalMaterial({ color: ["#f0d890", "#e8dcc0", "#d89a5a", "#f0e0b0"][i], roughness: 0.25 }), -0.6 + i * 0.16, 1.52, 0.0, 20); cyl(pan, 0.067, 0.067, 0.03, std("#8a5a30"), -0.6 + i * 0.16, 1.75, 0.0, 20); }
  for (let i = 0; i < 6; i++) { const c = soupCan(reds[(i + 1) % 6]); c.position.set(0.1 + i * 0.11, 1.52, 0.04); pan.add(c); }
  // shelf 4 (1.95): water bottles pack + boxes
  for (let i = 0; i < 3; i++) { const b = box(["#e8d8b0", "#5a8ad0", "#d07a3a"][i], 0.24, 0.2, 0.2, "#ffffff"); b.position.set(-0.55 + i * 0.3, 1.97, 0.0); pan.add(b); }
  // floor of the pantry: a big rice sack + two water jugs
  const fs = riceSack(); fs.scale.setScalar(1.5); fs.position.set(-0.45, 0.14, 0.02); pan.add(fs);
  for (const x of [0.2, 0.52]) { const j = makeBigJug(); j.scale.setScalar(0.85); j.position.set(x, 0.14, 0.0); pan.add(j); }
  // TABLE (wood) with the food like the ref + the lantern
  const table = new THREE.Group(); table.position.set(-0.55, 0, 0.75); kitchen.add(table);
  const tw = new THREE.MeshStandardMaterial({ map: rep(softPlanks(), 0.6, 0.4), color: "#b9784a", roughness: 0.5 });
  rbox(table, 1.5, 0.06, 0.85, 0.02, tw, 0, 0.78, 0); rbox(table, 1.4, 0.1, 0.75, 0.01, std("#8a5a32"), 0, 0.71, 0);
  for (const [x, z] of [[-0.65, -0.33], [0.65, -0.33], [-0.65, 0.33], [0.65, 0.33]]) rbox(table, 0.07, 0.75, 0.07, 0.02, std("#8a5a32"), x, 0.375, z);
  const T: Record<string, THREE.Object3D> = {};
  const onT = (k: string, o: THREE.Object3D, x: number, z: number, ry = 0) => { o.position.set(x, 0.81, z); o.rotation.y = ry; table.add(o); T[k] = o; return o; };
  onT("rice", riceSack(), -0.48, -0.1, 0.25); onT("beans", beansBag(), -0.22, -0.18, -0.15); onT("pb", pbJar(), 0.0, 0.05, 0);
  onT("opener", canOpener3D(), 0.1, 0.25, 0.6);
  const lantern = makeLantern(); onT("lantern", lantern.g, -0.66, 0.22);
  const canStack = new THREE.Group(); onT("stack", canStack, 0.35, -0.05);
  for (let i = 0; i < 3; i++) { const c = soupCan(i === 1 ? "#3f8a3a" : "#c8322a"); c.position.set((i - 1) * 0.088, 0, 0); canStack.add(c); }
  const c4 = soupCan(); c4.position.set(-0.044, 0.122, 0); canStack.add(c4);
  const topCan = soupCan(); topCan.position.set(0.044, 0.122, 0); canStack.add(topCan);
  const riceBowl = new THREE.Group(); onT("bowl", riceBowl, -0.25, 0.18);
  lathe(riceBowl, [[0, 0], [0.05, 0], [0.09, 0.03], [0.1, 0.07], [0.095, 0.072], [0.085, 0.035], [0.045, 0.01], [0, 0.01]], std("#f4f1ea", { roughness: 0.3 }), 0, 0, 0);
  const riceHeap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), std("#f8f6ee", { roughness: 0.9 })); riceHeap.position.y = 0.03; riceHeap.scale.y = 0.4; riceBowl.add(riceHeap);
  // two chairs at the table
  for (const s of [-1, 1]) { const ch = new THREE.Group(); ch.position.set(s * 0.95, 0, 0.75 + 0.05); ch.rotation.y = -s * R; kitchen.add(ch);
    rbox(ch, 0.42, 0.05, 0.42, 0.015, tw, 0, 0.46, 0); for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) rbox(ch, 0.04, 0.46, 0.04, 0.01, std("#8a5a32"), x, 0.23, z);
    rbox(ch, 0.42, 0.5, 0.04, 0.015, tw, 0, 0.72, -0.19); }
  // a framed picture + a wall clock, a rug under the table
  const rugT = ctex("kRug", 256, 256, (g) => { g.fillStyle = "#b5563a"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#e8c890"; g.lineWidth = 10; g.strokeRect(14, 14, 228, 228); g.strokeStyle = "#3a5a7a"; g.lineWidth = 6; g.strokeRect(34, 34, 188, 188); g.fillStyle = "#e8c890"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(128, 128, 20 + i * 18, 0, 7); g.lineWidth = 4; g.stroke(); } });
  const rug = new THREE.Mesh(new RoundedBoxGeometry(2.2, 0.012, 1.6, 2, 0.005), std("#ffffff", { map: rugT, roughness: 0.95 })); rug.position.set(-0.55, 0.007, 0.8); rug.receiveShadow = true; kitchen.add(rug);
  const clock = new THREE.Group(); clock.position.set(-0.5, 2.05, Z0 + 0.03); kitchen.add(clock);
  cyl(clock, 0.17, 0.17, 0.04, std("#3a3a3a"), 0, 0, 0, 28).rotation.x = R; const cf = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), std("#fbfaf4")); cf.position.z = 0.022; clock.add(cf);
  const clockHands: THREE.Group[] = [];
  for (const [l, w, z] of [[0.12, 0.012, 0.03], [0.08, 0.018, 0.036]]) { const pv = new THREE.Group(); pv.position.z = z; clock.add(pv); rbox(pv, w, l, 0.005, 0.002, std("#1a1a1a"), 0, l / 2 - 0.01, 0); clockHands.push(pv); }   // [minute, hour], rotation.z = -angle
  cyl(clock, 0.012, 0.012, 0.01, std("#c8322a"), 0, 0, 0.04, 12).rotation.x = R;
  { const nT = ctex("clockNums", 256, 256, (c) => { c.clearRect(0, 0, 256, 256); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.fillStyle = "#2a2a2a"; c.beginPath(); c.arc(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104, i % 3 ? 5 : 9, 0, 7); c.fill(); } });
    const nm = new THREE.Mesh(new THREE.CircleGeometry(0.15, 28), new THREE.MeshStandardMaterial({ map: nT, transparent: true, roughness: 0.6 })); nm.position.z = 0.026; clock.add(nm); }
  // kitchen light: soft warm window + lantern; no ceiling lamps (power is out)
  const kl = new THREE.PointLight("#ffd9a8", 3.2, 7, 1.4); kl.position.set(0.2, 2.3, 1.8); kitchen.add(kl); lights.push(kl);
  const wl = new THREE.SpotLight("#c8d6e6", 10, 8, 0.8, 0.7, 1.2); wl.position.set(sinkX, 1.9, Z0 - 0.6); wl.target.position.set(sinkX + 0.5, 0.5, 1.2); kitchen.add(wl, wl.target); lights.push(wl);
  lights.push(lantern.light);

  // ================= GARAGE (separate box at x 10..17)
  const garage = new THREE.Group(); garage.position.set(13.5, 0, 0); root.add(garage);
  const GH = 2.7, GZ0 = -2.4;
  room(garage, -3.5, 3.5, GZ0, 3.4, GH, new THREE.MeshStandardMaterial({ map: rep(concreteTex(), 3, 3), roughness: 0.9 }), "#ddd2bf", { noRight: true });
  { // right wall in three pieces round the OPEN garage door (z -0.7 .. 1.9, up to 2.2 m)
    const wm = (w: number, h: number) => new THREE.MeshStandardMaterial({ map: rep(wallTex("#ddd2bf", "#ddd2bf"), w / 2, h / 2), roughness: 0.92 });
    for (const [z0, z1] of [[GZ0, -0.7], [1.9, 3.4]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, GH), wm(z1 - z0, GH)); m.rotation.y = -R; m.position.set(3.5, GH / 2, (z0 + z1) / 2); m.receiveShadow = true; garage.add(m); }
    const hd = new THREE.Mesh(new THREE.PlaneGeometry(2.6, GH - 2.2), wm(2.6, GH - 2.2)); hd.rotation.y = -R; hd.position.set(3.5, 2.2 + (GH - 2.2) / 2, 0.6); garage.add(hd);
    for (const z of [-0.74, 1.94]) rbox(garage, 0.16, 2.24, 0.08, 0.02, white(), 3.47, 1.12, z); rbox(garage, 0.16, 0.08, 2.76, 0.02, white(), 3.47, 2.22, 0.6);
    // the rolled-up door: panels lying flat under the ceiling on their rails
    for (let r2 = 0; r2 < 4; r2++) rbox(garage, 0.5, 0.04, 2.6, 0.02, std("#f2efe6", { roughness: 0.5 }), 3.2 - r2 * 0.52, 2.32, 0.6);
    for (const z of [-0.72, 1.92]) rbox(garage, 2.4, 0.05, 0.05, 0.01, std("#8e959e", { metalness: 0.5 }), 2.35, 2.3, z);
    // outside: bright sunny driveway + street + houses across (painted backdrop far out), concrete apron
    const drive = ctex("drivewayView", 512, 640, (c, r) => { const gr = c.createLinearGradient(0, 0, 0, 300); gr.addColorStop(0, "#8fb8dc"); gr.addColorStop(1, "#dfe9ee"); c.fillStyle = gr; c.fillRect(0, 0, 512, 640);
      for (let i = 0; i < 5; i++) { c.fillStyle = "rgba(255,255,255,0.7)"; c.beginPath(); c.ellipse(60 + r() * 400, 50 + r() * 110, 70 + r() * 40, 18 + r() * 8, 0, 0, 7); c.fill(); }
      c.fillStyle = "#e9dfc8"; c.fillRect(30, 220, 200, 120); c.fillStyle = "#6c5f58"; c.beginPath(); c.moveTo(14, 222); c.lineTo(130, 160); c.lineTo(246, 222); c.fill(); c.fillStyle = "#7fa5c4"; c.fillRect(60, 250, 40, 40); c.fillRect(160, 250, 40, 40);
      c.fillStyle = "#d9e3cf"; c.fillRect(300, 230, 200, 110); c.fillStyle = "#5e5650"; c.beginPath(); c.moveTo(286, 232); c.lineTo(400, 175); c.lineTo(514, 232); c.fill(); c.fillStyle = "#7fa5c4"; c.fillRect(330, 260, 40, 40); c.fillRect(430, 260, 40, 40);
      for (const [x, y, rr2] of [[250, 250, 50], [470, 270, 40]]) { c.fillStyle = "#4f8a3a"; c.beginPath(); c.arc(x, y, rr2, 0, 7); c.fill(); c.fillStyle = "#68a648"; c.beginPath(); c.arc(x - 10, y - 12, rr2 * 0.6, 0, 7); c.fill(); }
      c.fillStyle = "#6fa04a"; c.fillRect(0, 330, 512, 40); c.fillStyle = "#5a5c60"; c.fillRect(0, 370, 512, 50); c.fillStyle = "#f2d25a"; for (let x = 0; x < 512; x += 80) c.fillRect(x, 392, 40, 5);
      c.fillStyle = "#cfc9be"; c.fillRect(0, 420, 512, 220); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() > 0.5 ? "255,255,250" : "90,85,78"},0.08)`; c.fillRect(r() * 512, 420 + r() * 220, 3, 3); }
      c.fillStyle = "rgba(120,110,100,0.35)"; c.fillRect(0, 520, 512, 4); });
    const view = new THREE.Mesh(new THREE.PlaneGeometry(9, 11), new THREE.MeshBasicMaterial({ map: drive, toneMapped: false, color: "#eef0f0", fog: false })); view.rotation.y = -R; view.position.set(9.5, 2.2, 0.6); garage.add(view);
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.2), new THREE.MeshStandardMaterial({ map: rep(concreteTex(), 2, 1), color: "#f4f0e8", roughness: 0.9 })); apron.rotation.x = -R; apron.position.set(6.5, 0.0, 0.6); garage.add(apron);
    const sunIn = new THREE.SpotLight("#fff2dc", 22, 12, 0.7, 0.8, 1.2); sunIn.position.set(6.5, 3.2, 0.9); sunIn.target.position.set(1.0, 0, 0.3); garage.add(sunIn, sunIn.target); lights.push(sunIn);
  }
  // inner door into the house (back wall, right): white panel door with a gap under it (the fumes slide under)
  const innerDoor = new THREE.Group(); innerDoor.position.set(2.55, 0, GZ0); garage.add(innerDoor);
  rbox(innerDoor, 0.86, 2.0, 0.05, 0.02, std("#f6f4ee", { roughness: 0.45 }), 0, 1.03, 0.03);
  for (let r2 = 0; r2 < 2; r2++) for (const s of [-1, 1]) rbox(innerDoor, 0.28, 0.7, 0.03, 0.012, std("#efebe2", { roughness: 0.5 }), s * 0.19, 0.55 + r2 * 0.9, 0.06);
  { const kb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 14, 10), std("#c9a24a", { metalness: 0.7, roughness: 0.3 })); kb.position.set(0.32, 1.0, 0.09); innerDoor.add(kb); }
  for (const s of [-1, 1]) rbox(innerDoor, 0.08, 2.12, 0.07, 0.02, white(), s * 0.47, 1.06, 0.035); rbox(innerDoor, 1.02, 0.08, 0.07, 0.02, white(), 0, 2.1, 0.035);
  { const gap = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.03), std("#1e1c1a")); gap.position.set(0, 0.015, 0.008); innerDoor.add(gap); }
  rbox(innerDoor, 1.0, 0.1, 0.3, 0.02, std("#b9b4aa"), 0, 0.05, 0.2);   // one low step
  const peg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), new THREE.MeshStandardMaterial({ map: rep(pegTex(), 2.2, 1.0), roughness: 0.8 })); peg.position.set(0.6, 1.55, GZ0 + 0.01); garage.add(peg);
  rbox(garage, 2.28, 0.05, 0.03, 0.01, std("#8a6a44"), 0.6, 2.06, GZ0 + 0.02); rbox(garage, 2.28, 0.05, 0.03, 0.01, std("#8a6a44"), 0.6, 1.04, GZ0 + 0.02);
  // tools on the pegboard: hammer, wrench, saw, screwdrivers, tape
  const tl = (o: THREE.Object3D, x: number, y: number) => { o.position.set(0.6 + x, y, GZ0 + 0.04); garage.add(o); };
  { const h = new THREE.Group(); rbox(h, 0.04, 0.32, 0.03, 0.01, std("#c08a4c"), 0, 0, 0); rbox(h, 0.16, 0.05, 0.04, 0.015, std("#8e959e", { metalness: 0.6 }), 0, 0.17, 0); tl(h, -0.8, 1.55); }
  { const w = new THREE.Group(); rbox(w, 0.04, 0.3, 0.015, 0.008, std("#b9bdc2", { metalness: 0.7 }), 0, 0, 0); const j = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.014, 8, 16, Math.PI * 1.4), std("#b9bdc2", { metalness: 0.7 })); j.position.y = 0.17; w.add(j); tl(w, -0.5, 1.6); }
  { const s = new THREE.Group(); const bl = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.55, 0.04), new THREE.Vector2(0.55, 0.12), new THREE.Vector2(0, 0.14)])), std("#c9cdd1", { metalness: 0.7, side: THREE.DoubleSide })); s.add(bl); rbox(s, 0.14, 0.14, 0.03, 0.03, std("#d23a2a"), -0.05, 0.07, 0); tl(s, -0.2, 1.3); }
  for (let i = 0; i < 4; i++) { const sd = new THREE.Group(); cyl(sd, 0.018, 0.02, 0.1, std(["#d23a2a", "#e0b030", "#2f6fd0", "#3f8a3a"][i]), 0, 0, 0, 10); cyl(sd, 0.005, 0.005, 0.12, std("#c9cdd1", { metalness: 0.7 }), 0, -0.11, 0, 6); tl(sd, 0.55 + i * 0.09, 1.75); }
  { const tp = new THREE.Group(); rbox(tp, 0.1, 0.1, 0.05, 0.03, std("#e0b030"), 0, 0, 0); tl(tp, 0.95, 1.4); }
  // workbench under the pegboard
  rbox(garage, 2.2, 0.06, 0.6, 0.02, std("#b8844e", { roughness: 0.6 }), 0.6, 0.9, GZ0 + 0.32);
  for (const x of [-0.45, 1.65]) rbox(garage, 0.07, 0.88, 0.5, 0.02, std("#8a6a44"), x, 0.44, GZ0 + 0.32);
  rbox(garage, 2.1, 0.04, 0.5, 0.02, std("#8a6a44"), 0.6, 0.3, GZ0 + 0.32);
  for (let i = 0; i < 3; i++) rbox(garage, 0.36, 0.22, 0.3, 0.03, std(["#2f6fd0", "#3f8a3a", "#e0b030"][i]), 0.0 + i * 0.6, 0.43, GZ0 + 0.32);
  // closet with the WATER HEATER (back-left corner): side walls, header, louvered door hinged on the left
  const cl = new THREE.Group(); cl.position.set(-2.6, 0, GZ0 + 0.55); garage.add(cl);
  const clW = 0.95, clD = 0.95, cw = std("#ece4d4", { roughness: 0.9 });
  rbox(cl, 0.08, GH, clD + 0.1, 0.01, cw, clW / 2 + 0.04, GH / 2, -0.05);
  rbox(cl, clW + 0.16, GH - 2.15, 0.1, 0.01, cw, 0, 2.15 + (GH - 2.15) / 2, clD / 2);
  for (const s of [-1, 1]) rbox(cl, 0.06, 2.15, 0.12, 0.015, white(), s * (clW / 2 + 0.01), 1.075, clD / 2 + 0.02);
  rbox(cl, clW + 0.1, 0.06, 0.12, 0.015, white(), 0, 2.15, clD / 2 + 0.02);
  const heater = makeHeater(env, GH); heater.g.position.set(0.0, 0, -0.08); cl.add(heater.g);
  const closetDoor = louverDoor(clW - 0.04, 2.1); closetDoor.position.set(-clW / 2 + 0.02, 0.0, clD / 2 + 0.02); cl.add(closetDoor);
  const clLight = new THREE.PointLight("#ffe6c4", 1.6, 2.5, 1.5); clLight.position.set(0.0, 2.0, 0.55); cl.add(clLight); lights.push(clLight);
  // water jugs lined up beside the closet + the jug under the drain valve
  for (let i = 0; i < 3; i++) { const j = makeBigJug(); j.position.set(-1.75 + i * 0.3, 0, GZ0 + 0.35); garage.add(j); }
  const jugUnder = makeGallonJug(); jugUnder.g.scale.setScalar(0.62); jugUnder.g.position.set(-2.6 + 0.16 + 0.05, 0.03, GZ0 + 0.55 - 0.08 + 0.42); garage.add(jugUnder.g);
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 1, 12), std("#6fb8ea", { roughness: 0.05, transparent: true, opacity: 0.9 })); stream.visible = false; garage.add(stream);
  // generator + a red gas can (the can he shakes is drawn in his hand; this one sits on the shelf for continuity)
  const gen = makeGenerator(); gen.g.position.set(2.5, 0, 0.9); gen.g.rotation.y = -1.0; garage.add(gen.g);
  const gl1 = new THREE.PointLight("#fff0d8", 3.0, 8, 1.3); gl1.position.set(0.5, 2.3, 1.6); garage.add(gl1); lights.push(gl1);
  const gl2 = new THREE.SpotLight("#d8e2ee", 8, 8, 0.9, 0.7, 1.2); gl2.position.set(3.3, 1.9, 0.6); gl2.target.position.set(-1.5, 0.4, 0.3); garage.add(gl2, gl2.target); lights.push(gl2);

  // ================= BATHROOM (x -17..-11)
  const bath = new THREE.Group(); bath.position.set(-13.5, 0, 0); root.add(bath);
  const BH = 2.6, BZ0 = -1.6;
  room(bath, -1.9, 1.9, BZ0, 2.8, BH, new THREE.MeshStandardMaterial({ map: rep(tileTex(), 3.8 / 0.6, 4.4 / 0.6), roughness: 0.35 }), "#c9ccce");
  rbox(bath, 3.8, 1.0, 0.02, 0.005, std("#eef0ee", { roughness: 0.3 }), 0, 0.5, BZ0 + 0.012);   // wainscot tiles (plain, no fine grout)
  rbox(bath, 3.82, 0.05, 0.04, 0.01, std("#fbfbf8"), 0, 1.02, BZ0 + 0.025);
  windowIn(bath, 1.0, 1.75, BZ0, 0.8, 0.7, null);
  const toilet = makeToilet(); toilet.g.position.set(-0.15, 0, BZ0 + 0.03); bath.add(toilet.g);
  // sink + mirror (left), towel on a rail (right), toilet paper, small plant, bath mat
  const vs = new THREE.Group(); vs.position.set(-1.25, 0, BZ0 + 0.28); bath.add(vs);
  rbox(vs, 0.7, 0.82, 0.48, 0.02, std("#f6f4ee", { roughness: 0.4 }), 0, 0.41, 0); rbox(vs, 0.74, 0.05, 0.52, 0.015, std("#e6e2da", { roughness: 0.2 }), 0, 0.845, 0);
  lathe(vs, [[0, 0], [0.18, 0], [0.2, 0.05], [0, 0.05]], std("#fbfbf9", { roughness: 0.2 }), 0, 0.87, 0.02);
  cyl(vs, 0.015, 0.015, 0.2, std("#dfe3e6", { metalness: 0.9, roughness: 0.12 }), 0, 0.97, -0.17, 12);
  const mir = new THREE.Group(); mir.position.set(-1.25, 1.55, BZ0 + 0.02); bath.add(mir);
  rbox(mir, 0.62, 0.78, 0.03, 0.03, std("#c9a87a"), 0, 0, 0); const mg = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.7), std("#b9ccd6", { metalness: 0.6, roughness: 0.08 })); mg.position.z = 0.017; mir.add(mg);
  cyl(bath, 0.012, 0.012, 0.6, std("#c9cdd1", { metalness: 0.8 }), 1.2, 1.25, BZ0 + 0.08, 10).rotation.z = R;
  { const tw = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.7, 0.04, 2, 0.015), std("#7aa6c8", { roughness: 0.95 })); tw.position.set(1.2, 0.92, BZ0 + 0.09); tw.castShadow = true; bath.add(tw); rbox(bath, 0.5, 0.06, 0.045, 0.01, std("#f2efe6"), 1.2, 0.75, BZ0 + 0.09); }
  cyl(bath, 0.055, 0.055, 0.1, std("#fbfaf4"), 0.42, 0.7, BZ0 + 0.06, 16).rotation.z = R;
  { const bm = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.012, 0.5, 2, 0.005), std("#d9c4a0", { roughness: 0.95 })); bm.position.set(-0.15, 0.007, 0.65); bath.add(bm); }
  const bl1 = new THREE.PointLight("#fff1dc", 2.6, 6, 1.4); bl1.position.set(0.2, 2.2, 1.5); bath.add(bl1); lights.push(bl1);
  const bl2 = new THREE.SpotLight("#d8e2ee", 6, 6, 0.8, 0.7, 1.2); bl2.position.set(1.0, 1.75, BZ0 - 0.5); bl2.target.position.set(-0.2, 0.5, 0.6); bath.add(bl2, bl2.target); lights.push(bl2);

  envd(root);
  return {
    root, kitchen, garage, bath, fridge, lantern, heater, closetDoor, toilet, tableItems: T, canStack, topCan, riceBowl, riceHeap, faucetDrops, clockHands, clock, gen, innerDoor, faucetHandle, spout, jugUnder, stream, lights,
    P: { fridge: fridge.g.position.clone(), table: table.position.clone(), pantry: pan.position.clone(), sink: V(sinkX, 0, Z0), heater: V(-2.6 + 13.5, 0, GZ0 + 0.55 - 0.08), gen: V(13.9, 0, 0.6), toilet: V(-13.65, 0, BZ0 + 0.03) },
  };
};
export { makeBigJug as bigJug, soupCan };
