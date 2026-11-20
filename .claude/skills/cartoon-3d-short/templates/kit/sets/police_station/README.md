# SET #2: POLICE STATION INSIDE (APPROVED by the user 2026-11-10 10:59 PT)

One 10 x 6.8 m room (3.5 m ceiling). The front wall faces inward only, so the eye-level camera outside it looks straight in and the high corner camera inside sees a closed room.
- Front desk (rounded wood counter, cream top, navy POLICE panel) with a computer, a mug, papers and donuts
- 3 bullpen desks, each with an office chair, a computer (soft-glowing records screen), a desk lamp, a mug and papers
- WANTED / corkboard wall (3 WANTED posters, a street map with red string, sticky notes, pins), a wall clock
- Holding cell built into the back-right corner: cinder-block side + back walls, rounded steel bars across the front with a barred door (hinges, lock), bench inside
- Back wall: 2 filing cabinets, a US flag on a pole, a water cooler; left-wall windows have half-open blinds
- Left wall: 2 big windows, a bookcase with files, a cabinet; right wall: the street door, a bookshelf, a plant
- Cream walls with a wood wainscot, warm oak plank floor, 4 ceiling lamps (warm point lights)

## Use
```ts
import { loadPoliceStation } from ".../templates/kit/sets/police_station/police_station";
const ps = await loadPoliceStation((f) => staticFile(f), envMap);   // public/ = symlinks named as in PACKS
scene.add(ps.root);   // spots: ps.spots.officer / visitor / detective; cameras: ps.views.eye / wide
```
Add a soft directional "key" from the front-top-left for furniture shadows (example `kit/test/src/Station.tsx`:
`COMP=Station VIEW=eye|wide node scripts/stills.mjs out_ 0 1` from `kit/test/`). Cast cards x1.25.

## Library files (Quaternius, CC0)
| file | use | scale |
|---|---|---|
| interior_furniture/quaternius_furniture/Table.glb | bullpen desks | 1.25 |
| interior_furniture/quaternius_furniture/ChairCushioned.glb | office chairs | 1.0 |
| interior_furniture/quaternius_furniture/BookCaseLargeBooks.glb | bookcase with files | 1.2 |
| interior_furniture/quaternius_house_interior/Light_Desk.glb | desk lamps | 0.7 |
| interior_furniture/quaternius_house_interior/Light_Ceiling3.glb | ceiling lamps | 0.6 |
| interior_furniture/quaternius_house_interior/Window_Large1.glb | windows | 0.9 |
| interior_furniture/quaternius_house_interior/Door_1.glb | street door | 0.52 |
| interior_furniture/quaternius_house_interior/Bookshelf.glb, Drawer_1.glb | shelf, cabinet | 0.42 / 0.6 |
| interior_furniture/quaternius_house_interior/Houseplant_3.glb, Trashcan_Small1.glb | plants, trash cans | 1.1-1.25 / 0.6 |
| household_objects/quaternius_food/Donut1.glb, Donut2.glb | donuts on the front desk | 0.15 |
Hand-built (rounded, no library piece exists): front desk, computers + keyboards, coffee mugs, corkboard + WANTED
posters, wall clock, holding cell (block walls, bars, barred door, bench), filing cabinets, US flag, water cooler, blinds,
room shell (floor, walls, ceiling, crown moulding).

## When a video uses it (approval notes, 2026-11-10)
- Frame so the ceiling is only a thin strip (camera high, tilted down; or cut in close).
- Pull the front desk further away from the cell (move `makeFrontDesk` left / forward).
- Keep the bench inside the cell; windows with blinds on the left wall should be in at least one shot.
- Rounder office chairs (swap `ChairCushioned` for a rounder library chair or round its seat).
