# TELEPORT HEIST kit (2026-11-17/18) - modern heist pieces, warm storybook look, night
Source build: videos/Teleport_Heist/ (Scene.tsx shows every piece animated). Needs world.ts helpers (V, std, mesh, roundedBox, signTex, glow, pool, lathe).
| piece | file | how to use |
|---|---|---|
| Modern bank VAULT (steel panels, round vault door, deposit-box wall, cash shelves, laser emitters, beacon) | teleport.ts `makeVault` | `wallMats` recolour = "a different vault"; `setBeam(i, from, to)` / `hideBeams()` = bright red laser + wall dot |
| The PORTAL (swirling warm white-gold disc, crackling arcs, sparks, light) | teleport.ts `makePortal` | `tick(t, size0..1, radius)`; never let it fill the frame (radius <= 0.9 within 2 m) |
| CASH: banded bundles (instanced stacks), loose bills, exploding CASH TOWER, fluttering BILL CLOUD, money MOUND, DUFFEL | teleport.ts `makeCashStack/makeBundle/makeCashTower/makeBillCloud/makeMound/makeDuffel` | tower `tick(t, tHit, impactLocal, bias)`; cloud `tick(t, t0, centre, bias, camPos, facePoint)` hides bills on the lens / over a face |
| Cannonball OPENER choreography (portal -> arc -> crash -> bounce -> roll up -> grab frenzy, laser hop/duck) | opener.ts `garyAt`, `openerCam` | pure functions of t; poses: fall, lying, situp, scramble, run, snatch, scoop, stuff, hop, duck, grab |
| Living room with a LIVE TV (render target), NEWS STUDIO + MUGSHOT wall scenes, BREAKING NEWS lower third | teleport.ts `makeLiving/makeNews/makeMugshot/lowerThird` | render mug -> news -> TV each frame (see Scene.tsx); enable NOINK on the extra cameras |
| Two-tier JAIL CELL BLOCK; copies stand one step BEHIND the bars, face in a bar gap | teleport.ts `makeJail`, Scene.tsx jail block | solve each copy's spot from a reference camera through a bar gap; rush to the bars only once the cell is fully in frame |
| Garage WORKSHOP (pegboard tools, bench, hanging bulb, roller door, shelves) | sets2.ts `makeGarage` | origin = floor centre, bench at `BENCH` |
| Failed inventions: TOASTER-ROBOT (`apart(k,t)` sparks + falls apart), JET-PACK (`set(thrust,t,sputter)`), UMBRELLA-COPTER (`set(spin, collapse)`) | sets2.ts | |
| The TELEPORTER gadget (3D, glowing button `set(lit, press)`) + flat-black MITTEN hand pressing it (`setPress`) | sets2.ts `makeGadget/makeMitten` | put the mitten at the gadget's own position + rotation |
| Night ROOFTOP (city ring, water tower, AC unit), POLICE PRESS ROOM (seal backdrop, flags, podium + mics, soft camera flashes `tickFlash`) | sets2.ts | flashes = a warm glow that pops and fades over 0.25 s, never a strobe |
| Wall CALENDAR (`set(day, flip)`), gold COPY SCAN (`set(y, k)`), duffel BAG PILE (`set(count)`) | sets2.ts | |
| 2D held props: cash bundle, bill, bills stuck on him, teleporter, cereal bowl + spoon, mugshot photo (hands on its edges), press camera | props2d.ts | |
| Outfits: Gary cardigan / hoodie / jumpsuit, news anchor, police chief, jail guard, reporters | outfits.ts | |
Cast additions (cast/toon.ts): open CARDIGAN on any body (also in the run drawing), hoodie in the run drawing, expression `focus` (eyes squeezed shut, mouth closed).
Stills: stills/.
