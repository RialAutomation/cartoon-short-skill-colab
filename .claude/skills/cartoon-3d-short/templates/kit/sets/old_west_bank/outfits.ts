// The Bank That Got Richer cast outfits (kit cast faces + traced hair; only the Old West clothes are this video's)
import { dress, MAIN_LOOK, SECOND_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import { elder } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/uniforms";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
const cowboy = (col: string, band = "#2a1a10") => ({ kind: "cowboy" as const, col, band });
/** EARL the banker = GRANDPA (2026-11-16 sheet: face, wavy grey hair, body): cream shirt, burgundy waistcoat, black bow
 *  tie, grey trousers, a green banker's eyeshade ON his hair */
export const EARL: Outfit = elder("grandpa", { jacket: "#f2ead8", waistcoat: "#7e2432", bowtie: "#1a1a1e", trousers: "#6a6a70", pants: "#6a6a70", boots: "#3a2416", plain: true, mittens: true,
  hatOnHair: { kind: "visor", col: "#3e9a5e" } });
/** THE SHERIFF = MAIN: tan duster open over a brown leather vest with a gold STAR, white shirt collar, brown trousers,
 *  boots, a brown cowboy hat ON his traced hair */
export const SHERIFF: Outfit = dress(MAIN_LOOK, { jacket: "#c8a46e", waistcoat: "#6e4426", star: "#f4c446", trousers: "#5a3a22", pants: "#5a3a22", boots: "#3a2414", plain: true, hatOnHair: cowboy("#8a5a32", "#3a2414") });
/** RED CANYON GANG: dusty dark dusters / work shirts, red bandanas round the NECK, black or brown cowboy hats */
export const LEADER: Outfit = dress(SECOND_LOOK, { jacket: "#4e4038", waistcoat: "#2a2624", bandana: "#c4302a", trousers: "#3a3430", pants: "#3a3430", boots: "#2a1c12", plain: true, hatOnHair: cowboy("#2a2422", "#6a2a1e") });
export const GANG_B: Outfit = dress({ ...MAIN_LOOK, hair: "#3a2414" }, { jacket: "#8a6a4a", bandana: "#b8282a", trousers: "#3e4658", pants: "#3e4658", boots: "#3a2414", plain: true, hatOnHair: cowboy("#6a4a30") });
export const GANG_C: Outfit = dress({ ...SECOND_LOOK, hair: "#c89a5a" }, { jacket: "#6a5a4a", waistcoat: "#3a3028", bandana: "#c83a2a", trousers: "#4a3a2e", pants: "#4a3a2e", boots: "#2a1c12", plain: true, hatOnHair: cowboy("#3a3230") });
export const GANG_D: Outfit = dress({ ...MAIN_LOOK, hair: "#9a5a2a", moustache: "#7a4220", build: "stout" }, { jacket: "#a0784a", bandana: "#b8302a", trousers: "#3a3a44", pants: "#3a3a44", boots: "#3a2414", plain: true, hatOnHair: cowboy("#7a5434") });
