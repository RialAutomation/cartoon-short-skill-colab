// Carnival Games cast outfits (kit cast faces + traced hair; only the modern-day fair clothes are this video's)
import { dress, MAIN_LOOK, SECOND_LOOK, FEMALE_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
/** THE PLAYER = MAIN: open red-and-black flannel shirt over a grey tee, blue jeans, white sneakers */
export const PLAYER: Outfit = dress(MAIN_LOOK, { jacket: "#9a9ca2", flannel: "#c2302a", flannel2: "#1e1a1c", trousers: undefined, pants: "#3e5f8f", jeans: "#3e5f8f", boots: "#f1ede4", plain: true });
/** THE GAME WORKER = SECOND: red-and-white striped polo, khaki shorts, sneakers, a red ball cap ON his traced hair,
 *  a canvas money apron; the staff lanyard is drawn by the scene (card extra) */
export const WORKER: Outfit = dress(SECOND_LOOK, { jacket: "#f4f0e6", stripes: "#d0302a", collar: "#d0302a", shorts: "#c8b088", trousers: undefined, pants: "#f6c4a0", boots: "#f1ede4", plain: true,
  apron: "#cdb88e", hatOnHair: { kind: "baseball", col: "#c8302a" } });
/** fairgoers walking the lane (cast faces, casual modern clothes) */
export const FAIR_A: Outfit = dress(FEMALE_LOOK, { jacket: "#e8b23a", trousers: undefined, pants: "#3a4a6a", jeans: "#3a4a6a", boots: "#f1ede4", plain: true });
export const FAIR_B: Outfit = dress({ ...MAIN_LOOK, hair: "#2a1a10" }, { jacket: "#3a7a5a", hoodie: "#3a7a5a", pocket: true, trousers: "#4a4a52", pants: "#4a4a52", boots: "#2a2a2e", plain: true });
export const FAIR_C: Outfit = dress({ ...SECOND_LOOK, hair: "#c89a5a" }, { jacket: "#e8e2d4", trousers: undefined, pants: "#5a6a8a", jeans: "#5a6a8a", boots: "#8a5a3a", plain: true });
