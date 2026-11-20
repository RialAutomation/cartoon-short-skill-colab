# SHRINK RAY kit (2026-11-18) - golden-hour bank street, armored truck, shrink ray, shrink/grow orb, dusk kitchen, wall blast
Source build: videos/Shrink_Ray/ (Scene.tsx shows every piece animated). Needs the Teleport Heist world.ts / teleport.ts helpers next to it.
| piece | file | how to use |
|---|---|---|
| BANK STREET at golden hour (stone CITY TRUST bank, 4 columns, pediment, brass sign; brick shops w/ awnings both sides; sidewalk, curb, road + lines; lamp posts (`setLit`), trees, mailbox, hydrant, bench) | shrink.ts `makeStreet(S)` | x along the street, sidewalk z -6..-2.4 (y 0), road y -0.16; sun from (-0.55,0.42,0.72); sky = storybook `makeSky` uNight 0 |
| ARMORED TRUCK (white box, CITY TRUST logo both sides, see-through cab w/ seats + wheel, round headlights, rear double doors `setDoors(k)` w/ cash stacks + glow) | shrink.ts `makeTruck(T)` | front = +x, L 5.6; the same model at scale 0.034 = the toy truck (palm / pocket) |
| SHRINK RAY 3D (brass + copper, glass bulb with coil, taped wires, red trigger, blinking top light) | shrink.ts `makeRay()` | `set(lit, blink)`; lay on a table with rotation.x = PI/2 |
| SHRINK RAY 2D in the hand, screwdriver, TOY TRUCK in the shirt pocket / pinched | props2d.ts `ray2d`, `screwdriver`, `pocketTruck`, `pinchTruck` | ray2d(p, hand, g, lit, blink, dir, ang) |
| retro chrome TOASTER (toast slices pop: children with userData.toast), SUGAR CUBE | shrink.ts `makeToaster`, `makeSugar` | |
| SHRINK / GROW ORB (Teleport portal turned to the camera + shell + sparkle burst) | shrink.ts `makeOrb()` | `tick(t, k, radius, cam, secondsSinceCollapse)`; shrink the object inside while k=1, burst on collapse |
| KITCHEN at dusk (checker floor, sage wallpaper, counter + cabinets + sink + stove, fridge, window w/ dusk city, table + 2 chairs, pendant lamp + pool, shelf) | shrink.ts `makeKitchen(T, S)` | sitting: seat 0.485 -> FrontOpts.seat (0.485-0.06)/0.00216, uPull 0.25 |
| APARTMENT BUILDING at dusk (3-storey brick, glowing windows, stoop + rails, door lamp, street lamps lit) + the pre-split KITCHEN WALL BLAST (`blast(seconds)`: brick chunks + window frame on ballistic arcs with a bounce) | shrink.ts `makeApartment(S)` | pair with `makeDust` + Teleport `makeBills` / `makeBundle` for the cash burst |
| workshop with an apartment front door (opens) + sunny window | sets2.ts `makeGarage(T, true)` | `door.rotation.y = -PI/2 - 1.5*k` |
| cops: COP_A..D (navy city police + cap on hair, 4 cast faces) | outfits.ts | |
Stills: stills/.

## v5 rebuild (2026-11-19) - reusable moves in Scene_v5_reference.tsx
- OPENER THROUGH A SEARCHING CROWD: hero walks toward camera (gOpen) while each cop stays on his own spot and cycles
  copAct() actions (radio / point / crouch / scratch / brow / street) every ~0.85 s; camera arcs back faster than his walk.
- POCKET PEEK: 3D toy (W.tiny) + hoodie-coloured flap (pFlap) placed from G.mesh.localToWorld at the kangaroo pocket.
- SEATED BEHIND A TABLE FACING US: table lowered (TB = -0.15) and seat raised so hands + held prop stay above the top;
  the held prop goes OUT at the side (black mitten on black hoodie is invisible); set-down / pick-up via onTable lerp.
- FREEZE + EYE DART: palm still, look/headTilt cycle toaster -> truck -> ray every 0.27 s while the camera pushes in.
