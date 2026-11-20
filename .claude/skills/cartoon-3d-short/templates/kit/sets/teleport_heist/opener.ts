// THE OPENER (0.0-3.73 s, BUILD_SPEC "NON-NEGOTIABLE OPENING"): portal rips open in mid-air, Gary shot out like a cannonball on
// a real ballistic arc (tumbling), STRAIGHT INTO the tall cash tower, which explodes; he drops, hits the floor, bounces (~1/3),
// sits bolt upright out of the money with bills stuck on him, scrambles up and runs a money-grabbing frenzy into the duffel
// bag, hopping over a laser. Everything here is a pure function of t (vault coordinates).
import * as THREE from "three";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const eo = (x: number) => 1 - Math.pow(1 - cl(x), 2.4);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));

export const PP = V(-1.6, 1.75, -2.6);           // portal centre (mid-air, head height)
export const PORTAL_YAW = 0.55;                  // the disc faces this way (toward the tower + the camera side)
export const TOWER = V(1.2, 0, -0.95);           // the cash tower (floor centre)
export const TOWER_YAW = -0.35;
export const IMPACT = V(0.78, 1.0, -0.75);       // where he hits the tower's near-left face (world)
export const T0 = -0.06, T_HIT = 0.45, T_FLOOR = 0.63, T_LAND2 = 0.8, T_UP = 1.0;   // portal -> running in < 1 s (user 11-18)
export const LAND = V(0.62, 0, -0.2);            // where he lands (feet / body centre on the floor)
export const BAG = V(-2.3, 0, -1.3);
export const BOUNCE = 0.15;
const LYING_Y = 0.36;                            // body centre height while lying on the floor
export const SHELF_SPOT = V(-1.95, 0, 0.75);

export type GaryState = {
  visible: boolean; centre: THREE.Vector3; roll: number; sy: number;
  pose: "fall" | "lying" | "situp" | "scramble" | "run" | "snatch" | "stuff" | "hop" | "grab" | "scoop" | "duck";
  vel: THREE.Vector3; crouch: number; lift: number; stuck: number; carry: "none" | "bill" | "cash";
};
// ballistic flight: from PP at T0 to IMPACT at T_HIT
const FT = T_HIT - T0;
const VY0 = (IMPACT.y - PP.y + 0.5 * 9.8 * FT * FT) / FT;
const flight = (a: number) => V(lerp(PP.x, IMPACT.x, a / FT), PP.y + VY0 * a - 4.9 * a * a, lerp(PP.z, IMPACT.z, a / FT));
// the run (feet positions), 2.0 s on
type WP = [number, THREE.Vector3];
// the frenzy: a new grab every ~0.25-0.5 s, always moving (he slides / drifts even while grabbing)
export const FZ = { A: V(0.15, 0, 0.45), B: V(-0.15, 0, -0.45), C: V(-1.7, 0, -1.1), D: V(-1.95, 0, -2.6), F: V(-0.8, 0, -0.5) };
const C2 = FZ.C.clone().add(V(0.15, 0, 0.1));
const RUN: WP[] = [[T_UP, V(LAND.x - 0.23, 0, LAND.z + 0.1)], [1.18, FZ.A.clone()], [1.42, FZ.A.clone().add(V(-0.15, 0, 0.05))], [1.6, FZ.B.clone()], [1.82, FZ.B.clone().add(V(-0.2, 0, 0.05))],
  [2.02, FZ.C.clone()], [2.25, FZ.C.clone().add(V(-0.05, 0, -0.12))], [2.62, FZ.D.clone()], [2.82, FZ.D.clone().add(V(0.12, 0, 0.05))], [3.2, C2], [3.45, C2.clone().add(V(0.1, 0, 0.05))], [3.73, FZ.F.clone()], [4.0, V(0.0, 0, -0.2)]];
/** when he hops the low beam / ducks the chest beam (the beams are aimed to cross his path at exactly these moments) */
export const HOP = [2.4, 2.57] as const, DUCK = [2.92, 3.12] as const;
const runPos = (t: number) => { for (let i = 0; i < RUN.length - 1; i++) { const [ta, a] = RUN[i], [tb, b] = RUN[i + 1]; if (t <= tb) return a.clone().lerp(b, ss((t - ta) / (tb - ta))); } return RUN[RUN.length - 1][1].clone(); };

