# SETS: STUART ENGLAND (1600s) - from Whipping Boy (2026-11-12)
Hand-built, rounded, painted (no library assets). Stills: `stills/` here.
| file | set | use |
|---|---|---|
| schoolroom.ts | royal schoolroom: dark oak panelling with carved square frames, cream plaster, ceiling beams, 2 leaded diamond-pane windows (warm emissive daylight + spot lights), stone fireplace with a low fire (flicker in `tick(t)`), wide oak floorboards, red-and-gold rug, boy-height oak desk (books, quill + inkpot, rolled papers, brass candlestick + lit candle), prince's chair, globe on a stand, bookshelf, whipping stool | `const sr = makeSchoolroom(env); root.add(sr.root); sr.tick(t)`; `SPOTS.desk / princeSeat / stool / globe / fire`, `DESK_Y`, `CHAIR_Y` (seat a kid: `FrontOpts.seat = (CHAIR_Y - 0.06) / (SU * scale)`) |
| throne_hall.ts | grand stone hall: limestone flags, red carpet with gold borders, 3-step dais, gilded throne with red velvet + crest, 8 stone columns, red-and-gold crown banners, tall arched windows, sconces | `makeThroneHall(env)`; `THRONE` (seated king's foot point), `THRONE_SEAT`, `DAIS_H` |
| mansion.ts | Ham House style red-brick 3-storey mansion: stone quoins + string courses, 9 bays of white-framed windows, doorway with pediment + steps, slate hipped roof with dormers + chimneys, gravel path + forecourt, tufted lawn, hedges, topiary cones, lumpy trees, gradient sky dome + clouds | `makeMansion(env)`; `EARL_SPOT` (someone standing proudly on the path), `FACADE_Z` |
| util.ts | std, rbox, painted brick / stone / grass / bark / leaf textures, makeTree (from the kit station) | shared by the three sets |
Lighting used in the video: hemisphere + one shadowed directional "sun" whose direction = the scene key (schoolroom: from the left window; outside: high left).
