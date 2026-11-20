# SET #3: STORE INSIDE (APPROVED by the user 2026-11-10 11:23 PT)

A bright 12 x 8 m store that works as a Walmart-type store, a gas-station shop or a corner shop (change the sign
name / stripe colour / product mix: `loadStore(url, env, { name: "CITY MARKET", stripe: "#2f62b4" })`).
- 3 double-sided shelf rows (aisle 1 cereal & snacks, 2 drinks, 3 pantry) + a full back-wall shelf, all FULL of
  products (instanced, so hundreds of items are cheap): library bottles, sodas, water, ketchup, mustard, jars, peanut
  butter, cans, fruit, bread + rounded printed boxes, cans and bottles
- Coloured end caps with SALE / price panels and promo tables, hanging aisle signs, CITY MARKET sign
- Checkout lane: a LOW rounded counter (0.62 m, so a cashier BEHIND it shows shoulders + torso), conveyor belt,
  register with screens both sides (`st.register` = its world point for a hand), card reader with keypad, candy rack
- Floor displays: 4 pallets of shrink-wrapped printed cases, a HOT DEAL stand; produce table by the entrance
- Sliding glass entrance in the right wall (one leaf open) with daylight outside (sky, trees, a parked car), a door mat
- Outside: a parking lot with library cars in bays (cop car, taxi, SUVs, sedans), a sidewalk, library trees behind
- `st.setCutaway(true)` hides the ceiling + outside backdrop for the high whole-store view (`st.views.wide`)
- Clean white/grey tile floor, drop ceiling with soft light panels, a produce table by the entrance
- The approved shopping cart (from Shop with a Cop, blue plastic parts) with a few groceries

## Use
```ts
import { loadStore } from ".../templates/kit/sets/store/store";
const st = await loadStore((f) => staticFile(f), envMap);    // public/ = symlinks named as in PACKS
scene.add(st.root);   // spots: cashier (behind the counter) / shopper / customer / cart; st.cart; st.register
// cameras: st.views.eye (thin ceiling strip) / st.views.wide (call st.setCutaway(true) first)
```
Test scene: `kit/test/src/Store.tsx` (`COMP=Store VIEW=eye|wide node scripts/stills.mjs out_ 0 1` from `kit/test/`).

## Library files (Quaternius, CC0)
| file | use | scale |
|---|---|---|
| household_objects/quaternius_food/Soda, KetchupBottle, MustardBottle, Bottle1 .glb | drinks + sauces | 0.14-0.17 |
| household_objects/quaternius_food/Jar_Large, PeanutButter .glb | pantry jars | 0.2-0.25 |
| household_objects/quaternius_food/Apple, Orange, Bread .glb | produce table + back shelf | 0.12-0.24 |
| household_objects/quaternius_survival/Can_Red, WaterBottle_1 .glb | cans, water | 0.15-0.2 |
| vehicles/quaternius_realistic_cars/NormalCar1, NormalCar2, SUV, Taxi, Cop .glb | parking lot + outside the doors | 1 |
| vegetation/quaternius_stylized_nature/CommonTree_1, 2, 5 .gltf | trees behind the store | 1 |
Hand-built (rounded; no library piece exists): pallets of cases, HOT DEAL stand, parking-lot paint, shelf gondolas + back-wall shelving (pegboard, price strips, end
panels), printed product boxes / cans / bottles, checkout (belt, register, card reader, candy rack), sliding glass
doors, outside backdrop, drop ceiling + light panels, aisle signs, store sign, produce table; cart = Shop with a Cop's.

## When a video uses it (approval notes, 2026-11-10)
- Outside: a blue gradient sky with puffy clouds (not the flat olive ground colour) whenever the outside shows.
- Keep the shopping cart fully in frame.
- (applied 2026-11-10) the ground round the cut-away is now a light neutral and the test scene adds the gradient sky dome.
