# SET: MAIN STREET BLOCK (Kindness Chain, 2026-11-14) - a small-town main street, one block along +x

`loadStreet(url, env?)` (street.ts) builds everything; add `.root` to the scene (public/ = symlinks to the library packs
in `PK`). World frame: near sidewalk z -6..-3 (top y 0), road z -3..3 (y -0.15), parking lane z -1.9, storefronts face +z.
Story spots `X`: grocery 0, red hatchback -0.6, meter 1.55, coffee cart 9.2, bus shelter 17, corner park 26.5, grandpa's car 36.

| piece | how to use |
|---|---|
| grocery front | Building_Medium + green-cream awning + GROCERY sign + fruit crates (`makeCrate`) at X.groc |
| coffee cart + barista spot | `makeCoffeeCart()` (rounded cart, COFFEE sign, espresso machine, cups, red-white umbrella, chalk easel); barista card stands behind it at z -5.95 (the counter hides his legs) |
| bus shelter | `makeShelter(env)`: glass back/sides, curved roof, bench; seats at x-0.66 / x / x+0.66, z -4.72, seat y 0.47 (`mode: "sit"`, `seat: 0.47 / (SU * scale)`) |
| city bus | `makeBus()`: rounded cream + teal, 9 m, front = -x end, door on the -z side near the front |
| corner park | grass lot, hedge with a gap, bench at (X.park, -8.6), path, trees, flowers |
| parking meters | `makeMeter()`: `setFlag(1)` = red EXPIRED, `setFlag(0)` = green paid; `slot` = coin slot point |
| red hatchback | NormalCar2 repainted via `paintCar(material, "#c8142a")` (paints the pack's body colour only) |
| flat tyre | kit sedan + `setTyre(0 flat .. 1 spare on)`, `spare` (lying flat wheel), jack in the Scene |
| hand props (props_kc.ts) | grocery bag (rip + oranges), armful of oranges, coffee cup, bills, pointing finger, open hand, navy umbrella (folded / open), sandwich (whole / half, bite), lug wrench, coins, ticket book + pen, paper bag, hand-on-head pose, hug arms |
| moves (Scene.tsx in videos/Kindness_Chain) | ripped bag + rolling oranges, scoop + hand back, pay + point, hand a cup across a counter, sit on the last spot / give up the seat, umbrella pop + hand-off, sandwich split + share, kneel + lug wrench, handshake, coins into a meter + flag flip, shrug + cap tip, time-skip "carry" whoosh (camera and walker move together) |
| drizzle-then-sun | rain streak planes in front of the camera + wet ground (asphalt / concrete roughness down, darker) + dimmer cooler sun, eased in/out |
Stills: stills/.
