# SET: SURVIVAL HOUSE (Grid Down, 2026-11-14) - inside of a house + garage + bathroom + patio stove + dead gas pump
Source in use: `videos/Grid_Down/src/` (Scene.tsx shows every piece and move). Files: `survival_house.ts` (sets + props),
`props2d.ts` (hand props drawn ON the card, so hands always grip them). Needs `../suburb/suburb.ts` (std, rbox, canvasTex).
Light: late afternoon, power out (no ceiling lamps): warm point lights + the lantern + a cool window spot; window views
are a painted dusky sky (MeshBasic; never give MeshBasic an envMap: it renders BLACK - the bug hit here first).

| piece | how to use (one line) | still |
|---|---|---|
| Kitchen + pantry + table (`makeInterior(env)`) | `root.position.set(200,0,0)`; kitchen at x 0, garage x +13.5, bathroom x -13.5; `P` = key spots | stills/kitchen.jpg |
| Stainless French-door fridge, bottom freezer drawer (`makeFridge`) | `doorL.rotation.y = -1.95*k` (opens out), `doorR` +; `drawer.position.z = 0.32*k`; `leftover` = grab-able box | stills/fridge.jpg |
| Open pantry, shelves full of cans / PB jars / boxes / jars, rice sack + jugs | part of the kitchen (x 1.53..3.13 at the back wall) | stills/pantry.jpg |
| Table food: RICE sack, DRIED BEANS bag, PEANUT BUTTER jar, SOUP cans, can stack, can opener, bowl, lantern | `tableItems[key].visible`, `canStack` / `topCan`, `riceBowl` / `riceHeap` | stills/table.jpg |
| Green camp LANTERN (`makeLantern`) | `light.intensity`, glowing globe | stills/table.jpg |
| Sink + chrome faucet + sputter drops | `faucetHandle.rotation.y`, `faucetDrops[]`, `spout` | |
| Garage (pegboard + tools, workbench, metal shelf + bins + jugs, garage door with windows) | part of `makeInterior` | stills/garage.jpg |
| Red portable GENERATOR (`makeGenerator`) | tubular frame, tank, engine, pull-start, panel, wheels, handle | stills/garage.jpg |
| WATER HEATER (`makeHeater`) in a closet with a LOUVERED door | `closetDoor.rotation.y = -1.75*k`; `heater.dial.rotation.z` (OFF/ON), `heater.valve.rotation.z` (drain) | stills/heater.jpg |
| 5-gallon jugs (`makeBigJug`), gallon jug with level (`makeGallonJug().setLevel(k)`) + `stream` | fill = stream between the valve spout and the jug | stills/fill.jpg |
| Bathroom + TOILET (`makeToilet`) | `tankLid.visible` (lift = hide + draw `tankLid` on the card), `seatLid.rotation.x = -1.75*open`, `water` colour, `tablet` | stills/toilet.jpg |
| Camp stove + boiling pot (`makeCampStove`) | `set(t)` each frame (bubbles + steam); rotate so the lid is BEHIND the pot from the camera | stills/boil.jpg |
| Dead gas pump + canopy + dark price sign (`makeGasPump`) | close framing only | stills/pump.jpg |
| Utility pole + transformer (`makePole(h)`) | `transTop` = spark origin; sparks = additive sprites flying at the camera | stills/pop.jpg |
| Hand props (`props2d.ts`) | `lantern(on)`, `leftover`, `gasCan(ang)`, `riceSack(tilt,pour)`, `bowl(fill)`, `beansBag`, `pbJar`, `soupCan(open)`, `canOpener(crank)`, `finger(ang)` (one finger / wag), `bleach(tilt)` + `bleachSpout`, `gallon` + `gallonMouth`, `drops`, `tankLid` (both hands on the outside edges), `strapsRig(yank)`, `hips` | stills/bleach.jpg |
| Survival OUTFIT (cast/toon.ts) | `dress(castLook("main"), { jacket/hoodie "#232327", pocket: true, pants "#2c4a78", boots "#b8864e", pack: "#55622f" })`: pullover hoodie with kangaroo pocket, woodland camo backpack (front: straps + chest buckle; back view: full pack) | stills/outfit.jpg |
| New faces (cast/toon.ts) | `alarm` (shock eyes, small tense "o"), `gross` (scrunched eyes, tongue out) | |
| MOVES (Scene.tsx) | HAND-ON-3D-POINT: `handTargets` projects any world point onto the card and aims the arm there (fridge handle, freezer drawer, can shelf, faucet, closet knob, heater side, tank lid); 3D BALL-HAND close-up rig (sleeve + ink-rimmed black ball) for dial / valve / jug; open fridge, tap drawer, pat shelf, shake can, pour rice, hold up item, crank can, turn tap, lift tank lid, finger wag + head shake, grossed-out lean, drop the seat lid | |

## POWER OUTAGE additions (2026-11-14) - source `videos/Power_Outage/src/`; set file `survival_house_po.ts` (same API as
## survival_house.ts + `clockHands` [minute, hour] pivots, `clock`, `gen`, `innerDoor`; garage door OPEN to a sunny driveway)
| piece | how to use (one line) | still |
|---|---|---|
| GRANDPA + GRANDMA (cast/toon.ts, user drawing 2026-11-14) | `dress({hat:"hair",hair:"#b4b2ad",hairStyle:"bald",face:"friendly",build:"stout"},{jacket:"#4f5a3a",pants:"#8a6038",boots:"#7a4422",plain:true})`; GRANDMA `hairStyle:"bun", lady:true, blush:false` + `{jacket:"#d6c3df", cardigan:"#9a7aa6", dress:"#553a5e"}` | stills/po_17.0.jpg |
| Ceiling light that POPS + sparks falling at the camera | dome `emissiveIntensity` on until 0.12 s, additive spark sprites from the fixture toward the lens, smoke wisps | stills/po_0.0.jpg |
| Kitchen drawer that slides out with a flashlight inside | group at the cabinet face, `position.z += 0.3*k`; dark hole plane behind | stills/po_3.2.jpg |
| Candle + curtain flame (small, soft) | teardrop flame sprites on the curtain edge, scale by catch 0..1, wisp sprites when snuffed | stills/po_4.5.jpg |
| TV on a low cabinet + laptop + power strip + pull-plug move | 3D plugs in the strip; once pulled hide them and draw `plug()` in the hand, cord end tucked behind him | stills/po_6.9.jpg |
| Light switch (toggle flips up) | `tog.rotation.x = 0.45 -> -0.45` | stills/po_8.3.jpg |
| Clock sweep | `clockHands[0/1].rotation.z = -angle` (hours: minute = h%1, hour = h/12) | stills/po_11.5.jpg |
| Phone LOW POWER close-up | 3D ball-hand rig + phone with a canvas screen: battery %, toggle slides ON (yellow), 10 % red | stills/po_14.7.jpg |
| Neighbour front door that opens (suburb `makeHouse().leaf.rotation.y = -1.7*k`) onto a painted hallway | stills/po_17.0.jpg |
| Backyard generator + orange extension cord on the grass + pace-off walk (`march`) | stills/po_19.9.jpg |
| Garage generator fumes (grey sprites: muffler -> ceiling -> inner door -> under it) + gentle 4 Hz tremble (never 14 Hz: it flickers) | stills/po_21.0.jpg |
| Hand props (props2d.ts) | `flashlight(on, ang, beam)`, `plug(dir)`, `phoneBack`, `waterBottle`, `point(ang)` | |
