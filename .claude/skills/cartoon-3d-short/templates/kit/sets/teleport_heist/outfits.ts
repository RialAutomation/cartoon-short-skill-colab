// The Teleport Heist cast outfits (kit cast faces + traced hair; only the modern clothes are this video's)
import { dress, MAIN_LOOK, SECOND_LOOK, FEMALE_LOOK, JUMPSUIT } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import { CITY_POLICE } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/uniforms";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
/** GARY = MAIN: rumpled brown cardigan open over a white tee, jeans, white sneakers */
export const GARY: Outfit = dress(MAIN_LOOK, { jacket: "#f2efe6", cardigan: "#8a5a34", trousers: "#3e5f8f", pants: "#3e5f8f", boots: "#ece6da", plain: true });
/** GARY going to see the robber: a pulled-on pullover hoodie (teal-green) over the tee, jeans */
export const GARY_HOOD: Outfit = dress(MAIN_LOOK, { jacket: "#f2efe6", hoodie: "#3f6e5e", pocket: true, trousers: "#3e5f8f", pants: "#3e5f8f", boots: "#ece6da", plain: true });
/** the copies in jail: orange jumpsuit with the number patch, white slip-ons */
export const GARY_JAIL: Outfit = dress(MAIN_LOOK, { ...JUMPSUIT, pants: "#e07a2e", plain: true });
/** NEWS ANCHOR = FEMALE: red blazer over a white blouse, charcoal trousers */
export const ANCHOR: Outfit = dress(FEMALE_LOOK, { jacket: "#b8323a", collar: "#ffffff", trousers: "#2e2e36", pants: "#2e2e36", boots: "#2a1a14", plain: true, buttons: "#e8c060" });
/** POLICE CHIEF = SECOND in the city police uniform with cap + badge */
export const CHIEF: Outfit = dress(SECOND_LOOK, { ...CITY_POLICE });
/** a jail GUARD = SECOND look with black hair in the city police uniform */
export const GUARD: Outfit = dress({ ...SECOND_LOOK, hair: "#2a1a12" }, { ...CITY_POLICE });
/** REPORTERS (seen mostly from behind, raising cameras) */
export const REP_A: Outfit = dress({ ...FEMALE_LOOK, hair: "#d8b060" }, { jacket: "#3e6a52", trousers: "#2e2e36", pants: "#2e2e36", boots: "#2a1a14", plain: true });
export const REP_B: Outfit = dress({ ...MAIN_LOOK, hair: "#2a1a12" }, { jacket: "#c8a46e", trousers: "#3e4658", pants: "#3e4658", boots: "#3a2414", plain: true });
export const REP_C: Outfit = dress({ ...SECOND_LOOK, hair: "#9a4a26" }, { jacket: "#5a4a7a", trousers: "#2a2a30", pants: "#2a2a30", boots: "#2a1a14", plain: true, tie: "#c8382a", collar: "#ffffff" });
