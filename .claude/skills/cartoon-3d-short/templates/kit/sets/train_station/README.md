# SET #12: TRAIN STATION (built 2026-11-11, APPROVED 2026-11-11 10:02 PT)

`loadTrainStation(url, env, { style: "tokyo" | "nyc", cars: 3 })` -> `{ root, style, setDoors, carX, spots, views, setCutaway }`

- THE TRAIN (tokyo): a JR-style stainless commuter car, 15 m: bevelled rounded body (brushed silver), green band
  below the windows + thin band above the doors, curved roof with vents, pantograph on the head car, 4 double sliding
  doors per side (two tall windows each, black rubber meeting edges, orange door lamp), wide windows with rubber
  frames, black sloped front glass with an orange LED sign "山手線 新川" + headlights, bogies with wheels.
  Doors: `setDoors(k, onlyCar?)`, k 0 = shut, 1 = open. Door glass a face can press against: put a card at
  `z = CAR.zc + CAR.hw - 0.1` behind a leaf window (leaf centre `doorX(i) -/+ 0.34`).
- INSIDE: moquette benches + stainless dividers, poles, strap rails with loops, luggage racks, hanging ads, ad
  frames, LCD screens, ceiling light panels. Seated cards: toon `seat` + `pull` 0.15.
- PLATFORM: beige tiles, yellow tactile strip (texture + bumps), white line, door marks with numbers + arrows,
  cream canopy with beams + lamps, square pillars with route signs every 8 m (x = 0, +-8, z 4.6: keep cameras between
  them), hanging station sign 新川 Shinkawa, clock, benches (x -9.5 and 6.5, z 6.6), vending machines, kiosk.
- NYC (1920s restyle, same layout): dark-red wooden-style car with arched windows, green round columns, FULTON ST
  mosaic tablets on tiled walls, turnstiles, tunnel instead of the city.
- Props: `makeNewspaper()` / `newspaperTex(headline, paper)` (THE MORNING CLARION, "TUSHY PUSHERS"; text auto-fits).
- Views: `hook` (door window close-up), `platform`, `inside`; the test (`test/src/Train.tsx`) adds nyc + paper.
- Cast outfits in the test: PUSHER (navy, brass buttons, cap on the hair, `gloves: "#ffffff"` = white round hands
  with an outline), suits, blazers, school uniforms, 1920s fedora / cloche / guard.
- Needs `gl.localClippingEnabled = true` (the reused underframe is clipped).
- Library: library/vehicles/quaternius_public_transport/Train.glb (CC0), see review/set12_train_station/FILES_USED.md.

## Approved frames + what the test composition (test/src/Train.tsx) shows
- `platform`: rush hour, 3 queues of 7-8 at the door marks (2 lines each), a pusher per door, walkers; camera along
  the platform from +x under the canopy (pillars sit at z 5.9 by the back wall so they never block a queue shot).
- `hook`: doors at 0.5, the pushed man half in the doorway, the pusher (three-quarter, cap on hair, white gloves on
  his BACK edge) leaning in. The final Short builds the real hook (face squashed, doors closing) in its own video.
- `inside`: packed shoulder to shoulder down the aisle (generator in Train.tsx), straps held with the OUTER arm (the
  camera looks down -x, so -z = screen right), a newspaper reader, small hanging paper ads near the ceiling.
- `nyc`: from the platform: tiled wall ACROSS THE TRACKS (z -4.6, mosaic band, FULTON ST tablets, caged bulbs) shows
  above the maroon car; green iron columns at the platform edge between the doors; the guard shoves the fedora man.
- Platform clock: dial with hour ticks + numbers on both faces.
- Cast additions used here: `hatOnHair: { kind: "fedora" | "cloche", col }` (toon.ts, hat sits ON the hair, front +
  back views); `gloves: "#ffffff"` (white round hands with an outline); AliveActor keeps a posed `talk` (open
  shouting mouth) when no voice words drive it.
