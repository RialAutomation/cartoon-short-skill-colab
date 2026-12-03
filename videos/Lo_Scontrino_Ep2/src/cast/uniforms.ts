// KIT: the only allowed character variations (KIT_PLAN.md batch 1). Faces, hair SHAPES and heads always come from the
// recurring cast (MAIN, SECOND, FEMALE); the swaps below change ONLY hair colour, size, clothes and hats (hats sit ON the hair).
import type { Outfit } from "./toon";
import { MAIN_LOOK, SECOND_LOOK, FEMALE_LOOK, Look, Clothes, dress } from "./cast_defs";

/** natural hair colours (the only hair swap) */
export const HAIR = { brown: "#7a4524", blonde: "#d8b060", black: "#2a1a12", auburn: "#9a4a26", grey: "#a9a7a2" } as const;
export type HairCol = keyof typeof HAIR;
/** sizes: adult (as drawn), teen (adult drawing, card scale 0.9, slightly shorter legs), kid (the kid build), older (grey hair) */
export type Age = "adult" | "teen" | "kid" | "older";
/** card scale per age (use as the AliveActor / card mesh scale multiplier) */
export const AGE_SCALE: Record<Age, number> = { adult: 1, teen: 0.9, kid: 0.74, older: 0.98 };

export type Who = "female" | "main" | "second";
const LOOKS: Record<Who, Look> = { female: FEMALE_LOOK, main: MAIN_LOOK, second: SECOND_LOOK };

/** a cast member at an age with a hair colour (shape never changes) */
export const castLook = (who: Who, age: Age = "adult", hair?: HairCol): Look => {
  const L: Look = { ...LOOKS[who] };
  if (hair) L.hair = HAIR[hair];
  if (age === "older") { L.hair = HAIR.grey; if (who !== "female") L.build = "stout"; }
  if (age === "kid") L.build = "kid";
  if (age === "teen") L.legK = (L.legK ?? 1) * 0.94;
  return L;
};

// ---- uniforms (clothes only; dress(castLook(...), UNIFORM)) ----
/** state trooper: tan shirt, campaign hat ON the hair, badge, tie, dark trousers */
export const TROOPER: Clothes = { jacket: "#c2ae84", collar: "#c2ae84", tie: "#2a2a30", badge: "#e8c45a", trousers: "#3a3c44", pants: "#3a3c44", boots: "#1e1e22", campaign: "#8a7350", plain: false, buttons: "#6a5a40" };
/** city police: navy shirt, uniform cap ON the hair, badge, tie */
export const CITY_POLICE: Clothes = { jacket: "#2e3e66", collar: "#2e3e66", tie: "#141418", badge: "#e8c45a", trousers: "#232a3c", pants: "#232a3c", boots: "#1e1e22", capOnHair: "#1f2a48", plain: false, buttons: "#c8b060" };
/** store worker: blue work vest over a light shirt, khaki trousers */
export const STORE_WORKER: Clothes = { jacket: "#e8e4da", vest: "#2f6eb8", trousers: "#9a8462", pants: "#9a8462", boots: "#3a2a20", plain: true };
/** casual: open zip-up hoodie over a tee, jeans, trainers */
export const CASUAL: Clothes = { jacket: "#e8e2d4", hoodie: "#4f8a6a", jeans: "#3e5f8f", trousers: undefined, pants: "#3e5f8f", boots: "#f0ece4", plain: true };

/** trooper hair: the parted cut sits clean under the campaign hat for MAIN / SECOND (FEMALE keeps her traced ponytail) */
export const uniformed = (who: Who, age: Age, u: Clothes, hair?: HairCol): Outfit => {
  const L = castLook(who, age, hair);
  if (who !== "female" && (u.campaign || u.capOnHair)) L.hairStyle = "parted";
  return dress(L, u);
};

/** ELDERLY CAST (user 2026-11-14, references/user_refs/cast_grandpa_grandma_2026-11-14.png (OLD, REPLACED 2026-11-16 by cast_grandpa_grandma_2026-11-16.png: new full-hair Grandpa; re-trace)): GRANDPA = MAIN's friendly
 *  face, bald top + grey ear tufts, stout; GRANDMA = the FEMALE face (lashes), grey hair cap + bun on top. Default clothes
 *  = the sheet (olive sweater + brown trousers / lavender cardigan + purple skirt); outfits may change per story. */
export const GRANDPA_CLOTHES: Clothes = { jacket: "#56603f", trousers: "#8a5a32", pants: "#8a5a32", boots: "#7a4220", plain: true };
export const GRANDMA_CLOTHES: Clothes = { jacket: "#cdb6d6", hoodie: "#9a7aa4", trousers: undefined, pants: "#3a3038", dress: "#5a3e66", boots: "#4a3c3a", plain: true };
/** NEW GRANDPA (user 2026-11-16 16:45, references/user_refs/cast_grandpa_grandma_2026-11-16.png): MAIN's friendly face
 *  with FULL WAVY GREY HAIR traced from the sheet (hair_grandpa.ts, trace_elder.py). The sheet's clothes are NOT used:
 *  every video spells out an outfit (e.g. KEEPER below). Old bald look: elder("grandpa", {}, "bald") for old videos only. */
export const GRANDPA_GREY = "#cfcbc5";
/** Lighthouse keeper (2026-11-16): chunky navy wool fisherman's sweater with a rolled neck, charcoal work trousers,
 *  brown leather boots, no hat */
export const KEEPER: Clothes = { jacket: "#2b3b5e", trousers: "#3b3c40", pants: "#3b3c40", boots: "#6b4226", plain: true, fisherman: true, mittens: true };
export const elder = (who: "grandpa" | "grandma", clothes: Clothes = {}, grandpaHair: "wavy" | "bald" = "wavy"): Outfit => {
  const L = castLook(who === "grandpa" ? "main" : "female", "older");
  L.hairStyle = who === "grandpa" ? grandpaHair : "bun"; L.hair = who === "grandpa" && grandpaHair === "wavy" ? GRANDPA_GREY : HAIR.grey;
  return dress(L, { ...(who === "grandpa" ? GRANDPA_CLOTHES : GRANDMA_CLOTHES), ...clothes });
};

/** MARINE CORPS woodland MARPAT utilities (Soldier's Meal 2026-11-15, references/user_refs/cast_marine_utilities_2026-11-15.png):
 *  pixel-camo blouse + trousers, eight-point cover ON the hair, Corporal collar pins, EGA, rolled sleeves, coyote boots.
 *  Any cast member: dress(castLook("main"), MARINE_UTILITIES); drop the cover with { ...o, cover8: false }. */
export const MARINE_UTILITIES: Clothes = { jacket: "#6a6b48", marpat: true, cover8: true, trousers: "#5d6440", pants: "#5d6440", boots: "#a8835a", plain: true };
