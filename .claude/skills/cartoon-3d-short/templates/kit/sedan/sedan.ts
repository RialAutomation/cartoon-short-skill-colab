// KIT SEDAN (harvested from Shop with a Cop, body from Selfie Mugshot; realistic shape, cartoon style, never boxy): the smooth lofted body + rounded greenhouse
// from carbody.ts (hand-made in the Selfie Mugshot build), clean paint with soft reflections, real wheels (tyres +
// rims), lights, bumpers, mirrors, seats. Kinds: her older family sedan, and police cruisers (city black-and-white /
// state blue) with a rounded light bar, push bar and door lettering on BOTH sides (separate decals, never mirrored).
// Local frame: front = +x, passenger side = +z, ground y = 0. No scenery outlines.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ctex } from "../common/paint";
import { lowerBody, greenhouse, wheelWells, bodyTopY, bodySideZ, bodyFrontX, ghFront, ghRear, ghHalf, GH, WHEELS } from "./carbody";

const TAU = Math.PI * 2;
const std = (c: string, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material) => {
  const x = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), m); x.castShadow = x.receiveShadow = true; return x;
};
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => { o.position.set(x, y, z); return o; };

export type CarKind = "sedan" | "city" | "state";
export type CarOpts = { kind: CarKind; paint?: string; seed?: number };
export type CarObj = { g: THREE.Group; bar: THREE.MeshStandardMaterial[]; kind: CarKind; door: THREE.Group | null;
  /** open the +z rear door: 0 = shut, 1 = fully open (DOOR.maxAngle) */
  setDoor: (k: number) => void };
/** the opening rear door (passenger side, +z): hinge at its FRONT edge (x1), opening x0..x1, seat point for the
 *  person who gets in (feet on the floor, hips on the bench), handle point on the shut door (car frame) */
export const DOOR = { x0: -1.2, x1: -0.14, yb: 0.34, yt: 0.98, maxAngle: 1.35, seat: new THREE.Vector3(-0.74, 0.625, 0.42), handle: new THREE.Vector3(-0.93, 0.86, 0.93) };
/** bottom of the door at x (notched round the rear wheel arch) */
export const doorBottom = (x: number) => { const dx = x + 1.45; return Math.abs(dx) < 0.47 ? Math.max(DOOR.yb, 0.34 + Math.sqrt(0.47 * 0.47 - dx * dx)) : DOOR.yb; };
/** cut the door opening out of the body / greenhouse (+z side): local-position discard, so the paint and UVs stay the same */
const cutDoor = <T extends THREE.Material>(m: T, yTop: number, xHi: number) => {
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vLocP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLocP = position;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vLocP;").replace("void main() {",
      `void main() {\n  { float dx = vLocP.x + 1.45; float yb = abs(dx) < 0.47 ? max(${DOOR.yb.toFixed(3)}, 0.34 + sqrt(0.2209 - dx * dx)) : ${DOOR.yb.toFixed(3)};
       if (vLocP.z > 0.55 && vLocP.x > ${DOOR.x0.toFixed(3)} && vLocP.x < ${xHi.toFixed(3)} && vLocP.y > yb && vLocP.y < ${yTop.toFixed(3)}) discard; }`);
  };
  m.customProgramCacheKey = () => "cutdoor" + yTop + xHi;
  return m;
};

