# Set: CARNIVAL MIDWAY AT DUSK (Carnival Games, 2026-11-17; look test approved by the user)
Modern county-fair midway at dusk, warm storybook glow (Lighthouse / Wishing Well look). Full use: videos/Carnival_Games/src/Scene.tsx.
carnival.ts (needs world.ts from sets/storybook_town for roundedBox / glowTex / pool / textures):
- `fairTex()` painted textures (sawdust ground, striped awning + scalloped valance, painted booth panels navy/teal/red/green,
  star counter front, cork, straw, basketball, softball, net, cage mesh, ticket, popcorn).
- `makeDuskSky(T)` the golden moment after sunset (gold/peach/rose horizon -> lavender -> soft deep blue, first stars, thin lit clouds).
- `Bulbs` (instanced warm bulbs + glow points: line / sag / build), `makeStrings(pairs)` zig-zag bulb strings, `makeLightPole`.
- `makeBooth(T, C, kind)` kind = hoop (oval rim `rimG`, net, backboard, cage, return net, ball rack, giant bear) | bottles
  (stand + 3 grey milk bottles, the bottom two with LEAD slugs for an X-ray) | darts (cork board of soft wrinkly balloons, cup of
  blunt darts `cupDarts`, giant bear) | bucket (tilted metal tub `tub`, open plank counter, hidden dead/bouncy ball boxes).
  Every booth: plank walls, painted inner panels, bulb-edged posts/header/awning/sign, plush prize shelves, warm light + pool.
- `makeFarBooth`, `makeFerris` + `spinFerris(fw, t)`, `makeCarousel` (turn + bobbing horses), `makePopcornCart`, `cottonCandy`,
  `hayBale`, `popcornBox`, `makeClutter` (straw, confetti, tickets), `makeTreeLine`.
- Props: `plush`, `giantBear` (original brown bear, red bow, swings on a hook), `ballMesh`, `softball(kind dead|bouncy)`,
  `cutSoftball` (split open, cork core), `milkBottle`, `dart`, `balloon(col, r, soft)`, `makePump` (handle/rod/needle in userData).
outfits.ts: PLAYER (MAIN, red flannel over grey tee, jeans), WORKER (SECOND, red-white striped polo, khaki shorts, red ball
cap on the hair, canvas apron; staff lanyard drawn by `lanyard()` in Scene.tsx), FAIR_A/B/C fairgoers.
Scene.tsx moves worth copying: `arc()` / `bounce()` ball physics, `throwO()` = windUp + throwRig with the off arm swinging,
slow-motion time warp for contacts, pump handle that follows the card's hands, under-counter ball swap.
