// MARCO GENIO - timing (voice-over words, seconds after the leading-silence trim) + camera + acting per beat.
// Voice: audio/voice/voice.wav (72.58 s). Words: src/words.json (aligned to the pauses, see audio/voice/).
import * as THREE from "three";
import type { Expr } from "./kit/cast/toon";
import type { Word } from "./kit/cast/alive";
import { fakeWords } from "./kit/cast/alive";
import type { Icon } from "./bubbles";
import * as G from "./gestures";
import type { Pose } from "./gestures";
import WORDS from "./words.json";

export const FPS = 30;
export const VOICE_LEN = 72.579;
export const DUR = Math.ceil(VOICE_LEN * FPS);
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ helpers
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (x: number) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const ramp = (t: number, a: number, b: number) => sm((t - a) / (b - a));
/** the last value whose start time <= t */
const seq = <T,>(t: number, s: [number, T][]): T => { let v = s[0][1]; for (const [t0, x] of s) if (t >= t0) v = x; return v; };
const words = (a: number, b: number): Word[] => (WORDS as { w: string; s: number; e: number }[]).filter((w) => w.s >= a - 0.01 && w.e <= b + 0.01).map((w) => ({ start: w.s, end: w.e }));
const osc = (t: number, hz: number, ph = 0) => Math.sin((t * hz + ph) * Math.PI * 2);

export type Name = "marco" | "prof" | "giulia" | "luca";
/** spoken lines (quoted speech in the script): the speaker's mouth moves on these words only */
const SPEECH: Record<Name, Word[]> = {
  giulia: words(21.9, 26.95),
  marco: [...words(29.4, 32.4), ...words(46.0, 50.6), ...words(61.4, 62.6)],
  prof: words(56.4, 59.7),
  luca: [],
};
/** table talk shown while the narrator says they talk (small mouths, made-up syllables) */
const CHAT: Record<Name, Word[]> = {
  marco: fakeWords(0.05, 2.3, 3), giulia: [...fakeWords(9.45, 10.55, 5), ...fakeWords(0.1, 1.6, 9)], luca: [...fakeWords(10.6, 11.55, 7), ...fakeWords(1.7, 2.9, 13)],
  prof: [...fakeWords(11.6, 12.45, 11), ...fakeWords(37.8, 41.2, 17)],
};

export type Act = { expr: Expr; pose?: Pose; look?: number; headTilt?: number; tilt?: number; at: Name | "table" | "cam"; words?: Word[]; blink?: number };

