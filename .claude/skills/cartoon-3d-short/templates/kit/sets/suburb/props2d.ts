// Hand-held props drawn ON the character cards (so hands always grip them): stamp + paper, mallet, clipboard + pen,
// lanyard + ID badge, hammer, tool belt, DENIED stamp, envelope stack, tiny check, cardboard box with a lamp, belt
// buckle. Each takes the pen + rig (hand positions in design units, y down). Saved to the kit (sets/suburb/props2d.ts).
import type { Pen, Rig, ArmSpec } from "../../cast/toon";
import { INK } from "../../cast/toon";
type P2 = [number, number];

/** an arm reaching to a point given in head-heights from the shoulder (dx +out to that side, dy +down) */
export const reach = (side: "l" | "r", dx: number, dy: number, front = true, bend = 1) => (g: Rig): { l?: [P2, P2]; r?: [P2, P2] } & ArmSpec => {
  const S = side === "l" ? g.shL : g.shR, s = side === "l" ? -1 : 1;
  const h: P2 = [S[0] + s * dx * g.HH, S[1] + dy * g.HH];
  const e: P2 = [(S[0] + h[0]) / 2 + s * 0.14 * g.HH * bend, (S[1] + h[1]) / 2 + 0.1 * g.HH * bend];
  return side === "l" ? { l: [e, h], lf: front } : { r: [e, h], rf: front };
};
export const both = (a: (g: Rig) => ArmSpec, b: (g: Rig) => ArmSpec) => (g: Rig): ArmSpec => ({ ...a(g), ...b(g) });
/** arms crossed over the chest */
export const crossed = (g: Rig): ArmSpec => ({
  l: [[g.tcx - 1.25 * g.Ta, g.chin + 0.45 * g.HH], [g.tcx + 0.55 * g.Ta, g.chin + 0.3 * g.HH]],
  r: [[g.tcx + 1.25 * g.Ta, g.chin + 0.5 * g.HH], [g.tcx - 0.55 * g.Ta, g.chin + 0.36 * g.HH]], lf: true, rf: true,
});
const ball = (p: Pen, H: P2 | undefined, u: number) => { if (H) p.dot(H[0], H[1], 7.5 * u, INK); };
const text = (p: Pen, s: string, x: number, y: number, px: number, col: string, rot = 0) => {
  const c = p.g; c.save(); c.translate(x, y); c.rotate(rot); c.font = `900 ${px}px Arial Black, Arial, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, 0, 0); c.restore();
};
const rect = (p: Pen, x: number, y: number, w: number, h: number, fill: string, ol: number, rot = 0) => {
  const c = Math.cos(rot), s = Math.sin(rot), pts: P2[] = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c] as P2);
  p.poly(pts, fill, ol); return pts;
};

/** blue lanyard round the neck with a white ID badge on the chest (clerk, every shot) */
export const lanyard = (p: Pen, g: Rig) => {
  const u = g.u, y0 = g.chin + 0.02 * g.HH, by = g.chin + 0.5 * g.HH, bx = g.tcx + 0.05 * g.Ta;
  p.stroke([[g.tcx - 0.35 * g.Ta, y0], [bx - 3 * u, by - 9 * u]], 3.2 * u, "#2f6fd0"); p.stroke([[g.tcx + 0.35 * g.Ta, y0], [bx + 3 * u, by - 9 * u]], 3.2 * u, "#2f6fd0");
  rect(p, bx, by, 18 * u, 23 * u, "#ffffff", 2 * u); p.poly([[bx - 6 * u, by - 7 * u], [bx + 6 * u, by - 7 * u], [bx + 6 * u, by + 1 * u], [bx - 6 * u, by + 1 * u]], "#9fb6d6", 0);
  p.stroke([[bx - 6 * u, by + 5 * u], [bx + 6 * u, by + 5 * u]], 1.6 * u, "#555");
};
/** brown clipboard with a white sheet and a silver clip, held in hand H (board below / beside the hand) */
export const clipboard = (p: Pen, H: P2 | undefined, u: number, tilt = -0.15) => {
  if (!H) return; const x = H[0] + 4 * u, y = H[1] + 26 * u;
  rect(p, x, y, 46 * u, 62 * u, "#9a6a3a", 2.6 * u, tilt); rect(p, x + 1 * u, y + 4 * u, 38 * u, 50 * u, "#fbfaf4", 0, tilt);
  for (let i = 0; i < 4; i++) { const yy = y - 10 * u + i * 9 * u; p.stroke([[x - 13 * u + yy * 0 - Math.sin(tilt) * (yy - y), yy], [x + 13 * u - Math.sin(tilt) * (yy - y), yy + tilt * 26 * u]], 1.6 * u, "#8a8f98"); }
  rect(p, x - Math.sin(tilt) * -27 * u, y - 27 * u, 18 * u, 7 * u, "#c9ced6", 1.8 * u, tilt);
  ball(p, H, u);
};
/** a pen in hand H, tip toward the clipboard */
export const pen = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; p.stroke([[H[0] - 14 * u, H[1] + 10 * u], [H[0] + 6 * u, H[1] - 6 * u]], 4 * u, "#1c3a8a"); ball(p, H, u); };
/** rubber stamp in hand H (wooden knob up, red pad down); big = the clerk's huge DENIED stamp */
export const stamp = (p: Pen, H: P2 | undefined, u: number, big = false) => {
  if (!H) return; const k = big ? 1.9 : 1, x = H[0], y = H[1];
  p.ell(x, y - 10 * u * k, 10 * u * k, 8 * u * k, "#a8743e", 2.4 * u);                       // knob
  rect(p, x, y + 4 * u * k, 9 * u * k, 16 * u * k, "#8a5a2c", 2.2 * u);                       // handle
  rect(p, x, y + 15 * u * k, 30 * u * k, 9 * u * k, "#5a3a20", 2.4 * u);                      // block
  rect(p, x, y + 21 * u * k, 28 * u * k, 4 * u * k, "#d0241c", 1.8 * u);                      // red rubber
  ball(p, H, u);
};
/** the mortgage paper held by its top corner in hand H (stamped = big red PAID) */
export const mortgagePaper = (p: Pen, H: P2 | undefined, u: number, stamped: boolean) => {
  if (!H) return; const x = H[0] + 30 * u, y = H[1] + 12 * u;
  rect(p, x, y, 66 * u, 50 * u, "#fbfaf2", 2.4 * u, 0.06);
  text(p, "MORTGAGE", x, y - 13 * u, 11 * u, "#1d2a44", 0.06);
  for (let i = 0; i < 2; i++) p.stroke([[x - 24 * u, y - 1 * u + i * 7 * u], [x + 22 * u, y + 2 * u + i * 7 * u]], 1.6 * u, "#9aa0aa");
  if (stamped) { p.g.save(); p.g.strokeStyle = "#d0241c"; p.g.lineWidth = 3 * u; p.g.translate(x + 2 * u, y + 10 * u); p.g.rotate(-0.18); p.g.strokeRect(-24 * u, -11 * u, 48 * u, 22 * u); p.g.restore();
    text(p, "PAID", x + 2 * u, y + 10 * u, 17 * u, "#d0241c", -0.18); }
  ball(p, H, u);
};
/** wooden mallet (handle down from the hand, head on top) */
export const mallet = (p: Pen, H: P2 | undefined, u: number, ang = 0) => {
  if (!H) return; const c = Math.cos(ang), s = Math.sin(ang), at = (a: number, b: number): P2 => [H[0] + a * c - b * s, H[1] + a * s + b * c];
  p.stroke([at(0, 14 * u), at(0, -40 * u)], 6 * u, INK); p.stroke([at(0, 14 * u), at(0, -40 * u)], 3.6 * u, "#b8844e");
  const hc = at(0, -48 * u); rect(p, hc[0], hc[1], 34 * u, 18 * u, "#7a5a3a", 2.6 * u, ang);
  ball(p, H, u);
};
/** claw hammer: wood handle, steel head */
export const hammer = (p: Pen, H: P2 | undefined, u: number, ang = 0) => {
  if (!H) return; const c = Math.cos(ang), s = Math.sin(ang), at = (a: number, b: number): P2 => [H[0] + a * c - b * s, H[1] + a * s + b * c];
  p.stroke([at(0, 12 * u), at(0, -38 * u)], 6.4 * u, INK); p.stroke([at(0, 12 * u), at(0, -38 * u)], 4 * u, "#c08a4c");
  const a = at(-12 * u, -42 * u), b = at(14 * u, -42 * u); p.stroke([a, b], 11 * u, INK); p.stroke([a, b], 8 * u, "#8e959e");
  ball(p, H, u);
};
/** brown leather tool belt with pouches at the hips */
export const toolBelt = (p: Pen, g: Rig) => {
  const u = g.u, y = g.torsoBot - 0.04 * g.HH;
  p.band([[g.tcx - 1.05 * g.Ta, y], [g.tcx + 1.05 * g.Ta, y]], "#7a4e2a", 6 * u, 2 * u);
  for (const s of [-1, 1]) { const x = g.tcx + s * 0.8 * g.Ta; rect(p, x, y + 13 * u, 22 * u, 22 * u, "#8f5e34", 2.2 * u); p.stroke([[x - 7 * u, y + 6 * u], [x + 7 * u, y + 6 * u]], 1.6 * u, "#5a3a1e");
    p.stroke([[x + s * 4 * u, y + 2 * u], [x + s * 4 * u, y - 10 * u]], 3 * u, "#8e959e"); }
  rect(p, g.tcx, y, 10 * u, 8 * u, "#c9ced6", 1.6 * u);
};
/** stack of white bill envelopes in hand H */
export const envelopes = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return; const x = H[0] + 12 * u, y = H[1] - 4 * u;
  for (let i = 2; i >= 0; i--) { const pts = rect(p, x + i * 2 * u, y - i * 4 * u, 44 * u, 26 * u, i === 0 ? "#fbfaf4" : "#efe9da", 2 * u, -0.1); p.stroke([pts[0], [x + i * 2 * u, y - i * 4 * u + 2 * u], pts[1]], 1.4 * u, "#b9b2a2"); }
  ball(p, H, u);
};
/** a TINY paper check pinched in hand H */
export const tinyCheck = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return; const x = H[0] + 8 * u, y = H[1] - 8 * u;
  rect(p, x, y, 22 * u, 10 * u, "#d9f0d6", 1.6 * u, -0.08); p.stroke([[x - 7 * u, y + 1 * u], [x + 6 * u, y]], 1 * u, "#5a8a5a"); text(p, "$", x - 6 * u, y - 1 * u, 6 * u, "#2e6a2e");
  ball(p, H, u);
};
/** cardboard box held in front at the waist with both hands, a lamp sticking out the top */
export const box = (p: Pen, g: Rig) => {
  const u = g.u, x = g.tcx, y = g.torsoBot - 0.05 * g.HH, w = 2.6 * g.Ta, h = 0.62 * g.HH;
  // lamp: shade + neck poking out
  p.stroke([[x + 0.3 * w, y - h / 2], [x + 0.36 * w, y - h / 2 - 0.42 * g.HH]], 4 * u, INK); p.stroke([[x + 0.3 * w, y - h / 2], [x + 0.36 * w, y - h / 2 - 0.42 * g.HH]], 2.4 * u, "#c9a24a");
  const lx = x + 0.37 * w, ly = y - h / 2 - 0.5 * g.HH; p.poly([[lx - 16 * u, ly + 12 * u], [lx + 16 * u, ly + 12 * u], [lx + 9 * u, ly - 10 * u], [lx - 9 * u, ly - 10 * u]], "#f2e2b8", 2.4 * u);
  p.poly([[x - 0.3 * w, y - h / 2 - 8 * u], [x - 0.05 * w, y - h / 2 - 14 * u], [x - 0.02 * w, y - h / 2 + 2 * u], [x - 0.28 * w, y - h / 2 + 2 * u]], "#5a8ad0", 2 * u);   // a book
  rect(p, x, y, w, h, "#c89a5e", 3 * u); p.stroke([[x - w / 2 + 6 * u, y - h / 2 + 10 * u], [x + w / 2 - 6 * u, y - h / 2 + 10 * u]], 1.8 * u, "#a87a42");
  p.poly([[x - w / 2, y - h / 2], [x - w / 2 - 10 * u, y - h / 2 - 16 * u], [x - w / 4, y - h / 2 - 14 * u], [x - w / 4 + 6 * u, y - h / 2]], "#d4a86c", 2.2 * u);   // open flaps
  p.poly([[x + w / 2, y - h / 2], [x + w / 2 + 10 * u, y - h / 2 - 16 * u], [x + w / 4, y - h / 2 - 14 * u], [x + w / 4 - 6 * u, y - h / 2]], "#d4a86c", 2.2 * u);
  rect(p, x, y + 2 * u, 0.6 * w, 7 * u, "#e9d6a8", 0);   // tape
  ball(p, g.handL, u); ball(p, g.handR, u);
};
export const boxArms = (g: Rig): ArmSpec => ({
  l: [[g.tcx - 1.3 * g.Ta, g.chin + 0.5 * g.HH], [g.tcx - 1.3 * g.Ta, g.torsoBot - 0.02 * g.HH]],
  r: [[g.tcx + 1.3 * g.Ta, g.chin + 0.5 * g.HH], [g.tcx + 1.3 * g.Ta, g.torsoBot - 0.02 * g.HH]], lf: true, rf: true,
});
/** big silver belt buckle (oil man) */
export const buckle = (p: Pen, g: Rig) => { const u = g.u, y = g.torsoBot - 0.03 * g.HH; p.band([[g.tcx - 1.0 * g.Ta, y], [g.tcx + 1.0 * g.Ta, y]], "#4a2e1a", 5 * u, 1.6 * u); p.ell(g.tcx, y, 13 * u, 9 * u, "#d6dbe2", 2.2 * u); p.ell(g.tcx, y, 6 * u, 3.5 * u, "#a9b0ba", 0); };
export const fistsDraw = (p: Pen, g: Rig) => { ball(p, g.handL, g.u); ball(p, g.handR, g.u); };
/** thumbs up: a ball fist with a little thumb nub on top */
export const thumbUp = (p: Pen, H: P2 | undefined, u: number) => { if (!H) return; p.ell(H[0] + 1 * u, H[1] - 9 * u, 3.6 * u, 6 * u, INK, 0); ball(p, H, u); };
