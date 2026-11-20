// "Alive" cast (alive cast, approved 2026-11-07): makes the recurring cast's cards feel alive. Copy it next to the video's
// toon.ts (this folder's) and labchar.ts (the card actor with the full-billboard face()).
//
//   back view      - AliveActor picks the back drawing (hair from behind, no face) when the character moves AWAY from
//                    the camera, a three-quarter front while crossing, and the front when coming closer. The card
//                    still faces the camera every frame (full billboard rule); only the drawing changes.
//   idle life      - gentle breathing bob (card scale about the feet, no new drawings) + natural random blinks.
//   anticipation   - jumpAt(): a small crouch before the take-off (and a little landing crouch); windUp(): a small lean
//                    back before a grab or throw, a snap forward on release.
//   follow-through - followThrough(): a damped spring driven by the character's own velocity changes; hair tips and loose
//                    clothes sway briefly after quick moves and stops.
//   talking        - talkLevel(): the mouth opens and closes (simple shapes 0..3) on every word of the voice-over.
//   soft shading   - `soft` (default 1): gentle round shading painted under the outlines (shadow side away from the
//                    scene's key light, head highlight, faint rim). Give the key light's world direction (`key`) and
//                    it is projected onto the card every frame (quantized to 15 deg).
//
// EVERYTHING IS A PURE FUNCTION OF TIME (frames render out of order on many workers: no state carried between
// frames) and every pose value is QUANTIZED (crouch / air 1/8, wiggle 1/4, talk 0..3, blink 0 / 0.5 / 1, tilt 1 deg),
// so the bounded per-actor pose cache in labchar.ts stays small.
import * as THREE from "three";
import type { FrontOpts, Outfit } from "./toon";
import { LabActor, LabLight } from "./labchar";

const fract = (x: number) => x - Math.floor(x);
const hash = (a: number, b = 0) => fract(Math.sin(a * 127.1 + b * 311.7) * 43758.5453);
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const ss = (x: number) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
export const quant = (x: number, step: number) => Math.round(x / step) * step;

/** natural random blinks: one every 2-5.5 s (deterministic per seed), now and then a double blink.
 *  Returns the lid: 0 open, 0.5 half, 1 shut (frames at 30 fps: half, shut, shut, half). */
export const blinkLid = (t: number, seed: number) => {
  let tb = 0.6 + 2.2 * hash(seed, 1);
  for (let k = 0; tb <= t + 0.2 && k < 2000; k++) {
    for (const d of hash(seed, 50 + k) > 0.78 ? [0, 0.27] : [0]) {
      const u = t - (tb + d);
      if (u >= 0 && u < 0.034) return 0.5;
      if (u >= 0.034 && u < 0.1) return 1;
      if (u >= 0.1 && u < 0.134) return 0.5;
    }
    tb += 2 + 3.5 * hash(seed, 100 + k);
  }
  return 0;
};

/** breathing: card scale about the feet ([sx, sy]); ~0.8 % rise, one breath every ~3.4 s. k = how idle (0..1). */
export const breath = (t: number, seed: number, k = 1): [number, number] => {
  const s = Math.sin((2 * Math.PI * t) / (3.2 + 0.4 * hash(seed, 7)) + 6.28 * hash(seed, 8));
  return [1 - 0.003 * s * k, 1 + 0.008 * s * k];
};

export type Word = { start: number; end: number };
/** talking mouth level 0..3 from the voice-over's word timings (words.json): each word opens and closes about 7 times
 *  a second (whole syllables, closed at both ends), the opening height varies per syllable; closed between words. */
export const talkLevel = (t: number, words: Word[]) => {
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (t < w.start || t >= w.end) continue;
    // CALM TALK (user 11-13): ~3.5 opens a second, small (levels 0..2), closed between words
    const d = Math.max(0.06, w.end - w.start), n = Math.max(1, Math.round(d * 3.5)), ph = ((t - w.start) / d) * n, j = Math.floor(ph);
    const v = Math.sin(Math.PI * fract(ph));
    return clamp(Math.round(v * (1.2 + 0.8 * hash(i, j))), 0, 2);
  }
  return 0;
};
/** stand-in words for a speaking span when there is no words.json (tests): ~3 words a second with short gaps */
export const fakeWords = (t0: number, t1: number, seed = 1): Word[] => {
  const out: Word[] = []; let t = t0;
  for (let k = 0; t < t1 - 0.12; k++) { const d = 0.18 + 0.3 * hash(seed, k); out.push({ start: t, end: Math.min(t1, t + d) }); t += d + 0.04 + 0.1 * hash(seed, k + 99); }
  return out;
};

/** ANTICIPATION for a jump taking off at t0: crouch (prep s), airborne (air s, height m), a small landing crouch.
 *  Returns pose values (quantized) + the card lift in metres + a squash/stretch for the card. */