/** what each diner does at time t. ty = the table-top line on the card (design y). */
export const act = (who: Name, t: number, ty: number): Act => {
  const W = [...SPEECH[who], ...CHAT[who]];
  if (who === "marco") {
    if (t < 2.44) return { expr: "sly", pose: G.fingerUp(ty, 1, osc(t, 1.6), "l"), at: "cam", words: W, headTilt: 3 * osc(t, 0.8) };
    if (t < 5.0) return { expr: seq(t, [[2.44, "smile_closed"], [3.6, "sly"]]), pose: G.palm(ty, osc(t, 0.7) > 0 ? 1 : -1, 0.6 + 0.4 * Math.abs(osc(t, 0.7))), at: "table", headTilt: -3 };
    if (t < 9.3) return { expr: seq(t, [[5.0, "smile_closed"], [6.6, "smile"], [8.0, "eager"]]), pose: G.rest(ty, 0.5 + 0.5 * osc(t, 2.2)), at: "table", look: seq(t, [[5, 10], [6.6, 1], [8.0, 10]]) };
    if (t < 14.1) return { expr: seq(t, [[9.3, "smile"], [11.6, "neutral"], [12.4, "awe"]]), pose: G.rest(ty), at: seq(t, [[9.3, "giulia"], [10.6, "luca"], [11.6, "prof"], [12.4, "table"]]) as Name, look: seq(t, [[9.3, -1], [10.6, 0], [11.6, 1], [12.4, 0]]) };
    if (t < 16.1) return { expr: "puzzled", pose: G.rest(ty), at: "table", look: seq(t, [[14.1, -1], [14.45, 1], [14.8, -1], [15.15, 1], [15.5, 0]]), headTilt: seq(t, [[14.1, -4], [14.8, 4], [15.5, 0]]) };
    if (t < 19.3) return { expr: seq(t, [[16.1, "sly"], [17.6, "whistle"]]), pose: G.chin(ty, 0.5 + 0.5 * osc(t, 1.4)), at: "prof", headTilt: 6 * osc(t, 1.9) };
    if (t < 27.3) return { expr: seq(t, [[19.3, "neutral"], [22.0, "smile"], [24.4, "sly"]]), pose: seq(t, [[19.3, G.rest(ty)], [23.2, G.chin(ty, 0.5 + 0.5 * osc(t, 1.2))]]), at: "giulia", headTilt: seq(t, [[19.3, 0], [23.2, 4]]) };
    if (t < 29.4) return { expr: "sly", pose: G.proud(ramp(t, 27.4, 28.0)), at: "table", headTilt: -5 * ramp(t, 27.4, 28.2) };
    if (t < 32.9) return { expr: seq(t, [[29.4, "sly"], [30.7, "smile_closed"]]), pose: G.fingerUp(ty, ramp(t, 29.4, 29.8), osc(t, 1.2)), at: "table", words: W, headTilt: -4 };
    if (t < 35.2) return { expr: seq(t, [[32.9, "smile_closed"], [33.9, "whistle"]]), pose: G.proud(1), at: "table", headTilt: -3, look: seq(t, [[32.9, 0], [33.9, -1]]) };
    if (t < 37.7) return { expr: seq(t, [[35.2, "whistle"], [36.3, "sly"]]), pose: G.rest(ty, 0.5 + 0.5 * osc(t, 0.9)), at: "table", look: seq(t, [[35.2, 1], [36.3, -1]]) };
    if (t < 41.8) return { expr: seq(t, [[37.7, "neutral"], [39.4, "smile"]]), pose: G.rest(ty), at: "prof", headTilt: seq(t, [[37.7, 0], [39.4, 3]]) };
    if (t < 43.75) {
      const reach = ramp(t, 41.85, 42.25) * (1 - ramp(t, 43.35, 43.7)), sip = ramp(t, 42.35, 42.75) * (1 - ramp(t, 43.0, 43.35));
      return { expr: sip > 0.6 ? "focus" : "sly", pose: G.waterInHand(ty, sip, 24 * reach), at: "table", look: 10 };
    }
    if (t < 45.9) return { expr: "sly", pose: G.glassesPush(ty, Math.abs(osc(t - 43.75, 1.1))), at: "prof", headTilt: -3 };
    if (t < 50.9) return { expr: seq(t, [[45.9, "whistle"], [47.6, "sly"], [49.0, "whistle"]]), pose: G.palm(ty, 1, 0.4 + 0.6 * Math.abs(osc(t, 0.6))), at: "prof", words: W, headTilt: -6 };
    if (t < 53.8) return { expr: seq(t, [[50.9, "whistle"], [52.2, "smile_closed"]]), pose: G.proud(1), at: "table", headTilt: -5, look: seq(t, [[50.9, 0], [52.2, 1]]) };
    if (t < 60.1) return { expr: seq(t, [[53.8, "smile"], [56.4, "neutral"], [58.0, "smile"]]), pose: G.rest(ty), at: "prof", headTilt: 3 * osc(t, 0.5) };
    if (t < 62.9) return { expr: seq(t, [[60.1, "smile_closed"], [61.4, "sly"]]), pose: G.proud(ramp(t, 60.2, 60.7)), at: "prof", words: W, headTilt: -4 };
    if (t < 66.3) return { expr: seq(t, [[62.9, "smile"], [63.6, "puzzled"], [64.7, "nervous"]]), pose: G.shrug(ramp(t, 64.6, 65.2)), at: seq(t, [[62.9, "prof"], [63.6, "luca"], [64.3, "giulia"]]) as Name, look: seq(t, [[62.9, 1], [63.6, 0], [64.3, -1]]) };
    if (t < 71.6) return { expr: seq(t, [[66.3, "smile_closed"], [68.6, "puzzled"], [70.0, "smile_closed"]]), pose: G.shrug(0.6 + 0.4 * Math.abs(osc(t, 0.5))), at: "table", headTilt: seq(t, [[66.3, -4], [68.6, 4], [70.0, -2]]) };
    return { expr: "sly", pose: G.fingerUp(ty, ramp(t, 71.6, 72.2), osc(t, 1.6), "l"), at: "cam", headTilt: 3 * osc(t, 0.8) };
  }
  if (who === "prof") {
    if (t < 2.44) return { expr: seq(t, [[0, "startled"], [1.1, "puzzled"]]), pose: G.rest(ty), at: "marco", tilt: -3 };
    if (t < 5.0) return { expr: seq(t, [[2.44, "worried"], [3.7, "puzzled"]]), pose: G.steeple(1), at: "marco" };
    if (t < 9.3) return { expr: seq(t, [[5.0, "neutral"], [7.0, "eager"]]), pose: G.book(ty, ramp(t, 5.0, 5.4)), at: "table", look: 10 };
    if (t < 11.6) return { expr: seq(t, [[9.3, "neutral"], [10.6, "awe"]]), pose: G.book(ty, 1 - ramp(t, 9.3, 9.7)), at: seq(t, [[9.3, "giulia"], [10.6, "luca"]]) as Name };
    if (t < 12.45) return { expr: "eager", pose: G.palm(ty, -1, 0.5 + 0.5 * ramp(t, 11.6, 11.9)), at: "luca", words: W };
    if (t < 14.1) return { expr: "awe", pose: G.palm(ty, -1, 1), at: "table", look: -1 };
    if (t < 19.3) return { expr: seq(t, [[14.1, "smile"], [16.2, "neutral"], [17.8, "awe"]]), pose: G.steeple(0.6 + 0.4 * osc(t, 1.1)), at: seq(t, [[14.1, "luca"], [16.2, "marco"]]) as Name };
    if (t < 29.4) return { expr: seq(t, [[19.3, "neutral"], [22.0, "awe"], [27.4, "neutral"]]), pose: G.steeple(1), at: seq(t, [[19.3, "giulia"], [27.0, "marco"]]) as Name };
    if (t < 32.9) return { expr: seq(t, [[29.4, "neutral"], [31.6, "startled"]]), pose: G.steeple(1 - ramp(t, 31.6, 32.0)), at: "marco" };
    if (t < 35.2) return { expr: seq(t, [[32.9, "startled"], [33.8, "dazed"], [34.3, "startled"]]), pose: G.rest(ty), at: "marco", blink: seq(t, [[32.9, 0], [33.6, 1], [33.75, 0]]) };
    if (t < 37.7) return { expr: seq(t, [[35.2, "firm"], [36.3, "eager"]]), pose: G.steeple(ramp(t, 35.4, 36.0)), at: "marco", tilt: 3 * ramp(t, 35.3, 36.5) };
    if (t < 41.8) return { expr: seq(t, [[37.7, "eager"], [39.5, "puzzled"]]), pose: seq(t, [[37.7, G.steeple(1)], [39.5, G.palm(ty, -1, ramp(t, 39.5, 39.9))]]), at: "marco", words: W, tilt: 4 };
    if (t < 45.9) return { expr: seq(t, [[41.8, "puzzled"], [43.8, "neutral"]]), pose: G.steeple(1), at: "marco", look: seq(t, [[41.8, -1], [43.8, 0]]) };
    if (t < 51.0) return { expr: seq(t, [[45.9, "neutral"], [47.5, "startled"], [49.2, "stern"]]), pose: G.steeple(1 - ramp(t, 47.5, 47.9)), at: "marco", tilt: -3 * ramp(t, 47.5, 48.0) };
    if (t < 53.8) return { expr: seq(t, [[51.0, "stern"], [52.4, "neutral"]]), pose: G.rest(ty), at: "marco", blink: seq(t, [[51, 0], [52.2, 1], [52.35, 0]]) };
    if (t < 56.4) return { expr: seq(t, [[53.8, "neutral"], [54.4, "smile"], [55.2, "smile_closed"]]), pose: G.steeple(ramp(t, 54.2, 54.8)), at: "marco", tilt: -3 * ramp(t, 54.0, 55.0) };
    if (t < 60.1) return { expr: seq(t, [[56.4, "smile_closed"], [57.7, "smile"]]), pose: seq(t, [[56.4, G.steeple(1)], [57.7, G.palm(ty, -1, ramp(t, 57.7, 58.1))]]), at: "marco", words: W };
    if (t < 62.9) return { expr: seq(t, [[60.1, "smile"], [62.2, "startled"]]), pose: G.palm(ty, -1, 1 - ramp(t, 60.2, 60.8)), at: "marco" };
    if (t < 66.3) return { expr: seq(t, [[62.9, "startled"], [63.3, "chuckle" as Expr]]), pose: G.slap(ty, Math.abs(osc(t, 1.8)), "l"), at: "marco", tilt: t > 63.3 ? 3 * osc(t, 3.5) : 0 };
    if (t < 71.6) return { expr: seq(t, [[66.3, "chuckle" as Expr], [67.6, "smile_closed"], [69.4, "smile_closed"]]), pose: G.steeple(1), at: "marco", tilt: 2 * osc(t, 1.5) };
    return { expr: seq(t, [[71.6, "puzzled"], [72.2, "startled"]]), pose: G.rest(ty), at: "marco", tilt: -3 * ramp(t, 71.6, 72.3) };
  }
  if (who === "giulia") {
    if (t < 2.44) return { expr: seq(t, [[0, "startled"], [1.2, "puzzled"]]), pose: G.wine(ty, 1), at: "marco" };
    if (t < 5.0) return { expr: seq(t, [[2.44, "smile"], [3.4, "awe"]]), pose: G.wine(ty, 1), at: seq(t, [[2.44, "luca"], [3.4, "marco"]]) as Name, words: W };
    if (t < 9.3) return { expr: seq(t, [[5.0, "smile_closed"], [6.8, "smile"]]), pose: G.wine(ty, 1 - 0.3 * Math.abs(osc(t, 0.4))), at: "luca" };
    if (t < 10.6) return { expr: "awe", pose: G.palm(ty, 1, 0.5 + 0.5 * ramp(t, 9.4, 9.7)), at: "luca", words: W };
    if (t < 19.3) return { expr: seq(t, [[10.6, "smile"], [11.6, "awe"], [14.1, "smile_closed"], [16.4, "smile"]]), pose: G.wine(ty, ramp(t, 10.7, 11.2)), at: seq(t, [[10.6, "luca"], [11.6, "prof"], [14.1, "luca"], [16.4, "marco"]]) as Name };
    if (t < 21.9) return { expr: seq(t, [[19.3, "smile"], [20.4, "awe"]]), pose: G.wine(ty, 1 - ramp(t, 19.5, 20.2)), at: "marco" };
    if (t < 27.3) return { expr: seq(t, [[21.9, "awe"], [24.6, "awe"]]), pose: G.palm(ty, -1, 0.5 + 0.5 * Math.abs(osc(t, 0.45))), at: "marco", words: W, tilt: 3 };
    if (t < 32.9) return { expr: seq(t, [[27.3, "awe"], [29.4, "neutral"], [31.6, "startled"]]), pose: G.rest(ty), at: "marco" };
    if (t < 35.2) return { expr: seq(t, [[32.9, "startled"], [34.0, "worried"]]), pose: G.handMouth(ty), at: seq(t, [[32.9, "marco"], [34.0, "luca"]]) as Name };
    if (t < 41.8) return { expr: seq(t, [[35.2, "worried"], [37.7, "neutral"], [39.5, "awe"]]), pose: G.rest(ty), at: seq(t, [[35.2, "prof"], [39.5, "marco"]]) as Name };
    if (t < 45.9) return { expr: seq(t, [[41.8, "puzzled"], [44.0, "neutral"]]), pose: G.wine(ty, ramp(t, 42.0, 42.5)), at: "marco" };
    if (t < 51.0) return { expr: seq(t, [[45.9, "neutral"], [47.4, "startled"], [49.0, "angry"]]), pose: G.wine(ty, 1 - ramp(t, 47.4, 47.9)), at: "marco" };
    if (t < 53.8) return { expr: seq(t, [[51.0, "stern"], [52.3, "worried"]]), pose: G.handMouth(ty), at: seq(t, [[51.0, "marco"], [52.3, "prof"]]) as Name };
    if (t < 62.9) return { expr: seq(t, [[53.8, "puzzled"], [57.0, "awe"], [60.1, "puzzled"]]), pose: G.rest(ty), at: seq(t, [[53.8, "prof"], [60.1, "marco"]]) as Name };
    if (t < 66.3) return { expr: seq(t, [[62.9, "startled"], [63.4, "chuckle" as Expr]]), pose: t < 63.4 ? G.rest(ty) : G.handMouth(ty), at: "marco", tilt: t > 63.4 ? 3 * osc(t, 3.2, 0.3) : 0 };
    if (t < 71.0) return { expr: seq(t, [[66.3, "smile_closed"], [68.0, "smile_closed"]]), pose: G.wine(ty, ramp(t, 66.5, 67.2)), at: seq(t, [[66.3, "marco"], [68.0, "luca"]]) as Name, tilt: 2 * osc(t, 1.2) };
    return { expr: seq(t, [[71.0, "smile"], [71.9, "startled"]]), pose: G.wine(ty, 1), at: "marco" };
  }
  // luca
  if (t < 5.0) return { expr: seq(t, [[0, "sly"], [1.7, "smile"], [3.4, "sly"]]), pose: seq(t, [[0, G.forkUp(ty, 0.3)], [1.7, G.palm(ty, -1, 0.7)], [3.0, G.forkUp(ty, 0.3)]]), at: seq(t, [[0, "giulia"], [3.4, "marco"]]) as Name, words: W };
  if (t < 9.3) return { expr: seq(t, [[5.0, "neutral"], [7.0, "smile_closed"]]), pose: G.forkUp(ty, Math.abs(osc(t, 0.6))), at: "table", look: 10 };
  if (t < 10.6) return { expr: "smile", pose: G.rest(ty), at: "giulia" };
  if (t < 11.6) return { expr: "eager", pose: G.palm(ty, 1, 0.5 + 0.5 * ramp(t, 10.6, 10.9)), at: "prof", words: W };
  if (t < 19.3) return { expr: seq(t, [[11.6, "sly"], [14.1, "smile"], [16.4, "neutral"]]), pose: G.forkUp(ty, seq(t, [[11.6, 0], [14.1, 0.5], [15.0, 0.9], [15.6, 0.2]])), at: seq(t, [[11.6, "prof"], [14.1, "giulia"], [16.4, "marco"]]) as Name };
  if (t < 29.4) return { expr: seq(t, [[19.3, "sly"], [22.0, "neutral"], [25.0, "sly"]]), pose: G.forkUp(ty, 0.15), at: seq(t, [[19.3, "giulia"], [25.0, "marco"]]) as Name };
  if (t < 35.2) return { expr: seq(t, [[29.4, "neutral"], [31.6, "startled"], [33.6, "dazed"], [34.2, "startled"]]), pose: G.forkUp(ty, 0.15 + 0.6 * ramp(t, 29.8, 30.5)), at: "marco" };
  if (t < 41.8) return { expr: seq(t, [[35.2, "stern"], [37.7, "neutral"]]), pose: G.forkUp(ty, 0.75 * (1 - ramp(t, 35.3, 36.0))), at: seq(t, [[35.2, "giulia"], [37.0, "prof"]]) as Name };
  if (t < 45.9) return { expr: seq(t, [[41.8, "puzzled"], [43.9, "sly"]]), pose: G.rest(ty), at: "marco" };
  if (t < 51.0) return { expr: seq(t, [[45.9, "sly"], [47.6, "startled"], [49.4, "stern"]]), pose: G.rest(ty, 0.3 + 0.7 * ramp(t, 47.6, 48.0)), at: "marco", tilt: -3 * ramp(t, 47.6, 48.0) };
  if (t < 53.8) return { expr: seq(t, [[51.0, "stern"], [52.4, "puzzled"]]), pose: G.rest(ty), at: seq(t, [[51.0, "marco"], [52.4, "giulia"]]) as Name };
  if (t < 62.9) return { expr: seq(t, [[53.8, "neutral"], [57.0, "sly"], [60.1, "neutral"]]), pose: G.rest(ty), at: seq(t, [[53.8, "prof"], [60.1, "marco"]]) as Name };
  if (t < 66.3) return { expr: seq(t, [[62.9, "startled"], [63.2, "chuckle" as Expr]]), pose: t < 63.2 ? G.rest(ty) : G.slap(ty, Math.abs(osc(t, 2.1)), "r"), at: "marco", tilt: t > 63.2 ? 3 * osc(t, 3.8, 0.6) : 0 };
  if (t < 71.0) return { expr: seq(t, [[66.3, "smile_closed"], [68.2, "sly"]]), pose: G.rest(ty), at: seq(t, [[66.3, "marco"], [68.2, "giulia"]]) as Name, tilt: 2 * osc(t, 1.3) };
  return { expr: "sly", pose: G.forkUp(ty, 0.3 * ramp(t, 71.0, 71.6)), at: "giulia" };
};

