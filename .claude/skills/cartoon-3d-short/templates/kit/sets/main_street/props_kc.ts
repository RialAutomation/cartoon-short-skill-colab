// Kindness Chain hand props, drawn ON the character cards so the ball hands always grip them (design units, y down).
// Saved to the kit with the set (templates/kit/sets/main_street/props_kc.ts).
import type { Pen, Rig, ArmSpec } from "../../cast/toon";
import { INK } from "../../cast/toon";
type P2 = [number, number];
const ball = (p: Pen, H: P2 | undefined, u: number) => { if (H) p.dot(H[0], H[1], 7.5 * u, INK); };
const ORANGE = "#f28a1c", ORANGE_D = "#d06a10";
const orangeAt = (p: Pen, x: number, y: number, u: number, r = 9) => { p.ell(x, y, r * u, r * u, ORANGE, 2.4 * u); p.ell(x - r * 0.35 * u, y - r * 0.35 * u, r * 0.3 * u, r * 0.22 * u, "#ffc070", 0); p.dot(x + r * 0.15 * u, y - r * 0.85 * u, 1.6 * u, "#3f6a2a"); };

/** both arms hugging something at the chest (hands at the front of the thing, elbows out) */
export const hugArms = (dy = 0.62, w = 1.12) => (g: Rig): ArmSpec => ({
  l: [[g.tcx - 1.35 * g.Ta, g.chin + 0.45 * g.HH], [g.tcx - w * g.Ta, g.chin + dy * g.HH]],
  r: [[g.tcx + 1.35 * g.Ta, g.chin + 0.45 * g.HH], [g.tcx + w * g.Ta, g.chin + (dy + 0.05) * g.HH]], lf: true, rf: true,
});
/** the brown paper grocery bag hugged at the chest: bread, milk carton, oranges on top. rip 0..1 = the bottom tears open
 *  (a flap hangs down, a dark gap); nOr = oranges still on top (0..4) */
