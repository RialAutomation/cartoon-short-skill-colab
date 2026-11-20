// The Bank Job - hand props drawn ON the cast cards (so hands always grip them) + the 3D cartoon ARM close-ups
// (black hoodie sleeve + ball hand + the watch / handcuffs / wire cutters). Saved to the kit with the video.
import * as THREE from "three";
import type { Pen, Rig, ArmSpec } from "../../cast/toon";
import { INK } from "../../cast/toon";
import * as P from "../suburb/props2d";
import * as B from "./bank";
type P2 = [number, number];
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const q = (x: number, s: number) => Math.round(x / s) * s;
const ball = (p: Pen, H: P2 | undefined, u: number) => { if (H) p.dot(H[0], H[1], 7.5 * u, INK); };
const rot = (x: number, y: number, a: number): P2 => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

// ------------------------------------------------------------------ 2D card props
/** black duffel bag hanging from hand H (rounded body, end panels, zip, two handles); fill 0..1 = cash poking out */
const bag = (p: Pen, H: P2 | undefined, u: number, o: { ang?: number; fill?: number; col?: string; open?: number } = {}) => {
  if (!H) return; const a = o.ang ?? 0, col = o.col ?? "#1f1f24", dk = "#0e0e10";
  const T = (x: number, y: number): P2 => { const [rx, ry] = rot(x, y, a); return [H[0] + rx * u, H[1] + ry * u]; };
  p.stroke([T(-6, 2), T(-14, 18)], 3 * u, INK); p.stroke([T(6, 2), T(14, 18)], 3 * u, INK);
  const body: P2[] = [T(-42, 22), T(-36, 16), T(36, 16), T(42, 22), T(44, 44), T(38, 54), T(-38, 54), T(-44, 44)];
  if (o.fill) { for (let i = 0; i < 3; i++) p.poly([T(-22 + i * 14, 20), T(-10 + i * 14, 6 - (i % 2) * 4), T(2 + i * 14, 10), T(-8 + i * 14, 22)], "#9fbf8e", 1.6 * u); }
  p.poly(body, col, 2.4 * u);
  p.poly([T(-44, 24), T(-36, 20), T(-36, 52), T(-44, 46)], dk, 1.4 * u); p.poly([T(44, 24), T(36, 20), T(36, 52), T(44, 46)], dk, 1.4 * u);
  p.stroke([T(-30, 19), T(30, 19)], 1.6 * u, o.open ? "#5a5a60" : "#8a8a90");
  if (o.open) p.poly([T(-28, 18), T(28, 18), T(24, 26), T(-24, 26)], "#0a0a0c", 0);
  p.stroke([T(-30, 34), T(30, 34)], 1.2 * u, "#2c2c32");
  ball(p, H, u);
};
export const duffelRig = (g: Rig): ArmSpec => ({ ...P.reach("l", 0.25, 0.75, false)(g), ...P.reach("r", 0.32, 0.72, false)(g) });
export const duffel = (p: Pen, g: Rig) => { ball(p, g.handL, g.u); bag(p, g.handR, g.u); };
export const duffelFull = (p: Pen, g: Rig) => { ball(p, g.handL, g.u); bag(p, g.handR, g.u, { fill: 1 }); };
export const duffelEmpty = duffel;
export const duffelFly = (t: number) => (p: Pen, g: Rig) => { ball(p, g.handL, g.u); bag(p, g.handR, g.u, { ang: q(Math.sin(t * 7) * 0.5 - 0.6, 0.1), fill: 1, open: 1 }); };
export const duffelEmptyTiptoe = (p: Pen, g: Rig) => { ball(p, g.handL, g.u); bag(p, g.handR, g.u, { ang: -0.2 }); };
/** handcuffs: both wrists together in front */
export const cuffedRig = (g: Rig): ArmSpec => ({ ...P.reach("l", -0.02, 0.62, true, 0.6)(g), ...P.reach("r", -0.02, 0.62, true, 0.6)(g) });
/** a bundle of banknotes clutched in fist H (green stack + paper band poking out of the fist) */
export const cashIn = (p: Pen, H: P2 | undefined, u: number, ang = -0.35) => { if (!H) return;
  const T = (x: number, y: number): P2 => { const [rx, ry] = rot(x, y, ang); return [H[0] + rx * u, H[1] + ry * u]; };
  p.poly([T(-16, -12), T(18, -12), T(18, 4), T(-16, 4)], "#9fbf8e", 2 * u); p.stroke([T(-12, -6), T(14, -6)], 1.4 * u, "#6f9a6a");
  p.poly([T(-2, -13), T(5, -13), T(5, 5), T(-2, 5)], "#e8d9a8", 1.2 * u); ball(p, H, u); };