// ------------------------------------------------------------------ bubbles
export type BubbleCue = { at: Name | "centre"; icon: Icon; t0: number; t1: number; spin?: number; size?: number; side?: number };
export const BUBBLES: BubbleCue[] = [
  { at: "marco", icon: "tumble", t0: 2.6, t1: 4.75, spin: 0.5 },
  { at: "giulia", icon: "chart", t0: 9.45, t1: 10.75 },
  { at: "luca", icon: "column", t0: 10.6, t1: 11.75 },
  { at: "prof", icon: "dome", t0: 11.62, t1: 12.55, spin: 0.8 },
  { at: "centre", icon: "atom", t0: 12.35, t1: 14.0, spin: 0.9, size: 1.35 },
  { at: "marco", icon: "quest", t0: 14.2, t1: 16.1, spin: 0.6 },
  { at: "marco", icon: "bulb", t0: 16.35, t1: 19.1, spin: 0.4 },
  { at: "giulia", icon: "galaxy", t0: 22.8, t1: 27.0, spin: 0.25 },
  { at: "marco", icon: "update", t0: 30.65, t1: 33.0 },
  { at: "marco", icon: "bulb", t0: 67.1, t1: 71.9, spin: 0.4, side: -1 },
  { at: "marco", icon: "bulbOff", t0: 69.25, t1: 71.9, side: 1 },
];
/** pop state of a cue: in over 0.25 s with overshoot, out over 0.2 s */
export const popOf = (c: BubbleCue, t: number) => clamp((t - c.t0) / 0.25) * (1 - clamp((t - (c.t1 - 0.2)) / 0.2));
/** the icon animation 0..1 (update = progress of the "aggiornamento" word) */
export const iconK = (c: BubbleCue, t: number) => c.icon === "update" ? clamp((t - 30.7) / 1.65) : (((t - c.t0) * (c.spin ?? 0)) % 1 + 1) % 1;
/** HOOK: little topic bubbles shooting out of Marco toward the camera (periodic over the loop seam) */
export const FLIGHTS: { icon: Icon; t0: number }[] = [
  { icon: "chart", t0: -0.62 }, { icon: "atom", t0: -0.1 }, { icon: "column", t0: 0.45 }, { icon: "galaxy", t0: 1.0 }, { icon: "dome", t0: 1.55 },
];
export const FLIGHT_DUR = 1.15;