export const jumpAt = (t: number, t0: number, o: { prep?: number; air?: number; height?: number } = {}) => {
  const prep = o.prep ?? 0.42, dur = o.air ?? 0.55, h = o.height ?? 0.45, u = t - t0;
  let crouch = 0, air = 0, lift = 0, sy = 1;
  if (u >= -prep && u < 0) { crouch = ss((u + prep) / (prep * 0.8)); sy = 1 - 0.07 * crouch; }               // the wind-up crouch
  else if (u >= 0 && u < dur) { const k = u / dur; lift = 4 * h * k * (1 - k); air = Math.sin(Math.PI * Math.min(1, k * 1.25)); sy = 1 + 0.07 * (1 - 2 * k) * (k < 0.5 ? 1 : 0); }   // stretch on take-off
  else if (u >= dur && u < dur + 0.3) { crouch = 0.7 * (1 - ss((u - dur) / 0.3)); sy = 1 - 0.05 * crouch; }   // landing
  return { crouch: quant(crouch, 0.125), air: quant(air, 0.125), lift, sy };
};
/** vertical velocity of jumpAt (m/s), to drive the follow-through on take-off and landing */
export const jumpVel = (t: number, t0: number, o: { air?: number; height?: number } = {}) => {
  const dur = o.air ?? 0.55, h = o.height ?? 0.45, u = t - t0;
  return u >= 0 && u < dur ? (4 * h * (1 - 2 * u / dur)) / dur : 0;
};

/** ANTICIPATION for a grab or throw released at t0 toward screen side dir (+1 right / -1 left): lean back (tilt away,
 *  prep s), snap forward on release, settle. `k` -1 (wound back) .. 0 .. 1 (reached out) drives the arm (see throwRig). */
export const windUp = (t: number, t0: number, dir: 1 | -1, prep = 0.4) => {
  const u = t - t0;
  let k = 0;
  if (u >= -prep && u < 0) k = -ss((u + prep) / prep);
  else if (u >= 0 && u < 0.12) k = -1 + 2 * ss(u / 0.12);
  else if (u >= 0.12 && u < 0.6) k = 1 - ss((u - 0.12) / 0.48);
  return { tilt: quant(-dir * 7 * k, 1), k: quant(k, 0.125) };
};
/** arm for windUp: the throwing hand goes back behind the shoulder (k < 0) then reaches out to dir (k > 0) */
export const throwRig = (k: number, dir: 1 | -1): Pick<FrontOpts, "rig" | "xk"> => ({
  xk: `throw${dir}:${k}`,
  rig: (g) => {
    const S = dir > 0 ? g.shR : g.shL, back: [number, number] = [S[0] - dir * 18 * g.u, S[1] - 0.35 * g.HH], rest: [number, number] = [S[0] + dir * 12 * g.u, S[1] + 0.85 * g.HH],
      out: [number, number] = [S[0] + dir * 70 * g.u, S[1] - 0.05 * g.HH];
    const a = k < 0 ? -k : k, H = k < 0 ? back : out;
    const hx = rest[0] + (H[0] - rest[0]) * a, hy = rest[1] + (H[1] - rest[1]) * a;
    const e: [number, number] = [(S[0] + hx) / 2 + dir * 10 * g.u, (S[1] + hy) / 2 + 0.12 * g.HH];
    return dir > 0 ? { r: [e, [hx, hy]] } : { l: [e, [hx, hy]] };
  },
});

/** FOLLOW-THROUGH: a damped spring (about 2.2 swings a second, settles in ~0.8 s) driven by changes of the character's
 *  velocity (m/s, e.g. sideways screen velocity + vertical velocity). Integrated over the last 1.5 s, so it is a pure
 *  function of t. Returns wiggle -1..1 quantized to 1/4. */
export const followThrough = (vel: (t: number) => number, t: number, gain = 0.5) => {
  const h = 1 / 120, w = 2 * Math.PI * 2.2, z = 0.22;
  let x = 0, v = 0;
  for (let s = t - 1.5; s < t; s += h) {
    const a = (vel(s + h) - vel(s)) / h;              // the body's acceleration; the hair lags behind it
    v += (-w * w * x - 2 * z * w * v - a * gain * 0.06 * w * w) * h; x += v * h;
  }
  return clamp(quant(x, 0.25), -1, 1);
};

