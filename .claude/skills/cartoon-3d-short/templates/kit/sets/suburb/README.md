# SET #15: SUBURB (built for Renting From the Government, 2026-11-13) - hand-built rounded pieces, library trees/grass

`suburb.ts` (world pieces) + `props2d.ts` (hand-held props drawn ON the cards so hands always grip them).
Full assembly + shot timeline example: `videos/Renting_From_Government/src/Scene.tsx` (house at the origin, front +z,
front lawn to z 9, picket fence z 9 with a gate gap at x -0.6, sidewalk z 9-11, road z 11-18, backyard to z -12,
neighbour dirt lot x < -7). Cast scale x1.25.

| piece | how to use |
|---|---|
| `makeHouse({col, shutter, roof, door, back})` | two-storey lap-siding house, white trim, gable roof, shutters, porch + steps + columns; `.door` = world point for papers on the front door |
| `makePickets(x0, x1, h)` / `makeBoardFence(x0, x1, h)` | white picket fence / brown board fence along x (rotate the group for other directions) |
| `makeMailbox()` | curbside mailbox: `setDoor(0..1)`, `setFlag(0..1)`, `env` (bills inside) |
| `makeCone()`, `makeRoadSign()` | orange striped cone, ROAD WORK AHEAD diamond on a stand |
| `makeNotice()`, `makeTaxSign()` | orange NOTICE / TAX SALE door paper; TAX SALE / COUNTY PROPERTY lawn sign with a swinging SOLD tag (`tagPivot`) |
| `textBoard(w, h, draw)` | any rounded board / paper with a painted face (plans, tags, DENIED mark) |
| `makeShedFrame()`, `makeSawhorse()`, `makeLumber()` | half-built shed (studs, rafters, `newBoard`), sawhorse, lumber stack |
| `makePumpJack()` | nodding oil pump: `set(t)` = one smooth nod every ~2.1 s, red crank turning, rod into the wellhead (~2.9 m tall) |
| `makeBulldozer()` | yellow rounded dozer, tracks (`set(t, dist)` scrolls them + smoke puffs), tinted cab (`driverSpot` for a seated card), curved steel blade |
| `makeCutaway(w, depth)` | textbook layer-cake slice: grass, topsoil + roots, sandy clay, grey rock, dark rock with ONE glossy oil pocket + gold/silver veined rocks; `glints` twinkle sprites, `pipeSet(k, oilK)` = drill pipe sliding in from the left + oil climbing |
| props2d: `stamp`, `mortgagePaper`, `mallet`, `clipboard`, `pen`, `lanyard`, `hammer`, `toolBelt`, `envelopes`, `tinyCheck`, `box` + `boxArms`, `buckle`, `thumbUp`, `crossed`, `reach(side, dx, dy)`, `both(a, b)` | use as `opts.rig` / `opts.extra` on an AliveActor (xk must encode the state) |

Cast changes made in this build (kit/cast): the HOOD now drapes on the shoulders/back (never a disc), CALM TALK mouth
(small, ~3.5 opens a second, closed between words), `hatOnHair: {kind: "hardhat"}`, `glasses` (thin rectangular).
Moves saved as shot templates in Scene.tsx: door slap + motion lines, stamp-and-toss + confetti, walk-in + mallet hits
(sign sinks per hit), clipboard tap, pop-up behind a fence + big stamp, look-down -> drop into the cut-away, peek over a
fence, mailbox drop + flag + thumbs up, dozer roll-up + blade stop, hand over a tiny check, holding a box on the curb.
