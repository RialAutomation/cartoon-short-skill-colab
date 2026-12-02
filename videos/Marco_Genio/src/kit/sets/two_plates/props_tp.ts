// Two Plates hand props, drawn ON the character cards so the ball hands always grip them (design units, y down).
// Saved to the kit with the set (templates/kit/sets/two_plates/props_tp.ts).
import type { Pen, Rig, ArmSpec } from "../../cast/toon";
import { INK } from "../../cast/toon";
type P2 = [number, number];
const ball = (p: Pen, H: P2 | undefined, u: number) => { if (H) p.dot(H[0], H[1], 7.5 * u, INK); };

/** ONE small clear tear rolling down the cheek. k 0..1 = how far it has rolled (0 = welling at the lower lid);
 *  side -1/1 = which eye (screen side); dx = head-centre offset from the torso centre (look / facing shift) */
export const tear = (p: Pen, g: Rig, k: number, side = -1, dx = 0) => {
  const u = g.u, x = 300 + dx + side * 0.27 * g.HH, y0 = g.hc + 0.12 * g.HH, y = y0 + k * 0.3 * g.HH;
  if (k > 0.05) p.stroke([[x, y0 + 2 * u], [x + side * 1 * u, y - 4 * u]], 2.2 * u, "rgba(190,225,245,0.55)");   // wet trail
  const r = 2.6 * u;
  p.poly([[x, y - 2.3 * r], [x + 0.8 * r, y - 0.4 * r], [x + r, y + 0.2 * r], [x + 0.6 * r, y + 0.85 * r], [x, y + r], [x - 0.6 * r, y + 0.85 * r], [x - r, y + 0.2 * r], [x - 0.8 * r, y - 0.4 * r]], "#bfe6fb", 1.6 * u);
  p.dot(x - 0.35 * r, y - 0.1 * r, 1.2 * u, "#ffffff");
};
/** wet shine welling up under both eyes (touched, eyes welling) */
export const welling = (p: Pen, g: Rig, k: number, dx = 0) => {
  if (k <= 0) return; const u = g.u;
  for (const s of [-1, 1]) { const x = 300 + dx + s * 0.27 * g.HH, y = g.hc + 0.1 * g.HH; p.ell(x, y, 7 * u * k, 2.2 * u * k, "rgba(190,230,250,0.85)", 0); p.dot(x - 2 * u, y - 0.5 * u, 1.1 * u * k, "#ffffff"); }
};
/** a white dinner plate with a thin blue rim, held flat in hand H (seen from slightly above) */
export const plate = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return; const x = H[0] - 22 * u, y = H[1] - 4 * u;
  p.ell(x, y + 3 * u, 34 * u, 10 * u, "#d8d6d0", 2.4 * u);
  p.ell(x, y, 34 * u, 10 * u, "#fbfaf6", 2.4 * u); p.ell(x, y, 28 * u, 7.5 * u, null, 1.6 * u); p.ell(x, y, 31 * u, 8.8 * u, null, 0);
  p.arc(x, y, 31 * u, 8.8 * u, 0, 360, 1.8 * u, "#3c6fb4");
  ball(p, H, u);
};
/** fork with a bite of stew, in hand H (raised to the mouth: tilt ~ -0.6) */
export const fork = (p: Pen, H: P2 | undefined, u: number, tilt = 0, bite = true) => {
  if (!H) return; const c = Math.cos(tilt - Math.PI / 2), s = Math.sin(tilt - Math.PI / 2), tip: P2 = [H[0] + 30 * u * c, H[1] + 30 * u * s];
  p.stroke([[H[0], H[1]], tip], 5.2 * u, INK); p.stroke([[H[0], H[1]], tip], 2.8 * u, "#d8dce0");
  if (bite) p.ell(tip[0], tip[1], 6 * u, 4.5 * u, "#b8642a", 1.6 * u);
  ball(p, H, u);
};
/** both hands carrying a dish at the chest (hands at the outer edges, elbows out) */
export const carry = (dy = 0.66, w = 1.18) => (g: Rig): ArmSpec => ({
  l: [[g.tcx - 1.4 * g.Ta, g.chin + 0.45 * g.HH], [g.tcx - w * g.Ta, g.chin + dy * g.HH]],
  r: [[g.tcx + 1.4 * g.Ta, g.chin + 0.45 * g.HH], [g.tcx + w * g.Ta, g.chin + (dy + 0.02) * g.HH]], lf: true, rf: true,
});
const dishAt = (g: Rig, w = 1.18, dy = 0.66) => ({ cx: g.tcx, y: g.chin + dy * g.HH, hw: w * g.Ta, u: g.u });
/** apple pie with a lattice top in a pie tin, held at the chest */
export const pie = (p: Pen, g: Rig) => {
  const { cx, y, hw, u } = dishAt(g); const rx = hw * 0.98, ry = 0.3 * rx;
  p.poly([[cx - rx, y - 2 * u], [cx + rx, y - 2 * u], [cx + rx * 0.9, y + 12 * u], [cx - rx * 0.9, y + 12 * u]], "#c9cdd1", 2.4 * u);
  p.ell(cx, y - 2 * u, rx, ry, "#e2b06a", 2.4 * u);
  p.clip(Array.from({ length: 28 }, (_, i) => [cx + Math.cos((i / 28) * Math.PI * 2) * rx * 0.86, y - 2 * u + Math.sin((i / 28) * Math.PI * 2) * ry * 0.8] as P2), () => {
    p.ell(cx, y - 2 * u, rx, ry, "#a8302a", 0);
    for (let i = -3; i <= 3; i++) { p.stroke([[cx + i * rx * 0.28 - 10 * u, y - ry], [cx + i * rx * 0.28 + 10 * u, y + ry]], 5 * u, "#e8b46e"); p.stroke([[cx + i * rx * 0.28 + 10 * u, y - ry], [cx + i * rx * 0.28 - 10 * u, y + ry]], 5 * u, "#e2ac62"); }
  });
  ball(p, g.handL, u); ball(p, g.handR, u);
};
/** golden bread loaf on a little wooden board, held at the chest */
export const loaf = (p: Pen, g: Rig) => {
  const { cx, y, hw, u } = dishAt(g);
  p.poly([[cx - hw, y + 2 * u], [cx + hw, y + 2 * u], [cx + hw, y + 10 * u], [cx - hw, y + 10 * u]], "#b07a46", 2.2 * u);
  p.ell(cx, y - 12 * u, hw * 0.85, 16 * u, "#d79a4a", 2.6 * u);
  for (let i = -1; i <= 1; i++) p.stroke([[cx + i * hw * 0.4 - 6 * u, y - 20 * u], [cx + i * hw * 0.4 + 6 * u, y - 6 * u]], 2.6 * u, "#f2d29a");
  ball(p, g.handL, u); ball(p, g.handR, u);
};
/** glass casserole dish (golden bake inside) carried in red OVEN MITTS (mitts drawn over the hands) */
export const casserole = (p: Pen, g: Rig) => {
  const { cx, y, hw, u } = dishAt(g);
  p.poly([[cx - hw * 0.95, y - 14 * u], [cx + hw * 0.95, y - 14 * u], [cx + hw * 0.88, y + 12 * u], [cx - hw * 0.88, y + 12 * u]], "rgba(225,238,242,0.9)", 2.4 * u);
  p.poly([[cx - hw * 0.86, y - 8 * u], [cx + hw * 0.86, y - 8 * u], [cx + hw * 0.8, y + 8 * u], [cx - hw * 0.8, y + 8 * u]], "#e0a43c", 0);
  for (let i = 0; i < 6; i++) p.ell(cx - hw * 0.6 + i * hw * 0.24, y - 7 * u + (i % 2) * 4 * u, 5 * u, 3 * u, "#b8642a", 0);
  p.ell(cx - hw * 0.86, y - 6 * u, hw * 0.86 * 0.12, 6 * u, null, 2 * u);
  for (const H of [g.handL, g.handR]) if (H) { p.ell(H[0], H[1], 12 * u, 10 * u, "#c8302a", 2.4 * u); p.ell(H[0] + (H[0] < cx ? -7 : 7) * u, H[1] - 6 * u, 5 * u, 7 * u, "#c8302a", 2 * u); p.stroke([[H[0] - 9 * u, H[1] + 6 * u], [H[0] + 9 * u, H[1] + 6 * u]], 2 * u, "#f2e2c4"); }
};
/** big white bowl of green salad (tomatoes), held at the chest */
export const salad = (p: Pen, g: Rig) => {
  const { cx, y, hw, u } = dishAt(g, 1.1);
  for (let i = 0; i < 9; i++) p.ell(cx - hw * 0.7 + (i % 5) * hw * 0.35, y - 12 * u - Math.floor(i / 5) * 8 * u, 11 * u, 8 * u, ["#5fae3e", "#7cc24c", "#4a9a36"][i % 3], 1.6 * u);
  for (let i = 0; i < 3; i++) p.ell(cx - hw * 0.4 + i * hw * 0.4, y - 16 * u, 5 * u, 5 * u, "#e0402a", 1.4 * u);
  p.poly([[cx - hw, y - 6 * u], [cx + hw, y - 6 * u], [cx + hw * 0.55, y + 16 * u], [cx - hw * 0.55, y + 16 * u]], "#f6f3ec", 2.4 * u);
  p.stroke([[cx - hw * 0.9, y - 1 * u], [cx + hw * 0.9, y - 1 * u]], 2 * u, "#5aa0d0");
  ball(p, g.handL, u); ball(p, g.handR, u);
};
/** blue soup pot with a lid, held by both side handles; steam wisps (k = time) */
export const soupPot = (p: Pen, g: Rig, k = 0) => {
  const { cx, y, hw, u } = dishAt(g, 1.05);
  for (let i = 0; i < 3; i++) { const sx = cx - 14 * u + i * 14 * u + Math.sin(k * 3 + i) * 3 * u; p.stroke([[sx, y - 30 * u], [sx + 4 * u, y - 44 * u], [sx - 2 * u, y - 58 * u]], 3 * u, "rgba(255,255,255,0.55)"); }
  p.poly([[cx - hw * 0.85, y - 22 * u], [cx + hw * 0.85, y - 22 * u], [cx + hw * 0.8, y + 14 * u], [cx - hw * 0.8, y + 14 * u]], "#3f6ea8", 2.6 * u);
  p.ell(cx, y - 22 * u, hw * 0.88, 6 * u, "#5a86bf", 2.2 * u); p.ell(cx, y - 29 * u, 6 * u, 4 * u, "#2a2a2a", 1.6 * u);
  for (const H of [g.handL, g.handR]) if (H) p.stroke([[H[0], H[1]], [H[0] + (H[0] < cx ? 10 : -10) * u, H[1] + 1 * u]], 4 * u, "#2a2a2a");
  ball(p, g.handL, u); ball(p, g.handR, u);
};
/** phone held in hand H, seen from the BACK (we're in front of her): dark case + camera dot; tap = thumb bump */
export const phone = (p: Pen, H: P2 | undefined, u: number, tap = 0) => {
  if (!H) return; const x = H[0], y = H[1] - 18 * u;
  p.poly([[x - 10 * u, y - 18 * u], [x + 10 * u, y - 18 * u], [x + 10 * u, y + 18 * u], [x - 10 * u, y + 18 * u]], "#4a4f6a", 2.2 * u);
  p.dot(x - 5 * u, y - 12 * u, 2.2 * u, "#1a1a1a");
  ball(p, [H[0], H[1] - tap * 3 * u], u);
};
/** knocking knuckles: a fist + two little motion arcs */
export const knock = (p: Pen, H: P2 | undefined, u: number, k = 0) => {
  if (!H) return; ball(p, H, u);
  if (k > 0.5) for (const r of [12, 18]) p.arc(H[0] - 2 * u, H[1], r * u, r * u, 140, 220, 2.2 * u, INK);
};
/** a tiny moist shine in the INNER eye corners only (touched; no drops, no streaks) */
export const glint = (p: Pen, g: Rig, dx = 0) => {
  const u = g.u;
  for (const s of [-1, 1]) { const x = 300 + dx + s * 0.27 * g.HH - s * 9 * u, y = g.hc + 0.04 * g.HH; p.dot(x, y, 2.2 * u, "rgba(200,235,255,0.95)"); p.dot(x - 0.6 * u, y - 0.6 * u, 0.9 * u, "#ffffff"); }
};
