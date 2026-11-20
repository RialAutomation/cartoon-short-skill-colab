# Recurring cast (every video reuses these)

**APPROVED LOOK (user, 2026-11-04, v2): `references/user_refs/cast_sheet_approved_2026-11-04.png`.** It replaces the
orange-hoodie and purple-jacket designs below. NO hero / villain roles: the two recurring characters are just
characters, and either one can play any part a story needs (robber, cop, builder, boss...). The sheet labels them
MAIN CHARACTER (messy spiky dark-brown hair) and SECOND CHARACTER (slicked-back brown hair with a big front swoop and
loose strands, half-closed eyes, raised brow, smirk, a little taller); the code names HERO / RIVAL are only file
labels. Characters are recognised by FACE, HAIR and HEAD SHAPE only, never by clothes. HEADS ARE SLIGHTLY UNEVEN,
hand-drawn, NOT perfect circles (MAIN: a bit wider at the cheeks, flatter on top; SECOND: a bit taller, egg-shaped).
Base outfit for both: plain light-grey tee, dark-grey pants, brown shoes; outfits change every video to fit the story.
Faces for both: neutral, happy, shocked, nervous (sweat drop), laughing, angry.
Matching the sheet (it wins over older outline / shading rules): warm peach skin `CAST_SKIN`, bold outlines, head
~1.7x torso width, round-bellied flat light-grey shirt, thick black legs, big ball hands, chunky rounded brown shoes.
BOTH hairstyles are TRACED from the sheet (`trace_hair.py main|second` -> `hair_main.ts` / `hair_second.ts`); never
redraw them by hand. Face close-up: `node .claude/skills/cartoon-3d-short/templates/cast/closeup.mjs out.png main|second [expr]`.
**Drawn cast approved by the user 2026-11-05** (this code + `deliver/cast_sheet.png`): reuse it as is in every video.
Sheet: `deliver/cast_sheet.png` (regenerate: from the repo root, `node .claude/skills/cartoon-3d-short/templates/cast/sheet.mjs deliver/cast_sheet.png`).

Clothes are separate from identity (`cast_defs.ts`): `MAIN_LOOK` / `SECOND_LOOK` (face, hair, head shape, height) never
change (`HERO_LOOK` / `RIVAL_LOOK` / `HERO` / `RIVAL` remain as old aliases); `dress(MAIN_LOOK, { ...clothes })` puts the video's outfit on top of `BASE` (grey tee, dark-grey trousers, brown shoes).
Ready examples: `SUIT`, `HI_VIS`, `JUMPSUIT`. A hat replaces the hair.

| file | what |
|---|---|
| `toon.ts` | the character drawing (characters match the approved cast sheet exactly: bold black outlines, warm peach skin, big heads wider than the torso; scene light may only gently tint them; line mouths / dark-red open mouth, three-quarter run cycle via `run`/`runK`). Cast features: `face` "friendly" (main) / "smug" (second) expression sets + each one's slightly uneven head shape, `hairStyle` "spiky" (main) / "slick" (second: quiff with loose strands) / "soft", `legK` height, `trousers` slim pant legs; plus `hoodie`, `jeans`, `trim`, `patch`, `vest`... Expressions for the cast: neutral, smile/sly, happy, shock, nervous, laugh, angry. Copy it over a new video's `src/toon.ts`. |
| `alive.ts` | the ALIVE cast (default since 2026-11-07, see below): `AliveActor` + blinks, breathing, back-view / turn switching, jump / throw anticipation, follow-through, talking mouths, soft shading. |
| `labchar.ts` | the soft-shaded card actor with the full-billboard `face()` (from the Grandpa Heist build); `alive.ts` extends it. |
| `backs.ts` / `backs.mjs` | check sheets: front/back pairs, outfits from behind, alive poses, soft shading on/off. |
| `cast_defs.ts` | `MAIN_LOOK`, `SECOND_LOOK`, `BASE`, `dress()`, `MAIN`, `SECOND` (base outfit), outfit examples, `EXTRA` (+ `extra({...})`) with `COP`, `BOSS`, `COWORKER`; `CAST_FACES`. |
| `sheet.ts` / `sheet.mjs` | the character sheet in the approved layout (headless Chromium, no 3D, plain white, even light). |

