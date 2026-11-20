# Storybook town (Wishing Well, 2026-11-17, look approved by the chat 19:38)
Night look = the Lighthouse sky (deep blue, stars, amber horizon) + honey-gold lamp glow; Elevator-Fall painted textures.
- world.ts: `loadTex()` painted textures (cobbles, mossy well stone, bricks, plaster, planks, roof tiles, slate, brown
  paper, dirt, grass, starfield), `makeSky` (night <-> dawn via uNight), `makeHouse` (crooked jettied half-timbered house:
  kinds house / toy / bakery, beams frame the windows, glowing panes, shutters, flower boxes, chimney, door on a `hinge`),
  `makeWindow`, `makeLamp` (iron lamp + light + warm pool), `makeBulbs` (string of warm bulbs), `makeTree`, `pool`, `glow`,
  `makeWell` (stone ring + step, peaked shingle roof, crank, rope, bucket, dry shaft with coins / leaves / cobwebs, glowing
  gap to a tunnel), `makeTunnel` (brick crawl tunnel in dark earth).
- room.ts: `makeRoom` = round glowing toymaker's room (toy shelves, ledger that writes itself `ledger.draw(k)`, brass
  listening pipe + horn at the ear, desk lamp, paper rolls, parcels, stair to a TOY SHOP door, round door on a hinge);
  toys: `toyBike`, `toyDoll`, `toyTeddy`, `toyTrain`, `parcel` (brown paper + string).
- outfits.ts: BOY (red flannel over striped pyjamas), GIRL_PJ, KID2 (yellow coat + scarf), TOYMAKER (new Grandpa, white
  shirt, leather apron with pencils). New cast options in toon.ts: `flannel`/`flannel2`, `apron` on non-dress outfits,
  `pencils`; soft rounded back-view hairlines for "boy" and "wavy" (Grandpa).
- Flashlight held in the mouth (lips round the handle, puffed cheeks): `torchMouth` in videos/Wishing_Well/src/Scene.tsx.
Imports point at ../../../.claude/... from videos/<Title>/src; copy the files next to your Scene.tsx.
