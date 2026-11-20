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

// ============================================================ Grid Down hand props (saved to the kit: survival_house/props2d.ts)
const rr = (p: Pen, x0: number, y0: number, x1: number, y1: number, r: number, fill: string, ol: number) => {
  const pts: P2[] = []; const k = 6;
  const cs: [number, number, number][] = [[x1 - r, y0 + r, -90], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180]];
  for (const [cx, cy, a0] of cs) for (let i = 0; i <= k; i++) { const a = ((a0 + (90 * i) / k) * Math.PI) / 180; pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  p.poly(pts, fill, ol); return pts;
};
/** rotate a local drawing about the hand: call draw() with the canvas turned by ang about H */
const turned = (p: Pen, H: P2, ang: number, draw: () => void) => { const c = p.g; c.save(); const [hx, hy] = p.P(H[0], H[1]); c.translate(hx, hy); c.rotate(ang); c.translate(-hx, -hy); draw(); c.restore(); };
/** green camping lantern hanging from its bail handle in hand H (on = warm glowing globe + halo) */
export const lantern = (p: Pen, H: P2 | undefined, u: number, on: boolean) => {
  if (!H) return; const x = H[0], y = H[1] + 14 * u;
  if (on) { p.ell(x, y + 20 * u, 44 * u, 44 * u, "rgba(255,214,130,0.18)", 0); p.ell(x, y + 20 * u, 30 * u, 30 * u, "rgba(255,224,150,0.28)", 0); }
  p.arc(x, y, 12 * u, 12 * u, 180, 360, 2.6 * u, "#2a3424");
  rr(p, x - 13 * u, y, x + 13 * u, y + 7 * u, 3 * u, "#3f5a32", 2.2 * u);
  rr(p, x - 10 * u, y + 7 * u, x + 10 * u, y + 33 * u, 4 * u, on ? "#ffe9a8" : "#d8dccf", 2.2 * u);
  if (on) p.ell(x, y + 20 * u, 4 * u, 6 * u, "#fff8e0", 0);
  for (const dx of [-5, 5]) p.stroke([[x + dx * u, y + 8 * u], [x + dx * u, y + 32 * u]], 1.6 * u, "#2a3424");
  rr(p, x - 14 * u, y + 33 * u, x + 14 * u, y + 43 * u, 4 * u, "#3f5a32", 2.2 * u);
  ball(p, H, u);
};
/** clear leftovers box with a green lid (food inside) held from below in hand H */
export const leftover = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return; const x = H[0], y = H[1] - 10 * u;
  rr(p, x - 22 * u, y - 10 * u, x + 22 * u, y + 8 * u, 4 * u, "#eef4f4", 2.2 * u);
  p.poly([[x - 18 * u, y - 4 * u], [x + 18 * u, y - 4 * u], [x + 16 * u, y + 5 * u], [x - 16 * u, y + 5 * u]], "#e09a4a", 0);
  for (const dx of [-9, 2, 11]) p.dot(x + dx * u, y - 2 * u, 3 * u, "#5aa043");
  rr(p, x - 24 * u, y - 15 * u, x + 24 * u, y - 9 * u, 3 * u, "#4a9a5a", 2.2 * u);
  ball(p, H, u);
};
/** red plastic gas can with a yellow spout, held by the top handle in hand H; ang = shake tilt */
export const gasCan = (p: Pen, H: P2 | undefined, u: number, ang = 0) => {
  if (!H) return;
  turned(p, H, ang, () => {
    const x = H[0], y = H[1];
    rr(p, x - 30 * u, y + 6 * u, x + 26 * u, y + 52 * u, 8 * u, "#d23a2a", 2.6 * u);
    p.stroke([[x - 22 * u, y + 20 * u], [x + 18 * u, y + 20 * u]], 2 * u, "#a82a20"); p.stroke([[x - 22 * u, y + 36 * u], [x + 18 * u, y + 36 * u]], 2 * u, "#a82a20");
    p.poly([[x - 10 * u, y + 6 * u], [x - 10 * u, y - 4 * u], [x + 12 * u, y - 4 * u], [x + 12 * u, y + 6 * u]], "#d23a2a", 2.2 * u);   // handle
    p.poly([[x + 18 * u, y + 8 * u], [x + 24 * u, y - 2 * u], [x + 40 * u, y - 14 * u], [x + 43 * u, y - 10 * u], [x + 28 * u, y + 4 * u], [x + 26 * u, y + 10 * u]], "#e8c040", 2 * u);   // spout
    p.poly([[x - 6 * u, y - 2 * u], [x + 8 * u, y - 2 * u], [x + 8 * u, y + 2 * u], [x - 6 * u, y + 2 * u]], "#f0e8e0", 0);
  });
  ball(p, H, u);
};
/** white RICE sack (wheat drawing) held by its top in hand H; tilt rad, pour = rice stream length (u) from the top corner */
export const riceSack = (p: Pen, H: P2 | undefined, u: number, tilt = 0, pour = 0) => {
  if (!H) return;
  turned(p, H, tilt, () => {
    const x = H[0], y = H[1];
    p.poly([[x - 26 * u, y - 4 * u], [x + 26 * u, y - 4 * u], [x + 30 * u, y + 66 * u], [x - 30 * u, y + 66 * u]], "#f6f2e8", 2.6 * u);
    p.stroke([[x - 26 * u, y + 2 * u], [x + 26 * u, y + 2 * u]], 1.6 * u, "#c9c2b0");
    text(p, "RICE", x, y + 20 * u, 17 * u, "#1a1a1a");
    p.stroke([[x - 12 * u, y + 60 * u], [x + 12 * u, y + 34 * u]], 2.2 * u, "#c8a060");
    for (let i = 0; i < 4; i++) { p.ell(x - 7 * u + i * 5 * u, y + 53 * u - i * 6 * u, 2.6 * u, 4.5 * u, "#d8b070", 0, 0, 360, 0.7); p.ell(x - 2 * u + i * 5 * u, y + 56 * u - i * 6 * u, 2.6 * u, 4.5 * u, "#d8b070", 0, 0, 360, -0.4); }
  });
  if (pour > 0) {   // rice falls straight down (screen space) from the lowered top corner
    const c = Math.cos(tilt), s = Math.sin(tilt), cx = H[0] + (-26 * u) * c - (-4 * u) * s, cy = H[1] + (-26 * u) * s + (-4 * u) * c;
    for (let i = 0; i < 26; i++) { const yy = cy + (i / 26) * pour, jx = ((i * 37) % 7 - 3) * 0.9 * u; p.ell(cx + jx, yy, 1.4 * u, 2.1 * u, "#fbf8f0", 0.5 * u); }
  }
  ball(p, H, u);
};
/** blue DRIED BEANS bag with a clear window of beans, held up by its top in hand H */
export const beansBag = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return; const x = H[0], y = H[1];
  rr(p, x - 24 * u, y - 2 * u, x + 24 * u, y + 60 * u, 5 * u, "#2a52a8", 2.6 * u);
  p.stroke([[x - 24 * u, y + 4 * u], [x + 24 * u, y + 4 * u]], 1.6 * u, "#1c3a80");
  text(p, "DRIED", x, y + 14 * u, 10.5 * u, "#ffffff"); text(p, "BEANS", x, y + 26 * u, 10.5 * u, "#ffffff");
  p.ell(x, y + 45 * u, 17 * u, 11 * u, "#efe8da", 1.8 * u);
  for (let i = 0; i < 11; i++) p.ell(x - 12 * u + ((i * 7) % 24) * u, y + 40 * u + ((i * 5) % 11) * u, 3.4 * u, 2.4 * u, "#a0583a", 0.8 * u, 0, 360, i);
  ball(p, H, u);
};
/** PEANUT BUTTER jar (red lid) gripped in hand H */
export const pbJar = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return; const x = H[0] + 2 * u, y = H[1] - 18 * u;
  rr(p, x - 20 * u, y - 18 * u, x + 20 * u, y + 26 * u, 6 * u, "#c08850", 2.6 * u);
  rr(p, x - 19 * u, y - 9 * u, x + 19 * u, y + 17 * u, 2 * u, "#fbf2dc", 0);
  text(p, "PEANUT", x, y - 1 * u, 7.6 * u, "#5a3218"); text(p, "BUTTER", x, y + 9 * u, 7.6 * u, "#5a3218");
  rr(p, x - 21 * u, y - 27 * u, x + 21 * u, y - 17 * u, 3 * u, "#c8322a", 2.4 * u);
  ball(p, H, u);
};
/** red SOUP can held in hand H (open = lid bent up, can opener cut) */
export const soupCan = (p: Pen, H: P2 | undefined, u: number, open = 0, dx = 4, dy = -16) => {
  if (!H) return; const x = H[0] + dx * u, y = H[1] + dy * u;
  rr(p, x - 16 * u, y - 18 * u, x + 16 * u, y + 20 * u, 3 * u, "#c8322a", 2.4 * u);
  p.poly([[x - 16 * u, y + 4 * u], [x + 16 * u, y + 4 * u], [x + 16 * u, y + 17 * u], [x - 16 * u, y + 17 * u]], "#fbf6ea", 0);
  p.dot(x, y + 11 * u, 4 * u, "#d8402a");
  text(p, "SOUP", x, y - 7 * u, 8.6 * u, "#fbf6ea");
  p.ell(x, y - 18 * u, 16 * u, 4 * u, "#c9cdd1", 2 * u);
  if (open > 0) { const a = -open * 1.2; p.poly([[x - 16 * u, y - 18 * u], [x - 16 * u + 32 * u * Math.cos(a), y - 18 * u + 32 * u * Math.sin(a)], [x - 16 * u + 32 * u * Math.cos(a) + 3 * u * Math.sin(a), y - 18 * u + 32 * u * Math.sin(a) - 4 * u], [x - 16 * u, y - 22 * u]], "#d9dde0", 1.8 * u); p.ell(x, y - 18 * u, 13 * u, 2.6 * u, "#e07a3a", 0); }
  ball(p, H, u);
};
/** silver hand-crank can opener: two black handles down from the hand, cutting head + crank key on top; crank = 0..1 turn */
export const canOpener = (p: Pen, H: P2 | undefined, u: number, crank = 0, ang = 0) => {
  if (!H) return;
  turned(p, H, ang, () => {
    const x = H[0], y = H[1];
    for (const dx of [-4, 4]) { p.stroke([[x + dx * u, y - 14 * u], [x + dx * 1.6 * u, y + 30 * u]], 7 * u, "#121214"); p.stroke([[x + dx * u, y - 14 * u], [x + dx * 1.6 * u, y + 30 * u]], 4.6 * u, "#2a2a2e"); }
    rr(p, x - 11 * u, y - 26 * u, x + 11 * u, y - 12 * u, 3 * u, "#c9cdd1", 2.2 * u);
    p.ell(x, y - 19 * u, 4 * u, 4 * u, "#9aa0a6", 1.4 * u);
    const a = crank * Math.PI * 2, kx = x + 18 * u * Math.cos(a), ky = y - 19 * u + 6 * u * Math.sin(a);
    p.stroke([[x, y - 19 * u], [kx, ky]], 4.4 * u, INK); p.stroke([[x, y - 19 * u], [kx, ky]], 2.6 * u, "#c9cdd1");
    p.ell(kx, ky, 6 * u, 4 * u, "#c9cdd1", 1.8 * u);
  });
  ball(p, H, u);
};
/** one finger held up (ball fist + a finger nub on top), or wagging (ang) */
export const finger = (p: Pen, H: P2 | undefined, u: number, ang = 0) => {
  if (!H) return; const c = Math.cos(ang), s = Math.sin(ang), tip: P2 = [H[0] + 21 * u * s, H[1] - 21 * u * c];
  p.stroke([H, tip], 7.4 * u, INK); ball(p, H, u);
};
/** white plastic BLEACH jug (blue cap) held by its handle in hand H, tilted by tilt rad (spout toward screen-left when tilt < 0) */
export const bleach = (p: Pen, H: P2 | undefined, u: number, tilt = 0) => {
  if (!H) return;
  turned(p, H, tilt, () => {
    const x = H[0], y = H[1];
    rr(p, x - 26 * u, y - 6 * u, x + 18 * u, y + 46 * u, 8 * u, "#f8f8f4", 2.6 * u);
    p.poly([[x - 26 * u, y + 2 * u], [x - 30 * u, y - 10 * u], [x - 22 * u, y - 18 * u], [x - 12 * u, y - 10 * u]], "#f8f8f4", 2.2 * u);   // neck
    rr(p, x - 33 * u, y - 24 * u, x - 21 * u, y - 15 * u, 2 * u, "#2f6fd0", 2 * u);   // cap
    p.arc(x + 4 * u, y + 2 * u, 10 * u, 10 * u, 180, 360, 3 * u, INK);   // handle loop
    text(p, "BLEACH", x - 4 * u, y + 24 * u, 9 * u, "#1f4a9a");
    p.stroke([[x - 20 * u, y + 34 * u], [x + 12 * u, y + 34 * u]], 2 * u, "#9ab8e0");
  });
  ball(p, H, u);
};
/** the bleach spout point (screen) for a jug held in H with that tilt (for the falling drops) */
export const bleachSpout = (H: P2, u: number, tilt: number): P2 => { const c = Math.cos(tilt), s = Math.sin(tilt), lx = -27 * u, ly = -20 * u; return [H[0] + lx * c - ly * s, H[1] + lx * s + ly * c]; };
/** clear gallon jug of water held by its handle in hand H (opening at the top-left) */
export const gallon = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return; const x = H[0] - 22 * u, y = H[1] + 4 * u;
  rr(p, x - 26 * u, y - 10 * u, x + 26 * u, y + 56 * u, 8 * u, "rgba(225,240,248,0.92)", 2.4 * u);
  p.poly([[x - 23 * u, y + 2 * u], [x + 23 * u, y + 2 * u], [x + 23 * u, y + 50 * u], [x - 23 * u, y + 50 * u]], "#9fd0ee", 0);
  p.stroke([[x - 18 * u, y + 6 * u], [x - 18 * u, y + 44 * u]], 3 * u, "rgba(255,255,255,0.8)");
  rr(p, x - 10 * u, y - 18 * u, x + 4 * u, y - 9 * u, 2 * u, "rgba(225,240,248,0.95)", 2 * u);
  p.arc(x + 20 * u, y - 4 * u, 9 * u, 9 * u, 180, 360, 3.4 * u, INK);
  ball(p, H, u);
};
export const gallonMouth = (H: P2, u: number): P2 => [H[0] - 25 * u, H[1] - 14 * u];
/** a few separate drops falling from a to b (k = 0..1 animation phase per drop) */
export const drops = (p: Pen, a: P2, b: P2, u: number, phases: number[], col = "#cfe6f4") => { for (const k of phases) { if (k < 0 || k > 1) continue; const x = a[0] + (b[0] - a[0]) * k, y = a[1] + (b[1] - a[1]) * k; p.ell(x, y, 3.2 * u, 4.4 * u, col, 1.6 * u); } };
/** the white toilet TANK LID held level with both hands gripping its outside left / right edges */
export const tankLid = (p: Pen, g: Rig) => {
  const u = g.u; if (!g.handL || !g.handR) return; const y = (g.handL[1] + g.handR[1]) / 2, x0 = g.handL[0] + 3 * u, x1 = g.handR[0] - 3 * u;
  p.poly([[x0 + 4 * u, y - 16 * u], [x1 - 4 * u, y - 16 * u], [x1, y + 8 * u], [x0, y + 8 * u]], "#eef0ee", 2.6 * u); rr(p, x0, y + 4 * u, x1, y + 16 * u, 4 * u, "#fbfbf9", 2.6 * u); p.stroke([[x0 + 10 * u, y - 10 * u], [x1 - 10 * u, y - 10 * u]], 2 * u, "#ffffff");
  ball(p, g.handL, u); ball(p, g.handR, u);
};
/** hands gripping the backpack shoulder straps at the chest (yank tight) */
export const strapsRig = (yank: number) => (g: Rig): ArmSpec => ({
  l: [[g.tcx - 1.25 * g.Ta, g.chin + 0.42 * g.HH], [g.tcx - 0.64 * g.Ta, g.chin + (0.22 + 0.18 * yank) * g.HH]],
  r: [[g.tcx + 1.25 * g.Ta, g.chin + 0.42 * g.HH], [g.tcx + 0.64 * g.Ta, g.chin + (0.22 + 0.18 * yank) * g.HH]], lf: true, rf: true,
});
/** hands on hips (proud) */
export const hips = (g: Rig): ArmSpec => ({
  l: [[g.tcx - 1.55 * g.Ta, g.chin + 0.42 * g.HH], [g.tcx - 1.0 * g.Ta, g.torsoBot - 0.12 * g.HH]],
  r: [[g.tcx + 1.55 * g.Ta, g.chin + 0.42 * g.HH], [g.tcx + 1.0 * g.Ta, g.torsoBot - 0.12 * g.HH]], lf: false, rf: false,
});
/** white cereal bowl held level in hand H (fill 0..1 = rice heap) */
export const bowl = (p: Pen, H: P2 | undefined, u: number, fill = 0) => {
  if (!H) return; const x = H[0], y = H[1] - 6 * u;
  if (fill > 0.02) p.ell(x, y - 2 * u, 20 * u, (3 + 9 * fill) * u, "#fbf8f0", 1.6 * u, 180, 360);
  p.poly([[x - 24 * u, y - 2 * u], [x + 24 * u, y - 2 * u], [x + 16 * u, y + 14 * u], [x - 16 * u, y + 14 * u]], "#f4f1ea", 2.4 * u);
  p.stroke([[x - 20 * u, y + 3 * u], [x + 20 * u, y + 3 * u]], 1.6 * u, "#5aa0d0");
  ball(p, H, u);
};

