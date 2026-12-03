// 2D things drawn ON the character cards (they ride in the mitten hands, below the chin) + arm rigs.
// Every extra ends by drawing the mitten over the held thing, so the hand visibly holds it.
import { INK } from "../cast/toon";
import type { Rig, ArmSpec, Pen } from "../cast/toon";

type P2 = [number, number];
export const mitt = (p: Pen, H?: P2, u = 1) => { if (H) p.dot(H[0], H[1], 7.5 * u, INK); };
export const mitts = (p: Pen, g: Rig) => { mitt(p, g.handL, g.u); mitt(p, g.handR, g.u); };

/** an arm to a target point on the card (design units) */
export const armTo = (side: "l" | "r", hx: number, hy: number, reach = 1.15, front = false) => (g: Rig): ArmSpec => {
  const S = side === "l" ? g.shL : g.shR, s = side === "l" ? -1 : 1;
  let dx = hx - S[0], dy = hy - S[1]; const d = Math.hypot(dx, dy), max = reach * g.HH;
  if (d > max) { dx *= max / d; dy *= max / d; }
  const h: P2 = [S[0] + dx, S[1] + dy], e: P2 = [S[0] + dx * 0.5 + s * 0.16 * g.HH, S[1] + dy * 0.5 + 0.12 * g.HH];
  return side === "l" ? { l: [e, h], lf: front } : { r: [e, h], rf: front };
};
/** both hands in front of the chest, `gap` apart (0 = touching: a clap) */
export const clapRig = (gap: number) => (g: Rig): ArmSpec => {
  const y = g.chin + 0.42 * g.HH, x = g.tcx, d = 4 * g.u + gap * 0.5 * g.HH;
  return { l: [[x - 1.2 * g.Ta, g.shL[1] + 0.4 * g.HH], [x - d, y]], r: [[x + 1.2 * g.Ta, g.shR[1] + 0.4 * g.HH], [x + d, y]], lf: true, rf: true };
};
/** both hands holding something at waist height in front (basket, plate, newspaper) */
export const holdRig = (dy = 0.55, spread = 0.9) => (g: Rig): ArmSpec => {
  const y = g.chin + dy * g.HH;
  return { l: [[g.tcx - 1.3 * g.Ta, g.shL[1] + 0.35 * g.HH], [g.tcx - spread * g.Ta, y]], r: [[g.tcx + 1.3 * g.Ta, g.shR[1] + 0.35 * g.HH], [g.tcx + spread * g.Ta, y]], lf: true, rf: true };
};
/** the screen-right hand up at the ear (phone call) */
export const earRig = (g: Rig): ArmSpec => ({ r: [[g.tcx + 1.55 * g.Ta, g.shR[1] + 0.25 * g.HH], [g.tcx + 0.62 * g.W, g.hc + 0.05 * g.HH]], rf: true });
/** the screen-right hand holding something up in front of the chest (looking at a phone) */
export const lookRig = (g: Rig): ArmSpec => ({ r: [[g.tcx + 1.4 * g.Ta, g.shR[1] + 0.4 * g.HH], [g.tcx + 0.35 * g.Ta, g.chin + 0.3 * g.HH]], rf: true });

const poly = (p: Pen, pts: P2[], fill: string, w: number) => p.poly(pts, fill, w);

