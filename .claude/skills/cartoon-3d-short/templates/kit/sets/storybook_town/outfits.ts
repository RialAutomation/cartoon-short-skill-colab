// Wishing Well cast outfits (kit cast faces + traced hair; only clothes are this video's)
import { dress, BOY_LOOK, GIRL_LOOK } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/cast_defs";
import { elder } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/uniforms";
import type { Outfit } from "../../../.claude/skills/cartoon-3d-short/templates/kit/cast/toon";
/** THE BOY: red flannel jacket over striped pyjamas, sneakers */
export const BOY: Outfit = dress(BOY_LOOK, { jacket: "#e6ecf4", stripes: "#7f9ccc", flannel: "#c23a2e", flannel2: "#7e1f1a", trousers: "#9fb6da", pants: "#9fb6da", boots: "#f1ede4", plain: true });
/** a GIRL in warm pyjamas + a knitted cardigan-coat */
export const GIRL_PJ: Outfit = dress(GIRL_LOOK, { jacket: "#f3d6dc", stripes: "#e2a2b0", trousers: "#f0c8d0", pants: "#f0c8d0", boots: "#8a5a3a", plain: true });
/** a second kid (the BOY drawing, other hair colour) in a yellow coat */
export const KID2: Outfit = dress({ ...BOY_LOOK, hair: "#d8b060" }, { jacket: "#e8b23a", trousers: "#3e5f8f", pants: "#3e5f8f", boots: "#5a3a22", plain: true, scarf: "#3e7a5a", scarf2: "#e8e2d4" });
/** THE OLD TOY SHOP OWNER = the new GRANDPA: white shirt, brown leather toymaker's apron with pencils, dark trousers, brown shoes */
export const TOYMAKER: Outfit = elder("grandpa", { jacket: "#f2efe8", apron: "#7a4a2a", pencils: "#e8b83a", trousers: "#2e2c30", pants: "#2e2c30", boots: "#6b4226", plain: true, mittens: true });
