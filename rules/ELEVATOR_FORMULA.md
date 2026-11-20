# THE ELEVATOR FORMULA (user rule 2026-11-15) - every new cartoon Short is built this way
The user's verdict 11-15: Elevator Fall = the standard. Two Plates and Soldier's Meal = "awful, all of it", not
used (glitchy flickering backgrounds, the clock half off the frame, a door that opens out of nowhere, stiff animation).
Every new video must look and play exactly like Elevator Fall: same graphics quality, same explainer with parts
lighting up and glowing as they are explained.

## Start every video from the Elevator build (now on main)
- `videos/Elevator_Fall/` on MAIN has the full approved build: src/Scene.tsx (timeline, camera `shotAt`, poses),
  src/elev.ts (hand-built rounded sets), scripts/ (render, stills, patch, splice, flashcheck, flickermap, blankscan,
  mux), audio/mix.py (voice + CC0 SFX + low CC0 music at -14 LUFS). Original branch: claude/friendly-fermi-tg3aaj.
- Copy that folder to `videos/<New_Title>/`, keep its light, camera grammar, glow, mix and checking scripts, and swap
  only the sets/props/story. Its sets are in the kit too: `templates/kit/sets/elevator/`.

## What the format is
1. FRAME 0 = DANGER HAPPENING NOW, readable on mute: a terrified face big in frame (a third of it), things flying
   toward the camera, the camera already moving (Elevator: free fall, papers and coffee flying, numbers racing down).
2. "WHY THAT CAN'T HAPPEN / HOW IT REALLY WORKS": the camera dives INTO the object (through the ceiling into the
   shaft, an X-ray of the pack). Each part named in the voice LIGHTS UP with a warm glow the moment it is said
   (cables, governor, brake jaws), then moves and does its job. One part per line, big and centred.
3. Facts one after another, no filler, rising action only.
4. THE TRUE PAYOFF IS THE LAST WORD ("...fell 75 floors and survived."), the video ends the instant it ends.

## Why Elevator looked good and the other two did not (so it never happens again)
- The story lives in OBJECTS AND ACTION (cables, brakes, a bomber), which our 3D world does beautifully. Two Plates and
  Soldier's Meal lived in ACTING (sitting, missing someone, hugging), which flat cartoon cards can't do: they looked
  stiff and dead. -> NO MORE STORIES THAT DEPEND ON CHARACTERS ACTING OUT EMOTION.
- Every Elevator set was built for that story, rounded and detailed, and checked in 8 still passes before animating;
  the heartfelt ones were assembled fast in plain rooms with patterned floors/walls that flickered.
- Something is always moving or glowing, the camera has a purpose every second (dive, push to the glowing part, pull
  back). The other two sat on people at a table.
- Characters appear only where the story needs a face (fear at the start, relief at the end), not as the whole video.

## Formats that work (pick from these)
- "What really happens if..." explainers with danger: elevator, parachute, sinking car, plane engine fails,
  lightning hits a plane, airbag, escape slide, avalanche beacon...
- True crime/heist with a twist payoff (the gold-salting / diamond style), told with objects and tricks shown big.
- NOT: heartfelt, family, kindness, grief, reunion stories.

## Look upgrades that go on top (from the user's gold-salting reference, techniques only)
- Warm golden light, soft haze and light beams, a gentle glow and sparkle on the hero parts / gold / gems, soft
  background blur, rich textures, quick hero close-ups (always fully in frame and centred). No smoke needed.
