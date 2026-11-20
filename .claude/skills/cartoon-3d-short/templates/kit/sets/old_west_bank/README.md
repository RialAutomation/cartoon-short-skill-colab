# Old West bank kit (The Bank That Got Richer, 2026-11-17)
Built on videos/Shovel_Seller world.ts + store.ts (copy those two next to these files).
- bank.ts: makeBank (wood-panelled lobby, teller cage, red-brick wall + ROUND IRON VAULT DOOR with spoked wheel / dial / bolts (setBolts),
  vault room with gold shelves, strongboxes, stool, barred moon window, plank floor with a hidden 4-plank TRAPDOOR on the plank grid,
  lantern-lit pit + tunnel), makeSpill (coin + bar avalanche), makeGoldSack / makeBankSack (stencilled bank names), makeBar / makeBarStack /
  makeCoinStack / makeGoldHeap, makeCalendar (page flip), makeRifle3D, posterTex (WANTED poster with real cast faces), makeOffice (sheriff's office).
- props2d.ts: rifle (lever-action, ALWAYS right side up: trigger guard + lever on the underside; lev = cocking), sack, goldBar, cup, pencil, flyer.
- outfits.ts: EARL (Grandpa banker: visor, bow tie, waistcoat), SHERIFF (cowboy hat, star, duster), Red Canyon gang (bandanas, cowboy hats).
- Scene pattern (videos/Bank_That_Got_Richer/src/Scene.tsx): aimAt() = two-handed shouldered aim at a world point in screen space.
