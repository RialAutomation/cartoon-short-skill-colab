// MARCO GENIO - arm poses (rig) + hand props (extra) drawn ON the cast card. Design units: card 600 wide, soles y 975.
// Every pose returns { rig, extra, xk } with xk encoding the state (the pose cache key).
import type { Pen, Rig, ArmSpec, FrontOpts } from "./kit/cast/toon";
import { INK } from "./kit/cast/toon";
import { SU } from "./kit/cast/labchar";

type P2 = [number, number];
export type Pose = Pick<FrontOpts, "rig" | "extra" | "xk">;
const q = (x: number, s = 4) => Math.round(x / s) * s;

/** the table top line on a seated card (design y), from the world table height */
export const tableY = (top: number) => 975 - top / SU;

/** an arm from the shoulder to (hx, hy), elbow bent outward (Kit.tsx armTo) */
const arm = (g: Rig, side: "l" | "r", hx: number, hy: number, reach = 1.2, out = 0.16): [P2, P2] => {
  const S = side === "l" ? g.shL : g.shR, s = side === "l" ? -1 : 1;
  let dx = hx - S[0], dy = hy - S[1]; const d = Math.hypot(dx, dy), max = reach * g.HH;
  if (d > max) { dx *= max / d; dy *= max / d; }
  const h: P2 = [S[0] + dx, S[1] + dy], e: P2 = [S[0] + dx * 0.5 + s * out * g.HH, S[1] + dy * 0.5 + 0.1 * g.HH];
  return [e, h];
};
/** hands resting in the LAP (below the table edge from every camera height: never black dots on the chest) */
const lap = (g: Rig) => g.hipY - 0.04 * g.HH;
const mitts = (p: Pen, g: Rig) => { if (g.handL) p.dot(g.handL[0], g.handL[1], 7.5 * g.u, INK); if (g.handR) p.dot(g.handR[0], g.handR[1], 7.5 * g.u, INK); };

