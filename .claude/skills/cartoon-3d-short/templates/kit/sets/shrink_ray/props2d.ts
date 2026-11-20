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
/** Teleport Heist: the red DUFFEL held by its handles at the hip (open = dark mouth with cash peeking), or slung over the shoulder */
export const duffel2d = (p: Pen, H: P2 | undefined, g: Rig, open = 1, fill = 0.5) => { if (!H) return; const u = g.HH / 100 * 2.1, x = H[0], y = H[1] + 18 * u;
  p.ell(x, y, 34 * u, 17 * u, "#a8402e", 2.6 * u); p.stroke([[x - 34 * u, y - 2 * u], [x + 34 * u, y - 2 * u]], 1.4 * u, "#7a2a1e");
  for (const s of [-1, 1]) p.stroke([[x + s * 14 * u, y - 16 * u], [x + s * 14 * u, y + 16 * u]], 3 * u, "#c89a5a");
  p.arc(x, y - 16 * u, 14 * u, 14 * u, 180, 360, 3 * u, "#c89a5a");
  if (open > 0) { p.ell(x, y - 13 * u, 24 * u, 5 * u * open, "#2a1410", 1.6 * u); if (fill > 0) for (let i = 0; i < 4; i++) p.poly([[x - 18 * u + i * 9 * u, y - 14 * u - fill * 6 * u], [x - 10 * u + i * 9 * u, y - 14 * u - fill * 6 * u], [x - 10 * u + i * 9 * u, y - 10 * u], [x - 18 * u + i * 9 * u, y - 10 * u]], "#cfd8bc", 1.2 * u); } };
export const duffelShoulder = (p: Pen, g: Rig, side = 1) => { const u = g.HH / 100 * 1.6, x = g.tcx + side * 0.75 * g.HH, y = g.chin + 0.3 * g.HH;
  p.ell(x, y, 22 * u, 34 * u, "#a8402e", 2.6 * u); p.stroke([[x, y - 34 * u], [x, y + 34 * u]], 1.4 * u, "#7a2a1e"); p.stroke([[x - side * 6 * u, y - 30 * u], [g.tcx - side * 0.1 * g.HH, g.chin + 0.05 * g.HH]], 3.2 * u, "#c89a5a"); };

// ---------------------------------------------------------------- The Shrink Ray (2026-11-18)
/** the SHRINK RAY held by the grip: brass body, copper rings, glass bulb at the muzzle (glowing coil when lit), red trigger,
 *  taped wires, a little round light on top (blink 0..1). dir = +1 points screen-right, -1 screen-left; ang tilts it up (-) */
export const ray2d = (p: Pen, H: P2 | undefined, g: Rig, lit = 0, blink = 0, dir = 1, ang = 0) => { if (!H) return; const u = g.HH / 100 * 1.15, c = Math.cos(ang), s = Math.sin(ang);
  const P = (a: number, b: number): P2 => [H[0] + dir * (a * c - b * s), H[1] + (dir * a * s + b * c)];
  p.poly([P(-6 * u, 2 * u), P(4 * u, 2 * u), P(0, 24 * u), P(-12 * u, 22 * u)], "#7a4a2a", 2.4 * u);                    // grip
  p.poly([P(-14 * u, -16 * u), P(36 * u, -16 * u), P(40 * u, -10 * u), P(40 * u, 2 * u), P(-14 * u, 2 * u), P(-18 * u, -7 * u)], "#d8a850", 2.6 * u);   // brass body
  for (const a of [2, 16, 30]) p.stroke([P(a * u, -16 * u), P(a * u, 2 * u)], 2.6 * u, "#b8643a");
  p.poly([P(40 * u, -12 * u), P(52 * u, -15 * u), P(52 * u, 1 * u), P(40 * u, -2 * u)], "#b8643a", 2 * u);                 // copper nozzle
  if (lit > 0) p.ell(...P(60 * u, -7 * u), 15 * u * (0.7 + 0.5 * lit), 15 * u * (0.7 + 0.5 * lit), `rgba(255,200,100,${0.45 * lit})`, 0);
  p.ell(...P(60 * u, -7 * u), 9 * u, 9 * u, lit > 0.3 ? "#fff0c0" : "#f2ead8", 2 * u);                                     // glass bulb
  p.arc(...P(60 * u, -7 * u), 4 * u, 4 * u, 0, 360, 1.6 * u, lit > 0.3 ? "#ffb030" : "#c8783a");                            // coil
  p.stroke([P(4 * u, 2 * u), P(10 * u, 9 * u), P(14 * u, 2 * u)], 1.8 * u, "#d02a22");                                     // trigger guard + red trigger
  p.stroke([P(-10 * u, -16 * u), P(-2 * u, -24 * u), P(20 * u, -22 * u), P(30 * u, -16 * u)], 1.8 * u, "#c03028");           // taped wires
  p.stroke([P(-8 * u, -16 * u), P(6 * u, -27 * u), P(26 * u, -16 * u)], 1.8 * u, "#2c5a9a");
  p.poly([P(6 * u, -16 * u), P(14 * u, -16 * u), P(14 * u, 2 * u), P(6 * u, 2 * u)], "#9a9ea0", 0);                      // tape
  p.ell(...P(22 * u, -20 * u), 4 * u, 4 * u, blink > 0.5 ? "#ff5038" : "#8a2a20", 1.4 * u);                                 // the blink light
  if (blink > 0.5) p.ell(...P(22 * u, -20 * u), 9 * u, 9 * u, "rgba(255,90,60,0.35)", 0); };
