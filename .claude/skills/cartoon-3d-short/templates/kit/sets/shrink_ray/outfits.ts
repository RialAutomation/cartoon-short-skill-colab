// The Shrink Ray cast outfits (kit cast faces + traced hair; only the clothes are this video's). Gary = exactly the Teleport Heist Gary.
import { dress, MAIN_LOOK, SECOND_LOOK, FEMALE_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import { CITY_POLICE } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/uniforms";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
/** GARY = MAIN: rumpled brown cardigan open over a white tee, jeans, white sneakers (same as the Teleport Heist) */
/** Shrink Ray fix round (user): a plain BLACK HOODIE (hood down, kangaroo pocket) over the white tee, jeans, white sneakers, glasses */
export const GARY: Outfit = dress(MAIN_LOOK, { jacket: "#f2efe6", hoodie: "#2a2a2e", pocket: true, trousers: "#3e5f8f", pants: "#3e5f8f", boots: "#ece6da", plain: true, glasses: "#2a1e18" });
/** the COPS: navy city police uniform + cap ON TOP of the cast's own hair; four different cast faces / hair colours */
export const COP_A: Outfit = dress(SECOND_LOOK, { ...CITY_POLICE });
export const COP_B: Outfit = dress({ ...MAIN_LOOK, hair: "#2a1a12" }, { ...CITY_POLICE });
export const COP_C: Outfit = dress({ ...FEMALE_LOOK, hair: "#c89050" }, { ...CITY_POLICE });
export const COP_D: Outfit = dress({ ...SECOND_LOOK, hair: "#3a2416" }, { ...CITY_POLICE });
export const COP_E: Outfit = dress({ ...FEMALE_LOOK, hair: "#3a2416" }, { ...CITY_POLICE });
export const COP_F: Outfit = dress({ ...MAIN_LOOK, hair: "#c8a050" }, { ...CITY_POLICE });
