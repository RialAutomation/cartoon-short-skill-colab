// Soldier's Meal cast (kit outfits; faces / hair shapes from the recurring cast)
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
import { dress, extra, GIRL_LOOK, BOY_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
export { BOY_LOOK };
import { castLook, MARINE_UTILITIES, elder } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/uniforms";
/** DAD = OUR GUY (MAIN face + spiky hair) in Marine woodland MARPAT utilities + eight-point cover */
export const MARINE: Outfit = dress(castLook("main", "adult"), MARINE_UTILITIES);
/** LILY (~7) = the GIRL on the user's kids sheet EXACTLY (traced hair: shoulder-length wavy brown, side-swept bangs,
 *  no pigtails / ties): yellow tee with a red heart, denim pinafore, white sneakers */
export const LILY: Outfit = dress(GIRL_LOOK, { jacket: "#f6cf3a", dress: "#4f78b0", heart: "#d8342c", boots: "#f4f2ec", plain: true, pants: "#1c1c20", trousers: undefined });
export const LILY2: Outfit = LILY;
/** MOM: the approved FEMALE cast exactly (brown ponytail, purple tie): soft green sweater, jeans */
export const MOM: Outfit = dress(castLook("female", "adult", "brown"), { jacket: "#8fb08a", pants: "#3e5f8f", trousers: "#3e5f8f", boots: "#6a4a2a", plain: true });
/** CASHIER: the approved GRANDMA (grey bun) in a pink diner dress + white apron */
export const CASHIER: Outfit = elder("grandma", { jacket: "#f0a8b8", hoodie: undefined, dress: "#e889a0", apron: "#fbfaf4", boots: "#f4f2ec" });
/** TEACHER: the approved FEMALE cast (ponytail) with black hair, glasses, teal cardigan */
export const TEACHER: Outfit = dress(castLook("female", "adult", "black"), { jacket: "#f4efe2", hoodie: "#2f8a8a", glasses: "#2a2a30", pants: "#4a4a58", trousers: "#4a4a58", boots: "#5a3a2a", plain: true });
export { extra };
