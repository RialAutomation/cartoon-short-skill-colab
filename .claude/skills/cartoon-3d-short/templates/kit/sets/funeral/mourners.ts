// Fake Mourner cast: HER (traced FEMALE, black hair) in all black with the BIG hat + veil, and the mourners (MAIN /
// SECOND / FEMALE at adult + older ages, all in black). Faces / hair shapes are the recurring cast; only clothes change.
import type { Outfit } from "../../cast/toon";
import { dress } from "../../cast/cast_defs";
import { castLook, Who, Age, HairCol } from "../../cast/uniforms";

const BLACK_DRESS = { jacket: "#2b2b32", dress: "#2b2b32", trousers: "#1f1f25", pants: "#1f1f25", boots: "#141418", plain: true };
/** HER: knee-length black dress, long sleeves, black tights + low heels, black glove ball hands, the big hat + veil */
export const HER: Outfit = dress(castLook("female", "adult", "black"), { ...BLACK_DRESS, gloves: "#22222a",
  hatOnHair: { kind: "widebrim", col: "#2a2a31", band: "#141418", veil: true } });
/** the hat is off (tossed into the bin) */
export const HER_NOHAT: Outfit = { ...HER, hatOnHair: undefined };

const SUIT = { jacket: "#2c2e36", collar: "#ffffff", tie: "#16161b", trousers: "#25272e", pants: "#25272e", boots: "#1a1a1e", plain: false, buttons: "#16161b" };
const LADY = { ...BLACK_DRESS };
const m = (who: Who, age: Age, hair: HairCol | undefined, extra: Partial<Outfit> = {}) =>
  dress(castLook(who, age, hair), { ...(who === "female" ? LADY : SUIT), ...extra });
export type Mourner = { name: string; o: Outfit };
export const MOURNERS: Mourner[] = [
  { name: "main brown", o: m("main", "adult", "brown") },
  { name: "fem older bag", o: m("female", "older", undefined, { purse: "#3a2c26" }) },
  { name: "second older", o: m("second", "older") },
  { name: "fem blonde hat", o: m("female", "adult", "blonde", { hatOnHair: { kind: "cloche", col: "#232329", band: "#121216" } }) },
  { name: "second black", o: m("second", "adult", "black") },
  { name: "fem auburn", o: m("female", "adult", "auburn") },
  { name: "main older", o: m("main", "older") },
  { name: "main blonde", o: m("main", "adult", "blonde") },
  { name: "fem brown", o: m("female", "adult", "brown") },
  { name: "second auburn", o: m("second", "adult", "auburn") },
  { name: "fem older", o: m("female", "older", undefined, { hatOnHair: { kind: "cloche", col: "#232329", band: "#121216" } }) },
  { name: "main black", o: m("main", "adult", "black") },
];
/** the widow (older FEMALE, grey hair, black dress; pearls drawn by the scene) + two relatives */
export const WIDOW: Outfit = m("female", "older");
export const UNCLE: Outfit = m("main", "older");
export const AUNT: Outfit = m("female", "adult", "brown");
