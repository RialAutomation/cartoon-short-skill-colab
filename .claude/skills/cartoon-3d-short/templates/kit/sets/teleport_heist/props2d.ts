// Props drawn ON the character cards, in the cast's mitten / ball hand (bold ink outline like the cast).
import type { Pen, Rig } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import { INK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
type P2 = [number, number];
/** LEVER-ACTION RIFLE held in both hands: rear hand at the grip (lever), front hand under the fore-end. The barrel runs past
 *  the front hand; the stock runs back past the rear hand. Always drawn BELOW the chin by the pose that holds it. */
export const rifle = (p: Pen, rear: P2 | undefined, front: P2 | undefined, g: Rig, lev = 0) => { if (!rear || !front) return; const u = g.HH / 100;
  const dx = front[0] - rear[0], dy = front[1] - rear[1], L = Math.hypot(dx, dy) || 1, c = dx / L, s = dy / L;
  // RIGHT SIDE UP: the +b side (lever loop / trigger guard, magazine tube) always points DOWN on screen, whichever way the barrel points
  const fl = c >= 0 ? 1 : -1;
  const P = (a: number, b: number): P2 => [rear[0] + a * c - b * fl * s, rear[1] + a * s + b * fl * c];
  const wood = "#9a5a2e", woodL = "#c07a42", steel = "#3e3834";
  // stock (behind the rear hand), wrist, receiver, lever loop, barrel + magazine tube, fore-end, front sight
  p.poly([P(-64 * u, -8 * u), P(-26 * u, -9 * u), P(-6 * u, -6 * u), P(-6 * u, 8 * u), P(-30 * u, 12 * u), P(-64 * u, 22 * u), P(-72 * u, 16 * u), P(-72 * u, -4 * u)], wood, 2.6 * u);
  p.stroke([P(-62 * u, 2 * u), P(-32 * u, 0)], 2.4 * u, woodL);
  p.poly([P(-8 * u, -10 * u), P(34 * u, -10 * u), P(36 * u, 6 * u), P(-8 * u, 8 * u)], steel, 2.4 * u);
  p.stroke([P(2 * u, -4 * u), P(26 * u, -4 * u)], 1.6 * u, "#6a6a72");
  { const d = lev * 14 * u; const lp = [P(4 * u, 8 * u), P(4 * u - d * 0.4, 22 * u + d), P(22 * u - d * 0.6, 24 * u + d), P(30 * u, 14 * u + d * 0.6), P(28 * u, 7 * u)]; p.line(lp, INK, 3.4 * u); p.line(lp, steel, 2 * u); }
  p.stroke([P(34 * u, -6 * u), P(L + 70 * u, -6 * u)], 7.5 * u, INK); p.stroke([P(34 * u, -6 * u), P(L + 70 * u, -6 * u)], 4.6 * u, steel);
  p.stroke([P(34 * u, 2 * u), P(L + 52 * u, 2 * u)], 6.5 * u, INK); p.stroke([P(34 * u, 2 * u), P(L + 52 * u, 2 * u)], 3.8 * u, "#4e4640");
  p.poly([P(L - 40 * u, -3 * u), P(L + 40 * u, -3 * u), P(L + 42 * u, 9 * u), P(L - 40 * u, 9 * u)], wood, 2.2 * u);
  p.poly([P(L + 62 * u, -8 * u), P(L + 66 * u, -15 * u), P(L + 69 * u, -8 * u)], steel, 1.4 * u);
  p.dot(...P(L + 56 * u, 2 * u), 2.4 * u, "#5a5a62"); };
/** a burlap sack of gold held by its gathered neck: a fat round bottom, rope tie, gold glinting at the open top */
export const sack = (p: Pen, H: P2 | undefined, g: Rig, k = 1) => { if (!H) return; const u = g.HH / 100 * k, x = H[0], y = H[1] + 6 * u;
  const body: P2[] = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * 2 * i / 24; const r = 34 * u * (1 + 0.05 * Math.sin(a * 5)); body.push([x + Math.cos(a) * r, y + 44 * u + Math.sin(a) * r * 0.92]); }
  p.poly([[x - 9 * u, y + 2 * u], [x + 9 * u, y + 2 * u], [x + 20 * u, y + 18 * u], [x - 20 * u, y + 18 * u]], "#c8a272", 2.2 * u);
  p.poly(body, "#b08a5a", 2.6 * u);
  p.ell(x - 12 * u, y + 34 * u, 9 * u, 14 * u, "rgba(255,240,210,0.35)", 0);
  p.ell(x + 10 * u, y + 56 * u, 22 * u, 14 * u, "rgba(90,60,30,0.28)", 0);
  p.stroke([[x - 10 * u, y + 4 * u], [x + 10 * u, y + 4 * u]], 3.4 * u, "#6a4a22");
  p.poly([[x - 9 * u, y + 2 * u], [x - 14 * u, y - 8 * u], [x - 4 * u, y - 4 * u], [x, y - 10 * u], [x + 5 * u, y - 4 * u], [x + 14 * u, y - 8 * u], [x + 9 * u, y + 2 * u]], "#c8a272", 2 * u);
  p.ell(x, y - 4 * u, 8 * u, 3 * u, "#f2c050", 1.2 * u); p.dot(x - 3 * u, y - 5 * u, 1.8 * u, "#fff4c8"); };
