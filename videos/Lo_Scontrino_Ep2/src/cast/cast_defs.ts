// The recurring cast for every video. Approved look: references/user_refs/cast_sheet_approved_2026-11-04.png (v2).
// No hero / villain roles: MAIN and SECOND are just two characters; either can play any part a story needs.
// A character = a LOOK (face, hair, skin, height: never changes) + CLOTHES (change every video to fit the story).
// Drawn by ./toon.ts.
import type { Outfit, Expr } from "./toon";

/** who a character is: identical in every video */
export type Look = Pick<Outfit, "hat" | "hair" | "hairStyle" | "face" | "skin" | "legK" | "build" | "moustache" | "lady" | "blush">;
/** what they wear: any Outfit field (jacket = shirt colour, trousers / jeans / shorts, boots, hat, tie, vest...).
 *  A hat replaces the hair. Set a field to undefined to drop it from the base (e.g. { trousers: undefined, jeans: ... }). */
export type Clothes = Partial<Outfit>;

/** MAIN CHARACTER: messy spiky dark-brown hair, friendly face (dot eyes, arched brows), head a bit wider at the cheeks
 *  and flatter on top, a little shorter. */
export const MAIN_LOOK: Look = { hat: "hair", hair: "#7a4424", hairStyle: "spiky", face: "friendly", legK: 1 };
/** SECOND CHARACTER: slicked-back brown quiff with loose strands, half-closed eyes, heavy brows, smirk, a taller egg
 *  head, a little taller overall. */
export const SECOND_LOOK: Look = { hat: "hair", hair: "#74401f", hairStyle: "slick", face: "smug", legK: 1.1 };
/** FEMALE CHARACTER (user's sheet 2026-11-09, references/user_refs/cast_sheet_with_female_2026-11-09.png): brown hair
 *  swept up into a high PONYTAIL with a purple hair tie (traced: hair_female.ts, trace_hair.py female), side-swept
 *  fringe, the ear showing; the friendly face with small lashes (no blush), line smile, same head, outline, peach skin. */
export const FEMALE_LOOK: Look = { hat: "hair", hair: "#7a4524", hairStyle: "female", face: "friendly", legK: 0.97, lady: true, blush: false };

/** KIDS (user's kids sheet references/user_refs/kids_and_expressions_ref_2026-11-11.png, traced 2026-11-15 by
 *  templates/cast/trace_kids.py): GIRL = shoulder-length wavy brown hair with side-swept bangs, the FEMALE face (lashes);
 *  BOY = short spiky brown hair like a small MAIN. Use with AGE_SCALE.kid. */
export const GIRL_LOOK: Look = { hat: "hair", hair: "#7a4524", hairStyle: "girl", face: "friendly", legK: 1, lady: true, blush: false, build: "kid" };
export const BOY_LOOK: Look = { hat: "hair", hair: "#7a4424", hairStyle: "boy", face: "friendly", legK: 1, build: "kid" };

/** BASE outfit for both (colours sampled from the approved sheet): plain flat light-grey tee, black legs, brown shoes */
export const BASE: Clothes = { jacket: "#bbbcc1", trousers: "#1c1c20", pants: "#1c1c20", boots: "#5a321c", plain: true };

/** dress a look: base clothes, then the video's own clothes on top */
export const dress = (look: Look, clothes: Clothes = {}): Outfit => ({ ...BASE, ...look, ...clothes } as Outfit);

export const MAIN: Outfit = dress(MAIN_LOOK);
export const SECOND: Outfit = dress(SECOND_LOOK);
export const FEMALE: Outfit = dress(FEMALE_LOOK);
/** older code names (file labels only, not roles) */
export const HERO_LOOK = MAIN_LOOK, RIVAL_LOOK = SECOND_LOOK, HERO = MAIN, RIVAL = SECOND;

/** example outfits for a video (use: dress(MAIN_LOOK, SUIT)); add new ones per story, never change the LOOKs */
export const SUIT: Clothes = { jacket: "#3a3f4a", collar: "#ffffff", tie: "#a8323a", trousers: "#2e323a", boots: "#2a1f1a" };
export const HI_VIS: Clothes = { jacket: "#8a9098", vest: "#f2a531", boots: "#5a3a22" };
export const JUMPSUIT: Clothes = { jacket: "#e07a2e", trousers: "#e07a2e", collar: "#e07a2e", patch: true, boots: "#f2f0ea" };

/** EXTRA base: a plain, neutral character to recolour (shirt / hair / hat / skin) for cops, bosses, coworkers, crowds. */
export const EXTRA: Outfit = { jacket: "#a7aeb6", pants: "#4a4f58", boots: "#3a2e26", hat: "hair", hair: "#5a4a3a", plain: true };
export const extra = (o: Partial<Outfit>): Outfit => ({ ...EXTRA, ...o });
/** ready-made recolours */
export const COP = extra({ jacket: "#2c58b8", hat: "service", cap: "#1a2a62", badge: "#f0c848", collar: "#2c58b8", tie: "#141418", build: "stout", moustache: "#5a3a20" });
export const BOSS = extra({ jacket: "#3a3e48", collar: "#ffffff", tie: "#b8282e", hair: "#9a9a9a", build: "stout" });
export const COWORKER = extra({ jacket: "#3f8f6a", collar: "#f4f0e6", hair: "#2a1a10", skin: "#c99067" });

/** the cast's expression set (same names for both characters; each draws them in its own face style) */
export const CAST_FACES: { name: string; expr: Expr }[] = [
  { name: "neutral", expr: "neutral" }, { name: "happy", expr: "happy" }, { name: "shocked", expr: "shock" },
  { name: "nervous", expr: "nervous" }, { name: "laughing", expr: "laugh" }, { name: "angry", expr: "angry" },
];
/** @deprecated old name */
export const HERO_FACES = CAST_FACES;
