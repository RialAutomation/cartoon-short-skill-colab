# SET #1: STREET CORNER (look approved by the user 2026-11-10 10:19 PT; fix round 1 done, awaiting final OK)

A downtown corner built only from `library/` (Quaternius, CC0) plus a few simple rounded pieces the library lacks.
- Corner cafe ("CORNER CAFE": cream-stone building with a striped awning, sign, lit interior with shelves, tables, chairs, plants)
- Small brick building next to it, a large glass/brick building up the side street
- 18 m intersection with crosswalks; roads continue on all four arms
- Street light x2, traffic light, stop sign, bollards, trash can, bench, fire hydrant, 4 planters with flowering bushes, 4 upright trees with grass
- Cars: taxi (near lane), cop car + 2 normal cars parked at the curbs

## Use
```ts
import { loadStreetCorner } from ".../templates/kit/sets/street_corner/street_corner";
const sc = await loadStreetCorner((f) => staticFile(f), envMap);   // public/ = symlinks to the library folders (PACKS)
scene.add(sc.root);
// cast spots: sc.spots.castA / castB / castC (sidewalk in front of the cafe); cameras: sc.views.eye / sc.views.wide
```
Served folders (symlink each into the video's `public/`, keep the names): see `PACKS` at the top of `street_corner.ts`.
Scale: cast cards x1.25 (~1.3 m) so the kit's 2.2 m doors are ~1.7x a character. Sidewalk tops y 0, road y -0.15.
Our sky, clouds, sun and Neutral tone mapping are added by the scene (example: `kit/test/src/Corner.tsx`;
`COMP=Corner VIEW=eye|wide node scripts/stills.mjs out_ 0 1` from `kit/test/`).

## Library fixes applied in the loader (keep them)
- Downtown kit: COLOR_0 vertex colours are a wear mask (render red): vertex colours off for that pack.
- Bushes: own leaf texture is red: the pack's green tree-leaf texture is used.
- Cafe building (Building_Medium_2): ground-floor fake-interior cards removed and the glass made clear, so the real
  lit cafe room shows; its MI_Trim stone tinted warm cream (x2.15 / 2.0 / 2.05).
- Public Transport taxi has no colours (lost in conversion): the Realistic Car Pack taxi is used.
