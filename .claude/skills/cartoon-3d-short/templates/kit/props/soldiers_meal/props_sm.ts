// Soldier's Meal hand props, drawn ON the character cards so the ball hands always grip them (design units, y down).
// Saved to the kit (templates/kit/props/soldiers_meal/props_sm.ts).
import type { Pen, Rig, ArmSpec } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import { INK, camoFill } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import { drawNote } from "./sets_sm";
type P2 = [number, number];
const ball = (p: Pen, H: P2 | undefined, u: number) => { if (H) p.dot(H[0], H[1], 7.5 * u, INK); };
const rot = (H: P2, a: number, pts: P2[]): P2[] => pts.map(([x, y]) => [H[0] + x * Math.cos(a) - y * Math.sin(a), H[1] + x * Math.sin(a) + y * Math.cos(a)]);

/** the FOR DAD coin jar held at its side by one hand; tilt (rad, + = mouth toward screen-left) pours */
export const coinJar = (p: Pen, H: P2 | undefined, u: number, tilt = 0, full = 1) => {
  if (!H) return;
  const R = (pts: P2[]) => rot(H, tilt, pts);
  const body = R([[-16 * u, -30 * u], [16 * u, -30 * u], [18 * u, -24 * u], [18 * u, 22 * u], [14 * u, 26 * u], [-14 * u, 26 * u], [-18 * u, 22 * u], [-18 * u, -24 * u]]);
  p.poly(body, "rgba(225,240,245,0.55)", 2.4 * u);
  // coins inside (heap at the bottom, slides with tilt)
  const n = Math.round(10 * full);
  for (let i = 0; i < n; i++) { const [x, y] = R([[(-12 + (i % 5) * 6) * u, (20 - Math.floor(i / 5) * 6) * u]])[0]; p.ell(x, y, 4 * u, 2.6 * u, i % 3 ? "#c9cdd2" : "#c8804a", 1.0 * u); }
  p.poly(R([[-14 * u, -36 * u], [14 * u, -36 * u], [14 * u, -29 * u], [-14 * u, -29 * u]]), "#d8b040", 2 * u);
  const lab = R([[-17 * u, -12 * u], [17 * u, -12 * u], [17 * u, 4 * u], [-17 * u, 4 * u]]); p.poly(lab, "#f2e6c4", 1.2 * u);
  const [lx, ly] = R([[0, -4 * u]])[0];
  const g = p.g, [px, py] = p.P(lx, ly); g.save(); g.translate(px, py); g.rotate(tilt); g.font = `900 ${7.5 * u}px Comic Sans MS, Arial Black, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#d0241c"; g.fillText("FOR DAD", 0, 0); g.restore();
  ball(p, H, u);
};
/** a few coins in a cupped hand (n 0..6) */
export const coinsIn = (p: Pen, H: P2 | undefined, u: number, n = 5) => {
  if (!H) return;
  ball(p, H, u);
  for (let i = 0; i < n; i++) p.ell(H[0] + (-6 + (i % 3) * 6) * u, H[1] - (6 + Math.floor(i / 3) * 4) * u, 4.6 * u, 3 * u, i % 3 === 1 ? "#c8804a" : "#d6dade", 1.1 * u);
};
/** coins falling (pour stream) from a (jar mouth) to b (hand): k 0..1 phases */
export const coinStream = (p: Pen, a: P2, b: P2, u: number, t: number) => {
  for (let i = 0; i < 4; i++) { const k = ((t * 3 + i / 4) % 1); const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; p.ell(x, y, 4 * u, 2.6 * u, i % 2 ? "#d6dade" : "#c8804a", 1.0 * u); }
};
/** a crayon held for drawing (tip down-left) */
export const crayon = (p: Pen, H: P2 | undefined, u: number, col = "#2a5ac8", ang = 0.5) => {
  if (!H) return;
  const pts = rot(H, ang, [[-3 * u, -18 * u], [3 * u, -18 * u], [3 * u, 8 * u], [0, 14 * u], [-3 * u, 8 * u]]);
  p.poly(pts, col, 1.4 * u); ball(p, H, u);
};
/** a paper napkin note held up by its edge: drawn = with the crayon THANK YOU + heart + LILY (small, read from the 3D note in close-ups) */
export const napkin = (p: Pen, H: P2 | undefined, u: number, drawn = true, ang = 0) => {
  if (!H) return;
  const sz = 38 * u, g = p.g, [x, y] = p.P(H[0], H[1]);
  g.save(); g.translate(x, y); g.rotate(ang); g.lineJoin = "round";
  g.fillStyle = "#fbfaf6"; g.strokeStyle = INK; g.lineWidth = 1.8 * u; g.fillRect(-6 * u, -sz + 2 * u, sz, sz); g.strokeRect(-6 * u, -sz + 2 * u, sz, sz);
  if (drawn) g.drawImage(noteCanvas(), -6 * u, -sz + 2 * u, sz, sz);
  g.restore(); ball(p, H, u);
};
let NOTE_C: HTMLCanvasElement | null = null;
const noteCanvas = () => { if (!NOTE_C) { NOTE_C = document.createElement("canvas"); NOTE_C.width = NOTE_C.height = 256; drawNote(NOTE_C.getContext("2d")!, 256, 256); } return NOTE_C; };
/** a fork (tines up) */
export const fork = (p: Pen, H: P2 | undefined, u: number, ang = -0.4) => {
  if (!H) return;
  p.stroke(rot(H, ang, [[0, 8 * u], [0, -22 * u]]), 3 * u, "#c9cdd2");
  for (const x of [-3, 0, 3]) p.stroke(rot(H, ang, [[x * u, -22 * u], [x * u, -30 * u]]), 1.6 * u, "#c9cdd2");
  ball(p, H, u);
};
/** the eight-point cover held in a hand (brim down), camo */
export const coverHeld = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return;
  const body: P2[] = [[H[0] - 26 * u, H[1] + 4 * u], [H[0] - 30 * u, H[1] - 14 * u], [H[0] - 24 * u, H[1] - 22 * u], [H[0] + 24 * u, H[1] - 22 * u], [H[0] + 30 * u, H[1] - 14 * u], [H[0] + 26 * u, H[1] + 4 * u]];
  camoFill(p, body, H[0] - 30 * u, H[1] - 22 * u, 2.3 * u); p.poly(body, null, 2.8 * u);
  const br: P2[] = [[H[0] - 24 * u, H[1] + 3 * u], [H[0] + 24 * u, H[1] + 3 * u], [H[0] + 20 * u, H[1] + 12 * u], [H[0] - 20 * u, H[1] + 12 * u]];
  camoFill(p, br, H[0] - 30 * u, H[1], 2.3 * u); p.poly(br, null, 2.4 * u);
  p.dot(H[0], H[1] - 10 * u, 3 * u, "#141414");
  ball(p, H, u);
};
/** glistening eyes (user rule 2026-11-15: NEVER tear drops or streaks): only a tiny shine in the inner eye corners */
export const tears = (p: Pen, g: Rig, _k = 0, both = true) => {
  const u = g.u, a = g.ha ?? 0.5 * g.W, ey = g.hc + 0.12 * a;
  for (const s of both ? [-1, 1] : [1]) { const x = 300 + s * 0.27 * a; p.dot(x, ey + 2 * u, 2.2 * u, "rgba(170,220,250,0.9)"); p.dot(x - s * 0.6 * u, ey + 1.4 * u, 1.0 * u, "#ffffff"); }
};
/** his two hands + forearms wrapped round her back, drawn ON LILY's back-view card (the note in one hand) */
export const hugHands = (p: Pen, g: Rig, note = true) => {
  const u = g.u, y = g.chin + 0.45 * g.HH;
  for (const s of [-1, 1]) {
    const o: P2 = [g.tcx + s * 1.5 * g.Ta, y - 0.08 * g.HH], h: P2 = [g.tcx + s * 0.45 * g.Ta, y + 0.02 * g.HH];
    // a camo sleeve stub then the ink forearm, coming round her side
    p.stroke([o, h], 4.9 * u, INK);
    if (note && s > 0) napkin(p, [h[0] - 4 * u, h[1] + 8 * u], u, true, -0.1); else p.dot(h[0], h[1], 7.5 * u, INK);
  }
};
/** both hands flying to the mouth (shock -> happy tears) */
export const handsToMouth = (k: number) => (g: Rig): ArmSpec => {
  const tgt = (s: number): P2 => [300 + s * 9 * g.u, g.chin - 0.04 * g.HH];
  const rest = (s: number): P2 => [g.tcx + s * (1.2 * g.Ta + 10 * g.u), g.chin + 0.95 * g.HH];
  const H = (s: number): P2 => { const a = rest(s), b = tgt(s); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const E = (s: number): P2 => [g.tcx + s * (1.15 * g.Ta + 8 * g.u), g.chin + (0.45 - 0.05 * k) * g.HH];
  return { l: [E(-1), H(-1)], r: [E(1), H(1)], lf: true, rf: true };
};
/** arms reaching up and out (to a neck above, kids cheering): k 0..1 */
export const armsUp = (k: number, spread = 1) => (g: Rig): ArmSpec => {
  const H = (s: number): P2 => [g.tcx + s * (1.3 * g.Ta + 24 * g.u * spread), g.crown + (1 - k) * 0.9 * g.HH + 0.05 * g.HH];
  const E = (s: number): P2 => [g.tcx + s * (1.45 * g.Ta + 18 * g.u), g.chin + 0.12 * g.HH - k * 0.2 * g.HH];
  return { l: [E(-1), H(-1)], r: [E(1), H(1)], lf: false, rf: false };
};
/** a hand at one eye (wiping a tear) */
export const wipeEye = (side: "l" | "r", k = 0) => (g: Rig): ArmSpec => {
  const s = side === "l" ? -1 : 1, a = g.ha ?? 0.5 * g.W;
  const H: P2 = [300 + s * (0.36 * a + 3 * g.u), g.hc + 0.2 * a + k * 4 * g.u], E: P2 = [g.tcx + s * (1.2 * g.Ta + 12 * g.u), g.chin + 0.35 * g.HH];
  return side === "l" ? { l: [E, H], lf: true } : { r: [E, H], rf: true };
};
export { ball };
/** his arm round her back seen from the front: his forearm comes from behind her far side and his hand (holding the
 *  crayon note) rests on her back at the edge of her torso; drawn ON LILY's front card */
export const hugBack = (p: Pen, g: Rig) => {
  const u = g.u, y = g.chin + 0.5 * g.HH, x = g.tcx - 1.12 * g.Ta;
  p.stroke([[x - 14 * u, y + 10 * u], [x + 2 * u, y]], 4.9 * u, INK);
  napkin(p, [x - 2 * u, y + 4 * u], u, true, -0.25);
};