/** a screwdriver in the hand (yellow handle, steel shaft) pointing at ang */
export const screwdriver = (p: Pen, H: P2 | undefined, g: Rig, ang = -0.6) => { if (!H) return; const u = g.HH / 100, c = Math.cos(ang), s = Math.sin(ang); const P = (a: number, b: number): P2 => [H[0] + a * c - b * s, H[1] + a * s + b * c];
  p.poly([P(-12 * u, -5 * u), P(10 * u, -5 * u), P(12 * u, 0), P(10 * u, 5 * u), P(-12 * u, 5 * u)], "#e8b830", 2.2 * u); p.stroke([P(12 * u, 0), P(34 * u, 0)], 4.4 * u, INK); p.stroke([P(12 * u, 0), P(34 * u, 0)], 2.4 * u, "#c8c8c4"); };
/** the TINY ARMORED TRUCK peeking out of his shirt pocket (left chest): white box, blue stripe, cab + windscreen, little wheels.
 *  k 0..1 = how far it peeks up out of the pocket */
export const pocketTruck = (p: Pen, g: Rig, k = 1, shake = 0) => { const u = g.HH / 100 * 1.7, x = g.tcx - 0.2 * g.HH / 1 + shake * 1.0 * u, y = g.chin + 0.3 * g.HH;
  const ty = y - 16 * u * k;
  if (k > 0) { // the toy ARMORED TRUCK side-on: white box with the blue stripe + gold $ logo, cab with a windscreen, a side window, round headlight, wheels
    p.poly([[x - 17 * u, ty - 9 * u], [x + 4 * u, ty - 9 * u], [x + 4 * u, ty + 9 * u], [x - 17 * u, ty + 9 * u]], "#f4f0e8", 1.8 * u);
    p.stroke([[x - 16 * u, ty + 4 * u], [x + 3 * u, ty + 4 * u]], 2.4 * u, "#2e4a7a");
    p.ell(x - 10 * u, ty - 2 * u, 3.4 * u, 3.4 * u, "#2e4a7a", 0.8 * u); p.stroke([[x - 10 * u, ty - 4.4 * u], [x - 10 * u, ty + 0.4 * u]], 1.2 * u, "#f0c860");
    p.stroke([[x - 5 * u, ty - 3 * u], [x + 1 * u, ty - 3 * u]], 1.4 * u, "#2e4a7a"); p.poly([[x - 1 * u, ty - 7 * u], [x + 2 * u, ty - 7 * u], [x + 2 * u, ty - 5 * u], [x - 1 * u, ty - 5 * u]], "#3e5260", 0.5 * u);
    p.poly([[x + 4 * u, ty - 4 * u], [x + 10 * u, ty - 4 * u], [x + 14 * u, ty + 1 * u], [x + 14 * u, ty + 9 * u], [x + 4 * u, ty + 9 * u]], "#f4f0e8", 1.8 * u);
    p.poly([[x + 6 * u, ty - 2.5 * u], [x + 9.5 * u, ty - 2.5 * u], [x + 12.5 * u, ty + 1.5 * u], [x + 6 * u, ty + 1.5 * u]], "#4a6a80", 0.8 * u);
    p.ell(x + 13 * u, ty + 5 * u, 1.4 * u, 1.4 * u, "#fff0b8", 0.6 * u);
    for (const wx of [-12, 8]) { p.ell(x + wx * u, ty + 10 * u, 3.2 * u, 3.2 * u, "#26262a", 0.8 * u); p.ell(x + wx * u, ty + 10 * u, 1.3 * u, 1.3 * u, "#c8c8c4", 0); } }
  // the shirt pocket (white tee) drawn over the truck's wheels
  p.poly([[x - 19 * u, y + 3 * u], [x + 17 * u, y + 3 * u], [x + 15 * u, y + 17 * u], [x - 17 * u, y + 17 * u]], "#ece8e0", 1.8 * u);
  p.stroke([[x - 18 * u, y + 5.5 * u], [x + 16 * u, y + 5.5 * u]], 1.1 * u, "#c8c2b8"); };
/** the tiny truck pinched between the fingers (being picked up / slipped into the pocket) */
export const pinchTruck = (p: Pen, H: P2 | undefined, g: Rig) => { if (!H) return; const u = g.HH / 100, x = H[0], y = H[1] + 6 * u;
  p.poly([[x - 15 * u, y - 6 * u], [x + 5 * u, y - 6 * u], [x + 5 * u, y + 10 * u], [x - 15 * u, y + 10 * u]], "#f0ece4", 2 * u); p.stroke([[x - 14 * u, y + 2 * u], [x + 4 * u, y + 2 * u]], 2.2 * u, "#2e4a7a");
  p.poly([[x + 5 * u, y - 2 * u], [x + 12 * u, y - 2 * u], [x + 15 * u, y + 3 * u], [x + 15 * u, y + 10 * u], [x + 5 * u, y + 10 * u]], "#f0ece4", 2 * u);
  p.poly([[x + 7 * u, y], [x + 11 * u, y], [x + 13 * u, y + 3 * u], [x + 7 * u, y + 3 * u]], "#3e5260", 1 * u);
  for (const wx of [-10, 9]) p.ell(x + wx * u, y + 11 * u, 3 * u, 3 * u, "#2a2a2c", 1 * u); };
