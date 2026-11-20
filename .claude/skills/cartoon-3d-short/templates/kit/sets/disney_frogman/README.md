# Set: STEAMBOAT RESTAURANT ON A LAKE AT NIGHT + MANAGER'S OFFICE + UNDER THE LAKE (2026-11-19, Disney Frogman)
Full use: videos/Disney_Frogman/src/Scene.tsx (Teleport Heist renderer, night warm-glow look).
- frog.ts `makeSteamboat(T, F, env)`: white stern-wheeler (red boot stripe, gold rub rail, two decks of warm lit arched windows,
  gingerbread fascia, white posts + rails, pilot house, two black stacks with gold crowns, red paddle wheel, string lights from
  the stacks and along both decks, deck lanterns + light pools). The lake-side promenade (BACK DECK) has an open LOADING GATE
  (`GATE` x-range, no rail or posts) so characters there are never sliced by the railing; `OFFICE_DOOR`, `SECCAM` (panning
  security camera), `CRATES` at its stern end.
- `makeLake()`: Reflector water with soft moving ripples + splash rings (`uRings`); `makeFarShore()` dark hills + warm lights.
- `makeShore()`: dock with lamp posts, grass shore, palms, EMPTY parking lot (bays, wheel stops, 3 lamp posts).
- `makeOffice()`: wood-panelled office (portholes, beams, rug, desk + brass desk lamp, wall clock with hands, filing cabinet,
  ledgers, door with porthole leaf, the heavy SAFE with its door swung open). Fill the shelves with dye.ts `makePlainStacks` (real $20s).
- `makeUnderwater()` (surface glowing with warm blurred lights, god rays, deep gradient), `makeBubbles`, `makeSplash`,
  `makeDryBag` (black dive bag), `makeTank` (yellow scuba tank), `makeFin`, `makeSecCam`, `makeStrings` (any string lights).
- outfits.ts: FROG = SECOND in a black wetsuit + `diveHood` + clear `goggles` + blue `mittens`/`gloves` (toon.ts, new
  2026-11-19, also in the side-view run); WORKER_M / WORKER_F = MAIN / FEMALE in black restaurant shirts + pants.
Stills: stills/.