export const groceryBag = (p: Pen, g: Rig, rip = 0, nOr = 3) => {
  const u = g.u, cx = g.tcx, top = g.chin + 0.12 * g.HH, bot = g.chin + 0.92 * g.HH, w = 1.15 * g.Ta;
  // contents behind the rim
  p.poly([[cx - 0.75 * w, top + 4 * u], [cx - 0.75 * w, top - 0.32 * g.HH], [cx - 0.35 * w, top - 0.36 * g.HH], [cx - 0.35 * w, top + 4 * u]], "#f6f4ee", 2.4 * u);   // milk carton
  p.poly([[cx - 0.75 * w, top - 0.32 * g.HH], [cx - 0.55 * w, top - 0.42 * g.HH], [cx - 0.35 * w, top - 0.36 * g.HH]], "#4a8fd0", 2 * u);
  p.ell(cx + 0.45 * w, top - 0.16 * g.HH, 0.38 * w, 0.2 * g.HH, "#d9a35a", 2.4 * u, 0, 360, -30);   // bread loaf
  p.stroke([[cx + 0.25 * w, top - 0.24 * g.HH], [cx + 0.33 * w, top - 0.1 * g.HH]], 1.6 * u, "#a8743a");
  for (let i = 0; i < nOr; i++) orangeAt(p, cx - 0.12 * w + i * 0.24 * w - (i > 2 ? 0.5 * w : 0), top - 0.06 * g.HH - (i > 2 ? 0.12 * g.HH : 0), u, 10);
  // the bag (slightly flared paper with a folded rim)
  const bag: P2[] = [[cx - w, top], [cx + w, top], [cx + 0.96 * w, bot], [cx - 0.96 * w, bot]];
  p.poly(bag, "#c99a62", 2.8 * u);
  p.poly([[cx - w, top], [cx + w, top], [cx + w, top + 8 * u], [cx - w, top + 8 * u]], "#b88a54", 2 * u);
  p.stroke([[cx - 0.4 * w, top + 14 * u], [cx - 0.45 * w, bot - 6 * u]], 1.5 * u, "#a8794a");
  p.stroke([[cx + 0.5 * w, top + 14 * u], [cx + 0.48 * w, bot - 6 * u]], 1.5 * u, "#a8794a");
  if (rip > 0) {   // torn bottom: jagged dark gap + a flap hanging down
    const y = bot - 4 * u, jag: P2[] = [];
    for (let i = 0; i <= 10; i++) jag.push([cx - 0.85 * w + i * 0.17 * w, y - (i % 2 ? 7 : 0) * u]);
    p.poly([...jag, [cx + 0.85 * w, y + 4 * u], [cx - 0.85 * w, y + 4 * u]], "#3a2614", 0);
    p.poly([[cx - 0.2 * w, y], [cx + 0.7 * w, y], [cx + 0.6 * w, y + 26 * u * rip], [cx - 0.1 * w, y + 22 * u * rip]], "#b88a54", 2.4 * u);
  }
  if (g.handL) ball(p, g.handL, u); if (g.handR) ball(p, g.handR, u);
};
/** an armful of n oranges held against the chest by both hands */
export const armful = (p: Pen, g: Rig, n: number) => {
  const u = g.u, cx = g.tcx, y = g.chin + 0.6 * g.HH;
  const spots: P2[] = [[0, 0], [-20, 2], [20, 1], [-10, -14], [10, -15], [0, -27]];
  for (let i = 0; i < Math.min(n, 6); i++) orangeAt(p, cx + spots[i][0] * u, y + spots[i][1] * u, u, 10.5);
  ball(p, g.handL, u); ball(p, g.handR, u);
};
/** one orange in hand H (picking up) */
export const orangeIn = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; orangeAt(p, H[0], H[1] - 9 * u, u, 10); ball(p, H, u); };
/** paper coffee cup with a sleeve and a lid in hand H */
export const cup = (p: Pen, H: P2 | undefined, u: number, tilt = 0) => {
  if (!H) return; const c = Math.cos(tilt), s = Math.sin(tilt), at = (a: number, b: number): P2 => [H[0] + a * c - b * s, H[1] + a * s + b * c];
  p.poly([at(-10 * u, 8 * u), at(10 * u, 8 * u), at(13 * u, -26 * u), at(-13 * u, -26 * u)], "#f8f5ee", 2.4 * u);
  p.poly([at(-11 * u, -2 * u), at(11 * u, -2 * u), at(12 * u, -14 * u), at(-12 * u, -14 * u)], "#b5864f", 1.6 * u);
  p.poly([at(-15 * u, -26 * u), at(15 * u, -26 * u), at(14 * u, -32 * u), at(-14 * u, -32 * u)], "#3a2a20", 2 * u);
  ball(p, H, u);
};
/** folded bills (green) in hand H */
export const bills = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; p.poly([[H[0] - 2 * u, H[1] - 6 * u], [H[0] + 24 * u, H[1] - 12 * u], [H[0] + 27 * u, H[1] + 0 * u], [H[0] + 1 * u, H[1] + 6 * u]], "#8fc48a", 2 * u); p.ell(H[0] + 13 * u, H[1] - 3 * u, 4 * u, 3 * u, "#5f9a5a", 0); ball(p, H, u); };
/** pointing finger (index out) from hand H toward angle ang (0 = screen right) */
export const pointAt = (p: Pen, H: P2 | undefined, u: number, ang = 0) => { if (!H) return; const c = Math.cos(ang), s = Math.sin(ang); p.stroke([[H[0], H[1]], [H[0] + 17 * u * c, H[1] + 17 * u * s]], 7.6 * u, INK); ball(p, H, u); };
/** open flat hand (palm out, offering) */
export const openHand = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; p.ell(H[0], H[1], 9 * u, 6.5 * u, INK, 0); p.ell(H[0] + 9 * u, H[1] - 6 * u, 3.4 * u, 5.5 * u, INK, 0, 0, 360, -30); };
/** navy umbrella. open 0 = folded (a long navy tube with a hook, tip down), 1 = the full dome over the head. Held by
 *  hand H: the shaft goes UP from the hand to the canopy (open) or down to the tip (folded, cane) */
