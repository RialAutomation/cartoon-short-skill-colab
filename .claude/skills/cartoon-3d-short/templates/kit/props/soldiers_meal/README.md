# Soldier's Meal kit pieces (2026-11-15)
| piece | how to use (one line) | still |
|---|---|---|
| MARINE UTILITIES outfit (cast/uniforms.ts `MARINE_UTILITIES`, toon.ts `marpat`, `cover8`, `coverLow`) | `dress(castLook("main"), MARINE_UTILITIES)` for ANY cast member: pixel MARPAT blouse + trousers (bloused over coyote boots), rolled sleeves, chevrons, EGA, eight-point cover ON the hair; `coverLow: true` = brim hides the eyes; `cover8: false` = cover off | stills/cast_compare_vs_sheets.png |
| LILY (`cast_sm.ts`) | FEMALE kid bob + `pigtails` (tie colour), `heart` on the tee, denim pinafore (`dress` + pigtails = bib + straps) | stills/cast_compare_vs_sheets.png |
| Cashier / teacher / mom (`cast_sm.ts`) | `apron` option (bib apron) on any dress | |
| Hand props (`props_sm.ts`) | `coinJar(tilt)`, `coinsIn(n)`, `coinStream`, `crayon`, `napkin(drawn)`, `fork`, `coverHeld`, `tears(k)`, `hugHands` (his hands on her back, note in one), `handsToMouth(k)`, `armsUp(k)` (cheer / reach to a neck), `wipeEye` | |
| MOVES (videos/Soldiers_Meal/src/Scene.tsx) | COVER-OFF REVEAL (hand to the brim 0.3 s, swap to the bare-head actor, cover in hand, happy tears); LIFT-HUG (her back view lifted 0.22 m in front of him, offset left so his face shows over her shoulder, `armsUp(0.55)` + `hugHands`); secret-pay at a register; over-the-shoulder note read (3D note between his hands) | stills/cover_off.jpg, stills/lift_hug.jpg, stills/crayon_note.jpg |