/** both hands resting on the table cloth in front of the body */
export const rest = (ty: number, k = 0): Pose => ({
  rig: (g) => ({ l: arm(g, "l", g.tcx - 0.55 * g.Ta - k * 6 * g.u, lap(g)), r: arm(g, "r", g.tcx + 0.55 * g.Ta + k * 6 * g.u, lap(g)), lf: true, rf: true }),
  extra: mitts, xk: `rest${q(k * 10, 1)}`,
});
/** lecturing: right index finger raised beside the head (k 0..1 lift), left hand on the table */
export const fingerUp = (ty: number, k = 1, wag = 0, side: "l" | "r" = "r"): Pose => ({
  rig: (g) => {
    const s = side === "r" ? 1 : -1, S = side === "r" ? g.shR : g.shL;
    const up = arm(g, side, S[0] + s * (0.26 + wag * 0.06) * g.HH, S[1] - (0.25 + 0.6 * k) * g.HH, 1.3), rest = arm(g, side === "r" ? "l" : "r", g.tcx - s * 0.45 * g.Ta, lap(g));
    return side === "r" ? { r: up, l: rest, rf: false, lf: true } : { l: up, r: rest, lf: false, rf: true };
  },
  extra: (p, g) => { mitts(p, g); const H = side === "r" ? g.handR : g.handL; if (!H) return; const u = g.u, s = side === "r" ? 1 : -1; p.stroke([[H[0], H[1] - 4 * u], [H[0] + s * 2 * u, H[1] - 20 * u]], 6 * u, INK); },
  xk: `fup${side}${q(k * 10, 1)}_${q(wag * 10, 1)}`,
});
/** open palm toward the side `dir` (-1 screen left, 1 right) at chest height: explaining / offering the word */
export const palm = (ty: number, dir: -1 | 1, k = 1): Pose => ({
  rig: (g) => {
    const side = dir < 0 ? "l" : "r", S = dir < 0 ? g.shL : g.shR, other = dir < 0 ? "r" : "l";
    const A = arm(g, side, S[0] + dir * (0.25 + 0.5 * k) * g.HH, S[1] + (0.32 - 0.12 * k) * g.HH, 1.25);
    const B = arm(g, other, g.tcx - dir * 0.55 * g.Ta, lap(g));
    return side === "l" ? { l: A, r: B, lf: false, rf: true } : { r: A, l: B, rf: false, lf: true };
  },
  extra: (p, g) => { const H = dir < 0 ? g.handL : g.handR; mitts(p, g); if (H) { const u = g.u; p.ell(H[0] + dir * 6 * u, H[1] - 2 * u, 9 * u, 6 * u, INK); } },
  xk: `palm${dir}_${q(k * 10, 1)}`,
});
/** thinking: right hand under the chin (Einstein nod), left hand on the table */
export const chin = (ty: number, rub = 0): Pose => ({
  rig: (g) => ({ l: arm(g, "l", g.tcx - 0.55 * g.Ta, lap(g)), r: arm(g, "r", 300 + (14 + rub * 6) * g.u, g.chin + 4 * g.u, 1.3, 0.22), lf: true, rf: true }),
  extra: mitts, xk: `chin${q(rub * 10, 1)}`,
});
/** pushing the glasses up the nose with one finger (right hand at the bridge of the glasses) */
export const glassesPush = (ty: number, k = 1): Pose => ({
  rig: (g) => ({ l: arm(g, "l", g.tcx - 0.55 * g.Ta, lap(g)), r: arm(g, "r", 300 + 6 * g.u, g.hc + (16 - 6 * k) * g.u, 1.3, 0.26), lf: true, rf: true }),
  extra: (p, g) => { mitts(p, g); const H = g.handR; if (!H) return; const u = g.u; p.stroke([[H[0], H[1] - 3 * u], [H[0] - 2 * u, H[1] - 14 * u]], 5.5 * u, INK); },
  xk: `gp${q(k * 10, 1)}`,
});
/** a clear tumbler of water drawn in the right hand; k 0 = at the table .. 1 = at the mouth (sip) */
export const waterInHand = (ty: number, k: number, reachX = 0): Pose => ({
  rig: (g) => {
    const tx = g.tcx + 0.7 * g.Ta + reachX * g.u, mx = 300 + 22 * g.u, my = g.chin + 10 * g.u;
    const hx = tx + (mx - tx) * k, hy = (lap(g)) + (my - (lap(g))) * k;
    return { l: arm(g, "l", g.tcx - 0.55 * g.Ta, lap(g)), r: arm(g, "r", hx, hy, 1.3, 0.2), lf: true, rf: true };
  },
  extra: (p, g) => {
    mitts(p, g); const H = g.handR; if (!H) return; const u = g.u, x = H[0] + 2 * u, y = H[1] - 16 * u, w = 11 * u, h = 22 * u;
    p.poly([[x - w, y - h], [x + w, y - h], [x + w - 2 * u, y + h], [x - w + 2 * u, y + h]], "rgba(225,240,246,0.85)", 2.6 * u);
    p.poly([[x - w + 2 * u, y - h * 0.2], [x + w - 2 * u, y - h * 0.2], [x + w - 3 * u, y + h - 2 * u], [x - w + 3 * u, y + h - 2 * u]], "rgba(150,200,224,0.9)", 0);
    p.stroke([[x - w + 4 * u, y - h + 4 * u], [x - w + 5 * u, y + h - 6 * u]], 2.4 * u, "rgba(255,255,255,0.9)");
    p.dot(H[0] + 2 * u, H[1] - 2 * u, 7.5 * u, INK);   // fingers in front of the glass
  },
  xk: `water${q(k * 10, 1)}_${q(reachX, 6)}`,
});
/** both palms up at the shoulders: a shrug (k 0..1) */
export const shrug = (k = 1): Pose => ({
  rig: (g) => ({ l: arm(g, "l", g.shL[0] - (0.3 + 0.3 * k) * g.HH, g.shL[1] - 0.05 * k * g.HH, 1.2, 0.1), r: arm(g, "r", g.shR[0] + (0.3 + 0.3 * k) * g.HH, g.shR[1] - 0.05 * k * g.HH, 1.2, 0.1), lf: false, rf: false }),
  extra: (p, g) => { mitts(p, g); const u = g.u; if (g.handL) p.ell(g.handL[0] - 5 * u, g.handL[1] - 3 * u, 9 * u, 5 * u, INK); if (g.handR) p.ell(g.handR[0] + 5 * u, g.handR[1] - 3 * u, 9 * u, 5 * u, INK); },
  xk: `shrug${q(k * 10, 1)}`,
});
/** both hands on the chest (proud: "sono disoccupato") */
export const proud = (k = 1): Pose => ({
  rig: (g) => ({ l: arm(g, "l", g.tcx - 10 * g.u, g.chin + (0.3 - 0.06 * k) * g.HH, 1.2, 0.2), r: arm(g, "r", g.tcx + 10 * g.u, g.chin + (0.3 - 0.06 * k) * g.HH, 1.2, 0.2), lf: true, rf: true }),
  extra: mitts, xk: `proud${q(k * 10, 1)}`,
});
/** laughing: one hand slapping the table (k 0 up .. 1 down), the other on the belly */
export const slap = (ty: number, k: number, side: "l" | "r" = "r"): Pose => ({
  rig: (g) => {
    const s = side === "r" ? 1 : -1, hx = g.tcx + s * 0.8 * g.Ta, hy = lap(g) - (1 - k) * 0.35 * g.HH;
    const A = arm(g, side, hx, hy, 1.3), B = arm(g, side === "r" ? "l" : "r", g.tcx - s * 6 * g.u, g.chin + 0.42 * g.HH, 1.2, 0.18);
    return side === "r" ? { r: A, l: B, rf: true, lf: true } : { l: A, r: B, lf: true, rf: true };
  },
  extra: mitts, xk: `slap${side}${q(k * 10, 1)}`,
});
/** a hand over the mouth (polite laugh / gasp), other hand on the table */
export const handMouth = (ty: number): Pose => ({
  rig: (g) => ({ r: arm(g, "r", 300 + 4 * g.u, g.chin - 8 * g.u, 1.3, 0.24), l: arm(g, "l", g.tcx - 0.55 * g.Ta, lap(g)), lf: true, rf: true }),
  extra: mitts, xk: "hmouth",
});
/** a wine glass held at chest height in the screen-left hand (k lift 0 table .. 1 chest) */
export const wine = (ty: number, k: number): Pose => ({
  rig: (g) => ({ l: arm(g, "l", g.tcx - 0.75 * g.Ta, (lap(g)) + ((g.chin + 0.3 * g.HH) - (lap(g))) * k, 1.3), r: arm(g, "r", g.tcx + 0.55 * g.Ta, lap(g)), lf: true, rf: true }),
  extra: (p, g) => {
    mitts(p, g); const H = g.handL; if (!H) return; const u = g.u, x = H[0], y = H[1] - 2 * u;
    p.stroke([[x, y + 10 * u], [x, y - 10 * u]], 2.6 * u, "#9aa8ae"); p.ell(x, y + 11 * u, 9 * u, 2.5 * u, "rgba(225,240,246,0.9)", 1.6 * u);
    p.poly([[x - 11 * u, y - 30 * u], [x + 11 * u, y - 30 * u], [x + 8 * u, y - 12 * u], [x, y - 9 * u], [x - 8 * u, y - 12 * u]], "rgba(225,240,246,0.75)", 2.2 * u);
    p.poly([[x - 9 * u, y - 22 * u], [x + 9 * u, y - 22 * u], [x + 7 * u, y - 13 * u], [x, y - 10.5 * u], [x - 7 * u, y - 13 * u]], "#7a1a2a", 0);
    p.dot(x, y + 1 * u, 7 * u, INK);
  },
  xk: `wine${q(k * 10, 1)}`,
});
/** a fork held up in the right hand (k: 0 at the plate .. 1 frozen halfway to the mouth) */
export const forkUp = (ty: number, k: number): Pose => ({
  rig: (g) => ({ r: arm(g, "r", g.tcx + 0.7 * g.Ta, (lap(g)) + ((g.chin + 0.12 * g.HH) - (lap(g))) * k, 1.3), l: arm(g, "l", g.tcx - 0.55 * g.Ta, lap(g)), lf: true, rf: true }),
  extra: (p, g) => {
    mitts(p, g); const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1];
    p.stroke([[x, y + 6 * u], [x - 3 * u, y - 26 * u]], 3.6 * u, "#c8ccd2");
    for (const dx of [-6, -3, 0]) p.stroke([[x - 3 * u + dx * u * 0.6, y - 26 * u], [x - 4 * u + dx * u, y - 38 * u]], 2 * u, "#c8ccd2");
    p.ell(x - 5 * u, y - 40 * u, 5 * u, 4 * u, "#c07a32", 1.4 * u);   // a bite of roast on the fork
    p.dot(x, y, 7 * u, INK);
  },
  xk: `fork${q(k * 10, 1)}`,
});
/** both hands holding an open book in front of the chest (Prof reading / philosophy) */
export const book = (ty: number, k = 1): Pose => ({
  rig: (g) => { const y = (lap(g)) + ((g.chin + 0.36 * g.HH) - (lap(g))) * k; return { l: arm(g, "l", g.tcx - 22 * g.u, y, 1.2, 0.2), r: arm(g, "r", g.tcx + 22 * g.u, y, 1.2, 0.2), lf: true, rf: true }; },
  extra: (p, g) => {
    if (!g.handL || !g.handR) return; const u = g.u, cx = (g.handL[0] + g.handR[0]) / 2, y = (g.handL[1] + g.handR[1]) / 2 - 12 * u;
    p.poly([[cx - 34 * u, y - 20 * u], [cx, y - 16 * u], [cx + 34 * u, y - 20 * u], [cx + 34 * u, y + 18 * u], [cx, y + 22 * u], [cx - 34 * u, y + 18 * u]], "#7a2e26", 3 * u);
    p.poly([[cx - 30 * u, y - 18 * u], [cx, y - 14 * u], [cx + 30 * u, y - 18 * u], [cx + 30 * u, y + 15 * u], [cx, y + 19 * u], [cx - 30 * u, y + 15 * u]], "#f4ead2", 1.6 * u);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.stroke([[cx + s * 6 * u, y - 9 * u + i * 7 * u], [cx + s * 25 * u, y - 10 * u + i * 7 * u]], 1.8 * u, "#a8987a");
    p.stroke([[cx, y - 15 * u], [cx, y + 19 * u]], 1.8 * u, "#a8987a");
    p.dot(g.handL[0], g.handL[1], 7.5 * u, INK); p.dot(g.handR[0], g.handR[1], 7.5 * u, INK);
  },
  xk: `book${q(k * 10, 1)}`,
});
/** fingertips together in front of the chest (the professor's "steeple": curious, thinking) */
export const steeple = (k = 1): Pose => ({
  rig: (g) => ({ l: arm(g, "l", g.tcx - 4 * g.u, g.chin + (0.34 - 0.08 * k) * g.HH, 1.2, 0.22), r: arm(g, "r", g.tcx + 4 * g.u, g.chin + (0.34 - 0.08 * k) * g.HH, 1.2, 0.22), lf: true, rf: true }),
  extra: (p, g) => { mitts(p, g); if (g.handL && g.handR) { const u = g.u; p.stroke([[g.handL[0], g.handL[1] - 3 * u], [(g.handL[0] + g.handR[0]) / 2, g.handL[1] - 16 * u], [g.handR[0], g.handR[1] - 3 * u]], 5 * u, INK); } },
  xk: `steeple${q(k * 10, 1)}`,
});
/** tucking a napkin into the collar (both hands at the collar), a white napkin on the chest */
export const napkin = (k: number): Pose => ({
  rig: (g) => ({ l: arm(g, "l", g.tcx - 14 * g.u, g.chin + (0.1 + 0.05 * k) * g.HH, 1.2, 0.2), r: arm(g, "r", g.tcx + 14 * g.u, g.chin + (0.1 + 0.05 * k) * g.HH, 1.2, 0.2), lf: true, rf: true }),
  extra: (p, g) => {
    const u = g.u, cx = g.tcx, y = g.chin + 4 * u;
    p.poly([[cx - 22 * u, y], [cx + 22 * u, y], [cx + 30 * u, y + 0.5 * g.HH], [cx, y + 0.56 * g.HH], [cx - 30 * u, y + 0.5 * g.HH]], "#fbf7ee", 2.6 * u);
    p.stroke([[cx - 8 * u, y + 8 * u], [cx - 14 * u, y + 0.42 * g.HH]], 1.6 * u, "#d8d0c0"); p.stroke([[cx + 8 * u, y + 8 * u], [cx + 14 * u, y + 0.42 * g.HH]], 1.6 * u, "#d8d0c0");
    mitts(p, g);
  },
  xk: `nap${q(k * 10, 1)}`,
});
/** napkin already tucked in + hands resting (kept on for the rest of the dinner) */
export const napkinOn = (base: Pose): Pose => ({
  rig: base.rig,
  extra: (p, g) => { const u = g.u, cx = g.tcx, y = g.chin + 4 * u;
    p.poly([[cx - 22 * u, y], [cx + 22 * u, y], [cx + 30 * u, y + 0.5 * g.HH], [cx, y + 0.56 * g.HH], [cx - 30 * u, y + 0.5 * g.HH]], "#fbf7ee", 2.6 * u);
    p.stroke([[cx - 8 * u, y + 8 * u], [cx - 14 * u, y + 0.42 * g.HH]], 1.6 * u, "#d8d0c0"); p.stroke([[cx + 8 * u, y + 8 * u], [cx + 14 * u, y + 0.42 * g.HH]], 1.6 * u, "#d8d0c0");
    base.extra?.(p, g); },
  xk: "N" + base.xk,
});
export type { ArmSpec };