export const garyAt = (t: number): GaryState => {
  const base: GaryState = { visible: true, centre: V(0, 0, 0), roll: 0, sy: 1, pose: "fall", vel: V(0, 0, 0), crouch: 0, lift: 0, stuck: 0, carry: "none" };
  if (t < T0) return { ...base, visible: false };
  if (t < T_HIT) { const a = t - T0; return { ...base, centre: flight(a), roll: 0.3 - 1.6 * (a / FT), pose: "fall", vel: flight(a + 0.01).sub(flight(a)).multiplyScalar(100) }; }
  const rollHit = 0.3 - 1.6;                                       // where the tumble left him at the hit
  if (t < T_FLOOR) { const a = t - T_HIT, k = a / (T_FLOOR - T_HIT);   // drops through the flying money (knocked back + down)
    const y = IMPACT.y - 2.2 * a - 4.9 * a * a; const yy = lerp(IMPACT.y, LYING_Y, cl((IMPACT.y - y) / (IMPACT.y - LYING_Y)));
    return { ...base, centre: V(lerp(IMPACT.x, LAND.x, eo(k)), Math.max(LYING_Y, yy), lerp(IMPACT.z, LAND.z, eo(k))), roll: lerp(rollHit, -Math.PI * 0.5, eo(k)), pose: k < 0.7 ? "fall" : "lying", sy: 1 }; }
  if (t < T_LAND2) { const a = t - T_FLOOR, k = a / (T_LAND2 - T_FLOOR);   // the bounce: up ~1/3 of the drop, squash at both contacts
    const h = BOUNCE * 4 * k * (1 - k); const sq = 1 - 0.18 * Math.exp(-a * 25);
    return { ...base, centre: V(LAND.x + 0.12 * k, LYING_Y + h, LAND.z), roll: -Math.PI * 0.5 + 0.2 * Math.sin(k * Math.PI), pose: "lying", sy: sq }; }
  if (t < T_UP) { const a = t - T_LAND2, k = ss(a / (T_UP - T_LAND2));   // rolls forward up onto his feet (feet kept on the floor while the body swings up)
    const ph = k * Math.PI / 2, cy = LYING_Y + (0.95 - LYING_Y) * Math.sin(ph) - 0.3 * Math.sin(ph) * (1 - k) ;
    return { ...base, centre: V(LAND.x + 0.12 - 0.35 * k, Math.max(LYING_Y, cy), LAND.z + 0.1 * k), roll: -Math.PI * 0.5 + ph, pose: k < 0.5 ? "lying" : "situp", crouch: 1, stuck: 1, sy: 1 - 0.12 * Math.exp(-a * 25) }; }
  // the frenzy (from the moment he pops up)
  const p = runPos(t), v = runPos(t + 0.02).sub(runPos(t - 0.02)).multiplyScalar(25);
  const hop = t > HOP[0] && t < HOP[1] ? Math.sin(Math.PI * (t - HOP[0]) / (HOP[1] - HOP[0])) : 0;
  const jump = (a: number, b: number) => (t > a && t < b ? Math.sin(Math.PI * (t - a) / (b - a)) : 0);
  const jumpGrab = jump(1.18, 1.4) + jump(3.5, 3.72);
  let pose: GaryState["pose"] = "run"; let carry: GaryState["carry"] = "none", crouch = 0, stuck = t < 1.5 ? 0.75 : t < 2.1 ? 0.5 : 0;
  if (t >= 1.18 && t < 1.42) { pose = "snatch"; carry = t > 1.28 ? "bill" : "none"; }
  else if (t >= 1.6 && t < 1.82) { pose = "scoop"; crouch = 0.9; carry = t > 1.7 ? "cash" : "none"; }
  else if (t >= 2.02 && t < 2.25) { pose = "stuff"; crouch = 0.5; carry = t < 2.12 ? "cash" : "none"; }
  else if (hop > 0) pose = "hop";
  else if (t >= 2.62 && t < 2.82) { pose = "grab"; carry = "none"; }
  else if (t >= DUCK[0] && t < DUCK[1]) { pose = "duck"; crouch = 1; carry = "none"; }
  else if (t >= 3.2 && t < 3.45) { pose = "stuff"; crouch = 0.5; carry = t < 3.3 ? "cash" : "none"; }
  else if (t >= 3.5) { pose = "snatch"; carry = t > 3.6 ? "bill" : "none"; }
  return { ...base, centre: p.clone().add(V(0, 0.95, 0)), roll: 0, pose, vel: v, crouch, lift: 0.5 * hop + 0.35 * jumpGrab, stuck, carry };
};
/** the opener camera: smooth, purposeful swings that follow the action (one shake: the impact) */
export const openerCam = (t: number) => {
  let pos: THREE.Vector3, look: THREE.Vector3, fov = 60;
  if (t < T_HIT) { const k = ss(t / T_HIT); const G = garyAt(Math.max(0, t)).centre;   // frame 0: portal + Gary bursting out; swing round following his flight
    pos = V(lerp(-0.35, -0.1, k), lerp(1.55, 1.45, k), lerp(1.2, 2.9, k)); look = PP.clone().lerp(G, lerp(0.55, 0.9, k)); look.y = lerp(1.6, 1.05, k); }
  else if (t < T_UP) { const k = ss(seg(t, T_HIT, T_UP));           // tracks him down into the money, the bounce and the roll (whole body in frame)
    pos = V(lerp(-0.1, 0.55, k), lerp(1.45, 1.4, k), lerp(2.9, 3.5, k)); look = V(lerp(IMPACT.x, LAND.x, k), lerp(1.05, 0.55, k), lerp(IMPACT.z, LAND.z, k)); fov = 62; }
  else { const g = runPos(t).multiplyScalar(0.7).add(runPos(Math.max(T_UP, t - 0.2)).multiplyScalar(0.3));   // gentle orbit following the frenzy
    const az = lerp(-0.1, 1.2, ss(seg(t, T_UP, 3.73))), d = lerp(3.0, 2.8, ss(seg(t, T_UP, 3.0)));   // a wide smooth swing round him (~100 deg) while he grabs
    const tg = g.add(V(0, 0.95, 0)); pos = tg.clone().add(V(Math.sin(az) * d, 0.55, Math.cos(az) * d)); look = tg; fov = 60;
    const kb = ss(seg(t, T_UP, T_UP + 0.35)); if (kb < 1) { pos = V(0.55, 1.4, 3.5).lerp(pos, kb); look = V(LAND.x, 0.55, LAND.z).lerp(look, kb); } }
  pos.x = Math.max(-2.6, Math.min(2.8, pos.x)); pos.z = Math.max(-4.7, Math.min(4.3, pos.z));   // never through the vault walls
  if (t > T_HIT && t < T_HIT + 0.3) { const a = t - T_HIT, s = 0.06 * Math.exp(-a * 12); pos.add(V(s * Math.sin(a * 70), s * Math.cos(a * 55), 0)); }
  return { pos, look, fov };
};
