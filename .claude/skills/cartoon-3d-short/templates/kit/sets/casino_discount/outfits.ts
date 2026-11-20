// The Casino Discount cast (recurring cast faces + traced hair; only clothes change)
import { dress, MAIN_LOOK, SECOND_LOOK, FEMALE_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";

// DON JOHNSON (MAIN, no glasses): dark charcoal tailored blazer (open) over an open-collar light-blue dress shirt, dark trousers, polished shoes
export const DON: Outfit = dress(MAIN_LOOK, { jacket: "#74a9e4", collar: "#74a9e4", cardigan: "#565964", trousers: "#26262c", pants: "#26262c", boots: "#1a1414", plain: true });
// DEALERS (one per casino): white shirt, black vest, black bow tie
const dealerClothes = { jacket: "#f4f0e8", vest: "#1c1a1e", bowtie: "#141014", trousers: "#1e1e24", pants: "#1e1e24", boots: "#141010", plain: true };
export const DEALER: Outfit = dress(FEMALE_LOOK, dealerClothes);
export const DEALER_B: Outfit = dress({ ...MAIN_LOOK, hair: "#2a1a12" }, dealerClothes);
export const DEALER_C: Outfit = dress({ ...FEMALE_LOOK, hair: "#d8b060" }, dealerClothes);
// PIT BOSS / CASINO MANAGER (SECOND): dark suit, white shirt, red tie
export const BOSS: Outfit = dress(SECOND_LOOK, { jacket: "#2c2c36", tie: "#b0202a", collar: "#ffffff", trousers: "#2c2c36", pants: "#2c2c36", boots: "#141010", plain: true });
// well-dressed onlookers
export const ON_A: Outfit = dress({ ...FEMALE_LOOK, hair: "#2a1a12" }, { jacket: "#1e3a5a", trousers: "#1e2230", pants: "#1e2230", boots: "#1a1010", plain: true });
export const ON_B: Outfit = dress({ ...MAIN_LOOK, hair: "#c89a50" }, { jacket: "#b89a6a", tie: "#2a3a6a", collar: "#ffffff", trousers: "#3a3a44", pants: "#3a3a44", boots: "#2a1a10", plain: true });
export const ON_C: Outfit = dress({ ...SECOND_LOOK, hair: "#9a4a26" }, { jacket: "#3e5a46", collar: "#f4ecdc", trousers: "#2a2a30", pants: "#2a2a30", boots: "#1a1010", plain: true });
