// MARCO GENIO - the cast (recurring cast faces + hair; clothes for this story only)
import type { Outfit } from "./kit/cast/toon";
import { dress, MAIN_LOOK } from "./kit/cast/cast_defs";
import { castLook, elder } from "./kit/cast/uniforms";

/** MARCO = MAIN: mustard blazer over a white shirt, dark trousers, thin dark GLASSES (the script: "si sistema gli occhiali") */
export const MARCO: Outfit = dress(MAIN_LOOK, { jacket: "#c8913a", collar: "#ffffff", trousers: "#2e323a", pants: "#2e323a", boots: "#4a2c1a", glasses: "#2a2a30", plain: false });
/** the PROFESSOR = GRANDPA (wavy grey hair): brown tweed jacket, olive waistcoat, burgundy bow tie */
export const PROF: Outfit = elder("grandpa", { jacket: "#7a5a3e", waistcoat: "#5a6a3e", bowtie: "#8a2430", collar: "#ffffff", trousers: "#4a4038", pants: "#4a4038", boots: "#3a2418", plain: false });
/** GIULIA = FEMALE (blonde ponytail): elegant navy evening dress */
export const GIULIA: Outfit = dress(castLook("female", "adult", "blonde"), { jacket: "#2f4f86", dress: "#2f4f86", trousers: undefined, pants: "#2a2a30", boots: "#2a1f1a", hairTie: "#c8a050", plain: true });
/** LUCA = SECOND (black slick hair): charcoal suit, white shirt, teal tie */
export const LUCA: Outfit = dress(castLook("second", "adult", "black"), { jacket: "#3a3f4a", collar: "#ffffff", tie: "#2f7a7a", trousers: "#2e323a", pants: "#2e323a", boots: "#2a1f1a", plain: false });