/** a gold bar waved in the hand */
export const goldBar = (p: Pen, H: P2 | undefined, g: Rig, ang = 0) => { if (!H) return; const u = g.HH / 100, c = Math.cos(ang), s = Math.sin(ang); const P = (a: number, b: number): P2 => [H[0] + a * c - b * s, H[1] + a * s + b * c];
  p.poly([P(-30 * u, 8 * u), P(30 * u, 8 * u), P(24 * u, -10 * u), P(-24 * u, -10 * u)], "#f4c440", 2.6 * u); p.poly([P(-24 * u, -10 * u), P(24 * u, -10 * u), P(18 * u, -16 * u), P(-18 * u, -16 * u)], "#ffe080", 1.8 * u);
  p.stroke([P(-16 * u, -1 * u), P(10 * u, -1 * u)], 2.4 * u, "rgba(255,250,220,0.8)"); };

/** a tin coffee cup held in the hand */
export const cup = (p: Pen, H: P2 | undefined, g: Rig) => { if (!H) return; const u = g.HH / 100, x = H[0] + 6 * u, y = H[1] - 10 * u;
  p.poly([[x - 12 * u, y - 14 * u], [x + 12 * u, y - 14 * u], [x + 10 * u, y + 14 * u], [x - 10 * u, y + 14 * u]], "#7a8a9a", 2.4 * u); p.ell(x, y - 14 * u, 12 * u, 3.5 * u, "#3a2414", 1.6 * u);
  p.arc(x + 14 * u, y, 6 * u, 8 * u, -90, 90, 3 * u, "#5a6a7a"); };
/** a pencil in the hand */
export const pencil = (p: Pen, H: P2 | undefined, g: Rig) => { if (!H) return; const u = g.HH / 100; p.stroke([[H[0] - 4 * u, H[1] + 10 * u], [H[0] + 10 * u, H[1] - 26 * u]], 6 * u, INK); p.stroke([[H[0] - 4 * u, H[1] + 10 * u], [H[0] + 10 * u, H[1] - 26 * u]], 3.6 * u, "#e8b830"); };
/** a WANTED flyer held flat in the hand (being flicked through) */
export const flyer = (p: Pen, H: P2 | undefined, g: Rig) => { if (!H) return; const u = g.HH / 100; p.poly([[H[0] - 18 * u, H[1] - 30 * u], [H[0] + 18 * u, H[1] - 30 * u], [H[0] + 18 * u, H[1] + 16 * u], [H[0] - 18 * u, H[1] + 16 * u]], "#ecd8aa", 2 * u); p.stroke([[H[0] - 12 * u, H[1] - 22 * u], [H[0] + 12 * u, H[1] - 22 * u]], 3 * u, "#3a1c0c"); };
/** Teleport Heist: a banded CASH BUNDLE in the hand (green bills, yellow paper band), tilted by ang */
export const cash = (p: Pen, H: P2 | undefined, g: Rig, ang = 0) => { if (!H) return; const u = g.HH / 100, c = Math.cos(ang), s = Math.sin(ang); const P = (a: number, b: number): P2 => [H[0] + a * c - b * s, H[1] + a * s + b * c];
  p.poly([P(-26 * u, -2 * u), P(26 * u, -2 * u), P(26 * u, 10 * u), P(-26 * u, 10 * u)], "#b8c8a0", 2.4 * u); p.poly([P(-26 * u, -10 * u), P(26 * u, -10 * u), P(26 * u, -2 * u), P(-26 * u, -2 * u)], "#d6e0c2", 2.4 * u);
  p.poly([P(-6 * u, -10 * u), P(6 * u, -10 * u), P(6 * u, 10 * u), P(-6 * u, 10 * u)], "#e8c860", 1.6 * u); };
