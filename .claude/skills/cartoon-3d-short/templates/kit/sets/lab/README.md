# SET #6: ODOR-TESTING LAB v2 (rebuilt 2026-11-11 after the user rejected the white v1; NOT YET APPROVED)

A warm, rich testing lab, 10 x 8.8 m (`loadLab(url, env)`):
- Soft sage plaster walls over a warm wood wainscot, honey-brown wood-plank floor, warm greige ceiling with brass-trim
  downlights (soft warm glow); a wood-framed window with half-raised wood blinds and warm daylight on the left wall
- Oak base cabinets (doors + drawers, brass pulls) under a speckled warm-stone top; clutter: folded towels, beakers with
  tinted liquid, a wood tray of deodorants, clipboards, paper cones, a scale, a test-tube rack, a plant, soap; a steel sink
- Open oak shelves on brass brackets (jars, books, boxes); ODOR TESTING LAB painted board sign in an oak frame
- ARMPITS TESTED board (`setCount`) over a calendar (`calendar`, `calendarTex`), wall clock (`setClock`), oak supply cabinet
- 4 rust-upholstered armchairs (`CHAIR_X`, `SEAT_Y`; curved padded back, padded arms, tapered oak legs), a side table
- Cardboard boxes of test samples (`makeBox`), rolling lab stool (`makeStool`, `STOOL_Y`)
- Deodorants (`makeStick`, `makeSpray`, `BRANDS`): oval twist-up sticks with clear caps, lathe-turned aerosol cans with
  printed labels; made-up brands only (FRESHLINE, SUMMIT, VELVET, BLAZE, MEADOW); `contactShadow` decals under them
- Views: `eye` (lab with the cast), `wide` (cutaway), `deo` (hero close-up of the deodorant tray)

## Use
```ts
import { loadLab, makeStool, STOOL_Y } from ".../templates/kit/sets/lab/lab";
const lab = await loadLab((f) => staticFile(f)); scene.add(lab.root);
// spots: seats[i] (seated card at chair i: FrontOpts.seat = (lab.seatY - 0.06) / (SU * scale), uPull 0.15),
// sniff(i), counter, counterTop, spray, sign, clock, board, calendar; cameras: lab.views.eye / lab.views.wide
```
Look-test scene: `videos/Deodorant_Tester/src/LookTest.tsx` (FEMALE on a rolling stool with a paper cone at MAIN's
raised armpit, ~1.1 m apart; she sits on MAIN's screen-LEFT so her ponytail falls away from him; MAIN seated with uPull 0.5,
`seat = (SEAT_Y - 0.04) / (SU * scale)`). PROPS='{"nocast":true,"view":"deo"}' renders the deodorant close-up.

## Library files (Quaternius, CC0)
| file | use |
|---|---|
| interior_furniture/quaternius_house_interior/Houseplant_1, _3, _4 | plants |
Everything else is hand-built: rounded, warm natural neutrals (sage, wood, stone) + small colour accents.

## Framing lessons (look test)
- Card heads are ~0.8 m wide at cast scale 1.25: two characters side by side need ~1 m between them or the heads overlap.
- In 9:16 a group of 3 never fits both width and room height: stagger in depth (pair in front, third at the counter) and
  fill the floor in front with low props (the TEST BATCH boxes) instead of bare tile; tilt down so the ceiling is a strip.
