# Set: LIGHTHOUSE IN THE DESERT (2026-11-16, Look = Elevator Fall, night) - from videos/Lighthouse
Models: assets in videos/Lighthouse/assets/models (Sketchfab CC BY, credits in videos/Lighthouse/assets/sketchfab_credits.txt).
Full use (timeline, lever, riffle, mug spill, star word): videos/Lighthouse/src/Scene.tsx.
- world.ts `loadTex()`: PAINTED canvas textures (sand ripples, lime plaster, matte iron, wood grain, rock, cracked dirt, painted
  starfield + Milky Way) - the Elevator Fall look, no photo PBR. Old key names kept.
- `makeSky(T)`: night sky shader (deep indigo, warm amber line at the horizon, thin clouds, star texture). uNight=1.
- `makeTerrain(T)` + `heightAt(x,z)`: rolling dunes + the lighthouse dune RIDGE with a sharp crest at the origin, cracked road
  band (`roadZ`), analytic wind ripples faded by pixel footprint (no shimmer).
- `makeTower(glb, T, env)`: Sketchfab tower restyled (one faded-red band, sand-scoured base) + hand-built lantern room
  (diamond-pane astragals, copper-green dome + ball vent, chequer floor with stair hole). `towerTopY()`, `LANTERN_R`.
- `makeCottage`, `makeSign` ("NEXT WATER 300 MI"), `makeRock`, `makeScrub`, `roundedBox`, `mergeGeos`.
- `makeLogbook(T)`: leather logbook, handwritten pages (fonts LhCaveat / LhApple / LhReenie = Caveat, Homemade Apple,
  Reenie Beanie, OFL, load with FontFace before building), `olds` = yellowed older pages, `flap` = a turning page for a riffle.
- Scene.tsx pieces worth copying: brass LIGHTING LEVER hinged on the lens base (arm follows the card's hands), ignition
  flare, volumetric beam (`makeBeam`, uLen collapse), hand-built wall clock at 3:00 with pendulum, mug tip + coffee
  puddle, STARS-INTO-A-WORD (sample a canvas word, bezier glide with trails, glow plate).
Stills: stills/.