/** Teleport Heist: a loose bill held up between the fingers (snatched out of the air) */
export const bill = (p: Pen, H: P2 | undefined, g: Rig, ang = 0) => { if (!H) return; const u = g.HH / 100, c = Math.cos(ang), s = Math.sin(ang); const P = (a: number, b: number): P2 => [H[0] + a * c - b * s, H[1] + a * s + b * c];
  p.poly([P(-22 * u, -18 * u), P(22 * u, -14 * u), P(22 * u, 0), P(-22 * u, -4 * u)], "#cfd8bc", 2 * u); p.ell(H[0], H[1] - 9 * u, 5 * u, 4 * u, "#a8b890", 1.2 * u); };
/** Teleport Heist: bills STUCK on him after the crash (hair, shoulder, chest); k 0..1 how many are still on */
export const stuckBills = (p: Pen, g: Rig, k = 1) => { const u = g.HH / 100; const spots: [number, number, number][] = [[-0.25, g.crown + 0.12 * g.HH, -0.4], [0.32, g.crown + 0.2 * g.HH, 0.5], [0.42, g.chin + 0.25 * g.HH, -0.2], [-0.2, g.chin + 0.5 * g.HH, 0.3]];
  spots.slice(0, Math.round(4 * k)).forEach(([dx, y, a]) => { const x = g.tcx + dx * g.HH; const c = Math.cos(a), s = Math.sin(a); const P = (aa: number, bb: number): P2 => [x + aa * c - bb * s, y + aa * s + bb * c];
    p.poly([P(-18 * u, -7 * u), P(18 * u, -7 * u), P(18 * u, 7 * u), P(-18 * u, 7 * u)], "#cfd8bc", 1.8 * u); p.ell(x, y, 4 * u, 3.5 * u, "#a8b890", 1 * u); }); };
/** Teleport Heist: the TELEPORTER in the hand (scuffed grey box, tape, wires, big round button; lit = gold glow) */
export const gadget = (p: Pen, H: P2 | undefined, g: Rig, lit = 0) => { if (!H) return; const u = g.HH / 100, x = H[0], y = H[1] - 4 * u;
  p.poly([[x - 22 * u, y - 13 * u], [x + 22 * u, y - 13 * u], [x + 22 * u, y + 13 * u], [x - 22 * u, y + 13 * u]], "#a8a296", 2.4 * u);
  p.poly([[x - 12 * u, y - 13 * u], [x - 6 * u, y - 13 * u], [x - 6 * u, y + 13 * u], [x - 12 * u, y + 13 * u]], "#8e9294", 0);
  p.poly([[x - 4 * u, y - 8 * u], [x + 6 * u, y - 8 * u], [x + 6 * u, y - 1 * u], [x - 4 * u, y - 1 * u]], "#2a3a22", 1 * u);
  if (lit > 0) p.ell(x + 12 * u, y + 3 * u, 11 * u, 11 * u, `rgba(255,200,90,${0.35 * lit})`, 0);
  p.ell(x + 12 * u, y + 3 * u, 6.5 * u, 6.5 * u, lit > 0.3 ? "#ffd060" : "#d89a30", 1.8 * u);
  p.stroke([[x - 22 * u, y - 4 * u], [x - 30 * u, y - 10 * u], [x - 28 * u, y + 6 * u]], 2 * u, "#c03028"); p.stroke([[x - 22 * u, y + 4 * u], [x - 32 * u, y + 2 * u], [x - 26 * u, y + 12 * u]], 2 * u, "#2c5a9a");
  p.stroke([[x + 16 * u, y - 13 * u], [x + 20 * u, y - 26 * u]], 1.8 * u, "#6a645a"); p.dot(x + 20 * u, y - 27 * u, 2.4 * u, "#ff4030"); };
