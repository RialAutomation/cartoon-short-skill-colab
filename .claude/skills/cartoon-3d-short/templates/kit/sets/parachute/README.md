# PARACHUTE kit (Parachute Fail, 2026-11-15) - REALISTIC WORLD sky + skydiving gear + rigging loft
Source build: videos/Parachute_Fail/src/Scene.tsx shows every piece in use.
Textures: copy `tex/` into the video's `public/tex/` (loaded with staticFile; call `await preload()` before the first frame).
Credits (put in the video README): tex/SOURCES.md (CC0 ambientCG / Poly Haven), photo clouds = Wikimedia Commons CC BY-SA 4.0
("White Cumulus Clouds against Blue Sky" 1-3, "Blue sky with clouds-01"), ground = "French countryside (4005913276)" CC BY 2.0.

| piece (real.ts unless noted) | how to use (one line) | still |
|---|---|---|
| Real sky dome + angled photo ground | `makeSkyDome()`: blue gradient above, the countryside photo below the horizon with haze (no ground plane needed) | stills/ground_blade_cut.jpg |
| Photo cloud cutouts | `photoCloud(i)` (10 alpha cutouts) on Sprites; `makeSky()` = column he falls past + far deck + near wisps; fade sprites near the camera | stills/a_frame0.png |
| Torn twisted main | `makeTornMain()` -> `{ g, flap(t) }`, origin = his shoulders; orange/white ripstop, ragged holes, shreds, twisted lines | stills/a_frame0.png |
| Ram-air reserve | `makeReserve()` -> `open(k, t)` 0 bundle .. 1 inflated; orange/white, slider, 4 risers | stills/final_sheet.jpg |
| Rig + X-ray | `makeRig(env)` -> `setX(0..1)` glass X-ray, `glow(part, k, t)` gold glow + sparkles, `setAAD(ft, flash)`, `parts.flap/pc/loop/loopTop/cutter/blade` | stills/b_xray_reserve_glow.png |
| Front harness on a card | `makeHarness(env, toL, geo)` child of the card mesh; `setPulls(redOff, silverOff)` pulls the red pillow / steel D-ring out on cables | stills/hands_grip_pull_handles.jpg |
| Folded canopy fabric | `foldStack(w, d, n, colA, colB, th)` flaked ripstop layers with rolled fold ends | stills/c_rigger_packing_table.png |
| Rigging loft | `makeLoft(env)`: wood floor, long worn table, packing mat + spread canopy, pegboard tools, flipping paper calendar (`calPages`), pendants, shelves of rigs | stills/c_rigger_packing_table.png |
| Wrist altimeter | `chute.ts makeAltimeter()` -> `set(kft)` | stills/final_sheet.jpg |
| Post chain | `lensblur.ts` + `grade.ts` (from Airplane Window Hole) + bloom, see Scene.tsx `fx` | |
| Cast additions (cast/toon.ts) | `goggles: "#22252b"` = wide skydiving goggles + strap (front + back); `skyHelmet`; `painted: true` = PAINTED CAST test (NOT approved, never in a video until the user picks it); MAIN back view = traced tufts + skin + ears (no bowl) | stills/main_back_view_hair.jpg, stills/d_character_test_painted_vs_current.png |
| Fear tears blown off the eyes | Scene.tsx `tears(t, tilt, headTilt)` card `extra`: teardrops from the goggle edges flying out + up (never down the cheeks) | stills/tears_proof.jpg |
| Hand grips a 3D handle | Scene.tsx `grab` state: arm aimed at the handle's world point (via the card's matrix, set `base` before `face`) + a 3D fist ball | stills/hands_grip_pull_handles.jpg |
