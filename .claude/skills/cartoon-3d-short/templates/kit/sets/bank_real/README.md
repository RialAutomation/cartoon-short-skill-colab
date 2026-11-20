# REALISTIC BANK kit (The Bank Job, 2026-11-15) - REALISTIC WORLD rule (real CC0 photo PBR textures)
Copy `tex/*.jpg` into the video's `public/tex/` (and `assets/tex/` for git); call `preloadTextures()` BEFORE mounting the
ThreeCanvas (the canvas only redraws on frame changes, so textures must be loaded first). Example: videos/Bank_Job/src/Scene.tsx.
Textures: ambientCG Marble012, Wood095, WoodFloor051, Metal063, Tiles141, Concrete034, Asphalt033, PavingStones151,
Bricks105 (CC0 1.0, via github.com/amazingsammed/mini_textures; ambientcg.com itself is blocked here).
| piece | how to use |
|---|---|
| `bank.ts makeLobby(env)` | grand bank hall 18 x 14 m: cream marble slab floor (real grout gaps) + rose border, stone walls, walnut wainscot, 4 fluted marble columns, walnut teller counter + brass/glass screen with 3 OPEN teller windows (faces never behind glass), raised teller platform (y 0.56), walnut cabinets + painting behind, brass wall clock (`clockHour/clockMin`), pendant globes, 3 tall daylight windows + sun shafts, velvet rope queue, palms, writing desk, red alarm beacons with halos (`beacons`, `alarmLights`), alarm wiring panel with a cuttable red wire (`wires.red / redCut`), revolving door (`revolve` wings), round steel VAULT door (`vaultDoor` hinge rotation.y, `vaultWheel`) + safe-deposit vault room. |
| `pbr(name, rx, ry, tint, opts)` / `photo()` / `tbox()` | real-photo PBR material; box with world-scale UVs. |
| `makeWatch(wrap, back)` / `watchScreen(n, batt, red, on)` | hero time-watch: chunky silver case, lugs + a COMPLETE link bracelet running all the way round the wrist (wrap = wrist radius, back = wrist centre behind the case), glowing dial with TRIES LEFT number + battery icon, `glow` sprite. |
| `billTex()`, `puffTex()`, `glowTex()`, `makePalm()`, `stanchion()`, `rope()` | banknote (no words), smoke/dye puff, glow, potted palm, brass stanchion, velvet rope. |
| `draw.ts` | card props: duffel bag (`duffel`, `duffelFull`, `duffelFly`), handcuffs (`cuffedRig` + `cuffs`, `cuffsHeld`), velvet-rope tangle (`ropeWrap`), cash grab (`grabRig/grabDraw`), wince, open bag + dye pack, teller rig (wave) + name tag + glasses chain (`tellerDraw`), shrug, two-finger salute, tiptoe, drop bag, cutters. 3D close-up ARMS: `makeArms()` + `poseArms()` (sleeve + ink hull + ball hand, watch square to the lens, cuff ring, wire cutters at the panel); `Limb`, `ballHand`. |
| `street.ts makeStreet(env)` | sunny street: photo asphalt + lane lines, paving sidewalks, curbs, stone bank front with marble columns, far-side brick/stone fronts, leafy trees (`makeTree`), lamps, real fbm cumulus sky; HER pastel-blue kit sedan scaled 1.3 (cast-size heads) as a TOP-DOWN CONVERTIBLE (clipping plane) with a chrome windshield, folded top, her THIN BLACK STICK forearm LYING ON TOP of the door (elbow on the inner edge, wrist at the outer edge, round black hand draped over the outside; `elbowLocal`/`wristLocal`), small lavender cuff, the watch square to the lens with 12 o'clock up (reads 98). `carW(t, local)` = car-local point -> world. |
Moves (Scene.tsx): card ROLL (`roll` deg + `midY` lying height) for dives / tackles / lying; REWIND overlay (`Rewind`: blue wash + conic streaks, no white flash); gentle red alarm edge glow.
Added 2026-11-16 (user fixes): `cashIn(p, H, u)` / `cashFists` = cash bundles clutched in fists (caught shots); real WIRE CUTTERS
(red rubber grips, pivot bolt + hex nut, bevelled steel jaws) shown side-on, the red wire SNAPS into two springing ends; the TACKLE
SLAM (Scene.tsx shot 1: launch, mid-air hit at 0.16 s, both slam on the marble at 0.42 s with a squash `sx`, impact ring + dust,
cash burst at the lens, hard short shake, both bodies lying fully in frame); the kit sedan's wheels ROLL (`wheels` rotated by
distance / radius, tread grooves added) and the painted door-handle ovals are removed from her car.
Added 2026-11-16 (06:55 notes): REAL VELVET ROPE TANGLE (Scene.tsx `velvetWrap`): a thick round 3D velvet tube (MeshPhysical sheen,
no outline) PARENTED TO THE CARD MESH, looping in front of and behind the card round chest, belly and one leg (card-local metres,
feet at y 0), a brass hook end dangling, the far end trailing to a knocked-over stanchion; keep loops below the chin.
Lying / tangled cards: raise `midY` until legs clear the floor (tackle LY 0.6, rope 0.84) and show a stretched contact shadow.
