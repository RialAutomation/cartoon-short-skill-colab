# Kit from "Lawnchair Larry" (2026-11-14), built on the approved look (Captain Lasagna base + Padlock Hole painted kit)
Source: `videos/Lawnchair_Larry/src/` (Larry.tsx shows each piece in use). Needs the Padlock kit files there: mat.ts, shapes.ts, ppaint.ts, paint.ts, labpaint.ts.

| piece | how to use (one line) | still |
|---|---|---|
| Weather balloons + lawn chair rig (`hero.ts` `buildRig(seed, withLap)`) | add `rig.root` at the tether ring; sway = `root.rotation.z`; seat = `rig.chair.localToWorld(0,0,0)`; pop = hide `rig.balloons[i]` + show `rig.shreds[i]`; `rig.setLines(hiddenSet)`; set `balloonUniforms.uTime.value = t` each frame | stills/balloon_rig_chair_gun.jpg |
| Air rifle (`hero.ts` `buildGun()`) | origin = pistol grip, muzzle +x; place at the card's right-hand point (`cardToWorld`, 0.32 m toward camera) and aim at the left hand; ink-ball hands from `inkHand()` | stills/air_rifle.jpg |
| 1980s police cruiser (`vehicles.ts` `buildCruiser()`) | returns `{ g, bar }`; pulse the light bar with `bar[i].emissiveIntensity` | stills/police_cruisers_street.jpg |
| Jeep CJ (`vehicles.ts` `buildJeepCJ()`) | returns `{ g, tow }` (rear tow point, local) | stills/jeep_cj_backyard.jpg |
| L.A. aerial set (`world3.ts` `buildSky()`) | city group at `y = -altitude`; cars move via `carBase`; sky fog `Fog("#d6e2ee",150,3600)`; cumulus via `cumulus()` | stills/la_aerial.jpg |
| Long Beach street + backyard (`world3.ts` `buildStreet()`, `buildYard()`, `ranchHouse()`, `setHouseLit()`, `utilityPole()`, `trafficLight()`/`setSignal()`, `palm()`) | blackout = `setHouseLit(h,false)` + `setSignal(lamps,false)` | stills/street_blackout.jpg |
| Outdoor day look (`look.ts`) | `skyDome()`, `cloudStreaks()`, `dayLights(root, span)` (+ `follow(focus)` every frame), `cardOutdoor(mat)`, `GRADE_DAY` | |
| Altimeter (`alt.ts`) | `altFace()` + `altDigits(ft)` textures; needle `rotation.z = -(ft/10000)*2PI` | stills/altimeter.jpg |
| Expressions (toon.ts in the video) | `grit`, `squint`, `aghast`, `up_stern`, `up_worried`, `up_aghast`, `up_doubt`, `down_nervous`, `down_grit` (eyes looking up / down) | |