/** the per-frame state of a character for AliveActor.update */
export type AliveState = {
  /** feet on the ground (world) */
  pos: THREE.Vector3;
  /** world velocity (m/s): picks the front / three-quarter / back drawing; < 0.15 m/s counts as standing */
  vel?: THREE.Vector3;
  /** force a view instead of the automatic choice */
  view?: "front" | "back";
  /** the way the character faces while standing (world, on the ground); sweep it to turn on the spot. Walking uses vel. */
  heading?: THREE.Vector3;
  /** extra height above pos (jumps), card squash / stretch, card scale */
  lift?: number; sy?: number; scale?: number;
  /** words being spoken by this character (talkLevel); omit when silent */
  words?: Word[];
  /** world direction TOWARD the scene's key light (sun / main lamp): drives the soft shading side */
  key?: THREE.Vector3;
};

/** a LabActor card with the alive features. Call update(cam, t, state, pose) every frame (after the camera is placed). */
export class AliveActor extends LabActor {
  seed: number; light: number; view: "front" | "three" | "threeBack" | "back" = "front";
  /** soft 3D shading strength (0 = the old flat card) */
  soft = 1;
  constructor(parent: THREE.Object3D, o: Outfit, lights: LabLight[], seed = 3, light = -Math.PI / 4) {
    super(parent, o, { mode: "stand", expr: "neutral", light, seed }, lights);
    this.seed = seed; this.light = light;
  }
  /** which drawing for the direction the character faces (dir: the heading, or the velocity while walking):
   *  front -> three-quarter front -> (side: card squashed) -> three-quarter back -> back. A turn sweeps the heading
   *  through these, so it always shows in-between frames; spin = card width (squash-and-spin through the side). */
  pickView(cam: THREE.Camera, pos: THREE.Vector3, dir?: THREE.Vector3): { back: boolean; facing: -1 | 0 | 1; spin: number } {
    if (!dir || Math.hypot(dir.x, dir.z) < 1e-4) return { back: false, facing: 0, spin: 1 };
    const to = new THREE.Vector3(cam.position.x - pos.x, 0, cam.position.z - pos.z).normalize();
    const d = new THREE.Vector3(dir.x, 0, dir.z).normalize(), c = d.dot(to);
    const right = new THREE.Vector3(to.z, 0, -to.x);   // camera's screen-right on the ground (cam looking at the actor)
    const lat = (d.dot(right) >= 0 ? 1 : -1) as -1 | 1;
    const spin = quant(0.62 + 0.38 * clamp(Math.abs(c) / 0.45, 0, 1), 0.05);   // squash-and-spin through the side
    if (c < -0.6) return { back: true, facing: 0, spin: 1 };
    if (c < 0) return { back: true, facing: lat, spin };          // three-quarter back (and the far half of the side)
    if (c < 0.6) return { back: false, facing: lat, spin };       // three-quarter front (and the near half of the side)
    return { back: false, facing: 0, spin: 1 };
  }
  update(cam: THREE.Camera, t: number, st: AliveState, opts: FrontOpts = {}) {
    const s = st.scale ?? 1, moving = !!st.vel && st.vel.length() > 0.15;
    let back = false, facing: -1 | 0 | 1 = opts.facing ?? 0, spin = 1;
    if (st.view) back = st.view === "back";
    else { const v = this.pickView(cam, st.pos, moving ? st.vel : st.heading); back = v.back; spin = v.spin; if (!opts.facing) facing = v.facing; }
    this.view = back ? (facing ? "threeBack" : "back") : facing ? "three" : "front";
    const air = !!st.lift && st.lift > 0.01;
    const [bx, by] = moving || air ? [1, 1] : breath(t, this.seed);
    this.mesh.scale.set(s * bx * spin, s * by * (st.sy ?? 1), s);
    this.mesh.position.set(st.pos.x, st.pos.y + (st.lift ?? 0), st.pos.z); this.base.copy(this.mesh.position);
    this.face(cam);
    let light = opts.light ?? this.light;
    if (st.key) {                                     // key light projected onto the card plane -> canvas angle (y down)
      const e = this.mesh.matrixWorld.elements, L = st.key.clone().normalize();
      const lx = L.x * e[0] + L.y * e[1] + L.z * e[2], ly = L.x * e[4] + L.y * e[5] + L.z * e[6];
      light = quant(Math.atan2(-ly, lx), Math.PI / 12);
    }
    const talk = !back && st.words ? talkLevel(t, st.words) : 0;
    this.pose({
      seed: this.seed, ...opts, light, facing, back, soft: this.soft || undefined,
      blink: back ? 0 : (opts.blink ?? blinkLid(t, this.seed)),
      talk: talk || opts.talk || undefined,
      crouch: opts.crouch ? quant(opts.crouch, 0.125) : undefined, air: opts.air ? quant(opts.air, 0.125) : undefined,
      wiggle: opts.wiggle ? quant(opts.wiggle, 0.25) : undefined, tilt: opts.tilt ? quant(opts.tilt, 1) : undefined,
    });
  }
}
