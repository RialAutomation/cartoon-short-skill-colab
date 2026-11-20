// The Disney Frogman cast outfits (kit cast faces + traced hair; only the clothes are this video's)
import { dress, MAIN_LOOK, SECOND_LOOK, FEMALE_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
/** THE FROGMAN = SECOND's face (refs/frogman_character_sheet.jpg): black wetsuit, black diving hood (no hair), clear dive
 *  mask (grey frame, eyes visible), blue mitten gloves, dark booties. No weapon. */
export const FROG: Outfit = dress(SECOND_LOOK, { jacket: "#1d1e23", trousers: "#1d1e23", pants: "#1d1e23", boots: "#25283a", diveHood: "#1d1e23", goggles: "#232428", mittens: true, gloves: "#4a6cae", plain: true });
/** two restaurant workers (user 2026-11-19): MAIN + FEMALE with their traced hair, WHITE button-up shirts, BLACK vests, black pants */
export const WORKER_M: Outfit = dress(MAIN_LOOK, { jacket: "#f6f4ee", collar: "#ffffff", vest: "#1e1e24", trousers: "#1b1b20", pants: "#1b1b20", boots: "#3a2418", plain: true });
export const WORKER_F: Outfit = dress(FEMALE_LOOK, { jacket: "#f6f4ee", collar: "#ffffff", vest: "#1e1e24", trousers: "#1b1b20", pants: "#1b1b20", boots: "#3a2418", plain: true });
/** the frogman with his dive gear on (fins on his feet; the tank is a 3D prop on his back, straps + belt bag drawn on) */
export const FROG_GEAR: Outfit = { ...FROG, fins: "#3a62b0" };
