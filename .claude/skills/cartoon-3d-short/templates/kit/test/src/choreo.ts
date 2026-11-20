// KIT action "back seat, hand on the head" (3 s): the cop opens the rear door (hinge swings on the hinge FIRST), the
// woman steps to the doorway, his hand on her head guides her down and in, she sits ON the bench, he shuts the door.
// Pure functions of time, in the CAR's local frame (front +x, door side +z, ground y 0). Reusable: put any two cast
// members in, move the car anywhere (carToWorld). check() is the automatic "nothing passes through the car" test.
import * as THREE from "three";
import { DOOR, doorBottom } from "../../sedan/sedan";
import { bodySideZ } from "../../sedan/carbody";

export const CLIP_SEC = 3, FPS = 30;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => { const t = cl(x); return t * t * (3 - 2 * t); };
const seg = (t: number, t0: number, t1: number) => ease((t - t0) / (t1 - t0));
const lerpV = (a: THREE.Vector3, b: THREE.Vector3, k: number) => a.clone().lerp(b, k);

export const HINGE = V(DOOR.x1, 0, bodySideZ(DOOR.x1, 0.66));
/** door opening 0..1 over time: pull (0.15-0.7 s, to 0.5), it swings on to fully open (0.7-1.0 s); shut 2.25-2.8 s */
export const doorK = (t: number) => t < 2.2 ? 0.5 * seg(t, 0.15, 0.7) + 0.5 * seg(t, 0.62, 1.05) : 1 - seg(t, 2.25, 2.8);
/** a point on the door at a given distance from the hinge (along the door) and height, for door opening k */
export const doorPt = (k: number, along: number, y: number, out = 0.05) => {
  const a = DOOR.maxAngle * k;   // door.rotation.y = +a: a door point (-along, 0) -> (-along cos a, along sin a)
  return V(HINGE.x - along * Math.cos(a) + out * Math.sin(a), y, HINGE.z + along * Math.sin(a) + out * Math.cos(a));
};
const HANDLE_ALONG = HINGE.x - DOOR.handle.x;   // 0.79 m from the hinge
const EDGE_ALONG = DOOR.x1 - DOOR.x0 - 0.06;
/** where the cop stands while working the door: on a circle outside the swing, on the REAR side of the door */
const copAtDoor = (k: number) => { const phi = Math.max(DOOR.maxAngle * k - 0.38, 0.22), R = 1.5; return V(HINGE.x - R * Math.cos(phi), 0, HINGE.z + R * Math.sin(phi)); };

export type ActorPose = { pos: THREE.Vector3; vel: THREE.Vector3; heading: THREE.Vector3; mode: "stand" | "stroll" | "sit"; crouch: number; phase: number;
  expr: string; hand?: THREE.Vector3; tilt?: number; front?: boolean };
const W_START = V(-2.35, 0, 2.3), W_DOOR = V(-0.8, 0, 1.42), W_SILL = V(-0.78, 0.3, 1.0);
export const W_SEAT = V(-0.76, DOOR.seat.y, 0.57);
const C_PULL = copAtDoor(0), C_GUIDE = V(-1.1, 0, 1.13);
const TO_CAM = V(0, 0, 1);

/** her pose at t (car frame): waits cuffed, walks to the doorway (0.95-1.45), turns to face out, ducks and sits
 *  BACKWARD onto the bench (1.45-2.05) - the natural way into a back seat - then sits ON it */