export const cashFists = (p: Pen, g: Rig) => { cashIn(p, g.handL, g.u, 0.35); cashIn(p, g.handR, g.u, -0.35); };
export const cuffs = (p: Pen, g: Rig) => {
  const u = g.u; for (const H of [g.handL, g.handR]) if (H) { p.ell(H[0], H[1] - 6 * u, 9 * u, 5 * u, null, 0); p.arc(H[0], H[1] - 6 * u, 9.5 * u, 5.5 * u, 0, 360, 3.6 * u, "#c9d0d8"); p.arc(H[0], H[1] - 6 * u, 9.5 * u, 5.5 * u, 0, 360, 1.2 * u, "#6a7078"); }
  cashIn(p, g.handL, u, 0.5); cashIn(p, g.handR, u, -0.5);
  if (g.handL && g.handR) { const a = g.handL, b = g.handR; for (let i = 0; i < 3; i++) { const k = (i + 0.5) / 3; p.ell(a[0] + (b[0] - a[0]) * k, a[1] - 2 * u + (b[1] - a[1]) * k + 3 * u, 3 * u, 2.2 * u, null, 0); p.arc(a[0] + (b[0] - a[0]) * k, a[1] - 2 * u + (b[1] - a[1]) * k + 3 * u, 3.2 * u, 2.4 * u, 0, 360, 1.6 * u, "#aeb6c0"); } }
};
/** a cop holding open handcuffs */
export const cuffsHeld = (p: Pen, g: Rig) => { const u = g.u, H = g.handR; ball(p, g.handL, u); if (!H) return;
  for (const [dx, dy] of [[-6, 14], [8, 22]] as P2[]) { p.arc(H[0] + dx * u, H[1] + dy * u, 9 * u, 9 * u, 0, 300, 3.4 * u, "#c9d0d8"); }
  p.stroke([[H[0] - 2 * u, H[1] + 4 * u], [H[0] + 2 * u, H[1] + 13 * u]], 2 * u, "#aeb6c0"); ball(p, H, u); };
/** red velvet rope wrapped round him (torso + legs) with a brass hook end */
export const ropeWrap = (p: Pen, g: Rig) => { cashIn(p, g.handL, g.u, 0.4); cashIn(p, g.handR, g.u, -0.4); };   // the velvet rope round him is real 3D (Scene: velvetWrap)
/** try 1: scooping cash bundles from the counter into the bag (right hand reaches forward, left holds the open bag) */
export const grabRig = (t: number) => (g: Rig): ArmSpec => { const k = q(0.5 + 0.5 * Math.sin(t * 9), 0.25); return { ...P.reach("l", 0.35, 0.7, true)(g), ...P.reach("r", 0.55 + 0.15 * k, 0.35 - 0.12 * k, true)(g) }; };
export const grabDraw = (t: number) => (p: Pen, g: Rig) => { const u = g.u; bag(p, g.handL, u, { open: 1, fill: 1, ang: 0.15 }); const H = g.handR; if (!H) return;
  p.poly([[H[0] - 14 * u, H[1] - 10 * u], [H[0] + 16 * u, H[1] - 14 * u], [H[0] + 19 * u, H[1] + 0 * u], [H[0] - 11 * u, H[1] + 4 * u]], "#9fbf8e", 2 * u); p.poly([[H[0] - 1 * u, H[1] - 12 * u], [H[0] + 6 * u, H[1] - 13 * u], [H[0] + 9 * u, H[1] + 2 * u], [H[0] + 2 * u, H[1] + 3 * u]], "#e8d9a8", 1.2 * u); ball(p, H, u); void t; };
