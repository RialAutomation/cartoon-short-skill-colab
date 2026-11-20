// The Teleport Heist, 3.73-40.5 s: the shot list (camera per shot + where everyone stands). Times = words.json (voice 44.43 s).
// Every shot keeps the camera moving and a new action at least every ~0.5-1.0 s (BUILD_SPEC CONSTANT MOVEMENT).
import * as THREE from "three";
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = cl(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const L3 = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);

// places
export const LO = V(-80, 0, 0), JO = V(100, 0, 0), GO = V(-160, 0, 0), RO = V(0, 0, 200), PO = V(200, 0, 0);
const at = (o: THREE.Vector3) => (x: number, y: number, z: number) => V(x + o.x, y + o.y, z + o.z);
export const LW = at(LO), JW = at(JO), GW = at(GO), RW = at(RO), PW = at(PO);

export type Env = "vault" | "living" | "jail" | "garage" | "roof" | "press";
export type Shot = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; dof?: number; env: Env; shake?: number };

// the beats (start times)
export const B = {
  toast: 3.73, jet: 4.55, umb: 5.35, gadget: 6.06, howWorks: 7.08, shrug: 8.25, think: 8.78, press1: 10.06, gone: 10.98, roof: 11.3,
  inOut: 11.92, leap: 12.95, home: 13.4, sofa: 13.95, spill: 14.4, toss: 15.0, mont1: 16.34, mont2: 16.7, mont3: 17.05, pile: 17.4, cal: 18.0,
  flop: 18.8, tv: 20.3, caught: 22.9, leapUp: 23.45, point: 23.9, handsUp: 24.3, press: 24.8, slap: 26.3, photo: 27.0, shrugC: 28.2,
  insert: 29.0, night: 30.36, hood: 30.4, grabG: 31.4, sets: 32.6, eyes: 33.52, press2: 34.62, off: 35.5, never: 36.28, pats: 37.2,
  copy: 38.14, orig: 39.0, behind: 39.74, payoff: 40.5,
} as const;

// garage spots (local)
export const G_SPOT = { gary: V(-0.15, 0, -0.85), bot: V(-0.95, 0, -0.75), jet: V(0.85, 0, -1.0), hand: V(0.35, 0, -1.05) };
// living spots (local): couch at (0.2, 0, 1.6) facing -z (the TV)
export const L_SPOT = { seat: V(0.0, 0, 1.55), seat2: V(0.45, 0, 1.55), portal: V(0.15, 1.75, 0.7), stand: V(0.05, 0, 0.95) };
// press spots (local)
export const P_SPOT = { chief: V(0.62, 0, -0.55), chiefIn: V(1.95, 0, -0.62) };