export const woman = (t: number): ActorPose => {
  if (t < 0.25) return { pos: W_START.clone(), vel: V(1, 0, -0.5), heading: TO_CAM, mode: "stroll", crouch: 0, phase: (t * 1.9) % 1, expr: "nervous" };
  if (t < 1.45) { const k = cl((t - 0.25) / 1.2), kk = k < 0.85 ? k : 0.85 + (1 - Math.pow(1 - (k - 0.85) / 0.15, 2)) * 0.15, p = lerpV(W_START, W_DOOR, kk), v = W_DOOR.clone().sub(W_START).multiplyScalar(k < 0.97 ? 0.85 : 0);
    return { pos: p, vel: v, heading: TO_CAM, mode: v.length() > 0.15 ? "stroll" : "stand", crouch: 0, phase: (t * 1.9) % 1, expr: "nervous" }; }
  if (t < 2.05) {
    const k1 = seg(t, 1.64, 1.84), k2 = seg(t, 1.8, 2.08);
    const p = k2 > 0 ? lerpV(W_SILL, W_SEAT, k2) : lerpV(W_DOOR, W_SILL, k1);
    return { pos: p, vel: V(0, 0, 0), heading: TO_CAM, mode: "stand", crouch: Math.min(1, 0.7 * seg(t, 1.45, 1.62) + 0.3 * seg(t, 1.64, 1.8)), phase: 0, expr: "nervous", front: true };
  }
  return { pos: W_SEAT.clone(), vel: V(0, 0, 0), heading: TO_CAM, mode: "sit", crouch: 0, phase: 0, expr: t < 2.5 ? "nervous" : "shock", front: true };
};
/** her head-top point (for the cop's hand) */
export const headTop = (w: ActorPose, scale: number) => w.pos.clone().add(V(0, (w.mode === "sit" ? 0.86 : 1.0 - 0.13 * w.crouch) * scale, 0.02));
/** his pose at t (car frame) */
export const cop = (t: number, wHead: THREE.Vector3): ActorPose => {
  const k = doorK(t), face = V(0.6, 0, 1);
  if (t < 0.15) return { pos: C_PULL.clone(), vel: V(0, 0, 0), heading: face, mode: "stand", crouch: 0, phase: 0, expr: "stern", hand: doorPt(0, HANDLE_ALONG, DOOR.handle.y, 0.06) };
  if (t < 1.2) { const p = copAtDoor(Math.min(k, 0.55)); return { pos: p, vel: V(0, 0, 0), heading: face, mode: "stand", crouch: 0, phase: 0, expr: "stern", hand: t < 0.72 ? doorPt(k, HANDLE_ALONG, DOOR.handle.y, 0.06) : undefined, tilt: t < 0.72 ? -4 : 0 }; }
  if (t < 2.05) {   // step in beside the doorway, hand on her head while she ducks in
    const k2 = seg(t, 1.2, 1.45), p = lerpV(copAtDoor(0.55), C_GUIDE, k2);
    return { pos: p, vel: k2 > 0.03 && k2 < 0.97 ? V(0.5, 0, 0.3) : V(0, 0, 0), heading: face, mode: "stand", crouch: t > 1.5 && t < 1.7 ? 0.25 : 0, phase: 0, expr: "stern",
      hand: t > 1.4 && t < 1.66 ? wHead.clone().add(V(0, 0.06, 0)) : undefined, tilt: t > 1.45 && t < 1.7 ? 8 : 0 };
  }
  // go round to the open door's edge, then walk it shut
  const k3 = seg(t, 2.05, 2.25), pEdge = copAtDoor(1);
  const p = t < 2.25 ? lerpV(C_GUIDE, pEdge, k3) : copAtDoor(k);
  return { pos: p, vel: t < 2.25 && k3 < 0.97 ? V(0.5, 0, 0.5) : V(0, 0, 0), heading: face, mode: "stand", crouch: 0, phase: 0, expr: "stern",
    hand: t > 2.15 && t < 2.85 ? doorPt(k, EDGE_ALONG, 1.05, 0.05) : undefined, tilt: t > 2.25 && t < 2.8 ? -5 : 0 };
};

// ---------------------------------------------------------------- automatic check: nothing passes through the car
/** is a world (car-frame) point inside the car's solid body (not counting the open doorway / the cabin)? */
const inBody = (p: THREE.Vector3, open: number) => {
  if (p.x < -2.1 || p.x > 2.2 || p.y < 0.3 || p.y > 1.55) return false;
  const inDoorway = open > 0.35 && p.x > DOOR.x0 + 0.05 && p.x < DOOR.x1 - 0.05 && p.y > doorBottom(p.x) && p.y < 1.42;
  if (inDoorway) return false;
  if (p.y < 0.98) return Math.abs(p.z) < bodySideZ(p.x, Math.max(0.35, p.y)) - 0.02 && !(Math.abs(p.z) < 0.75 && p.x > -1.24 && p.x < 0.86 && p.y > 0.62);   // cabin interior is free
  return false;
};
/** does a body circle (centre c, radius r) overlap the door slab at opening k? */
const hitsDoor = (c: THREE.Vector3, r: number, k: number, ylo: number, yhi: number) => {
  if (yhi < 0.34 || ylo > 1.42) return false;
  for (let s = 0; s <= 1.0001; s += 0.05) { const q = doorPt(k, s * (DOOR.x1 - DOOR.x0), 0, 0); if (Math.hypot(q.x - c.x, q.z - c.z) < r) return true; }
  return false;
};
/** every frame: sample both bodies (a column of points, ~0.16 m body radius) against the car body and the door slab */
export const check = (scaleW: number, scaleC: number) => {
  const bad: string[] = [];
  for (let f = 0; f < CLIP_SEC * FPS; f++) {
    const t = f / FPS, k = doorK(t), w = woman(t), c = cop(t, headTop(w, scaleW));
    for (const [nm, a, s] of [["woman", w, scaleW], ["cop", c, scaleC]] as [string, ActorPose, number][]) {
      const top = a.mode === "sit" ? 0.86 * s : (1.0 - 0.13 * a.crouch) * s, r = 0.15 * s;
      for (let i = 0; i <= 8; i++) { const y = a.pos.y + (top * i) / 8;
        for (const [dx, dz] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { const p = V(a.pos.x + dx, y, a.pos.z + dz); if (inBody(p, k)) { bad.push(`f${f} ${nm} in car body at y=${y.toFixed(2)}`); break; } } }
      if (k > 0.02 && k < 0.999 && hitsDoor(a.pos, r * 0.9, k, a.pos.y, a.pos.y + top)) bad.push(`f${f} ${nm} overlaps the moving door (k=${k.toFixed(2)})`);
      if (k <= 0.02 && a.pos.z < 0.95 && a.mode !== "sit" && a.pos.z > 0.3) bad.push(`f${f} ${nm} inside the door line while the door is shut`);
    }
  }
  return bad;
};