/** Teleport Heist: a cereal BOWL held in the hand + the spoon in the other hand (spoon k: 0 in the bowl .. 1 at the mouth) */
export const bowl = (p: Pen, H: P2 | undefined, g: Rig) => { if (!H) return; const u = g.HH / 100, x = H[0], y = H[1] - 6 * u;
  p.poly([[x - 24 * u, y - 6 * u], [x + 24 * u, y - 6 * u], [x + 16 * u, y + 12 * u], [x - 16 * u, y + 12 * u]], "#f0ece0", 2.4 * u); p.ell(x, y - 6 * u, 24 * u, 5 * u, "#f8f4ea", 2 * u);
  for (let i = 0; i < 7; i++) p.ell(x - 16 * u + i * 5.4 * u, y - 7 * u + (i % 2) * 2 * u, 3.2 * u, 2.4 * u, "#e0a040", 0.8 * u); };
export const spoon = (p: Pen, H: P2 | undefined, g: Rig) => { if (!H) return; const u = g.HH / 100, x = H[0], y = H[1];
  p.stroke([[x, y + 4 * u], [x + 4 * u, y - 18 * u]], 3 * u, "#9a9a9a"); p.ell(x + 5 * u, y - 22 * u, 5 * u, 4 * u, "#c8c8c4", 1.4 * u); p.ell(x + 5 * u, y - 23 * u, 3 * u, 2 * u, "#f4f0e6", 0); };
/** Teleport Heist: the MUGSHOT photo held up by the chief, hands on its LEFT + RIGHT edges (Gary's face on a height chart) */
export const mugshot = (p: Pen, L: P2 | undefined, Rr: P2 | undefined, g: Rig) => { if (!L || !Rr) return; const u = g.HH / 100; const x0 = Math.min(L[0], Rr[0]) + 3 * u, x1 = Math.max(L[0], Rr[0]) - 3 * u, cy = (L[1] + Rr[1]) / 2, h = (x1 - x0) * 0.8;
  p.poly([[x0, cy - h / 2], [x1, cy - h / 2], [x1, cy + h / 2], [x0, cy + h / 2]], "#d8d4c8", 2.4 * u);
  for (let i = 1; i < 5; i++) p.stroke([[x0 + 2 * u, cy - h / 2 + i * h / 5], [x1 - 2 * u, cy - h / 2 + i * h / 5]], 1 * u, "#8a8a90");
  const fx = (x0 + x1) / 2, fy = cy - h * 0.05, r = h * 0.26; p.ell(fx, fy + r * 1.5, r * 1.1, r * 0.6, "#f2efe6", 1.6 * u); p.ell(fx, fy, r, r * 0.95, "#f2b48a", 1.8 * u);
  p.ell(fx, fy - r * 0.7, r * 1.02, r * 0.45, "#7a4424", 1.4 * u, 180, 360); for (const s of [-1, 1]) { p.ell(fx + s * r * 0.35, fy - r * 0.05, r * 0.2, r * 0.2, "#ffffff", 1.2 * u); p.dot(fx + s * r * 0.35, fy - r * 0.05, r * 0.08); }
  p.stroke([[fx - r * 0.25, fy + r * 0.45], [fx + r * 0.25, fy + r * 0.45]], 1.6 * u); };
/** Teleport Heist: a press CAMERA held up to the face-side (reporters seen from behind / three-quarter) */
export const pressCam = (p: Pen, H: P2 | undefined, g: Rig) => { if (!H) return; const u = g.HH / 100, x = H[0], y = H[1] - 8 * u;
  p.poly([[x - 18 * u, y - 10 * u], [x + 18 * u, y - 10 * u], [x + 18 * u, y + 10 * u], [x - 18 * u, y + 10 * u]], "#2a2a2c", 2 * u); p.ell(x + 4 * u, y, 8 * u, 8 * u, "#4a4a50", 1.6 * u); p.poly([[x - 14 * u, y - 16 * u], [x - 2 * u, y - 16 * u], [x - 2 * u, y - 10 * u], [x - 14 * u, y - 10 * u]], "#3a3a3c", 1.4 * u); };