- **EXTRA**: plain grey base; recolour shirt / hair / hat / skin / build for cops, bosses, coworkers, crowds.
Use them in a video by passing outfits to the video's card actor (e.g. `new LabActor(root, dress(MAIN_LOOK, SUIT), ...)`);
change clothes per story, never the faces or hair.

## Alive cast (approved by the user 2026-11-07): the default for every new video

What it adds (all in the approved cast style: same faces, traced hair, bold outlines, warm peach skin):
1. **Back view** (`back: true` in `bodyFront`): back of the head (hair from behind, no face), plain shirt back (no
   collar / tie / buttons / badge), heels instead of toe caps. MAIN = mirrored traced tufts + nape tufts + crown
   whorl; SECOND = mirrored traced quiff, strands combed straight back to a tapered nape; EXTRA / anyone else = soft
   hair; hats keep a band of hair below them. `AliveActor` switches automatically: back when moving away from the
   camera, three-quarter front while crossing, front when coming closer. Full billboard rule kept (card faces the
   camera; only the drawing changes). Check sheet: `node .claude/skills/cartoon-3d-short/templates/cast/backs.mjs out.png backs|outfits|poses|soft`.
2. **Idle life**: `breath()` card scale about the feet (~0.8 %, no new drawings) + `blinkLid()` random natural
   blinks every 2-5.5 s (some doubles), half / shut / shut / half.
3. **Anticipation**: `jumpAt()` crouch before take-off, airborne tuck with arms up, a small landing crouch
   (`crouch`, `air` pose values + card lift / squash); `windUp()` + `throwRig()` lean back before a grab / throw,
   snap forward on release.
4. **Follow-through**: `followThrough(vel, t)` damped spring driven by velocity changes -> `wiggle` sways hair tips,
   shirt hem, tie, hood after quick moves and stops.
5. **Talking**: `talkLevel(t, words)` from words.json -> `talk` 0..3 simple open mouths, dark red inside.

Rules kept: everything is a pure function of time (frames render out of order); pose values are quantized
(crouch / air 1/8, wiggle 1/4, talk 0..3, blink 0 / 0.5 / 1, tilt 1 deg, walk phase 1/16); labchar.ts's LRU pose
cache (24 drawings, textures disposed) is unchanged.
6. **Soft 3D shading** (`soft` 0..1 in `bodyFront`, default 1 on `AliveActor`, `actor.soft = 0` for the old flat card):
   painted under the outlines, so faces, hair, outlines and skin colour stay the same: a soft shadow side away from
   the key light (warm on skin / hair, neutral on clothes, ~13 % at the far edge), a gentle highlight on the lit
   side of the head, a faint warm rim inside the edge on the shadow side. No glow outside the shape. Pass the key
   light's world direction as `key` in `AliveActor.update`; it is projected onto the card (quantized 15 deg).
   Comparison sheet: `backs.mjs out.png soft`; in the example clip (`videos/Cast_Alive_Test/`) `PROPS='{"soft":0}'` renders the flat version.

Round 3 fixes (user, 2026-11-07): back hair comes down close to the neck and ends in uneven pointed locks (no helmet
line); no rim light or highlight on hair (no light seam on SECOND); deeper jump crouch (0.26 head-heights, longer
prep, more squash / stretch); turns: `AliveActor` maps the facing direction (walking velocity, or `heading` while
standing; sweep it ~0.35 s to turn on the spot) to front -> three-quarter front -> squash through the side ->
three-quarter back (hair slides away from the hidden face) -> back, so every turn shows in-between frames.

How to use it in a new video: copy `toon.ts`, `cast_defs.ts`, `hair_*.ts`, `labchar.ts` and `alive.ts` into the
video's `src/`; make each cast member an `AliveActor` (instead of a plain `LabActor`) and call
`actor.update(cam, t, { pos, vel | heading, lift, sy, words, key }, { mode, phase, expr, crouch, air, wiggle, ... })`
every frame after the camera is placed. `words` = that character's lines from words.json (talking mouth); `key` =
world direction toward the scene's key light (soft shading); `heading` = which way a standing character faces
(sweep it ~0.35 s to turn on the spot). Worked example: `videos/Cast_Alive_Test/src/Test.tsx`.
In `toon.ts` every new option is opt-in (back, crouch, air, wiggle, talk, soft default off), so older videos'
copies draw exactly as before.