/** red kid's jacket hanging from the screen-right hand */
export const jacketR = (col = "#d4472e", dk = "#a8331f") => jacketIn("r", col, dk);
export const jacketIn = (side: "l" | "r", col = "#d4472e", dk = "#a8331f") => (p: Pen, g: Rig) => {
  const H = side === "l" ? g.handL : g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1] + 6 * u, w = 38 * u, h = 70 * u;
  poly(p, [[x - w * 0.7, y], [x - w * 1.25, y + h * 0.25], [x - w * 1.3, y + h * 0.9], [x - w * 0.95, y + h * 0.92], [x - w * 0.8, y + h * 0.35]], col, 3.2 * u);
  poly(p, [[x + w * 0.7, y], [x + w * 1.25, y + h * 0.25], [x + w * 1.3, y + h * 0.9], [x + w * 0.95, y + h * 0.92], [x + w * 0.8, y + h * 0.35]], col, 3.2 * u);
  poly(p, [[x - w * 0.75, y], [x + w * 0.75, y], [x + w * 0.85, y + h], [x - w * 0.85, y + h]], col, 3.4 * u);
  poly(p, [[x - w * 0.5, y - 4 * u], [x + w * 0.5, y - 4 * u], [x + w * 0.35, y + 14 * u], [x - w * 0.35, y + 14 * u]], dk, 2.6 * u);
  p.stroke([[x, y + 12 * u], [x, y + h - 2 * u]], 2.4 * u, INK);
  poly(p, [[x - w * 0.62, y + h * 0.6], [x - w * 0.15, y + h * 0.6], [x - w * 0.15, y + h * 0.8], [x - w * 0.62, y + h * 0.8]], dk, 2 * u);
  poly(p, [[x + w * 0.15, y + h * 0.6], [x + w * 0.62, y + h * 0.6], [x + w * 0.62, y + h * 0.8], [x + w * 0.15, y + h * 0.8]], dk, 2 * u);
  mitts(p, g);
};
/** butter knife in the screen-left hand */
export const knifeL = (p: Pen, g: Rig) => {
  const H = g.handL; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x + 2 * u, y + 2 * u], [x + 30 * u, y + 26 * u], [x + 33 * u, y + 22 * u], [x + 6 * u, y - 3 * u]], "#d8dce2", 2.2 * u);
  poly(p, [[x - 12 * u, y - 12 * u], [x + 2 * u, y + 2 * u], [x + 6 * u, y - 3 * u], [x - 8 * u, y - 16 * u]], "#8a5a34", 2.2 * u);
  mitts(p, g);
};
/** school backpack straps (front view) */
export const straps = (p: Pen, g: Rig) => {
  const u = g.u;
  p.stroke([[g.shL[0] + 10 * u, g.shL[1] - 4 * u], [g.shL[0] + 14 * u, g.torsoBot - 10 * u]], 7 * u, "#2f6eb8");
  p.stroke([[g.shR[0] - 10 * u, g.shR[1] - 4 * u], [g.shR[0] - 14 * u, g.torsoBot - 10 * u]], 7 * u, "#2f6eb8");
};
/** brown paper lunch bag in the screen-right hand */
export const bagR = (p: Pen, g: Rig) => {
  const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x - 14 * u, y - 4 * u], [x + 14 * u, y - 4 * u], [x + 16 * u, y + 36 * u], [x - 16 * u, y + 36 * u]], "#c49a66", 2.8 * u);
  poly(p, [[x - 14 * u, y - 10 * u], [x + 14 * u, y - 10 * u], [x + 14 * u, y - 2 * u], [x - 14 * u, y - 2 * u]], "#b08050", 2.2 * u);
  mitts(p, g);
};
export const bagStraps = (p: Pen, g: Rig) => { straps(p, g); bagR(p, g); };
/** a single odd sock held up in the screen-right hand */
export const sockR = (col = "#2f6eb8") => sockIn("r", col);
export const sockIn = (side: "l" | "r", col = "#2f6eb8") => (p: Pen, g: Rig) => {
  const H = side === "l" ? g.handL : g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x - 6 * u, y], [x + 6 * u, y], [x + 7 * u, y + 26 * u], [x + 20 * u, y + 30 * u], [x + 20 * u, y + 40 * u], [x - 6 * u, y + 40 * u]], col, 2.6 * u);
  poly(p, [[x - 7 * u, y - 4 * u], [x + 7 * u, y - 4 * u], [x + 7 * u, y + 5 * u], [x - 7 * u, y + 5 * u]], "#f4f0e6", 2 * u);
  mitts(p, g);
};
/** the school diary (open, a scribbled signature) held in both hands in front */
export const diary = (p: Pen, g: Rig) => {
  const L = g.handL, R = g.handR; if (!L || !R) return; const u = g.u, y = (L[1] + R[1]) / 2, x0 = L[0] - 4 * u, x1 = R[0] + 4 * u;
  poly(p, [[x0, y - 26 * u], [x1, y - 26 * u], [x1, y + 18 * u], [x0, y + 18 * u]], "#2f6eb8", 3 * u);
  poly(p, [[x0 + 4 * u, y - 22 * u], [x1 - 4 * u, y - 22 * u], [x1 - 4 * u, y + 14 * u], [x0 + 4 * u, y + 14 * u]], "#f8f4ea", 1.6 * u);
  p.stroke([[(x0 + x1) / 2, y - 22 * u], [(x0 + x1) / 2, y + 14 * u]], 1.6 * u, "#9a9a9a");
  p.stroke([[x1 - 34 * u, y + 2 * u], [x1 - 26 * u, y - 8 * u], [x1 - 20 * u, y + 4 * u], [x1 - 12 * u, y - 6 * u]], 2 * u, "#2a3a8a");
  mitts(p, g);
};
/** newspaper opened wide in both hands (papà, reading) */
export const newspaper = (p: Pen, g: Rig) => {
  const L = g.handL, R = g.handR; if (!L || !R) return; const u = g.u, y = (L[1] + R[1]) / 2, x0 = L[0] - 10 * u, x1 = R[0] + 10 * u;
  poly(p, [[x0, y - 34 * u], [x1, y - 34 * u], [x1, y + 40 * u], [x0, y + 40 * u]], "#ece6d6", 3 * u);
  for (let k = 0; k < 6; k++) p.stroke([[x0 + 8 * u, y - 18 * u + k * 9 * u], [(x0 + x1) / 2 - 6 * u, y - 18 * u + k * 9 * u]], 2 * u, "#8a8478");
  poly(p, [[(x0 + x1) / 2 + 6 * u, y - 24 * u], [x1 - 8 * u, y - 24 * u], [x1 - 8 * u, y + 4 * u], [(x0 + x1) / 2 + 6 * u, y + 4 * u]], "#b8b0a0", 1.4 * u);
  mitts(p, g);
};
/** a folded wet cloth held to the forehead of the person in front (screen-left hand) */
export const clothL = (p: Pen, g: Rig) => {
  const H = g.handL; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x - 18 * u, y - 7 * u], [x + 18 * u, y - 7 * u], [x + 18 * u, y + 7 * u], [x - 18 * u, y + 7 * u]], "#bcd8e8", 2.4 * u);
  mitts(p, g);
};
/** a cool cloth folded on the kid's own forehead */
export const foreheadCloth = (p: Pen, g: Rig) => {
  const u = g.u, x = g.tcx, y = g.crown + 0.3 * (g.chin - g.crown);
  poly(p, [[x - 0.32 * g.W, y - 9 * u], [x + 0.32 * g.W, y - 9 * u], [x + 0.3 * g.W, y + 7 * u], [x - 0.3 * g.W, y + 7 * u]], "#bcd8e8", 2.6 * u);
  mitts(p, g);
};
/** a phone at the ear (screen-right hand) */
export const phoneEar = (p: Pen, g: Rig) => {
  const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x - 6 * u, y - 22 * u], [x + 6 * u, y - 22 * u], [x + 6 * u, y + 14 * u], [x - 6 * u, y + 14 * u]], "#2a2a30", 2 * u);
  mitts(p, g);
};
/** a plate of biscuits held in both hands */
export const cookies = (p: Pen, g: Rig) => {
  const L = g.handL, R = g.handR; if (!L || !R) return; const u = g.u, y = (L[1] + R[1]) / 2 - 4 * u, x = (L[0] + R[0]) / 2, w = Math.abs(R[0] - L[0]) / 2 + 8 * u;
  p.ell(x, y, w, 8 * u, "#f4f0e6", 2.6 * u);
  for (const dx of [-0.45, 0, 0.45]) p.ell(x + dx * w, y - 7 * u, 9 * u, 6 * u, "#c8893e", 2 * u);
  p.ell(x, y - 14 * u, 9 * u, 6 * u, "#c8893e", 2 * u);
  mitts(p, g);
};
/** laundry basket carried in both hands at the waist */
export const basket = (p: Pen, g: Rig) => {
  const L = g.handL, R = g.handR; if (!L || !R) return; const u = g.u, y = (L[1] + R[1]) / 2, x0 = L[0] - 6 * u, x1 = R[0] + 6 * u;
  poly(p, [[x0, y - 10 * u], [x1, y - 10 * u], [x1 - 6 * u, y + 34 * u], [x0 + 6 * u, y + 34 * u]], "#c8a068", 3 * u);
  for (let k = 1; k < 4; k++) p.stroke([[x0 + 4 * u, y - 10 * u + k * 11 * u], [x1 - 4 * u, y - 10 * u + k * 11 * u]], 1.6 * u, "#a07a48");
  for (const [dx, c] of [[0.25, "#d8432e"], [0.5, "#2f6eb8"], [0.72, "#f0c030"]] as [number, string][]) p.ell(x0 + (x1 - x0) * dx, y - 12 * u, 10 * u, 6 * u, c, 1.8 * u);
  mitts(p, g);
};
/** a marker pen in the screen-right hand (crossing out the calendar) */
export const markerR = (p: Pen, g: Rig) => {
  const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x - 3 * u, y - 20 * u], [x + 3 * u, y - 20 * u], [x + 3 * u, y + 6 * u], [x - 3 * u, y + 6 * u]], "#c8322a", 1.8 * u);
  mitts(p, g);
};
/** the TREE costume: a brown trunk over the body, a ring of leafy clumps around the face (face stays clear) */
export const treeCostume = (p: Pen, g: Rig) => {
  const u = g.u, x = g.tcx, top = g.chin + 0.05 * g.HH, bot = g.torsoBot + 0.25 * g.HH;
  poly(p, [[x - 0.6 * g.W, top], [x + 0.6 * g.W, top], [x + 0.66 * g.W, bot], [x - 0.66 * g.W, bot]], "#8a5a34", 3.2 * u);
  for (let k = 0; k < 4; k++) p.stroke([[x - 0.4 * g.W + k * 0.27 * g.W, top + 10 * u], [x - 0.38 * g.W + k * 0.27 * g.W, bot - 10 * u]], 1.8 * u, "#6a4224");
  const cy = (g.crown + g.chin) / 2, R = 0.62 * g.W;
  for (let k = 0; k < 11; k++) { const a = -Math.PI * 1.05 + (k / 10) * Math.PI * 1.1; p.ell(x + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 1.0 - 4 * u, 24 * u, 20 * u, k % 2 ? "#5a9a4a" : "#4e8a40", 2.6 * u); }
  for (const s of [-1, 1]) { p.ell(x + s * R * 1.15, cy + 0.15 * R, 22 * u, 18 * u, "#5a9a4a", 2.6 * u); }
  mitts(p, g);
};
/** the school diary closed (both hands) */
export const diaryClosed = (p: Pen, g: Rig) => {
  const L = g.handL, R = g.handR; if (!L || !R) return; const u = g.u, y = (L[1] + R[1]) / 2, x = (L[0] + R[0]) / 2;
  poly(p, [[x - 24 * u, y - 30 * u], [x + 24 * u, y - 30 * u], [x + 24 * u, y + 18 * u], [x - 24 * u, y + 18 * u]], "#2f6eb8", 3 * u);
  poly(p, [[x - 14 * u, y - 20 * u], [x + 14 * u, y - 20 * u], [x + 14 * u, y - 8 * u], [x - 14 * u, y - 8 * u]], "#f8f4ea", 1.6 * u);
  mitts(p, g);
};
/** a phone held up in the screen-right hand, its screen lit */
export const phoneHeld = (p: Pen, g: Rig) => {
  const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1] - 14 * u;
  poly(p, [[x - 12 * u, y - 22 * u], [x + 12 * u, y - 22 * u], [x + 12 * u, y + 22 * u], [x - 12 * u, y + 22 * u]], "#2a2a30", 2 * u);
  poly(p, [[x - 9 * u, y - 18 * u], [x + 9 * u, y - 18 * u], [x + 9 * u, y + 18 * u], [x - 9 * u, y + 18 * u]], "#bfe0f0", 1 * u);
  mitts(p, g);
};
/** a paintbrush in the screen-left hand */
export const brushL = (p: Pen, g: Rig) => {
  const H = g.handL; if (!H) return; const u = g.u, x = H[0], y = H[1];
  p.stroke([[x + 4 * u, y + 10 * u], [x - 6 * u, y - 30 * u]], 3.2 * u, "#b98a5a");
  poly(p, [[x - 9 * u, y - 30 * u], [x - 3 * u, y - 31 * u], [x - 7 * u, y - 42 * u]], "#c8322a", 1.6 * u);
  mitts(p, g);
};

