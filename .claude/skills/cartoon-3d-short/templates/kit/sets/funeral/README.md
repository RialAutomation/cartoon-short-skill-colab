# SET #15: FUNERAL RECEPTION ROOM + OUTSIDE (built for Fake Mourner, 2026-11-12)

`loadFuneral(url, env)` (funeral.ts) -> `{ root, door, seatY, binMesh }`. Room x -4.6..4.6, z -6.6 (front) .. 5.0 (back).
- Cream plaster walls over dark wood wainscoting, crown moulding, polished plank floor, burgundy aisle runner
- 5 rows x 6 dark wood chairs with red cushions (`ROWS_Z`, `SEATS_X`, `SEAT_Y`; the front-right block is left out for a
  frame-0 camera), facing the front (-z)
- FRONT: easel + gold frame with a cast-drawn smiling older man (faces the rows), two tall stands of white lilies +
  roses + leaves, lectern, guest-book table with a candle, corner plants (Quaternius Houseplant_3/4)
- Left wall: three tall windows (thick mullions, cream curtains, painted garden + sky outside, never blown out)
- Back wall: panelled door at `DOOR_X` that opens OUTWARD (`door.rotation.y = -angle`)
- OUTSIDE (z > 5): cream exterior wall, door canopy + lamp, stone path, curb, asphalt parking with white lines,
  grass + tufts, hedge, lumpy trees (kit makeTree), sky dome + clouds, dark green bin (Quaternius Trashcan,
  restyled) at `BIN` with an open top at `BIN_TOP`

## Cast pieces added to `cast/toon.ts` (all videos)
| piece | how to use |
|---|---|
| CRYING face | `expr: "cry", sob: 0..3` (squeezed-shut eyes curving down, sad-tilt brows + worry creases, wailing open mouth with top teeth, tear streams + falling drops, flushed cheeks + nose). Cycle `sob` [0,2,3,1] at ~4 Hz, `headTilt` -3 on sob 3, card `sy` 1 + 0.012*sob |
| SAD mourner | `expr: "sad"` (+ `look: 10` eyes down; `look: 10 +- 1` down-sideways); `"worried"` for a puzzled glance |
| sad-but-warm smile | `expr: "sadsmile"` (talking mouth on words) |
| BIG HAT + VEIL | `hatOnHair: { kind: "widebrim", col: "#2a2a31", band: "#141418", veil: true }` (brim 1.6x head, sheer net veil to just below the eyes) |
| SUNGLASSES | `shades: true` in FrontOpts |
| dress walk | dress-wearing cards now step their feet in `mode: "stroll"` |

## Moves (see example_FakeMourner.tsx.txt)
- hanky dab: `hanky` extra + `dabRig` (hand at the cheek edge, never over the mouth)
- talk with hands: `talkRig(k)`, k = floor(t*2.6) % 3
- pat an arm: widow's hand placed on the other card's elbow (world point -> card units)
- hat toss into a bin: hand to brim -> swap to the no-hat outfit + 3D hat (`makeHat`) at the head -> `windUp`/`throwRig`
  -> arc into the bin top -> small settle; the hat stays sticking out of the bin
- glasses on: hand to the eye side, then `shades: true`
Stills: `test/stills_fake_mourner/`.