// ============================================================ Power Outage hand props (saved to the kit: survival_house/props2d.ts)
/** black flashlight gripped mid-barrel in hand H, pointing along ang (0 = screen right); on = lit lens + a SOFT beam
 *  (low-alpha cone, never a glare blob) */
export const flashlight = (p: Pen, H: P2 | undefined, u: number, on: boolean, ang = 0, beam = 1) => {
  if (!H) return;
  turned(p, H, ang, () => {
    const x = H[0], y = H[1];
    if (on && beam > 0) { p.poly([[x + 24 * u, y - 7 * u], [x + 24 * u + 120 * u * beam, y - 40 * u * beam], [x + 24 * u + 120 * u * beam, y + 40 * u * beam], [x + 24 * u, y + 7 * u]], "rgba(255,236,170,0.16)", 0);
      p.poly([[x + 24 * u, y - 6 * u], [x + 24 * u + 70 * u * beam, y - 20 * u * beam], [x + 24 * u + 70 * u * beam, y + 20 * u * beam], [x + 24 * u, y + 6 * u]], "rgba(255,240,190,0.18)", 0); }
    rr(p, x - 26 * u, y - 5 * u, x + 14 * u, y + 5 * u, 3 * u, "#232327", 2.2 * u);
    p.poly([[x + 12 * u, y - 6 * u], [x + 22 * u, y - 9 * u], [x + 22 * u, y + 9 * u], [x + 12 * u, y + 6 * u]], "#2c2c31", 2.2 * u);
    p.ell(x + 23 * u, y, 2.6 * u, 8.6 * u, on ? "#fff3c4" : "#c8ccd2", 1.8 * u);
    p.stroke([[x - 20 * u, y - 2 * u], [x + 6 * u, y - 2 * u]], 1.4 * u, "#55555c");
  });
  ball(p, H, u);
};
/** a white two-prong plug gripped in hand H with its black cord hanging down out of the frame side (dir = -1/1) */
export const plug = (p: Pen, H: P2 | undefined, u: number, dir = 1, col = "#f4f2ec") => {
  if (!H) return; const x = H[0], y = H[1];
  p.stroke([[x, y + 6 * u], [x + dir * 8 * u, y + 30 * u], [x + dir * 4 * u, y + 60 * u]], 3 * u, "#1e1e22");
  rr(p, x - 9 * u, y - 16 * u, x + 9 * u, y + 6 * u, 3 * u, col, 2.2 * u);
  for (const dx of [-4, 4]) p.stroke([[x + dx * u, y - 16 * u], [x + dx * u, y - 25 * u]], 2.6 * u, "#c9cdd1");
  ball(p, H, u);
};
/** a black phone held in hand H, back to the camera (screen faces him): dark back + small camera dot */
export const phoneBack = (p: Pen, H: P2 | undefined, u: number, ang = 0) => {
  if (!H) return;
  turned(p, H, ang, () => { const x = H[0], y = H[1] - 18 * u; rr(p, x - 12 * u, y - 22 * u, x + 12 * u, y + 22 * u, 5 * u, "#1e1f24", 2.4 * u); p.dot(x - 5 * u, y - 15 * u, 2.4 * u, "#4a4c55"); });
  ball(p, H, u);
};
/** clear water bottle with a blue cap + label, held round its middle in hand H */
export const waterBottle = (p: Pen, H: P2 | undefined, u: number) => {
  if (!H) return; const x = H[0], y = H[1];
  rr(p, x - 9 * u, y - 30 * u, x + 9 * u, y + 22 * u, 5 * u, "rgba(205,232,246,0.95)", 2.2 * u);
  p.poly([[x - 9 * u, y - 4 * u], [x + 9 * u, y - 4 * u], [x + 9 * u, y + 8 * u], [x - 9 * u, y + 8 * u]], "#3f8fd0", 0);
  p.poly([[x - 5 * u, y - 30 * u], [x - 4 * u, y - 37 * u], [x + 4 * u, y - 37 * u], [x + 5 * u, y - 30 * u]], "rgba(205,232,246,0.95)", 1.8 * u);
  rr(p, x - 5 * u, y - 44 * u, x + 5 * u, y - 37 * u, 1.5 * u, "#2f6fd0", 1.8 * u);
  p.stroke([[x - 5 * u, y - 24 * u], [x - 5 * u, y - 10 * u]], 2 * u, "rgba(255,255,255,0.85)");
  ball(p, H, u);
};
/** pointing hand (ball fist + a finger nub) aimed along ang (0 = screen right) */
export const point = (p: Pen, H: P2 | undefined, u: number, ang = 0) => { if (!H) return; p.stroke([H, [H[0] + 20 * u * Math.cos(ang), H[1] + 20 * u * Math.sin(ang)]], 7.4 * u, INK); ball(p, H, u); };