// ---------------- Ep. 2 ----------------
/** a slice of pizza held in a hand, tip up (crust at the hand) */
export const sliceIn = (side: "l" | "r") => (p: Pen, g: Rig) => {
  const H = side === "l" ? g.handL : g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x - 13 * u, y - 2 * u], [x + 13 * u, y - 2 * u], [x + 2 * u, y - 44 * u]], "#e8b860", 2.4 * u);
  poly(p, [[x - 10 * u, y - 6 * u], [x + 10 * u, y - 6 * u], [x + 2 * u, y - 38 * u]], "#d8452c", 1.2 * u);
  for (const [dx, dy] of [[-3, -12], [4, -18], [0, -27]]) p.ell(x + dx * u, y + dy * u, 3.5 * u, 2.5 * u, "#f8ecc0", 0.8 * u);
  p.stroke([[x - 14 * u, y], [x + 14 * u, y]], 6 * u, "#d89a48");
  mitts(p, g);
};
/** an open book held up in both hands (reading out loud / quizzing) */
export const bookOpen = (col = "#8a3a34") => (p: Pen, g: Rig) => {
  const L = g.handL, R = g.handR; if (!L || !R) return; const u = g.u, y = (L[1] + R[1]) / 2 - 16 * u, x = (L[0] + R[0]) / 2, w = Math.max(30 * u, Math.abs(R[0] - L[0]) / 2 + 6 * u);
  poly(p, [[x - w, y - 22 * u], [x + w, y - 22 * u], [x + w, y + 18 * u], [x - w, y + 18 * u]], col, 2.6 * u);
  poly(p, [[x - w + 3 * u, y - 19 * u], [x - 1 * u, y - 16 * u], [x - 1 * u, y + 14 * u], [x - w + 3 * u, y + 15 * u]], "#f6f0e0", 1.4 * u);
  poly(p, [[x + 1 * u, y - 16 * u], [x + w - 3 * u, y - 19 * u], [x + w - 3 * u, y + 15 * u], [x + 1 * u, y + 14 * u]], "#f6f0e0", 1.4 * u);
  for (let k = 0; k < 4; k++) { p.stroke([[x - w + 8 * u, y - 10 * u + k * 7 * u], [x - 6 * u, y - 10 * u + k * 7 * u]], 1.2 * u, "#9a9aa0"); p.stroke([[x + 6 * u, y - 10 * u + k * 7 * u], [x + w - 8 * u, y - 10 * u + k * 7 * u]], 1.2 * u, "#9a9aa0"); }
  mitts(p, g);
};
/** car keys dangling from the screen-right hand */
export const keysR = (p: Pen, g: Rig) => {
  const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1];
  p.ell(x, y + 8 * u, 5 * u, 5 * u, null as unknown as string, 1.6 * u);
  poly(p, [[x - 3 * u, y + 12 * u], [x + 3 * u, y + 12 * u], [x + 3 * u, y + 30 * u], [x - 3 * u, y + 30 * u]], "#c8ccd2", 1.4 * u);
  poly(p, [[x - 7 * u, y + 10 * u], [x - 1 * u, y + 10 * u], [x - 1 * u, y + 22 * u], [x - 7 * u, y + 22 * u]], "#2a2a30", 1.2 * u);
  mitts(p, g);
};
/** a pencil in the screen-right hand (writing / copying) */
export const pencilR = (p: Pen, g: Rig) => {
  const H = g.handR; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x - 2.5 * u, y - 22 * u], [x + 2.5 * u, y - 22 * u], [x + 2.5 * u, y + 8 * u], [x, y + 13 * u], [x - 2.5 * u, y + 8 * u]], "#f0c030", 1.4 * u);
  mitts(p, g);
};
/** a striped party hat on top of the hair (sits ON the head, tilted) */
export const partyHat = (col = "#3e8fd8") => (p: Pen, g: Rig) => {
  const u = g.u, x = g.tcx + 10 * u, y = g.crown + 6 * u;
  poly(p, [[x - 16 * u, y], [x + 16 * u, y], [x + 4 * u, y - 44 * u]], col, 2.4 * u);
  p.stroke([[x - 9 * u, y - 14 * u], [x + 10 * u, y - 12 * u]], 3 * u, "#f4f0e6"); p.stroke([[x - 4 * u, y - 28 * u], [x + 7 * u, y - 27 * u]], 3 * u, "#f4f0e6");
  p.ell(x + 4 * u, y - 46 * u, 5 * u, 5 * u, "#f0c030", 1.4 * u);
  mitts(p, g);
};
/** an exercise book slid along in the screen-left hand */
export const notebookL = (p: Pen, g: Rig) => {
  const H = g.handL; if (!H) return; const u = g.u, x = H[0], y = H[1];
  poly(p, [[x - 4 * u, y - 18 * u], [x + 30 * u, y - 18 * u], [x + 30 * u, y + 6 * u], [x - 4 * u, y + 6 * u]], "#5a86b0", 2 * u);
  mitts(p, g);
};
