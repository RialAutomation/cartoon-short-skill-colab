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