// ------------------------------------------------------------------ camera: one continuous take (time-based Catmull-Rom,
// closed loop: the last key IS the first key, so the last frame flows straight into frame 0)
type Key = { t: number; pos: THREE.Vector3; look: THREE.Vector3; fov: number };
const K = (t: number, p: number[], l: number[], fov: number): Key => ({ t, pos: V(p[0], p[1], p[2]), look: V(l[0], l[1], l[2]), fov });
export const KEYS: Key[] = [   // generated by scripts/keys.py (framing checked with scripts/camcheck.py)
  K(0.0, [-0.700, 1.600, 2.100], [-0.832, 1.260, -0.476], 42),   // F0
  K(2.3, [-0.375, 1.280, 1.381], [-0.975, 1.260, -0.102], 40),   // inMarc
  K(4.4, [-0.125, 1.360, 1.370], [-0.975, 1.300, -0.102], 40),   // marcB
  K(7.2, [1.000, 1.900, 3.400], [0.325, 1.210, -0.600], 46),   // guests
  K(9.6, [-0.074, 1.260, 1.108], [-0.490, 1.300, -0.849], 40),   // econ
  K(10.9, [0.006, 1.260, 1.092], [0.490, 1.300, -0.849], 40),   // philo
  K(12.0, [-0.025, 1.280, 1.630], [0.975, 1.300, -0.102], 40),   // polit
  K(13.6, [1.000, 2.250, 3.400], [0.325, 1.210, -0.600], 46),   // atom
  K(15.1, [-0.075, 1.280, 1.456], [-0.975, 1.280, -0.102], 40),   // lost
  K(18.0, [0.163, 1.340, 1.161], [-0.975, 1.300, -0.102], 38),   // nod
  K(20.6, [-0.276, 1.300, 1.190], [-0.490, 1.220, -0.849], 40),   // giuTurn
  K(24.2, [-0.616, 1.280, 0.947], [-0.490, 1.300, -0.849], 38),   // giuAsk
  K(26.6, [-0.800, 2.200, 2.000], [-0.732, 1.210, -0.476], 40),   // swing
  K(28.6, [-0.130, 1.280, 1.487], [-0.975, 1.200, -0.102], 40),   // sicuro
  K(31.6, [0.054, 1.320, 1.313], [-0.975, 1.320, -0.102], 38),   // update
  K(33.8, [0.800, 2.200, 2.000], [0.732, 1.210, -0.476], 40),   // stare
  K(36.9, [-0.004, 1.260, 1.348], [0.975, 1.220, -0.102], 38),   // profIn
  K(40.2, [-0.721, 1.300, 0.957], [0.975, 1.220, -0.102], 38),   // profAsk
  K(42.6, [0.060, 1.160, 1.431], [-0.975, 1.040, -0.102], 42),   // water
  K(44.8, [-0.304, 1.260, 1.405], [-0.975, 1.200, -0.102], 38),   // glasses
  K(48.0, [0.380, 1.360, 1.300], [-0.975, 1.160, -0.102], 40),   // prefer
  K(50.5, [0.000, 1.900, 2.800], [0.000, 1.210, -0.849], 40),   // react
  K(52.9, [-1.000, 1.900, 3.400], [-0.325, 1.210, -0.600], 46),   // silence
  K(55.4, [0.021, 1.260, 1.424], [0.975, 1.220, -0.102], 38),   // pSmile
  K(58.9, [-0.356, 1.300, 1.183], [0.975, 1.220, -0.102], 38),   // pAsk
  K(60.8, [-0.075, 1.260, 1.456], [-0.975, 1.200, -0.102], 40),   // mSmile
  K(62.4, [-0.357, 1.280, 1.427], [-0.975, 1.220, -0.102], 38),   // disocc
  K(64.8, [1.000, 2.200, 3.200], [0.325, 1.210, -0.600], 46),   // laugh
  K(67.0, [-0.800, 2.200, 2.000], [-0.732, 1.210, -0.476], 40),   // orbit
  K(69.8, [0.116, 1.380, 1.514], [-0.975, 1.380, -0.102], 42),   // genio
  K(72.579, [-0.700, 1.600, 2.100], [-0.832, 1.260, -0.476], 42),   // F0
];
const hermite = (p0: THREE.Vector3, p1: THREE.Vector3, m0: THREE.Vector3, m1: THREE.Vector3, s: number) => {
  const s2 = s * s, s3 = s2 * s;
  return p0.clone().multiplyScalar(2 * s3 - 3 * s2 + 1).addScaledVector(m0, s3 - 2 * s2 + s).addScaledVector(p1, -2 * s3 + 3 * s2).addScaledVector(m1, s3 - s2);
};
const tangent = (i: number, f: (k: Key) => THREE.Vector3) => {
  const n = KEYS.length - 1;   // last key == first key
  const prev = i === 0 ? KEYS[n - 1] : KEYS[i - 1], next = i === n ? KEYS[1] : KEYS[i + 1];
  const tp = i === 0 ? prev.t - VOICE_LEN : prev.t, tn = i === n ? next.t + VOICE_LEN : next.t;
  return f(next).clone().sub(f(prev)).multiplyScalar(1 / (tn - tp));
};
export const camAt = (t: number) => {
  t = ((t % VOICE_LEN) + VOICE_LEN) % VOICE_LEN;
  let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1].t <= t) i++;
  const a = KEYS[i], b = KEYS[i + 1], d = b.t - a.t, s = (t - a.t) / d;
  const pos = hermite(a.pos, b.pos, tangent(i, (k) => k.pos).multiplyScalar(d), tangent(i + 1, (k) => k.pos).multiplyScalar(d), s);
  const look = hermite(a.look, b.look, tangent(i, (k) => k.look).multiplyScalar(d), tangent(i + 1, (k) => k.look).multiplyScalar(d), s);
  const fov = a.fov + (b.fov - a.fov) * sm(s);
  return { pos, look, fov };
};