/** wince: both hands up by the ears */
export const wince = (g: Rig): ArmSpec => ({ ...P.reach("l", 0.22, -0.42, true, 0.7)(g), ...P.reach("r", 0.22, -0.42, true, 0.7)(g) });
export const winceDraw = (p: Pen, g: Rig) => { ball(p, g.handL, g.u); ball(p, g.handR, g.u); };
/** holding the open bag in front with both hands (try 40, before the pop) */
export const bagOpenRig = (g: Rig): ArmSpec => ({ ...P.reach("l", 0.2, 0.62, true)(g), ...P.reach("r", 0.2, 0.62, true)(g) });
export const bagOpen = (t: number) => (p: Pen, g: Rig) => { const u = g.u; if (g.handL && g.handR) { const H: P2 = [(g.handL[0] + g.handR[0]) / 2, (g.handL[1] + g.handR[1]) / 2 - 4 * u]; bag(p, H, u, { open: 1, fill: 1 });
  // the dye pack (a red-banded bundle) ticking: tiny shake
  const s = q(Math.sin(t * 40) * 1.5, 0.5) * u; p.poly([[H[0] - 8 * u + s, H[1] + 4 * u], [H[0] + 12 * u + s, H[1] + 2 * u], [H[0] + 13 * u + s, H[1] + 13 * u], [H[0] - 7 * u + s, H[1] + 15 * u]], "#9fbf8e", 1.8 * u); p.poly([[H[0] + 1 * u + s, H[1] + 3 * u], [H[0] + 5 * u + s, H[1] + 3 * u], [H[0] + 6 * u + s, H[1] + 14 * u], [H[0] + 2 * u + s, H[1] + 14 * u]], "#c8202a", 0); }
  ball(p, g.handL, u); ball(p, g.handR, u); };
export const blueBag = (p: Pen, g: Rig) => { ball(p, g.handL, g.u); ball(p, g.handR, g.u); };
/** grandma behind the counter: hands resting on the counter, or a little wave (right hand) */
export const tellerRig = (t: number, wave: boolean) => (g: Rig): ArmSpec => wave
  ? { ...P.reach("l", 0.3, 0.62, true)(g), ...P.reach("r", 0.4 + q(Math.sin(t * 9) * 0.08, 0.04), -0.42, false, 0.8)(g) }
  : { ...P.reach("l", 0.3, 0.62, true)(g), ...P.reach("r", 0.3, 0.62, true)(g) };
/** her name tag (no words) + reading glasses on a thin gold chain */
export const tellerDraw = (p: Pen, g: Rig) => { const u = g.u;
  const tx = g.tcx - 0.55 * g.Ta, ty = g.chin + 0.32 * g.HH; p.poly([[tx - 11 * u, ty - 5 * u], [tx + 11 * u, ty - 5 * u], [tx + 11 * u, ty + 5 * u], [tx - 11 * u, ty + 5 * u]], "#f6efe0", 1.6 * u);
  p.stroke([[tx - 11 * u, ty - 5 * u], [tx + 11 * u, ty - 5 * u]], 2.2 * u, "#c9a24a"); p.stroke([[tx - 6 * u, ty + 1 * u], [tx + 6 * u, ty + 1 * u]], 1.4 * u, "#9a8a7a");
  const hw = 0.42 * g.W, cy = g.hc + 0.06 * g.W; const pts: P2[] = []; for (let i = 0; i <= 16; i++) { const k = i / 16; pts.push([g.tcx - hw + 2 * hw * k, cy + Math.sin(Math.PI * k) * (g.chin - cy + 0.18 * g.HH)]); } p.stroke(pts, 1.4 * u, "#c9a24a");
  ball(p, g.handL, u); ball(p, g.handR, u); };