export const umbrella = (p: Pen, H: P2 | undefined, u: number, open: number, g?: Rig, lean = 0) => {
  if (!H) return; const NAVY = "#24345e", NAVY_L = "#3a4f86";
  if (open < 0.08) {   // folded: like a cane, hook in the hand, tip to the ground
    const tip: P2 = [H[0] + lean * 30 * u, H[1] + 150 * u];
    p.stroke([H, tip], 4.2 * u, "#2a2a2e");
    p.poly([[H[0] - 7 * u, H[1] + 22 * u], [H[0] + 7 * u, H[1] + 22 * u], [tip[0] + 2 * u, tip[1] - 12 * u], [tip[0] - 2 * u, tip[1] - 12 * u]], NAVY, 2.4 * u);
    p.stroke([[H[0], H[1]], [H[0], H[1] - 10 * u], [H[0] - 9 * u, H[1] - 14 * u]], 4.4 * u, "#6a4a2a");
    ball(p, H, u); return;
  }
  const top: P2 = [H[0] - 4 * u, (g ? g.crown : H[1] - 150 * u) - 55 * u * open], R = (40 + 95 * open) * u, h = (30 + 50 * open) * u;
  p.stroke([H, top], 4 * u, "#2a2a2e");
  const dome: P2[] = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; dome.push([top[0] + Math.cos(a) * R, top[1] + 0.25 * h + Math.sin(a) * h]); }
  const scal: P2[] = []; for (let i = 0; i <= 6; i++) { const x = top[0] + R - (i / 6) * 2 * R; scal.push([x, top[1] + 0.25 * h + (i % 2 ? 9 * u * open : 0)]); }
  p.poly([...dome, ...scal.slice(1)], NAVY, 3 * u);
  for (const k of [-0.5, 0, 0.5]) p.stroke([[top[0], top[1] - 0.72 * h], [top[0] + k * R, top[1] + 0.25 * h]], 1.8 * u, NAVY_L);
  p.dot(top[0], top[1] - 0.78 * h, 3 * u, "#2a2a2e");
  p.stroke([[H[0], H[1]], [H[0], H[1] + 9 * u], [H[0] + 8 * u, H[1] + 12 * u]], 4.4 * u, "#6a4a2a");
  ball(p, H, u);
};
/** sandwich: whole (crust, lettuce, cheese) or one half (cut face toward us) in hand H */
export const sandwich = (p: Pen, H: P2 | undefined, u: number, half: boolean, bite = 0) => {
  if (!H) return; const w = half ? 20 : 34, x = H[0] + (half ? 6 : 12) * u, y = H[1] - 14 * u;
  p.poly([[x - w * u, y + 6 * u], [x + w * u, y + 6 * u], [x + w * u, y + 12 * u], [x - w * u, y + 12 * u]], "#e8c88a", 2.2 * u);
  p.poly([[x - (w + 2) * u, y + 1 * u], [x + (w + 2) * u, y + 1 * u], [x + w * u, y + 6 * u], [x - w * u, y + 6 * u]], "#6fbf4a", 1.6 * u);
  p.poly([[x - w * u, y - 2 * u], [x + w * u, y - 2 * u], [x + (w - 3) * u, y + 2 * u], [x - (w - 3) * u, y + 2 * u]], "#f2c94a", 1.4 * u);
  p.poly([[x - w * u, y - 10 * u], [x + w * u, y - 10 * u], [x + w * u, y - 2 * u], [x - w * u, y - 2 * u]], "#e8c88a", 2.2 * u);
  if (bite > 0) p.ell(x + w * u, y - 2 * u, 7 * u, 8 * u, "#fbf1e0", 0);
  ball(p, H, u);
};
/** lug wrench (cross shape) in hand H, turned by ang */
export const lugWrench = (p: Pen, H: P2 | undefined, u: number, ang = 0) => {
  if (!H) return; const c = Math.cos(ang), s = Math.sin(ang);
  for (const a of [0, Math.PI / 2]) { const ca = Math.cos(ang + a), sa = Math.sin(ang + a); p.stroke([[H[0] - 34 * u * ca, H[1] - 34 * u * sa], [H[0] + 34 * u * ca, H[1] + 34 * u * sa]], 7.4 * u, INK); p.stroke([[H[0] - 32 * u * ca, H[1] - 32 * u * sa], [H[0] + 32 * u * ca, H[1] + 32 * u * sa]], 4.2 * u, "#9aa0a8"); }
  void c; void s; ball(p, H, u);
};
/** a few coins pinched in hand H (shiny silver / copper) */
export const coins = (p: Pen, H: P2 | undefined, u: number, n = 3) => { if (!H) return; for (let i = 0; i < n; i++) p.ell(H[0] + (6 - i * 5) * u, H[1] - (9 + i * 3) * u, 6.5 * u, 6.5 * u, i === 1 ? "#d49a5a" : "#d8dce2", 1.8 * u); ball(p, H, u); };
/** officer's ticket book (pad) in hand H + pen in the other hand */
export const ticketBook = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; p.poly([[H[0] - 4 * u, H[1] - 30 * u], [H[0] + 26 * u, H[1] - 30 * u], [H[0] + 26 * u, H[1] + 10 * u], [H[0] - 4 * u, H[1] + 10 * u]], "#f6f2e4", 2.4 * u); p.poly([[H[0] - 4 * u, H[1] - 30 * u], [H[0] + 26 * u, H[1] - 30 * u], [H[0] + 26 * u, H[1] - 22 * u], [H[0] - 4 * u, H[1] - 22 * u]], "#2e3e66", 1.6 * u); for (let i = 0; i < 3; i++) p.stroke([[H[0] + 2 * u, H[1] - 14 * u + i * 7 * u], [H[0] + 20 * u, H[1] - 14 * u + i * 7 * u]], 1.4 * u, "#9aa0aa"); ball(p, H, u); };
export const penIn = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; p.stroke([[H[0] - 4 * u, H[1] + 6 * u], [H[0] + 10 * u, H[1] - 16 * u]], 4 * u, "#1c3a8a"); ball(p, H, u); };
/** small brown paper bag (takeout) in hand H, hanging below */
export const paperBag = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; p.poly([[H[0] - 16 * u, H[1] + 4 * u], [H[0] + 16 * u, H[1] + 4 * u], [H[0] + 18 * u, H[1] + 44 * u], [H[0] - 18 * u, H[1] + 44 * u]], "#c99a62", 2.4 * u); p.stroke([[H[0] - 16 * u, H[1] + 10 * u], [H[0] + 16 * u, H[1] + 10 * u]], 1.6 * u, "#a8794a"); ball(p, H, u); };
export const fists = (p: Pen, g: Rig) => { ball(p, g.handL, g.u); ball(p, g.handR, g.u); };
/** a hand on top of the head (worried "what now" pose): the screen-side arm bent up to the crown */
export const handOnHead = (side: "l" | "r") => (g: Rig): ArmSpec => {
  const S = side === "l" ? g.shL : g.shR, s = side === "l" ? -1 : 1, H: P2 = [g.tcx + s * 0.38 * g.W * 0.5, g.crown + 0.22 * g.HH];
  const e: P2 = [S[0] + s * 0.9 * g.Ta, S[1] - 0.25 * g.HH];
  return side === "l" ? { l: [e, H], lf: true } : { r: [e, H], rf: true };
};
/** plaid flannel over the shirt (Kid 2's dad): a soft dark-red / cream check clipped to the torso bean */
export const plaid = (p: Pen, g: Rig, back = false) => {
  const cy = (g.chin + g.torsoBot) / 2, rx = 1.02 * g.Ta, ry = 0.5 * (g.torsoBot - g.chin) * 1.02, pts: P2[] = [];
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; pts.push([g.tcx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  p.clip(pts, () => {
    const st = 0.16 * g.HH;
    for (let x = g.tcx - rx; x < g.tcx + rx; x += st) { p.stroke([[x, cy - ry], [x, cy + ry]], 0.05 * g.HH, "rgba(70,18,18,0.45)"); p.stroke([[x + st / 2, cy - ry], [x + st / 2, cy + ry]], 0.015 * g.HH, "rgba(250,236,210,0.5)"); }
    for (let y = cy - ry; y < cy + ry; y += st) { p.stroke([[g.tcx - rx, y], [g.tcx + rx, y]], 0.05 * g.HH, "rgba(70,18,18,0.45)"); p.stroke([[g.tcx - rx, y + st / 2], [g.tcx + rx, y + st / 2]], 0.015 * g.HH, "rgba(250,236,210,0.5)"); }
  });
  void back;
};
