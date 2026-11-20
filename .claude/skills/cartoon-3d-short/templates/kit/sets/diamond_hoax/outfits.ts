// The Great Diamond Hoax cast outfits (kit cast faces + traced hair; only the clothes are this video's, BUILD_SPEC)
import { dress, MAIN_LOOK, SECOND_LOOK, FEMALE_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import { elder, castLook } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/uniforms";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
/** PROSPECTOR 1 (the talker) = MAIN: dusty brown slouch hat ON his hair, faded red flannel shirt, tan suspenders,
 *  patched brown canvas trousers, scuffed boots */
export const PROSPECTOR1: Outfit = dress(MAIN_LOOK, { jacket: "#b8473a", flannel: "#b8473a", flannel2: "#7e2a22", suspenders: "#c8a070",
  trousers: "#7a5a3a", pants: "#7a5a3a", boots: "#5a3a22", hatOnHair: { kind: "western", col: "#8a6440", band: "#4a3020" }, plain: true });
/** PROSPECTOR 2 = SECOND: battered grey bowler, blue work shirt, leather vest, brown trousers, boots */
export const PROSPECTOR2: Outfit = dress(SECOND_LOOK, { jacket: "#4a6a9a", openVest: "#7a4e2c", trousers: "#6a4a30", pants: "#6a4a30", boots: "#4a2e1c",
  hatOnHair: { kind: "bowler", col: "#7a7670", band: "#3a3634" }, plain: true });
/** THE BANKER = the new GRANDPA: black three-piece suit, white collar, gold watch chain, spectacles */
export const BANKER: Outfit = elder("grandpa", { jacket: "#24232a", collar: "#ffffff", tie: "#2a2a32", openVest: "#33323a", watchChain: "#e8c050",
  trousers: "#24232a", pants: "#24232a", boots: "#1a1614", plain: false, mittens: true });
/** THE MINING EXPERT (the spec's EXTRA role; drawn with the polished cast face + black hair, NO moustache): an open tan
 *  field coat over a white shirt, khaki trousers, tall lace-up boots, wide-brim hat */
export const EXPERT: Outfit = dress(castLook("main", "adult", "black"), { jacket: "#f0ebe0", flannel: "#a87c4a", flannel2: "#9c7040", trousers: "#b49a6a", pants: "#b49a6a", boots: "#5a3a22", hatOnHair: { kind: "fedora", col: "#8a6038", band: "#4a3018" }, plain: true });
/** the expert during the blindfolded ride: same clothes, hat off (the burlap sack goes over his head) */
export const EXPERT_HOOD: Outfit = { ...EXPERT, hatOnHair: undefined };
/** the LONDON GEM DEALER = FEMALE: shopkeeper's apron over a plum blouse, dark skirt-length trousers, sleeves rolled */
export const DEALER: Outfit = dress(FEMALE_LOOK, { jacket: "#7a4a6a", apron: "#e8dcc4", trousers: "#3a3036", pants: "#3a3036", boots: "#3a2a20", plain: true });
/** the TIFFANY JEWELLER = MAIN drawn older (grey hair, stout): white shirt, grey waistcoat, black trousers, round glasses */
export const JEWELLER: Outfit = dress(castLook("main", "older"), { jacket: "#f2efe8", openVest: "#6a6a72", watchChain: "#e8c050", collar: "#ffffff", tie: "#3a2a4a", trousers: "#26252c", pants: "#26252c", boots: "#1a1614", plain: false });