/** shrug: both hands out, palms up */
export const shrug = (g: Rig): ArmSpec => ({ ...P.reach("l", 0.78, 0.25, false, 0.6)(g), ...P.reach("r", 0.78, 0.25, false, 0.6)(g) });
/** two-finger salute at the brow (right hand) */
export const salute = (g: Rig): ArmSpec => ({ ...P.reach("l", 0.25, 0.75, false)(g), ...P.reach("r", 0.12, -0.78, true, 0.6)(g) });
export const saluteDraw = (p: Pen, g: Rig) => { const u = g.u, H = g.handR; ball(p, g.handL, u); bag(p, g.handL, u); if (!H) return;
  p.ell(H[0] + 6 * u, H[1] - 11 * u, 3 * u, 7.5 * u, INK, 0, 0, 360, 25); p.ell(H[0] + 11 * u, H[1] - 8 * u, 3 * u, 7 * u, INK, 0, 0, 360, 35); ball(p, H, u); };
/** tiptoe: hands up in front, sneaky */
export const tiptoe = (g: Rig): ArmSpec => ({ ...P.reach("l", 0.4, 0.22, true, 0.8)(g), ...P.reach("r", 0.32, 0.6, false)(g) });
/** dropping the bag (frozen): arms fall, the bag drops to the floor */
export const dropBag = (g: Rig): ArmSpec => ({ ...P.reach("l", 0.3, 0.8, false)(g), ...P.reach("r", 0.36, 0.8, false)(g) });
export const dropBagDraw = (t: number) => (p: Pen, g: Rig) => { const u = g.u, k = ss((t - 33.3) / 0.25), H = g.handR; ball(p, g.handL, u); if (!H) return;
  bag(p, [H[0] + 6 * u * k, H[1] + q(80 * k, 4) * u], u, { ang: 0.25 * k }); ball(p, H, u); };
/** wire cutters held in a hand (thumbs-up shot) */
export const cutterHeld = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; p.line([[H[0] - 3 * u, H[1] + 3 * u], [H[0] - 10 * u, H[1] + 26 * u]], "#d02a24", 5 * u); p.line([[H[0] + 3 * u, H[1] + 3 * u], [H[0] + 9 * u, H[1] + 26 * u]], "#d02a24", 5 * u);
  p.poly([[H[0] - 4 * u, H[1] - 2 * u], [H[0] + 4 * u, H[1] - 2 * u], [H[0] + 2 * u, H[1] - 16 * u], [H[0] - 2 * u, H[1] - 16 * u]], "#9aa2aa", 1.6 * u); ball(p, H, u); };

// ------------------------------------------------------------------ 3D cartoon ARMS (close-ups)
const INKM = new THREE.MeshBasicMaterial({ color: "#111014", side: THREE.BackSide });
/** a limb segment from a to b: coloured tube + black ink hull (cartoon outline) */
export class Limb {
  g = new THREE.Group(); core: THREE.Mesh; hull: THREE.Mesh;
  constructor(parent: THREE.Object3D, r: number, mat: THREE.Material, ink = 0.009) {
    this.core = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, 1, 28, 1), mat); this.hull = new THREE.Mesh(new THREE.CylinderGeometry(r + ink, r * 1.04 + ink, 1, 28, 1), INKM);
    this.core.castShadow = true; this.g.add(this.core, this.hull); parent.add(this.g);
  }
  set(a: THREE.Vector3, b: THREE.Vector3) { const d = b.clone().sub(a); this.g.position.copy(a).add(b).multiplyScalar(0.5); this.g.scale.set(1, d.length(), 1); this.g.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); }
}
/** a ball hand (black, like the cards) */
export const ballHand = (parent: THREE.Object3D, r = 0.045) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 20), new THREE.MeshPhysicalMaterial({ color: "#141317", roughness: 0.45, clearcoat: 0.4 })); m.castShadow = true; parent.add(m); return m; };
/** ribbed hoodie cuff ring around a limb */
const cuffRing = (parent: THREE.Object3D, r: number, mat: THREE.Material) => { const g = new THREE.Group(); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(r, 0.0065, 8, 36), mat); t.position.y = -0.012 + i * 0.008; t.rotation.x = Math.PI / 2; g.add(t); } parent.add(g); return g; };