export const midCam = (t: number): Shot | null => {
  if (t < B.toast || t >= B.payoff) return null;
  // ---------------- garage gags
  if (t < B.jet) { const k = ss(seg(t, B.toast, B.jet)); return { pos: GW(lerp(-0.2, -0.4, k), lerp(1.2, 1.05, k), lerp(2.4, 1.85, k)), look: GW(-0.5, lerp(0.85, 0.75, k), -0.8), fov: 58, env: "garage" }; }
  if (t < B.umb) { const k = ss(seg(t, B.jet, B.umb)); return { pos: GW(lerp(0.75, 0.55, k), lerp(1.3, 1.2, k), lerp(2.6, 2.25, k)), look: GW(0.35, lerp(1.1, 0.85, k), -0.95), fov: 58, env: "garage" }; }
  if (t < B.gadget) { const k = ss(seg(t, B.umb, B.gadget)); return { pos: GW(lerp(0.55, 0.35, k), lerp(1.45, 1.3, k), lerp(2.7, 2.3, k)), look: GW(-0.1, lerp(1.35, 1.05, k), -0.85), fov: 60, env: "garage" }; }
  if (t < B.howWorks) { const k = ss(seg(t, B.gadget, B.howWorks)); const g = GW(0.5, 0.96, -1.85);   // the teleporter lights up on the bench: push in
    return { pos: g.clone().add(V(lerp(0.25, 0.1, k), lerp(0.28, 0.14, k), lerp(0.85, 0.36, k))), look: g.clone().add(V(0, 0.01, 0)), fov: 46, dof: 0.12, env: "garage" }; }
  if (t < B.shrug) { const k = ss(seg(t, B.howWorks, B.shrug)); return { pos: GW(lerp(0.9, 0.6, k), lerp(1.45, 1.35, k), lerp(1.7, 1.25, k)), look: GW(0.3, lerp(1.25, 1.15, k), -1.05), fov: 56, env: "garage" }; }
  if (t < B.think) { const k = ss(seg(t, B.shrug, B.think)); return { pos: GW(lerp(-0.4, -0.25, k), 1.3, lerp(1.4, 1.25, k)), look: GW(0.3, 1.1, -1.05), fov: 56, env: "garage" }; }
  if (t < B.press1) { const k = ss(seg(t, B.think, B.press1)); return { pos: GW(lerp(0.45, 0.38, k), lerp(1.4, 1.36, k), lerp(0.35, 0.05, k)), look: GW(0.35, 1.3, -1.05), fov: 46, dof: 0.1, env: "garage" }; }   // face close-up
  if (t < B.gone) { const k = ss(seg(t, B.press1, B.gone)); return { pos: GW(lerp(0.6, 0.52, k), lerp(1.34, 1.3, k), lerp(-0.18, -0.38, k)), look: GW(0.42, 1.2, -0.82), fov: 42, dof: 0.12, env: "garage" }; }   // thumb + button close-up
  if (t < B.roof) { const k = ss(seg(t, B.gone, B.roof)); return { pos: GW(lerp(0.9, 1.1, k), 1.35, lerp(2.2, 2.6, k)), look: GW(0.3, 1.15, -1.1), fov: 58, env: "garage", shake: 1 - k }; }
  if (t < B.inOut) { const k = ss(seg(t, B.roof, B.inOut)); return { pos: RW(lerp(1.8, 1.3, k), lerp(1.5, 1.6, k), lerp(2.6, 2.2, k)), look: RW(lerp(-0.2, -0.4, k), 1.2, -0.6), fov: 60, env: "roof" }; }
  // ---------------- back in the vault: "Okay Gary, in and out" (zipping, glancing at the lasers), then the leap into the portal
  if (t < B.home) { const k = ss(seg(t, B.inOut, B.home)); return { pos: V(lerp(-0.1, -0.5, k), lerp(1.2, 1.35, k), lerp(0.9, 1.4, k)), look: V(lerp(-1.95, -1.6, k), lerp(0.75, 1.0, k), lerp(-1.4, -1.6, k)), fov: 58, env: "vault" }; }
  // ---------------- home: tumbles out onto the couch, cash spills, he throws it up
  if (t < B.mont1) { const k = ss(seg(t, B.home, B.mont1)); return { pos: LW(lerp(-0.7, 0.5, k), lerp(1.45, 1.25, k), lerp(-1.6, -1.3, k)), look: LW(lerp(0.15, 0.25, k), lerp(1.2, 0.8, k), 1.3), fov: 60, env: "living" }; }
  // ---------------- montage: three different vaults, the bags piling up, the calendar flipping
  if (t < B.mont2) { const k = ss(seg(t, B.mont1, B.mont2)); return { pos: V(lerp(1.6, 1.3, k), 1.4, lerp(2.6, 2.2, k)), look: V(-0.6, 1.3, -2.4), fov: 60, env: "vault" }; }
  if (t < B.mont3) { const k = ss(seg(t, B.mont2, B.mont3)); return { pos: V(lerp(-1.5, -1.2, k), 1.2, lerp(1.6, 1.0, k)), look: V(-2.2, 1.2, -1.2), fov: 60, env: "vault" }; }
  if (t < B.pile) { const k = ss(seg(t, B.mont3, B.pile)); return { pos: V(lerp(1.9, 2.1, k), 1.5, lerp(0.6, 1.0, k)), look: V(0.2, 1.3, -2.6), fov: 60, env: "vault" }; }
  if (t < B.cal) { const k = ss(seg(t, B.pile, B.cal)); return { pos: GW(lerp(0.2, -0.1, k), lerp(1.45, 1.55, k), lerp(1.8, 1.5, k)), look: GW(-1.45, 0.8, -1.05), fov: 60, env: "garage" }; }
  if (t < B.flop) { const k = ss(seg(t, B.cal, B.flop)); return { pos: LW(lerp(1.05, 1.1, k), 1.55, lerp(-1.2, -1.6, k)), look: LW(1.1, 1.52, -2.55), fov: lerp(46, 40, k), dof: 0.1, env: "living" }; }
  // ---------------- flops on the couch with cereal, clicks on the TV
  if (t < B.tv) { const k = ss(seg(t, B.flop, B.tv)); return { pos: LW(lerp(-1.1, -0.6, k), lerp(1.35, 1.2, k), lerp(-1.1, -1.3, k)), look: LW(lerp(-0.2, 0.05, k), 0.85, 1.3), fov: 60, env: "living" }; }
  // ---------------- (20.3-22.9: the TV push-in is in Scene.shotAt)
  if (t < B.caught) return null;
  // ---------------- "Caught? I'm right here."
  if (t < B.press) { const k = ss(seg(t, B.caught, B.press)); return { pos: LW(lerp(0.9, 0.55, k), lerp(1.2, 1.3, k), lerp(-1.2, -1.55, k)), look: LW(0.05, lerp(0.85, 1.0, k), 1.2), fov: 60, env: "living" }; }
  // ---------------- the press conference
  if (t < B.slap) { const k = ss(seg(t, B.press, B.slap)); return { pos: PW(lerp(1.8, 1.0, k), lerp(1.45, 1.4, k), lerp(2.9, 2.5, k)), look: PW(lerp(1.0, 0.45, k), 1.0, -0.6), fov: 58, env: "press" }; }
  if (t < B.insert) { const k = ss(seg(t, B.slap, B.insert)); return { pos: PW(lerp(1.0, 0.3, k), lerp(1.4, 1.35, k), lerp(2.5, 2.3, k)), look: PW(0.4, 1.05, -0.6), fov: 56, env: "press" }; }
  // ---------------- jail insert: the caught Gary led away by a guard, staring at his empty hands (tracking alongside)
  if (t < B.night) { const k = seg(t, B.insert, B.night); return { pos: JW(lerp(1.75, -0.25, k), 1.4, 3.3), look: JW(lerp(1.05, -0.95, k), 1.0, 0.4), fov: 58, env: "jail" }; }
  // ---------------- that night: hoodie on, grabs the teleporter, sets off
  if (t < B.eyes) { const k = ss(seg(t, B.night, B.eyes)); return { pos: GW(lerp(-1.2, 0.2, k), 1.4, lerp(1.6, 1.4, k)), look: GW(lerp(-0.2, 0.6, k), 1.05, -0.9), fov: 58, env: "garage" }; }
  if (t < B.press2) { const k = ss(seg(t, B.eyes, B.press2)); return { pos: GW(lerp(0.52, 0.46, k), lerp(1.4, 1.36, k), lerp(0.45, 0.15, k)), look: GW(0.45, 1.3, -0.95), fov: 46, dof: 0.1, env: "garage" }; }
  if (t < B.off) { const k = ss(seg(t, B.press2, B.off)); return { pos: GW(lerp(0.7, 0.62, k), lerp(1.34, 1.3, k), lerp(-0.1, -0.3, k)), look: GW(0.52, 1.2, -0.75), fov: 42, dof: 0.12, env: "garage" }; }
  if (t < B.never) { const k = ss(seg(t, B.off, B.never)); return { pos: GW(lerp(0.2, 0.0, k), 1.35, lerp(2.3, 2.7, k)), look: GW(0.45, 1.1, -0.9), fov: 60, env: "garage", shake: 1 - k }; }
  // ---------------- the explanation: scan sweeps, he's still here / the copy steps out in the jail / the original stares at his hands
  if (t < B.copy) { const k = ss(seg(t, B.never, B.copy)); return { pos: GW(lerp(0.0, 0.3, k), lerp(1.35, 1.3, k), lerp(2.7, 2.1, k)), look: GW(0.45, lerp(1.1, 1.0, k), -0.9), fov: 58, env: "garage" }; }
  if (t < B.orig) { const k = ss(seg(t, B.copy, B.orig)); return { pos: JW(lerp(2.4, 2.1, k), lerp(1.7, 1.6, k), lerp(1.5, 1.0, k)), look: JW(0.6, 1.2, -2.1), fov: 58, env: "jail" }; }
  if (t < B.behind) { const k = ss(seg(t, B.orig, B.behind)); return { pos: GW(lerp(0.8, 0.6, k), lerp(1.3, 1.25, k), lerp(1.9, 1.55, k)), look: GW(0.45, 1.0, -0.9), fov: 56, env: "garage" }; }
  { const k = ss(seg(t, B.behind, B.payoff)); return { pos: JW(lerp(1.9, 2.3, k), lerp(1.75, 1.95, k), lerp(0.6, 0.9, k)), look: JW(0.7, 1.35, -2.0), fov: 58, env: "jail" }; }
};
export { L3 };
