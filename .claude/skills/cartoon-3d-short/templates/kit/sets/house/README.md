# SET #4: HOUSE INSIDE (APPROVED by the user 2026-11-10 11:47 PT)

A 9 x 7 m open-plan home: a living room opening into a kitchen, honey-oak floor, warm cream walls, white baseboards.
- Living room: big leather couch under a real window (opening in the wall; outside = gradient sky, puffy clouds,
  trees, a fence) with dark curtains, round rug, coffee table, floor lamp, TV on a wooden stand, armchair + rug,
  bookshelf, plants, two framed pictures, a family photo of cast faces, pendant lamps
- Kitchen: base cabinets, sink, oven, drawers, fridge, worktop, subway-tile backsplash, rounded upper cabinets,
  fruit bowl + bananas / apples, bread, plates, a kettle; two bar stools
- Dining table with 4 chairs and a plant
- `hs.seatY` = the couch cushion height: seat a cast card with `FrontOpts.seat = (hs.seatY - 0.08) / (SU * scale)` (new
  `seat` option in kit/cast/toon.ts: bottom sunk INTO the cushion, knee caps, shins down to the floor) and
  `actor.mat.uniforms.uPull.value = 0.2` (new depth-only pull in kit/cast/labchar.ts: the legs draw over the cushion front)
- Natural tones (colour rule): the library's dark kitchen / fridge / curtains / dining set / armchair are recoloured
  (cream cabinets, white fridge, linen curtains, wood dining set, terracotta armchair; `RECOLOR` in house.ts)
- Flush ceiling lights (no hanging shades in the view) + the floor lamp beside the couch; coffee table in front of
  the couch; the TV turned to face the couch; patterned front rug, pouf, basket, side table, shoe rack
- `hs.setCutaway(true)` hides the ceiling + the outside panel for the high whole-room view (`hs.views.wide`)

## Use
```ts
import { loadHouse } from ".../templates/kit/sets/house/house";
const hs = await loadHouse((f) => staticFile(f), envMap);   // public/ = symlinks named as in PACKS
scene.add(hs.root);   // spots: hs.spots.couch (seated card, just in front of the cushion edge) / kitchen / standing
```
Test scene: `kit/test/src/House.tsx` (`COMP=House VIEW=eye|wide node scripts/stills.mjs out_ 0 1` from `kit/test/`).

## Library files (Quaternius, CC0; house-interior pieces at x0.52 = real size)
| file | use |
|---|---|
| interior_furniture/quaternius_house_interior/Couch_Large1, Couch_Small1 | couch, armchair |
| .../Carpet_Round, Carpet_2, Light_Stand1, Houseplant_1/4, Bookshelf, Curtains_Double | living room |
| .../Kitchen_2Drawers, Kitchen_Sink, Kitchen_Cabinet1, Kitchen_Oven, Kitchen_3Drawers, Kitchen_Fridge, Stool, Plate_1 | kitchen |
| .../Table_RoundLarge, Chair_1 | dining table + chairs |
| household_objects/quaternius_food/Banana, Apple, Apple_Green, Bread | food on the counter |
Hand-built (rounded; no library piece exists): coffee table, patterned rug, pouf, basket, side table + vase, shoe rack, flush lights, TV + stand, picture frames + paintings + family photo, upper cabinets,
backsplash, worktop, fruit bowl, kettle, pendant lamps, window frame + opening + outside panel, room shell.

## When a video uses it (approval notes, 2026-11-10)
- Keep her ponytail and the pouf / footstools inside the frame.
- Turn the TV so its screen shows to the camera (it currently faces the couch, seen from behind in the wide).