// side texture: u = x (-2.2..2.2), v = y (0..1.1)
const sideTex = (kind: CarKind, paint: string) => ctex("carside_" + kind + paint, 1024, 256, (g) => {
  const W = 1024, H = 256, X = (x: number) => ((x + 2.2) / 4.4) * W, Y = (y: number) => H - (y / 1.1) * H, k = W / 1024;
  const grad = (top: string, mid: string, bot: string) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(0.4, mid); gr.addColorStop(1, bot); return gr; };
  const sh = (hex: string, f: number) => { const c = new THREE.Color(hex); c.multiplyScalar(f); return "#" + c.getHexString(); };
  if (kind === "city") {
    g.fillStyle = grad("#3a3e46", "#1c1f24", "#121418"); g.fillRect(0, 0, W, H);
    g.fillStyle = grad("#ffffff", "#f1f1ec", "#d8d8d2"); g.fillRect(X(-1.22), Y(0.98), X(0.94) - X(-1.22), Y(0.34) - Y(0.98));   // white doors
  } else {
    g.fillStyle = grad(sh(paint, 1.3), paint, sh(paint, 0.72)); g.fillRect(0, 0, W, H);
  }
  if (kind === "state") { g.fillStyle = "#e8c45a"; g.fillRect(0, Y(0.62), W, 7 * k); }                 // a gold pinstripe
  // door shut lines, handles, a soft crease highlight
  g.strokeStyle = kind === "city" ? "rgba(20,22,26,0.7)" : "rgba(0,0,0,0.38)"; g.lineWidth = 4 * k; g.lineCap = "round";
  for (const x of [0.92, -0.14, -1.2]) { g.beginPath(); g.moveTo(X(x), Y(0.98)); g.lineTo(X(x + 0.02), Y(0.34)); g.stroke(); }
  g.beginPath(); g.moveTo(X(-1.2), Y(0.34)); g.lineTo(X(0.92), Y(0.34)); g.stroke();
  for (const x of [0.62, -0.46]) { g.fillStyle = "#d8dadc"; g.beginPath(); g.ellipse(X(x), Y(0.84), 26 * k, 8 * k, 0, 0, TAU); g.fill(); g.lineWidth = 2.5 * k; g.stroke(); }
  g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 6 * k; g.beginPath(); g.moveTo(X(-2.0), Y(0.8)); g.lineTo(X(2.0), Y(0.76)); g.stroke();
});
/** door lettering decal (one per side, so it is never mirrored) */
const decalTex = (kind: CarKind) => ctex("cardecal_" + kind, 1024, 256, (g) => {
  g.clearRect(0, 0, 1024, 256);
  const txt = kind === "city" ? "POLICE" : "STATE POLICE", col = kind === "city" ? "#1d2a52" : "#ffffff";
  g.font = `900 ${kind === "city" ? 150 : 92}px Arial Black, Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
  if (kind === "state") { g.lineJoin = "round"; g.lineWidth = 8; g.strokeStyle = "#1a2c52"; g.strokeText(txt, 512, 130); }
  g.fillStyle = col; g.fillText(txt, 512, 130);
});
const starTex = () => ctex("carstar", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#e8c45a"; g.strokeStyle = "#7a5a1a"; g.lineWidth = 8; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 50 : 118; g.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); }
  g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#c89a3a"; g.beginPath(); g.arc(128, 128, 36, 0, TAU); g.fill();
});

export const makeCar = (env: THREE.Texture, o: CarOpts): CarObj => {
  const kind = o.kind, paint = o.paint ?? (kind === "city" ? "#1c1f24" : kind === "state" ? "#2b4e8c" : "#b8a27c");
  const g = new THREE.Group();
  const sideM = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: sideTex(kind, paint), roughness: 0.3, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 0.85, side: THREE.DoubleSide });
  const topCol = kind === "city" ? "#f2f2ee" : paint;
  const topM = new THREE.MeshPhysicalMaterial({ color: topCol, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 0.85, side: THREE.DoubleSide });
  const hoodM = kind === "city" ? new THREE.MeshPhysicalMaterial({ color: "#1c1f24", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMap: env, envMapIntensity: 0.85, side: THREE.DoubleSide }) : topM;
  const trimM = std("#2c2c30", { roughness: 0.55 }), chrome = new THREE.MeshStandardMaterial({ color: "#d8dadc", metalness: 0.9, roughness: 0.22, envMap: env });
  const tyreM = std("#2a2a2e", { roughness: 0.85 });
  const glassM = new THREE.MeshPhysicalMaterial({ color: "#9fb4c0", transparent: true, opacity: 0.42, roughness: 0.05, metalness: 0.1, envMap: env, envMapIntensity: 0.9, depthWrite: false, side: THREE.DoubleSide });
  const doorSideM = sideM.clone();
  const body = new THREE.Mesh(lowerBody(), [cutDoor(sideM.clone(), 1.12, DOOR.x1), cutDoor(hoodM === topM ? topM.clone() : hoodM.clone(), 1.12, DOOR.x1)]); body.castShadow = body.receiveShadow = true; g.add(body);
  const ghM = kind === "city" ? new THREE.MeshPhysicalMaterial({ color: "#1c1f24", roughness: 0.3, clearcoat: 1, envMap: env, envMapIntensity: 0.85, side: THREE.DoubleSide }) : sideM;
  const cabin = new THREE.Mesh(greenhouse(), [cutDoor(ghM.clone(), 1.06, -0.27), topM]);
  cabin.castShadow = cabin.receiveShadow = true; g.add(cabin);
  g.add(wheelWells(std("#1e1c1c", { roughness: 0.9, side: THREE.DoubleSide })));
  // glass: windshield, rear window, side windows
  const Y0 = 0.97, ang = Math.atan2(ghFront(Y0) - ghFront(GH.y1), GH.y1 - Y0);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.84), glassM); ws.geometry.rotateX(-ang); ws.geometry.rotateY(Math.PI / 2);
  ws.position.set((ghFront(Y0) + ghFront(GH.y1)) / 2 - 0.012, (Y0 + GH.y1) / 2 + 0.01, 0); ws.renderOrder = 2; g.add(ws);
  const rang = Math.atan2(ghRear(GH.y1) - ghRear(Y0), GH.y1 - Y0);
  const rw = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.6), glassM); rw.geometry.rotateX(-rang); rw.geometry.rotateY(-Math.PI / 2);
  rw.position.set((ghRear(Y0) + ghRear(GH.y1)) / 2 + 0.012, (Y0 + GH.y1) / 2 + 0.01, 0); rw.renderOrder = 2; g.add(rw);
  const sideGlass = (pts: [number, number][], z: number) => {
    const s = new THREE.Shape(); s.moveTo(...pts[0]); for (const q of pts.slice(1)) s.lineTo(...q); s.closePath();
    const m = new THREE.Mesh(new THREE.ShapeGeometry(s), glassM); m.position.z = z; m.renderOrder = 2; g.add(m); return m;
  };
  const fwPts: [number, number][] = [[ghFront(1.03) - 0.1, 1.03], [-0.13, 1.03], [-0.13, 1.42], [ghFront(1.42) - 0.1, 1.42]];
  const rwPts: [number, number][] = [[-0.26, 1.03], [ghRear(1.03) + 0.15, 1.03], [ghRear(1.42) + 0.15, 1.42], [-0.26, 1.42]];
  const gz = ghHalf(1.22) - 0.03;
  for (const s of [-1, 1]) { sideGlass(fwPts, s * gz); if (s < 0) sideGlass(rwPts, s * gz); }

  // rounded rubber seals / frames over every cut edge (window holes, the door opening) and fender lips on the arches:
  // the lofted body's openings are cut quad by quad, the trim hides the stair-step edge (never show jagged teeth)
  const sealM2 = std("#34353a", { roughness: 0.6 });
  const zAt = (x: number, y: number) => (y < 0.98 ? bodySideZ(x, y) : ghHalf(y) - 0.01);
  const tube = (pts: [number, number][], sz: number, r: number, m: THREE.Material, closed = false) => {
    const P = pts.map(([x, y]) => new THREE.Vector3(x, y, sz * (zAt(x, y) + 0.004)));
    const cv = new THREE.CatmullRomCurve3(P, closed, "catmullrom", 0.1);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(cv, Math.max(16, pts.length * 6), r, 8, closed), m); mesh.castShadow = true; g.add(mesh); return mesh;
  };
  const span = (a: number, b: number, n: number, f: (u: number) => [number, number]) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * (i / n)));
  const winFront: [number, number][] = [...span(1.035, 1.415, 6, (y) => [ghFront(y) - 0.12, y]), ...span(ghFront(1.415) - 0.12, -0.12, 6, (x) => [x, 1.415]), ...span(1.415, 1.035, 6, (y) => [-0.12, y]), ...span(-0.12, ghFront(1.035) - 0.12, 6, (x) => [x, 1.035])];
  const winRear: [number, number][] = [...span(1.035, 1.415, 6, (y) => [ghRear(y) + 0.17, y]), ...span(ghRear(1.415) + 0.17, -0.27, 6, (x) => [x, 1.415]), ...span(1.415, 1.035, 6, (y) => [-0.27, y]), ...span(-0.27, ghRear(1.035) + 0.17, 6, (x) => [x, 1.035])];
  for (const sz of [-1, 1]) { tube(winFront, sz, 0.02, sealM2, true); if (sz < 0) tube(winRear, sz, 0.02, sealM2, true); }
  // the door opening (passenger side): bottom along the notched sill, front post, top along the window, rear (C pillar) edge
  const opening: [number, number][] = [
    ...span(DOOR.x0, DOOR.x1 - 0.04, 16, (x) => [x, doorBottom(x) + 0.01]),
    ...span(0.4, 1.4, 6, (y) => [y < 0.98 ? DOOR.x1 - 0.04 : -0.26, y]),
    ...span(-0.26, ghRear(1.415) + 0.17, 6, (x) => [x, 1.415]),
    ...span(1.415, 1.05, 4, (y) => [ghRear(y) + 0.17, y]),
    ...span(1.0, doorBottom(DOOR.x0) + 0.02, 4, (y) => [DOOR.x0, y]),
  ];
  tube(opening, 1, 0.02, sealM2);
  // fender lips: a soft rounded lip round each wheel arch (both sides)
  for (const [wx, wy] of WHEELS) for (const sz of [-1, 1]) {
    const lip: [number, number][] = span(0.12, Math.PI - 0.12, 20, (a) => [wx + 0.465 * Math.cos(a), wy + 0.465 * Math.sin(a)]);
    tube(lip.map(([x, y]) => [x, y] as [number, number]), sz, 0.03, kind === "city" ? std("#141518", { roughness: 0.45 }) : trimM);
  }
  // interior: floor, seats, dashboard, steering wheel; police: a cage between the front and back seats
  const seatM = std(kind === "sedan" ? "#9a8a70" : "#3a3c42", { roughness: 0.95 }), seatDk = std(kind === "sedan" ? "#7a6c58" : "#2a2c30", { roughness: 0.95 });
  g.add(at(rbox(1.9, 0.04, 1.6, 0.015, std("#4a4640")), -0.03, 0.605, 0));
  for (const z of [-0.38, 0.38]) {
    g.add(at(rbox(0.5, 0.16, 0.5, 0.06, seatM), 0.0, 0.7, z));
    const back = rbox(0.14, 0.6, 0.5, 0.06, seatM); back.position.set(-0.26, 1.02, z); back.rotation.z = 0.16; g.add(back);
    g.add(at(rbox(0.1, 0.16, 0.28, 0.05, seatDk), -0.33, 1.38, z));
  }
  g.add(at(rbox(0.5, 0.16, 1.4, 0.06, seatM), -0.76, 0.7, 0));
  const rb = rbox(0.14, 0.52, 1.4, 0.06, seatM); rb.position.set(-1.06, 1.05, 0); rb.rotation.z = 0.2; g.add(rb);
  g.add(at(rbox(0.4, 0.16, 1.4, 0.06, std("#5a5650", { roughness: 0.8 })), 0.74, 0.92, 0));
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 28), trimM); sw.position.set(0.64, 0.86, -0.38); sw.rotation.y = Math.PI / 2; sw.rotateX(-0.45); g.add(sw);
  if (kind !== "sedan") { const cage = rbox(0.05, 0.5, 1.36, 0.02, std("#3a3c40", { metalness: 0.6, roughness: 0.4 })); cage.position.set(-0.42, 1.12, 0); g.add(cage); }

  // ---- the opening rear door (+z): outer skin follows the body exactly (same paint + UVs), inner door card, edges,
  // window glass + frame on the door, a dark rubber seal round the opening, a sill, an inner liner on the far side ----
  const hinge = new THREE.Vector3(DOOR.x1, 0, bodySideZ(DOOR.x1, 0.66));
  const door = new THREE.Group(); door.position.copy(hinge); g.add(door);
  {
    const NX = 28, NY = 14, outer: THREE.Vector3[][] = [], inner: THREE.Vector3[][] = [];
    for (let i = 0; i <= NX; i++) { const x = DOOR.x0 + (DOOR.x1 - DOOR.x0) * (i / NX), yb = doorBottom(x), ro: THREE.Vector3[] = [], ri: THREE.Vector3[] = [];
      for (let j = 0; j <= NY; j++) { const y = yb + (DOOR.yt - yb) * (j / NY), z = bodySideZ(x, y) + 0.004; ro.push(new THREE.Vector3(x, y, z)); ri.push(new THREE.Vector3(x, y, z - 0.07)); }
      outer.push(ro); inner.push(ri); }
    const sheet = (P: THREE.Vector3[][], flip: boolean, uvOf: (p: THREE.Vector3) => [number, number]) => {
      const pos: number[] = [], uv: number[] = [], idx: number[] = [], R = P.length, C = P[0].length;
      for (const row of P) for (const p of row) { pos.push(p.x - hinge.x, p.y, p.z - hinge.z); uv.push(...uvOf(p)); }
      for (let i = 0; i < R - 1; i++) for (let j = 0; j < C - 1; j++) { const a = i * C + j, b = a + 1, c = a + C, d = c + 1; flip ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); return geo;
    };
    const sUV = (p: THREE.Vector3): [number, number] => [(p.x + 2.2) / 4.4, p.y / 1.1];
    const skin = new THREE.Mesh(sheet(outer, true, sUV), doorSideM); skin.castShadow = skin.receiveShadow = true; door.add(skin);
    const card = new THREE.Mesh(sheet(inner, false, sUV), std("#55565c", { roughness: 0.9, side: THREE.DoubleSide })); card.receiveShadow = true; door.add(card);
    // edges: a rounded strip joining the skin to the door card on all four sides
    const edgeM = std("#2a2b2f", { roughness: 0.7 });
    const strip = (A: THREE.Vector3[], B: THREE.Vector3[]) => sheet([A, B], false, () => [0, 0]);
    const col = (P: THREE.Vector3[][], i: number) => P[i], rowOf = (P: THREE.Vector3[][], j: number) => P.map((r) => r[j]);
    for (const geo of [strip(col(outer, 0), col(inner, 0)), strip(col(outer, outer.length - 1), col(inner, inner.length - 1)), strip(rowOf(outer, 0), rowOf(inner, 0)), strip(rowOf(outer, NY), rowOf(inner, NY))])
      { const m = new THREE.Mesh(geo, edgeM); (m.material as THREE.Material).side = THREE.DoubleSide; door.add(m); }
    // belt rail along the top of the door (rounded, trim colour) and the window frame + glass above it
    const railZ = bodySideZ(-0.7, 0.97) - 0.02;
    const rail = rbox(0.98, 0.07, 0.09, 0.03, kind === "city" ? std("#1c1f24", { roughness: 0.4 }) : trimM); rail.position.set(-0.67 - hinge.x, 1.0, railZ - 0.03 - hinge.z); door.add(rail);
    const wpts: [number, number][] = [[-0.26, 1.03], [ghRear(1.03) + 0.15, 1.03], [ghRear(1.42) + 0.15, 1.42], [-0.26, 1.42]];
    const ws = new THREE.Shape(); ws.moveTo(wpts[0][0] - hinge.x, wpts[0][1]); for (const q of wpts.slice(1)) ws.lineTo(q[0] - hinge.x, q[1]); ws.closePath();
    const wg = new THREE.Mesh(new THREE.ShapeGeometry(ws), glassM); wg.position.z = gz - hinge.z; wg.renderOrder = 2; door.add(wg);
    const frM = kind === "city" ? std("#1c1f24", { roughness: 0.4 }) : trimM;
    for (let i = 0; i < 4; i++) { const a = wpts[i], b = wpts[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const fr = rbox(len + 0.04, 0.035, 0.04, 0.015, frM); fr.position.set((a[0] + b[0]) / 2 - hinge.x, (a[1] + b[1]) / 2, gz - hinge.z); fr.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); door.add(fr); }
    for (const k of [0, 1]) { const x = k ? -0.26 : ghRear(1.2) + 0.15, post = rbox(0.04, 0.44, 0.04, 0.015, frM); post.position.set(x - hinge.x, 1.0 + 0.22, gz - hinge.z); door.add(post); }
    const hdl = rbox(0.16, 0.04, 0.04, 0.018, chrome); hdl.position.set(DOOR.handle.x - hinge.x, DOOR.handle.y, bodySideZ(DOOR.handle.x, DOOR.handle.y) + 0.03 - hinge.z); door.add(hdl);
    // the opening: a dark rubber seal on the body round the edge, a sill (step over it), an inner liner, rear floor mat
    const sealM = std("#1e1f22", { roughness: 0.9 });
    for (let i = 0; i < 24; i++) { const x = DOOR.x0 + (DOOR.x1 - DOOR.x0) * ((i + 0.5) / 24), y = doorBottom(x);
      const sg = rbox((DOOR.x1 - DOOR.x0) / 24 + 0.01, 0.03, 0.05, 0.012, sealM); sg.position.set(x, y + 0.01, bodySideZ(x, y + 0.02) - 0.04); g.add(sg); }
    const sill = rbox(0.9, 0.24, 0.2, 0.06, std("#3a3b40", { roughness: 0.85 })); sill.position.set(-0.6, 0.5, 0.66); g.add(sill);
    const liner = rbox(2.0, 0.42, 0.06, 0.03, std("#6a6a70", { roughness: 0.95 })); liner.position.set(-0.25, 0.82, -0.72); g.add(liner);
    g.add(at(rbox(0.7, 0.03, 1.3, 0.012, std("#2e2f33", { roughness: 0.95 })), -0.62, 0.63, 0));
  }
  const setDoor = (k: number) => { door.rotation.y = DOOR.maxAngle * Math.max(0, Math.min(1, k)); };
  // lights, grille, bumpers, mirrors, plate
  const head = new THREE.MeshStandardMaterial({ color: "#fff6dc", emissive: "#fff0c8", emissiveIntensity: 0.3, roughness: 0.15, metalness: 0.2, envMap: env });
  const tail = new THREE.MeshStandardMaterial({ color: "#d8302a", emissive: "#a01810", emissiveIntensity: 0.25, roughness: 0.2 });
  for (const z of [-0.55, 0.55]) {
    const h = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), head); h.scale.set(0.06, 0.075, 0.16); h.position.set(bodyFrontX(0.68, z) - 0.015, 0.68, z); g.add(h);
    const hr = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 8, 24), chrome); hr.scale.set(0.16, 0.075, 0.16); hr.rotation.y = Math.PI / 2; hr.position.copy(h.position).add(new THREE.Vector3(0.01, 0, 0)); g.add(hr);
    const tl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), tail); tl.scale.set(0.06, 0.09, 0.17); tl.position.set(bodyFrontX(0.78, z * 1.05, false) + 0.015, 0.78, z * 1.05); g.add(tl);
    const mir = rbox(0.14, 0.11, 0.16, 0.05, kind === "city" ? hoodM : sideM); mir.position.set(ghFront(1.05) - 0.05, 1.08, Math.sign(z) * (ghHalf(1.05) + 0.12)); g.add(mir);
  }
  const gx = bodyFrontX(0.5, 0) - 0.02;
  g.add(at(rbox(0.08, 0.17, 0.78, 0.05, trimM), gx, 0.5, 0));
  for (let i = 0; i < 3; i++) g.add(at(rbox(0.02, 0.025, 0.7, 0.01, chrome), gx + 0.045, 0.45 + i * 0.05, 0));
  const bf = rbox(0.24, 0.16, 1.7, 0.075, trimM); bf.position.set(bodyFrontX(0.34, 0.6) + 0.02, 0.33, 0); g.add(bf);
  const br = rbox(0.24, 0.16, 1.7, 0.075, trimM); br.position.set(bodyFrontX(0.36, 0.6, false) - 0.02, 0.35, 0); g.add(br);
  for (const [px, s] of [[bf.position.x + 0.13, 1], [br.position.x - 0.13, -1]] as [number, number][]) { const pl = rbox(0.02, 0.13, 0.42, 0.01, std("#f2eee2")); pl.position.set(px, 0.34, 0); g.add(pl); void s; }
  // wheels: rounded tyres + rims (police: plain steel wheels with hubcaps)
  for (const x of [-1.45, 1.32]) for (const z of [-0.8, 0.8]) {
    const w = new THREE.Group(); w.position.set(x, 0.34, z);
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.095, 14, 36), tyreM); tyre.castShadow = true; w.add(tyre);
    w.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 32).rotateX(Math.PI / 2), tyreM));
    w.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.17, 32).rotateX(Math.PI / 2), kind === "sedan" ? chrome : std("#b8bcc2", { metalness: 0.7, roughness: 0.3, envMap: env })));
    for (let i = 0; i < 5; i++) { const sp = rbox(0.05, 0.3, 0.03, 0.012, std("#8a8e94", { metalness: 0.6, roughness: 0.35 })); sp.rotation.z = (i / 5) * TAU; sp.position.z = Math.sign(z) * 0.09; w.add(sp); }
    w.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.19, 16).rotateX(Math.PI / 2), trimM));
    g.add(w);
  }
  const bar: THREE.MeshStandardMaterial[] = [];
  if (kind !== "sedan") {
    // rounded light bar on the roof: dark base, red (driver side) + blue lenses, chrome end caps
    const base = rbox(0.34, 0.07, 1.36, 0.03, trimM); base.position.set(-0.28, GH.top + 0.04, 0); g.add(base);
    for (const [z0, col] of [[-0.34, "#e8323a"], [0.34, "#2f6cf0"]] as [number, string][]) {
      const m = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.6, roughness: 0.15, transparent: true, opacity: 0.95 });
      const lens = rbox(0.28, 0.12, 0.62, 0.055, m); lens.position.set(-0.28, GH.top + 0.12, z0); g.add(lens); bar.push(m);
    }
    const cap = rbox(0.3, 0.13, 0.08, 0.04, chrome); cap.position.set(-0.28, GH.top + 0.12, 0); g.add(cap);
    // push bar on the front bumper
    const pb = std("#1a1b1e", { roughness: 0.5, metalness: 0.4 });
    for (const z of [-0.36, 0.36]) { const u = rbox(0.06, 0.5, 0.06, 0.025, pb); u.position.set(bf.position.x + 0.16, 0.48, z); g.add(u); }
    for (const y of [0.4, 0.68]) { const c = rbox(0.06, 0.06, 0.86, 0.025, pb); c.position.set(bf.position.x + 0.17, y, 0); g.add(c); }
    // door lettering + star, both sides (never mirrored)
    const dm = new THREE.MeshStandardMaterial({ map: decalTex(kind), transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    for (const s of [-1, 1]) {
      if (s > 0) {   // passenger side: the lettering is split at the rear door's front edge (the rear half rides on the door)
        const split = (xa: number, xb: number, parent: THREE.Object3D, off: THREE.Vector3) => {
          const geo = new THREE.PlaneGeometry(xb - xa, 0.47), uv = geo.attributes.uv;
          for (let i = 0; i < uv.count; i++) uv.setX(i, ((uv.getX(i) ? xb : xa) - (-0.2 - 0.95)) / 1.9);
          const d = new THREE.Mesh(geo, dm); d.position.set((xa + xb) / 2 - off.x, 0.62, bodySideZ((xa + xb) / 2, 0.62) + 0.02 - off.z); d.renderOrder = 3; d.userData.decal = true; parent.add(d);
        };
        split(-0.14, 0.75, g, new THREE.Vector3()); split(-1.15, -0.14, door, hinge);
        continue;
      }
      const d = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.47), dm); d.position.set(-0.2, 0.62, s * (bodySideZ(-0.2, 0.62) + 0.02)); d.rotation.y = s > 0 ? 0 : Math.PI; d.renderOrder = 3; d.userData.decal = true; g.add(d);
      if (kind === "state") { const st = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshStandardMaterial({ map: starTex(), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }));
        st.position.set(1.35, 0.72, s * (bodySideZ(1.35, 0.72) + 0.014)); st.rotation.y = s > 0 ? 0 : Math.PI; st.renderOrder = 3; g.add(st); }
    }
  }
  void bodyTopY;
  return { g, bar, kind, door, setDoor };
};
/** gentle light-bar pulse (no strobing): red and blue swap brightness slowly (~0.9 s period), never dark, never white */
export const pulseBar = (c: CarObj, t: number, phase = 0) => {
  if (!c.bar.length) return;
  const k = 0.5 + 0.5 * Math.sin((t + phase) * TAU / 0.9);
  c.bar[0].emissiveIntensity = 0.35 + 0.75 * k; c.bar[1].emissiveIntensity = 0.35 + 0.75 * (1 - k);
};
