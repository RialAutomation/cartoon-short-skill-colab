# SET: TWO PLATES (Two Plates, 2026-11-15) - Grandpa's kitchen inside a real house + dusk suburb street
Source in use: `videos/Two_Plates/src/Scene.tsx` (every piece + move). Files: `sets.ts` (sets + 3D props), `props_tp.ts`
(hand props drawn ON the card), `world.ts` (suburb makeHouse, now returning `body/doorG/wins/wallM/lamp/fz` handles).

| piece | how to use (one line) | still |
|---|---|---|
| `openFront(house, {window?, vestCol?})` | any makeHouse gets a REAL front wall: door hole + hinged door (`hinge.rotation.y = -1.45*k`) + warm-lit vestibule; `window: true` = see-through right ground-floor window (build a room behind it) | door_step_out_pie.jpg |
| `makeKitchen(env)` | Grandpa's kitchen (re-dressed Grid Down kitchen) inside the house at the origin, floor y 0.55: warm wood cabinets, cream tiles, sink + dusk window + plant, cream range + kettle, round table + lace-edged cloth, 4 chairs (`chairs.W/E/N/S`), 2 `folding` chairs, brass pendant + lights, braided rug, ticking clock (`secHand`), WEDDING PHOTO (`photo`), stew pot + `steam`, `feast` group (pie, loaf, casserole, salad, soup pot, 4 settings) | kitchen_tear.jpg, full_table.jpg, wedding_photo.jpg |
| `setting(napCol)`, `plateMesh()` | place setting: white plate with a thin blue rim, fork on a napkin, knife, glass | place_setting.jpg |
| `pieMesh`, `loafMesh`, `casseroleMesh`, `saladMesh`, `potMesh(col, food)` | dinner dishes for any table | full_table.jpg |
| `makeBike()` | kid's blue bicycle + bell; `roll(dist)` spins wheels + cranks; rider = sit mode with `seat(scale, seatY)` | bike.jpg |
| `makeStreetLamp()`, `makePorchLight()` | warm dusk lamps (`light`, `glob` emissive) | window_from_street.jpg |
| `duskSky(key)` | painted orange-pink evening window view (MeshBasic, no envMap) | |
| props_tp: `glint(p,g)` (tiny shine in the inner eye corners - the ONLY allowed "tears"; `tear`/`welling` are retired: user 11-15 NO TEARS), `plate`, `fork(tilt,bite)`, `carry()` rig + `pie`/`loaf`/`casserole` (oven mitts)/`salad`/`soupPot` held at the chest, `phone` (back side), `knock` | use as `opts.rig` / `opts.extra` (xk encodes state) | dishes_walk.jpg, porch_phone.jpg |
| Cast: `hatOnHair: {kind: "baseball", col}` (kit cast/toon.ts) | plain baseball cap ON the hair, no badge (the Two Plates dad) | dishes_walk.jpg |
| SHOTS (Scene.tsx) | lonely face + tear (frame 0), place plate / straighten fork / smooth napkin, glance up + push-in on a photo, clock insert, fly-out THROUGH a window to the street, over-the-shoulder POV through a window, kid tugs a sleeve + points, door opens + step out with a dish, group walks up a path with dishes, door-knock, door-open porch crowd + push-in (surprise -> welling -> tear -> smile), photo -> full-table dinner | porch_crowd.jpg |
Dusk light recipe: dome #7fa0c8 -> #f6caa0 horizon, sun #ffc890 2.5 from (-0.72,0.36,0.6), hemi #f4e8dc/#a89a86 1.2, exposure 1.08 out / 0.98 inside, kitchen meshes receiveShadow=false (no sun stripes indoors).