export type Arms = { g: THREE.Group; a1: Limb; a2: Limb; h1: THREE.Mesh; h2: THREE.Mesh; watch: B.Watch; watchG: THREE.Group; c1: THREE.Group; c2: THREE.Group; chain: THREE.Group; cuffsG: THREE.Group;
  cutters: THREE.Group; jawA: THREE.Group; jawB: THREE.Group; cArm: Limb; cHand: THREE.Mesh; rib1: THREE.Group; rib2: THREE.Group; light: THREE.PointLight };
export const makeArms = (): Arms => {
  const g = new THREE.Group();
  const sleeve = new THREE.MeshPhysicalMaterial({ color: "#2c2c30", roughness: 0.9, sheen: 0.25, sheenColor: new THREE.Color("#5a5a60") });
  const a1 = new Limb(g, 0.04, sleeve), a2 = new Limb(g, 0.04, sleeve), h1 = ballHand(g), h2 = ballHand(g);
  const rib1 = cuffRing(g, 0.043, sleeve), rib2 = cuffRing(g, 0.043, sleeve);
  const watch = B.makeWatch(); const watchG = new THREE.Group(); watchG.add(watch.g); g.add(watchG);
  // handcuffs: two chrome rings + a short chain
  const chrome = new THREE.MeshPhysicalMaterial({ color: "#d4d9de", metalness: 1, roughness: 0.15 });
  const cuffsG = new THREE.Group(); g.add(cuffsG);
  const ringC = () => { const r = new THREE.Group(); const t = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.007, 10, 40), chrome); t.scale.set(1, 1, 1.6); r.add(t); const box = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 0.024), chrome); box.position.set(0, -0.055, 0); r.add(box); cuffsG.add(r); return r; };
  const c1 = ringC(), c2 = ringC(); const chain = new THREE.Group(); cuffsG.add(chain);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0025, 6, 14), chrome); l.userData.i = i; chain.add(l); }
  // wire cutters: red rubber handles, steel jaws on a pivot
  const cutters = new THREE.Group(); g.add(cutters);
  const red = new THREE.MeshPhysicalMaterial({ color: "#c8221c", roughness: 0.45, clearcoat: 0.5 }), steel = new THREE.MeshPhysicalMaterial({ color: "#aab2ba", metalness: 1, roughness: 0.3 });
  // REAL diagonal wire cutters (pivot at the origin, jaws toward +x, handles toward -x): each half = a short steel jaw
  // (bevelled wedge with a cutting edge on y = 0) + a steel shank + a curved red rubber grip; a pivot bolt with a hex nut
  const grip = new THREE.MeshPhysicalMaterial({ color: "#d42a20", roughness: 0.55, clearcoat: 0.25 });
  const jaw = (s: number) => { const j = new THREE.Group();
    const sh = new THREE.Shape(); sh.moveTo(-0.012, 0); sh.lineTo(0.05, 0); sh.quadraticCurveTo(0.035, s * 0.006, 0.018, s * 0.016); sh.lineTo(-0.012, s * 0.016); sh.lineTo(-0.012, 0);
    const jg = new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.0015, bevelThickness: 0.0015, bevelSegments: 2 }); jg.translate(0, 0, s > 0 ? 0.001 : -0.013);
    const jm = new THREE.Mesh(jg, steel); jm.castShadow = true; j.add(jm);
    const pts = [V(-0.01, s * 0.008, 0), V(-0.05, s * 0.016, 0), V(-0.11, s * 0.03, 0), V(-0.175, s * 0.038, 0)];
    const shank = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(0, 2)), 6, 0.0055, 8), steel); j.add(shank);
    const g2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.slice(1)), 16, 0.0095, 12), grip); g2.castShadow = true; j.add(g2);
    const capE = new THREE.Mesh(new THREE.SphereGeometry(0.0095, 12, 8), grip); capE.position.copy(pts[3]); j.add(capE);
    cutters.add(j); return j; };
  const jawA = jaw(1), jawB = jaw(-1);
  const pv = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.034, 16), steel); pv.rotation.x = Math.PI / 2; cutters.add(pv);
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.006, 6), steel); nut.rotation.x = Math.PI / 2; nut.position.z = 0.017; cutters.add(nut);
  const cArm = new Limb(g, 0.04, sleeve), cHand = ballHand(g);
  const light = new THREE.PointLight("#fff1dc", 0.6, 1.5, 1.5); g.add(light);
  return { g, a1, a2, h1, h2, watch, watchG, c1, c2, chain, cuffsG, cutters, jawA, jawB, cArm, cHand, rib1, rib2, light };
};
type ArmShotT = { who: "him" | "her"; n: number; batt: number; red?: boolean; blink?: boolean; cuffs?: boolean; tap?: number; flare?: number; dx?: number; dy?: number; dist?: number; tilt?: number; cutters?: number };
/** place the close-up arm(s) in front of the camera (watch screen square to the lens), or the cutters at the panel */
export const poseArms = (A: Arms, cam: THREE.Camera, C: { pos: THREE.Vector3; look: THREE.Vector3 }, s: ArmShotT | undefined, t: number) => {
  const all = [A.a1.g, A.a2.g, A.h1, A.h2, A.watchG, A.cuffsG, A.cutters, A.cArm.g, A.cHand, A.rib1, A.rib2];
  all.forEach((o) => (o.visible = false));
  cam.updateMatrixWorld(); const e = cam.matrixWorld.elements; const R = V(e[0], e[1], e[2]).normalize(), U = V(e[4], e[5], e[6]).normalize(), F = V(-e[8], -e[9], -e[10]).normalize();
  const at = (x: number, y: number, z: number) => cam.position.clone().addScaledVector(R, x).addScaledVector(U, y).addScaledVector(F, z);
  if (s && s.cutters === undefined) {
    const d = s.dist ?? 0.3, tl = s.tilt ?? 0;
    // the watch: centre of the screen (dx/dy pan), face square to the lens; forearm across the frame (hand to the left)
    const W0 = at(s.dx ?? 0, (s.dy ?? 0) + 0.0, d);
    A.watchG.visible = true; A.watchG.position.copy(W0); A.watchG.quaternion.copy(cam.quaternion); A.watchG.rotateZ(tl * 0.15);
    const ax = R.clone().applyAxisAngle(F, tl * 0.15);            // arm axis (screen right, slightly tilted)
    const back = F.clone().multiplyScalar(0.046);                  // arm centre sits behind the watch case
    const wrist = W0.clone().add(back), elbow = wrist.clone().addScaledVector(ax, 0.6).addScaledVector(U, -0.12), hand = wrist.clone().addScaledVector(ax, -0.11);
    A.a1.g.visible = true; A.a1.set(hand.clone().addScaledVector(ax, 0.03), elbow); A.h1.visible = true; A.h1.position.copy(hand).addScaledVector(ax, -0.015);
    A.rib1.visible = true; A.rib1.position.copy(wrist).addScaledVector(ax, -0.062); A.rib1.quaternion.setFromUnitVectors(V(0, 1, 0), ax);
    // the screen: number, battery, glow; blink red on the last try
    const blinkOn = s.blink ? (Math.floor(t * 3) % 2 === 0 ? 1 : 0.35) : 1;
    A.watch.set(s.n, s.batt, !!s.red, blinkOn);
    const fl = s.flare ?? 0; (A.watch.glow.material as THREE.SpriteMaterial).opacity = 0.3 + 0.35 * fl; A.watch.glow.scale.setScalar(0.1 + 0.12 * fl);
    if (s.red) (A.watch.glow.material as THREE.SpriteMaterial).color.set("#ff8080"); else (A.watch.glow.material as THREE.SpriteMaterial).color.set("#ffffff");
    A.light.position.copy(W0).addScaledVector(F, -0.15); A.light.color.set(s.red ? "#ff9a9a" : "#a8dcff"); A.light.intensity = 0.25 + 0.4 * fl;
    // second arm: cuffed below the first (shot 7) - its hand comes up to TAP the watch
    if (s.cuffs) {   // one cuff ring on this wrist, the chain running down out of frame to the other (never a big hand in front)
      A.cuffsG.visible = true; A.c2.visible = false; const cA = wrist.clone().addScaledVector(ax, -0.075); A.c1.visible = true; A.c1.position.copy(cA); A.c1.quaternion.setFromUnitVectors(V(0, 0, 1), ax);
      A.chain.children.forEach((l, i) => { l.position.copy(cA).addScaledVector(U, -0.06 - i * 0.016).addScaledVector(F, -0.01); l.rotation.set(0, i % 2 ? Math.PI / 2 : 0, 0); });
    }
    if (false) {
      const wrist2 = wrist.clone().addScaledVector(U, -0.105).addScaledVector(ax, -0.02), elbow2 = wrist2.clone().addScaledVector(ax, 0.6).addScaledVector(U, -0.1);
      const tp = s.tap ?? 0, tk = Math.sin(Math.PI * cl((tp - 0.3) / 0.45));
      const hand2r = wrist2.clone().addScaledVector(ax, -0.11), hand2 = hand2r.clone().lerp(W0.clone().addScaledVector(U, -0.035).addScaledVector(ax, -0.015).addScaledVector(F, -0.035), 0.9 * tk);
      A.a2.g.visible = true; A.a2.set(hand2.clone().addScaledVector(hand2.clone().sub(elbow2).normalize(), -0.03), elbow2); A.h2.visible = true; A.h2.position.copy(hand2);
      A.rib2.visible = true; A.rib2.position.copy(wrist2).addScaledVector(ax, -0.062); A.rib2.quaternion.setFromUnitVectors(V(0, 1, 0), ax);
      A.cuffsG.visible = true;
      const cA = wrist.clone().addScaledVector(ax, -0.07), cB = wrist2.clone().lerp(hand2, 0.25).addScaledVector(ax, -0.0);
      for (const [c, p] of [[A.c1, cA], [A.c2, cB]] as [THREE.Group, THREE.Vector3][]) { c.position.copy(p); c.quaternion.setFromUnitVectors(V(0, 0, 1), ax); }
      A.chain.children.forEach((l, i) => { const k = (i + 1) / 5; l.position.copy(cA.clone().addScaledVector(U, -0.055)).lerp(cB.clone().addScaledVector(U, 0.05), k); l.rotation.set(i * 1.2, i % 2 ? Math.PI / 2 : 0, 0); });
    }
    return;
  }
  if (s?.cutters !== undefined || (C && t > 14.9)) {
    // the wire cutters at the red wire in the panel (world), held by a ball hand on a black sleeve from bottom-left
    const k = s?.cutters ?? 0, Wp = V(B.PANEL.x - 0.205, B.PANEL.y + 0.04, B.PANEL.z);
    A.cutters.visible = true; A.cutters.scale.setScalar(1.35); A.cutters.rotation.set(0, 1.0, 0.12);   // side-on to the lens: grips run off to the right, jaws angle into the wall
    { const jd = V(Math.cos(1.0), 0, -Math.sin(1.0)); A.cutters.position.copy(Wp).addScaledVector(jd, -0.05); }
    const open = 0.3 * (1 - ss(k)); A.jawA.rotation.z = open; A.jawB.rotation.z = -open;
    const hand = A.cutters.localToWorld(V(-0.19, 0, 0)); A.cHand.visible = true; A.cHand.position.copy(hand); A.cHand.scale.setScalar(0.75);
    A.cArm.g.visible = true; A.cArm.g.scale.x = A.cArm.g.scale.z = 0.7; A.cArm.set(hand.clone().add(V(0, -0.02, 0.02)), hand.clone().add(V(-0.1, -0.55, 0.45))); A.cArm.g.scale.x = A.cArm.g.scale.z = 0.7;
    A.light.position.copy(Wp).add(V(-0.3, 0.2, 0)); A.light.color.set("#fff1dc"); A.light.intensity = 0.8;
  }
};
