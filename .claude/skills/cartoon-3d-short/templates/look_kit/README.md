# Look kit (Style target 4: sunlit, vivid, cinematic) - start every new video's look from here
Built in the style lab (`videos/Style_Lab/`, rounds 1-3, 2026-11-04). The user liked round 3's colours ("much
better"); the look rules are in `../../references/user_refs/STYLE_TARGETS.md` (Style target 4 + addendum).
Copy these files into the new video's `src/` (with the newest video's ink.ts, lensblur.ts, grade.ts, paint.ts) and
replace the SET in day.ts with the story's sets; keep the light, colour, materials, character shading and post.

| file | what it gives you |
|---|---|
| Day.tsx | composer: thick ink (8 / 5 px at 1080) -> lens blur -> travel blur on fly-moves -> bloom (threshold .98, glints/sparks only) -> Neutral tone map -> GRADE_SUN (true blacks, sat 1.12-1.22). Camera = holds + bezier fly-moves through a waypoint (never through props), frame 0 already at full speed (hook). |
| day.ts | sunlit world: sky dome (cobalt -> periwinkle -> lavender horizon + warm sun glow), painted cloud streaks, warm sun DirectionalLight 5.2 (#ffc98a, the only shadow caster, crisp 2048 map, card shadows via shadow.camera.layers NOINK), saturated blue hemisphere fill (#4a62f0 / ground #d0703a, 1.9), lavender distance fog (90-700 m), instanced 3D ballast/rocks in mixed colours, shiny Phong rails/metal, plank wood (woodHD), canyon strata blocks, telegraph poles + sagging wires, cacti, pergola slat roof (sun stripes), vending machine with self-lit vivid glass, hammer sparks (deterministic per frame) + impact flash light. |
| labchar.ts | character card with SOFT GRADIENT shading: pillow normal map from the blurred silhouette, lit in the shader by the sun / sky / bounce (wrap diffuse, warm rim, soft sheen), pose() re-draws per pose (cached), casts a real shadow. |
| toon.ts | our character drawing with soft (not hard-edged) shading ramps. |
| labpaint.ts | painted textures: woodHD (boards, grain, cathedral arches, knots, seams), sandHD, strataHD, cloudStreak, vendFront (deep glass, vivid wrappers), corkBoard, poster, clock, bricks, softDot. |
| stats.py | measure a still / clip against the reference numbers (luma median ~.34, saturation ~.5, ~6 % near-black, shadows cooler than lit). |
| compare.py | old | new | reference side-by-side sheet. |

## Known gaps (next steps the user approved in principle)
- Too dark in round 3 (luma median .15 vs .34): brighten the sunlit sets without lowering saturation (lighter wall
  albedos, more sun reaching the action, fewer large near-black areas, no blurred dark object filling the lens).
- Canyon walls are box stacks ("city skyline"): sculpt rounded cliffs (displaced geometry) or use a painted
  panorama backdrop (ChatGPT prompt in videos/Style_Lab/PROGRESS.md).
- Shots that face into a set should still show sky / scenery behind the character.
- Next test the user wants: a sunlit train station (brick front, platform, steam locomotive + passenger car,
  6+ background people) built by reusing this rail yard (estimate given: 45-60 min to the first still).
