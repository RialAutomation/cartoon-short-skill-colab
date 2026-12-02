---
name: cartoon-3d-short
description: Make a short (length = the voice-over, seamless loop) vertical cartoon story short in the "2D characters in a colourful 3D world" style (bean-head cartoon cards from the recurring cast, a natural daylight 3D world with no scenery outlines, one continuous gliding camera, the user's own voice-over only, no music, and a CapCut sound-effects list), rendered with three.js inside Remotion. Proven on "The Bridge That Fell for a Song" (2026-10-31). Use when the user asks for another video "like the bridge video", "like the soldiers/bridge short", "in that cartoon 3D style", a history/science story short with cartoon characters in 3D, or says "use the cartoon short skill".
---

# Cartoon 3D story short (three.js + Remotion)

**Default look: `references/user_refs/STYLE_TARGETS.md`** (all of the user's style targets; the newest one wins where they differ). It overrides the older look values below; start new videos by copying the newest `videos/<Title>/` folder.

Proven example: **The Bridge That Fell for a Song**. It is an original 67 s short about the 1831 Broughton bridge and 74 soldiers marching in step.
- Code: `src/videos/bridge/` of your Remotion project (composition `BridgeShort`, 1080x1920, 30 fps).
- Script, voice and sound: `~/bridge-short/`.
- Style research: `references/`.

The style reference is a channel studied privately (`references/`: STYLE_BIBLE.md, reports/*.md, frames/).
- Those videos are private study material. Never upload, publish or send them.
- Never copy their scripts, characters or shots. Story, characters and voice are always OUR OWN.
- Never say the channel's name in a voice-over or description.

User rules that apply:
- No captions or labels in the video.
- English only.
- Voice: one steady tone.
- Jokes are researched real facts.
- Sound: the final video has ONLY the user's voice-over; NO music of any kind (no music file either); no synthesized SFX (CapCut list instead).
- Final export: 720x1280 by default (see "Render settings" below); the old 2K bridge export was too slow on CPU-only machines.
- Opus max verifies every check.
- Save after every step.
- "Just do it" once the script is approved.

## Recurring cast (user rule 2026-11-05): every video reuses it
- `templates/cast/` (README there, sheet `deliver/cast_sheet.png`): HERO (spiky dark-brown hair, orange zip-up hoodie,
  white tee with a blue bolt, dark jeans), RIVAL (slicked-back hair, purple jacket with gold trim) and a recolourable
  EXTRA base (cops, bosses, coworkers, crowds). Copy `templates/cast/toon.ts` + `cast_defs.ts` into the new video and
  cast the story's roles from them; only clothes / hats change per story.
- ALIVE CAST (user-approved 2026-11-07, default): also copy `labchar.ts` + `alive.ts` and drive every cast member
  with `AliveActor` (back view when walking away + real turns, breathing + blinks, crouch before jumps / lean back
  before throws, hair and clothes follow-through, talking mouths on the voice-over's words, gentle soft shading from
  the key light). See `templates/cast/README.md`; example build `videos/Cast_Alive_Test/`.

## Layout (every video)
- Every new video gets its own `videos/<VideoTitle>/` folder (e.g. `videos/Invisible_Robber/`): `src/` (index.ts,
  Root.tsx, story.ts, world...), `audio/` (voice/, lib/, music.py, sfx.py, mix.py, stems/), `scripts/` (render.mjs,
  stills.mjs, render_chunks.sh, render_checkin.sh, mux.sh: run them from the video folder), README/PROGRESS notes.
  Start a new one by copying the newest video folder.
- The finished video is saved as `deliver/<VideoTitle>_final.mp4` (stems in `deliver/stems/<VideoTitle>/`) and merged
  into main. Render chunks, drafts and previews are deleted once the final is delivered.

## Retention rules (every Short; these override the beat formula and the 55-70 s length below)
- Length: NO minimum or maximum. The video is exactly as long as the user's voice-over (user rule 2026-11-05).
  Never stretch, slow down or add filler shots to reach a target length.
- Open with the most striking moment first: no framing question, no dates or setup at the start.
- A visual change (new shot, move, reveal or action) every 2-3 s.
- Mark a midpoint at ~45 % of the runtime for an on-screen question the user adds in CapCut (note its time in
  PROGRESS.md / the delivery message; never burn it in).
- Big payoff late; the aftermath gets one line max.
- SEAMLESS ENDLESS LOOP (user rule 2026-11-05): the script's last line runs straight into its first line as one
  sentence, and the video must loop with no visible or audible restart:
  - The last frame matches the first frame exactly (camera position, angle, zoom, scene, lighting, characters and
    props in the same pose / swing position). Plan the opening and closing shots together.
  - Motion continues across the cut at the same speed and direction (no ease-in at the start, no ease-out at the end).
  - No fades, flashes, black / white frames, loop whip or any transition at the end.
  - The video ends the instant the last word ends: zero silence after it.
  - Before delivering, show the user a clip of the last 2 s followed by the first 2 s to prove the loop is seamless.
- No dead air anywhere (no silent gaps in the voice, no tail after the last line).

## Instant hook
- Frame 0 already moving at full camera speed, and a character action / effect lands within the first second.

## Zero dead space
- The voice-over starts at 0.0 s on the first frame: no silent or music-only intro, no static establishing shot. The
  first frame is already in motion.
- Before delivering, check for and remove any dead air at the start (trim the voice file's leading silence; first
  word onset <= 0.1 s in words.json; first frame's camera already moving).

## Copy the LOOK, never the SCENERY (user rule 2026-11-04, overrides everything below)
- References are loose inspiration for techniques ONLY (never their colours, characters, scenes or signs). Sets and props come from THIS
  story's script: no railroad tracks, ballast rocks, canyon terrain or sparks unless the story has them. Give every
  set the same cinematic richness in its own materials (see Style target 5 in STYLE_TARGETS.md).
- Every action the voice-over describes gets a shot that shows it.
- Characters: see Permanent rules below (recurring cast, real cartoon hair, line mouths, run cycle, large in frame).

## Permanent rules (user, 2026-11-05) - NEWEST: they win over everything else here and in STYLE_TARGETS.md
Learned on the Prison Jogger and the lottery videos; apply to EVERY video.

### Colours and light
- About 70 % natural neutrals (white / cream walls and ceilings, wood, greys, natural greens and browns), 20 % medium
  tones, only 10 % bright accents (clothes, police lights, one key prop).
- No purple, blue or neon wash over the picture. Bright natural daylight and clean whites; night scenes stay readable
  with warm lamps.
- No blown-out white surfaces and no pitch-black ground or shadows. Every shot shows natural, visible ground (brown
  ballast, grey rails, green grass, wood floors...) all the way to the last frame.

### References
- Photos / videos from other channels are loose inspiration for TECHNIQUES only. Never copy their colours, characters,
  scenes or signs, never compare against them, never put them in previews.

### Characters
- Cast from the recurring cast (`templates/cast/` in the cartoon-3d-short skill: HERO, RIVAL, EXTRA).
- Real cartoon hair: soft uneven hairline, bangs / fringe locks, a couple of strand lines in a darker hair tone, an
  outline that follows the hair shape. Never a flat cap or helmet look.
- Normal mouths are simple lines (smile, flat line). Open mouths (shock, shouting, laughing) have a dark red inside.
- Running uses the run cycle in `templates/cast/toon.ts` (`run`, `runK`): upright, both legs bending under the body,
  arms pumping opposite, three-quarter angle; no stiff or sideways legs.
- Characters stay large and fully in frame (never half off the edge), no glow.
- Characters match the approved cast sheet exactly: bold black outlines, warm peach skin, big heads wider than the
  torso. Scene light may only gently tint them. (`references/user_refs/cast_sheet_approved_2026-11-04.png`)

### Scenery
- Black outlines ONLY on characters and one or two key props; never on rocks, rails, trees, buildings, crates or
  vehicles (no world ink pass).
- Rocks / gravel in natural browns and greys, not confetti colours.
- Plastic wrap looks like cloudy, wrinkled shrink wrap that hugs the load, never a glass box.

### Camera
- One continuous shot, moving from frame one; between scenes the camera flies / zooms through objects (doors,
  windows, screens, lights).
- Close-ups that fill the screen are allowed only as quick dramatic beats (pushing into a ticket, a screen, a
  document): at most about 1.5 s full-screen, and the camera always pulls back afterward. Otherwise keep faces and
  objects from filling the frame.
- No motion blur; characters and screens stay sharp; backgrounds are only gently soft.

### No flicker or flashes
- No strobing or rapid black / white flashing anywhere; transitions are soft (no full-screen white flash).
- Police lights and screens pulse gently; screens never glow into white blobs.
- Thicken fine patterns (tiles, racks, grout, chain-link) so they don't shimmer; no coplanar surfaces.
- Shaking is a smooth tremble. Security footage looks like real grainy CCTV.
- Keep character pose caches bounded (dispose old textures) and quantize animated pose values: unbounded unique poses
  ran the GPU out of memory and produced blank and black frames (Prison Jogger).

### Sound
- The final video carries ONLY the user's voice-over, used exactly as delivered (never re-trimmed or re-worded), with
  every scene timed to the recording (transcribe the recording; it beats the draft script).
- NO MUSIC at all (user rule 2026-11-05): don't write, generate or deliver any music file; the user adds music in
  CapCut. No synthesized sound effects in the video;
  instead a plain-language CapCut sound-effects list (time, what's on screen, what to search for; about 15-20 lines).

### Process
1. Stills and short (2-3 s) motion clips of the key shots -> wait for approval.
2. A low-res preview of the WHOLE video -> wait for approval. Start the full render only after the user approves.
3. Before any render, check brightness frame by frame for flashes and black / blank frames
   (`videos/<Title>/scripts/flashcheck.py`; template in the skill's `templates/scripts/`); check the final again.
4. Deliver as `deliver/<VideoTitle>_final.mp4` (voice-over only) + the SFX list, and send a push notification.

## Historical note
The bridge-era sections below (Final look values, Look targets, Look-match loop) record how the first videos were made.
Where they mention ink lines on scenery, lens blur, motion blur, synthesized SFX or matching a reference channel, the
Permanent rules above win.

## Pipeline
1. **Topic and facts.** Pick one surprising true story with a physical cause and effect (it should be visual), plus a simple everyday analogy that explains it.
   - Write the facts with their source at the top of `SCRIPT.md`.
2. **Script** (~3.7 words/s, any length: see Retention rules). Beat formula from the bridge short:
   - **Hook:** the absurd fact in one line ("Seventy-four soldiers knocked down an iron bridge just by walking across it.").
   - **Setting:** woven in after the opening action, never as the opener (no dates or setup first).
   - **Action:** escalation over three or four beats, each a little bigger.
   - **Snap:** the moment it breaks.
   - **Deadpan double line:** "Luckily ... / Unluckily ...".
   - **Explanation:** one physics idea through an everyday analogy (the kid on a swing).
   - **Consequence:** the rule it created.
   - **Callback twist:** the ending.
   - Never describe on screen what the viewer already sees.
3. **Voice.** Record or generate `voice.wav`, then make its word timings `words.json` (any speech-to-text with word times).
   - Put them in the project folder, e.g. `~/bridge-short/voice/`.
   - Hand-fix the word timings. Everything is timed to words.json.
4. **Shot plan** in `story.ts`: copy the newest `videos/<Title>/` folder (or `templates/bridge/`) to `videos/<NewTitle>/`, rename the composition in its `src/Root.tsx`, and set it in its scripts.
   - `SHOTS`: id, a/b frames, light day/golden, crowd mode, `tau` story time.
   - `XFADE`: crossfades at place/time changes.
   - `FLASH_AT`: a white flash after the hook.
   - `CAMS`: per-shot keys `{f, dur?, cut?, s: f => {pos, look, fov, roll}}`.
   - `KICKS`: impact flip-shakes.
   - `DOF`/`dofAt`: lens blur per beat.
   - `FOREGROUND`: near framing props.
   - Every visual reaction lands 0-3 frames before its word.
5. **World.**
   - `lights.ts`: LIGHTS plus the LOOK sky/river/cloud palette per light.
   - `shade.ts`: two-tone shading and `untone()`.
   - `build.ts`: town, houses and Kenney CC0 kit props, recoloured, with sight-line culling of anything blocking a camera.
   - `paint.ts`: HD Canvas2D painted textures with seams painted in as dark tints.
   - `world.ts`: sky shader, fog = horizon colour, river, per-frame posing, sun frozen per shot and camera-relative.
6. **Characters.**
   - `toon.ts`: the Canvas2D `Pen` drawing API, 600x1000 design canvas, soles at y = 975, bean heads, stick limbs, plum variable-width outline, face library.
   - `cast.ts`: camera-facing billboards, crowds, effect cards, blinks, walk cycles. All billboards go on the `NOINK` layer.
   - `cardshade.ts`: cards lit by the scene light, no emissive.
7. **Post** (`Bridge.tsx` + `ink.ts` + `lensblur.ts` + `grade.ts`).
   - Composer order: ink → lens pre → lens main → bloom → NEUTRAL tone map → grade (MSAA 4).
   - Every pixel parameter scales with output height / 1920.
8. **Sound** (`~/bridge-short/audio/`: timeline.py, sfx_gen.py, sfx.py, music.py, instruments.py, dsp.py, mix.py).
   - Event table → synthesized SFX plus an original score ducked under the voice.
   - Output: mix.wav (48 kHz, exact length), stems and cues.md.
   - Lock the picture's time constants before the sound is made. Any later timing change means re-running the sound.
9. **Look checks.** Run `node scripts/bridge-stills.mjs out/<name>/x_ 100,400 0.5`.
   - Set `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx` to render a sandbox copy.
   - Make side-by-sides against reference frames with `python scripts/sbs_sheet.py out.jpg --ours ... --ref ...`.
   - Send them to an Opus max verifier: 1-3 images, a ≤200-word verdict.
10. **Final render** (default settings: see "Render settings" below).
    - Resumable chunks as a TRACKED background task: `scripts/render_chunks.sh` (templates/scripts/), plus an hourly
      scheduled check-in running `scripts/render_checkin.sh`.
    - It muxes the final mix itself (`-map 0:v:0 -map 1:a:0`: Remotion writes a silent audio track).
    - QA: `python scripts/short_qa.py final.mp4 out/<name>/qa shots.json` checks every frame for black, white, frozen and pop frames, plus loudness and sheets.
    - Fix anything it finds, then run a deep Opus audit.
11. **Deliver.** SendUserFile the final mp4, update memory, write notes.

## Final render on the user's Google Colab GPU (user rule 2026-12-02: DEFAULT)
The full-length final render runs on the user's Google Colab GPU, NOT in the cloud box. Claude still builds the scene,
renders the low-res test clips and the QC stills here (they are light), and gets the stills approved first.
When the build is approved:
1. Write `colab.json` at the repo root (`project` is the folder with package.json, relative to the repo root; `audio`
   is the voice-over file, relative to the repo root, committed to the repo):
   `{"title": "<VideoTitle>", "project": ".", "entry": "src/index.ts", "composition": "<CompositionId>",
     "inputProps": {"post": {"dpr": 0.6666666666666666}}, "scale": 0.6666666666666666, "audio": "<path/voice.wav>", "chunk": 240}`
   Everything the composition needs must be committed (code, textures, voice, package-lock.json); nothing may point to
   files outside the repo.
2. Commit + push, then tell the user in plain words: open `.claude/skills/cartoon-3d-short/colab/cartoon_render_colab.ipynb` in Colab (colab.research.google.com > GitHub tab, or File > Upload notebook) (GPU T4 runtime),
   put the branch name in BRANCH, Runtime > Run all. The MP4 lands in Google Drive `cartoon_renders/<Title>/`.
   Suggest TEST_ONLY first on a new kind of scene (3 s, shows whether the GPU is used and how fast it is).
3. The notebook picks the GPU itself (it probes `angle-egl`, `angle`, `egl` and falls back to CPU `swangle`), renders
   resumable 240-frame chunks straight to Drive (a Colab disconnect loses at most one chunk: Run all again resumes), joins them
   (re-encoded once) and muxes the voice-over. Its render script is `colab/render_colab.mjs` (also embedded in the notebook;
   regenerate the notebook if you change it).
4. If the user pastes an error from Colab, fix it in the repo, push, and have them Run all again.
Only render the full video here when the user asks for that explicitly; then the cloud-box settings below apply.

## Render settings (default for every video; chosen on the blimp short, 2026-11-03)
Same look as the supersampled 1080 render (user compared stills side by side and saw no difference): every shadow,
glow/bloom, ink line, lens blur and grade stays exactly as configured; only the pixel count changes.
- Output 720x1280: Remotion `scale` 0.6666666666666666 (use the full fraction: 0.6667 gives a non-integer height and
  the stitcher fails) AND inputProps `{ post: { dpr: 0.6666666666666666 } }` so the WebGL buffer itself is 720x1280.
  Every pixel-sized post parameter scales with the output height, so lines, blur and glow keep their proportions.
- Anti-aliasing: the normal MSAA 4 in the composer. No supersampling (no dpr 1.5).
- Concurrency = every CPU core (`nproc`; 4 on the cloud box).
- 240-frame chunks (`scripts/render_chunks.sh`: resumable, each finished chunk committed + pushed, concat re-encoded
  once at the end, final mix muxed, MP4 + stems copied to deliver/).
- Run it as a TRACKED background task (Bash run_in_background, timeout 7200000). A detached nohup/setsid process is
  killed when the idle cloud container is reclaimed. The script stops starting chunks after BUDGET (5000 s) so a run
  always ends inside the 2 h background limit.
- Hourly scheduled check-in (create_trigger, cron at :57, into this session) runs `scripts/render_checkin.sh`. It
  verifies progress by chunk count + render-log age (never by process names: a grep matches itself). Idle log
  for more than 15 min: relaunch `scripts/render_chunks.sh` as a tracked background task. All chunks present: it
  assembles + delivers, then the check-in sends the MP4 and deletes itself.
- Keep the repo's status file (render_chunks/STATUS.md) git-ignored so stop hooks don't fire on every chunk.

## Final look values (bridge after 4 verifier rounds; all in `templates/bridge/`)
Start every new short from `templates/bridge/` (copy to `src/videos/<name>/`): the look lives in these values, the
story lives in story.ts / build.ts layout / cast.ts roles. Opus max scores at the end: colour day 7, golden 5-6,
lighting 5-6, ink 6, textures 5-6, characters 7, depth 6-7, composition 6-7 (from 5/3/4/5/4/7/4/6 at the start).
- **Light presets** (`lights.ts`, sun camera-relative and frozen per shot):
  - day: az 75 / el 48, lit [1.58,1.5,1.33], shade [.30,.29,.36], lift [.05,.06,.11] (cool tint ONLY in shade), sky
    top #3e7fd2 → horizon #b8d0ec, fog = horizon, 25→300 m, uSat 1.08, ~15 % blue haze past 60 m.
  - golden: az 6 / el 7 (backlit low sun), key toward #FFB36B ×1.5, violet-blue shade (facade ≈ #444380), sky
    #ffc47c → #8a6f8a, peach fog only past 50 m, sun disc #ffcf9e + bloom, contact blobs + real card shadows.
- **Albedos** (`paint.ts`/`build.ts`): muted brick / cream / ochre / terracotta houses with plinth, cornice, sills,
  hoods, door step, chimney + pot, heights 7 / 8.4 / 9.8 m; warm grey/beige stone (saturation −35 % from "storybook");
  ochre wood deck C* ~51-58 with near-black seams; iron dark and desaturated. Never lemon, never lavender lit faces.
- **Ink** (`ink.ts`): #030303, 5.1 px near (6 m) → 3.3 px far (90 m) at 1080x1920, creases ×0.8 from 35°, depth
  jumps from 1 %, fog tint 0.3 only far; character cards on layer `NOINK` (they carry their own plum ink).
- **Lens** (`lensblur.ts` + `dofAt` in story.ts): cInf px at 1080: hook/river CU 15-16, close-ups 12-14, MS 10-12,
  park 7, golden sway 5, wides/aerials 0. Focus on the eyes of the front row.
- **Post** (`Bridge.tsx`): ink → lens pre → lens main → bloom (thr 1.0, int .5, 6 levels, radius .6) → NEUTRAL tone
  map → grade; MSAA 4. Film grain exists but is OFF (reference measures no grain; it quadruples the file size).
- **Characters** (Bridge-video measurements, superseded: characters match the approved cast sheet exactly: bold black outlines, warm
  peach skin, big heads wider than the torso. Scene light may only gently tint them.)
  Old notes (`toon.ts`/`cast.ts`/`cardshade.ts`): bean heads h/w .94, plum ink #241726, eyes .26 W apart, no blush,
  14 expressions; adults 3.5 head-heights; walk bob 5 %, lean 1-7°, planted 0.8 m stride; blinks 0.5-2.3 s; tight
  contact shadow ~.5 under the feet + sun-direction tail by day; golden rim inner only (never an offset outer copy).
- **Camera** (`story.ts`): cuts on big jumps, smootherstep glides 18-40 f, every hold creeps (no static hold ≥4 f),
  flip kicks decaying over 7 f on impacts, 4-4.6° rolls, foreground props (`FOREGROUND`) in ~1/3 of shots.

## Look targets (measured from the reference; see references/reports/)
- **Ink:**
  - World lines: about 3 px at 1080 wide, near-black #0b0a0c, nearly constant with distance. Silhouettes, depth jumps and normal creases only. No line on wall/floor joins or the horizon. Character cards are never outlined by the world ink.
  - Character ink: dark plum #201628-#2f1d28, thicker on the bottom/shadow side.
- **Colour:**
  - Day median luma ~.57. Non-ink p5 ~.23 (no crushed blacks). Lit chroma C* p90 ~55. Day sky top ~#5e93d9, horizon 1.28x brighter.
  - Golden: peach horizon #ffd08a, violet-blue shadows (never brown), backlit sun.
- **Depth:**
  - DOF on about 1/3 of screen time (CU, MS, inserts), cInf 10-16 px at 1080, focus on the eyes. Establishing and wide shots stay sharp.
  - Fog = horizon colour, 25→420 m day, 20→360 m golden.
  - Bloom only on HDR emissives: threshold 1.0.
- **Camera:**
  - Hard cuts on big jumps. Everything else is a smootherstep glide of 18-40 f, peak ≤ 25 px/f at 720p.
  - Every hold pushes in 0.15-0.35 %/f, with 0.6 %/f on punch words.
  - Rolls of 4-5°.
  - No hand-held float. Impact shakes flip sign every frame and decay over 7 f.
- **Characters:** (Bridge-video measurements, superseded: characters match the approved cast sheet exactly: bold black outlines, warm
  peach skin, big heads wider than the torso. Scene light may only gently tint them.)
  - About 3.5 head-heights tall, legs 1.4 HH.
  - Stick limbs about 0.055 of head width, ink-dot hands.
  - Bean head (h/w ~0.93, narrower chin, pointier crown).
  - No blush or eye highlights. Faces at brightness ~.93.
  - Walk bob 3-7 %, lean 1-7°, planted feet.
  - Blinks every 0.5-2.3 s, lasting 4 f.

## Look-match loop (how the bridge look was reached; reuse for any "make it look like X" pass)
1. **Measure the reference first.** One analysis agent per topic (motion, depth, textures, characters, lighting, outlines, grade), each writing numbers, not adjectives, to `references/reports/<topic>.md`. Shared brief: `compare/CONTEXT.md`. Reports are the source of truth for every agent after.
2. **Sandboxes, one owner per file.** Copy the project folder to `src/videos/<name>_{cam,world,mat,char,post}` with entries `src/sandboxes/<n>/index.tsx` (same `index.tsx` as main, only the import path changed). Ownership used for the bridge:
   - cam: story.ts (camera keys, cuts, kicks, DOF table, foreground props)
   - world: world.ts, lights.ts, shade.ts, grade.ts (sun, sky, fog, river, colour, grade)
   - mat: paint.ts, build.ts (painted textures, buildings, props)
   - char: toon.ts, cast.ts, cardshade.ts (character drawing, posing, card lighting, fx cards)
   - post: ink.ts, Bridge.tsx, lensblur.ts (outline pass, composer, lens blur, bloom)
   Agents only edit their own files in their own sandbox and render stills with `BRIDGE_ENTRY=src/sandboxes/<n>/index.tsx node scripts/bridge-stills.mjs out/<name>/<n>/x_ <frames> 0.5`.
3. **Merge** with `python scripts/bridge_merge.py [cam,world,mat,char,post]` (backs main up to `backup/bridge_<time>/`, copies owned files only). Then `npx tsc --noEmit` (filter to the project folder), then **re-sync every sandbox from main** (`cp -f src/videos/<name>/* src/videos/<name>_<n>/`) before the next round.
4. **Verify** with a fresh Opus max agent: side-by-side sheets (`python scripts/sbs_sheet.py out.jpg --ours a b --ref r1 r2`), score each area out of 10 (colour day / golden, lighting, ink, textures, characters, depth, composition) plus a numbered fix list with frame numbers. Map each fix to the file owner and resume that owner's agent with SendMessage (keeps its context). Bridge scores: round 1 5/3/4/5/4/7/4/6 → round 2 5/4/5/6/4/7/6/6 → round 3 see notes.
5. Contracts between owners live in exported constants (e.g. `NOINK` layer from ink.ts, `dofAt`/`FOREGROUND` from story.ts, `LIGHTS`/`LOOK` from lights.ts). Changing a contract means telling every owner that reads it.

## Gotchas
- **Flicker (z-fighting), found on the invisible robber:** never let two surfaces share a plane. That means floors on solid boxes, step tops level with the sidewalk, roof quads on box tops, and decals on walls. Keep >= 5 cm between overlapping surfaces, put polygonOffset on painted decals, and grow the camera near plane with height (0.1 m at street level up to 2.5 m on aerial map shots). Snap the shadow frustum to texel steps in light space so shadows don't crawl. Check camera moves over floors, steps and roofs with motion clips, not stills.
- Kenney nature-kit materials are teal: recolour them by material name in build.ts.
- Cameras end up inside houses: the sight-line culler in build.ts/world.ts removes anything blocking any camera ray.
- Ink in the same merged effect pass as DOF gets overwritten. Ink must be its own pass before the blur.
- Pixel-sized post parameters must scale with resolution: stills are at 0.5, the final at 1.333. R3F clamps dpr to ≥ 1, so `--scale 0.5` stills still render a 1080x1920 buffer.
- **Disk:** every Remotion bundle copies `public/` (~1.3 GB) into `the temp folder\remotion-webpack-bundle-*` and never deletes it. 60+ GB filled the system drive during the bridge passes and a render died with ENOSPC. Always render with `export TEMP='<big drive>/remotion-tmp' TMP='<big drive>/remotion-tmp'` (bridge-stills.mjs sets it itself) and ask the user before deleting old bundle folders in the shared the temp folder (auto mode blocks the sweep). <big drive>/remotion-tmp fills too (~500 folders / 110 GB after the 4 bridge rounds): when a project is finished and nothing is rendering, delete its `remotion-webpack-bundle-*` and `puppeteer_dev_chrome_profile-*` folders there.
- In JS strings write `"<big drive>/remotion-tmp"`, never `"<big drive>\remotion-tmp"` (`\r` becomes a carriage return).
- Remotion writes a silent audio track: mux with `-map 0:v:0 -map 1:a:0`.
- Sub-agents can't write report files in this harness: ask them for a ≤150-word final message and save it yourself to `out/<name>/<n>/REPORT.md`.
- Scratch `.ts` files inside `out/` break `tsc`: name them `.txt`.
- Render speed on the 4-core CPU-only cloud box (SwiftShader WebGL): 1080x1920 supersampled ~7-10 s/frame (~6 h for 68 s); 720x1280 with 4 workers ~2-4 s/frame. Stills take 15-25 s each after a ~40 s bundle.
- Film grain at 2.5 % made the 2K file 910 MB instead of ~250 MB and will turn to mush on YouTube; the reference has none. Keep it off.

## Readability traps the verifier caught (check every new prop/shot for these)
- **A swing drawn as one rope that disappears behind the kid reads as a HANGING.** Always two ropes to a wide plank
  with the kid between them (`swingKid` in toon.ts), and a frame whose legs clear the arc (A-frame at each end).
- Props or flotsam closer than ~2 m to a lens become huge cut-off blobs at the frame edge. When a camera moves, re-check
  every prop near its new position (the river cameras moved into the floating hats).
- A foreground bush cut by the frame edge reads as a "green ball"; a foreground prop must be recognisable or gone.
- Flags: red + yellow star/diamond reads as Vietnam's. Use a period-correct flag (St George's cross for England 1831).
- Painted signs lit by a side sun go grey-blue and unreadable: give the sign face an unlit material.
- Golden rim light done as an offset outer copy turns every hat into a picture frame: inner rim only, head/torso only.
- Balcony/railing rails at chest height through characters: put the lens ~2.5 m up so rails cross legs, not torsos.
- Flat holds read as freezes in QA (frozen span ≥12 f): every hold needs a creeping push-in.
