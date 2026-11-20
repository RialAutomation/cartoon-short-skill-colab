# Standing rules for every session

## READ FIRST (user rule 2026-11-09): these rules and QC_CHECKLIST.md are MANDATORY for every video
- BUILD_DOS_AND_DONTS.md (user 2026-11-18 12:14, "the new normal"): read it before building ANY video and check every
  still, sheet and final against it. Every new kind of mistake gets added to it in the same push.
- THE STANDARD = THE TELEPORT HEIST (user 2026-11-17 20:42, NEWEST, wins over every older quality/look line): "The
  teleportation video is now my standard for every video going forward... That's how I want it to look. That's how
  smooth I want the animation. That's how I want things to look, period." Reference: deliver/Teleport_Heist_mix.mp4
  (+ videos/Teleport_Heist/qc/sent/1818_final_4fps_sheet.jpg); his finished CapCut cut (music, SFX, captions) is
  user_uploads/Teleport_Heist_posted_capcut.mov - the look/animation reference is the picture itself, not his captions. Every new video starts from the Teleport Heist build (videos/Teleport_Heist: renderer,
  post, lighting, cast drawing, camera and animation timing, kit sets/teleport_heist) and is compared side by side
  with it: that look, that smoothness of animation and camera, that warm light. Anything below it gets fixed before
  it is sent. The Lighthouse stays the reference only for night skies / string-light glow scenes.
- QUALITY BAR = THE LIGHTHOUSE (user 2026-11-16 20:16: "I have a new high standard now, and I want it to be kept"):
  the finished Lighthouse (deliver/Lighthouse.mp4 + his posted cut user_uploads/Lighthouse_posted_capcut.mov) is the
  minimum for every video from now on: that warm glow and colour, that richness of detail, clean readable shapes,
  smooth camera, a strong first second, every line shown with motion, no glitches. Compare every look test, still
  and final side by side with it; anything below it gets fixed before it is sent. Never slide back.
- HOUSE LOOK = WARM STORYBOOK GLOW (user 2026-11-16 19:35, NEWEST, wins over every older look line): "I love that look.
  I want my videos to look like that from now on" ; 20:23 "That is my new standard for my videos going forward. Whether it's day or night... the string lights and
  the way everything, the lights glow and the coins glow, I love it" = PERMANENT standard; story ideas are picked to
  suit it). Glowing hero objects (coins, gold, lamps, string lights, lit windows) get that warm sparkle-glow too. GLOW + SHINE IN ALL
  FUTURE VIDEOS (user 20:28): gold, coins, treasure and other hero objects always glow and sparkle warmly, by DAY too (a
  soft warm glow + glints, not lamp halos), clean and readable, never blown-out white or glare. Every new cartoon video looks like the Wishing Well look test and
  the Lighthouse (references/user_refs/warm_storybook_look/, deliver/Lighthouse.mp4): warm honey-gold glowing lights
  (lamps, windows, string lights, lanterns) with soft bloom and warm light pools, rich storybook detail (half-timbered
  houses, cozy cluttered rooms, toys, wood, brass), painted soft textures, deep starry night skies when the story is at
  night and warm golden-hour light when it is by day. Cozy, magical, never cold, never photoreal, no glare, no flicker.
  Start every new video from the Lighthouse / Wishing Well build (lighting, sky, renderer settings) and compare stills to
  those references.
  DAY vs NIGHT (user 19:37, every shot): set the time of day per shot from the script (the BUILD_SPEC names it; if not,
  pick what the line implies) and light it like the real thing. NIGHT / DUSK / dark interiors = the warm glowing lights are
  ON (lamps, lanterns, windows, string lights, bloom, light pools). DAYTIME outdoors = they are OFF: no glowing lanterns,
  windows, string lights or bloom in sunlight; the warmth comes from the sun (warm golden-hour or warm bright daylight),
  blue sky, soft warm shadows. Daytime interiors = sunlight through windows + maybe one practical lamp, no glow halos.
  Never mix: no lit street lamps under a noon sun, no daylight sky with glowing windows. Check every still for this.
- FULL BODIES + HOUSE PALETTE (user 2026-11-16 20:50, every video): whenever a shot should show a character's hands
  or legs (walking, running, crawling, climbing, kneeling, digging, holding, riding), the WHOLE body is in frame, hair
  to shoes, with clear space around it: never cut off by the frame edge, never sunk into a floor, never hidden or
  melted into a wall, well, counter or prop, never half a body. Only a deliberate face close-up may crop below the
  chest. Check every still for it. COLOUR NOTE (careful, user 20:50: "last time we did a colour thing like that it
  screwed everything up"): the user likes the warm browns and navy blues of the Lighthouse / Wishing Well, but that is
  NOT a palette to force. Never tint, grade or wash the picture brown or blue; every object keeps its own natural
  colour (green sage, red rock, white shirts, red rubies, blue sky). Browns appear where things really are wood,
  leather or earth; navy where it really is a night sky or a navy coat. Just match the Lighthouse's lighting and
  warmth, nothing more.
- NOTHING CUTS INTO A CHARACTER (user 2026-11-16 22:40: "code chat has a hard time putting people's heads and
  bodies next to other objects without cutting it off - we've got to figure out a way around that"). Our cast are
  flat cards in a 3D world, so any prop, person or wall that crosses a card slices it. Every build follows this:
  1. SPACING: characters stand at least half a body-width apart (never overlapping cards); in crowds stagger them in
     depth with clear gaps, everyone's whole head visible.
  2. HELD PROPS ride ON the card (parented to the hand, drawn just in front of the card, never pushed through it) and
     sit BELOW THE CHIN: a pan, sack, stack or bottle never covers the face or slices the head.
  3. PROPS ARE WHOLE OBJECTS: no stray floating discs/ovals (e.g. a pan's inside face drawn as a loose oval) - each
     prop is one clean model that reads as the real thing.
  4. AUTOMATIC CHECK before any stills/preview/final: scripts/occlusion_check (render each character's card alone as a
     mask, then in the scene; if under ~98 % of a HEAD or ~90 % of a body that should be seen is visible, FAIL with
     the time and name). Fix by moving the camera, the prop or the person - never ship a cut head.
- REAL-LOOKING MONEY, EVERY VIDEO (user 2026-11-18 15:39, said many times: "This paper cartoon money does not hold
  anybody's attention"): every US bill on screen looks like REAL current-design US currency, never flat cartoon paper
  slabs. Texture the 3D bills with real public-domain photos of the current note (BEP / uscurrency.gov or Wikimedia
  Commons; download front + back, keep the texture reduced-resolution and only on the 3D bills, never push the flat
  photo as its own image). $20 = Andrew Jackson large left of centre with NO oval frame, blue eagle, green-and-peach tint
  on off-white paper, black + green seals, green serials, big copper/green "20" lower right; back = the White House.
  Real paper: correct size and thickness (a stack is many thin sheets with visible edges, a paper band in the middle),
  slight curl and wear, soft shadows; dye-stained bills are the same real bills with red dye soaked in. Check one
  close-up still side by side with the real photo before sending anything.
- LESSONS FROM SHOVEL SELLER + DIAMOND HOAX (user 2026-11-17 09:51: "make sure that we don't have those same problems
  in future videos"). Both were called done as-is after too many fix rounds. Every future build checks its own frames
  (4 per second, every second) for these BEFORE pushing anything, and the chat checks for them first in every review:
  1. Rows of people standing / sitting facing the camera doing nothing (> 1 s). Every person does the action the
     line is about, every second (snatching, pouring, digging, riding, counting...).
  2. Big round open mouths, or mouths held open. Reactions = eyes, brows, head, body.
  3. Gems / gold / coins floating out of hands or containers. Poured things tip, fall, bounce and settle.
  4. Travellers walking toward the camera. People, horses, mules and wagons travel the way they are going (across the
     screen, three-quarter / side view), the camera tracking alongside.
  5. Long holds: no shot sits on the same people for more than ~2 s; cut or move.
  6. "Working" that is just sitting: digging = a tool, dirt flying, hands pushing things into the ground.
  7. Heads cut by hats / props / other people, half-bodies on the frame edge, tools poking in with no holder.
- CAMERA = DB COOPER STYLE (user 2026-11-18 23:29, NEWEST camera rule, wins over CALM CAMERA where they differ): "start
  panning the camera around like we used to do... like in the DB Cooper video" (deliver/DB_Cooper_Remake_final.mp4).
  ONE continuous flowing camera, no hard cuts: big sweeping orbits around the set and the people, smooth pull-backs from a
  face to the wide set and push-ins from wide to a close-up, and fly-throughs (through a door, window or porthole) to
  get to the next place. Always smooth, never whip-pans, flips or shaky moves; characters stay readable.
  HOW IT MOVES (user 23:30): the camera FOLLOWS the story like an operator: it backs up, turns, then glides in on
  whatever the narrator is naming right now, then backs out, turns and glides to the next thing. Close-ups get close
  to the thing but never so tight it fills the screen and you lose what it is; the object and a bit of its
  surroundings stay readable. Constant gliding, never parked.
- 20-SECOND SHORTS + SEAMLESS LOOP (user 2026-11-18 22:53 + 2026-11-19 00:04, NEWEST, wins over NO SEAMLESS LOOPS and the
  20-30 s length line): the next Shorts are ~15-20 s. Script = a true "how is that possible?" paradox hook, the second line
  ESCALATES it, ZERO payoff and zero important information until the very end, explain very little, end exactly ON the
  payoff word. Never resolve anything mid-script ("gone in 2 minutes", "$20,000", "police never found one", "and he still
  got away" all count as give-aways). Goal: 70 %+ stayed to watch, 100 %+ average viewed. PICTURE LOOP: the last frame
  matches frame 0 (same place, same camera position/angle/lens, the hero on the same spot; only the payoff action may
  differ, e.g. bills in the air) so an accidental replay flows straight on; push qc/sent/loop_seam.jpg (last frame + frame 0
  side by side). Frame 0 must still never show the payoff.
- CONSTANT MOVEMENT, EVERY VIDEO (user 2026-11-17 14:23, "I do not want to have to rebuild this video 3 or 4 times"):
  never leave a person on screen for more than 1.0 s without a NEW action or a cut. Breathing, blinking, swaying or a
  talking mouth does NOT count as movement. The camera moves in every shot (push, pull, orbit, track, tilt), never
  locked off. Every speaker is also DOING something. Self-check: a 4-fps sheet of the whole video; 4 frames in a row of
  the same person, same place, no new action = FAIL, restage before sending.
- NO WIDE ROUND OPEN MOUTHS (user 2026-11-17 09:17): reactions (shock, surprise, fear) are acted with eyes, brows,
  head and body; at most a small 'o' for under 0.5 s, then the mouth closes. Never a big round gape, never a mouth held
  open (no one sits/stands with an open mouth for more than 0.5 s). Check every still and final for it.
- TALKING MOUTHS (user 2026-11-16 22:46): on a character's spoken line the mouth moves gently in time with the words:
  small, soft openings (a slight oval, mostly half-closed), closing between words, never a huge wide-open gape on
  ordinary speech. STANDARD FOR EVERY VIDEO (user 22:47: "the mouth should just move a little bit. It looks more
  natural than a wide open mouth"). A real SHOUT may open only a little wider (dark red inside), still modest and
  moving with the words, never a big frozen gape. During NARRATOR lines the characters' mouths do NOT move (they act, not talk).
- LOOK = ELEVATOR FALL (user 2026-11-16 16:29, NEWEST, wins over REALISTIC WORLD and REALISM_STANDARD.md for the
  LOOK): "when it tries to get too realistic, it makes everything look like crap." Every new video looks like
  deliver/Elevator_Fall.mp4: solid, rounded, warm cartoon-3D world, clean readable shapes, soft painted-style
  textures, gentle glow. No photoreal PBR, no shiny glare, no flicker. Still keep real-world SHAPES and correct,
  clearly explained mechanisms (that part of REALISM_STANDARD stays).
- BRAKES IS DROPPED AND NEVER A REFERENCE (user 2026-11-16 16:28): never copy, reuse or compare against anything from
  Brakes V1/V2 (videos/Brakes, kit sets/brakes, deliver/Brakes*): glare off everything, flicker, a doubled tyre, and
  you can't tell what it explains. Copy approved videos only (Elevator Fall, Seatbelt, Bank Vault V2).
- ATM IS NEVER A REFERENCE EITHER (user 2026-11-16 16:29: "when it tries to get too realistic like that, it makes
  everything look like crap"): never copy or compare against videos/ATM, its kit pieces or deliver/ATM*.
- NO ON-SCREEN TEXT PROMPTS (user rule 2026-11-16 16:18, "they don't work"): the user no longer adds hook text or a
  midpoint on-screen question. Do NOT reserve the top third for hook text, do NOT mark a midpoint question, do NOT
  suggest hook text in delivery messages. Use the whole frame for the picture. (Overrides every older hook-text /
  midpoint line below.)
- ELEVATOR FORMULA (user rule 2026-11-15, NEWEST, wins over everything): every new cartoon Short looks and plays
  exactly like Elevator Fall. Read ELEVATOR_FORMULA.md, copy videos/Elevator_Fall/ (full approved build, on main) as
  the starting point, and compare every still against deliver/Elevator_Fall.mp4. No heartfelt / acting-based stories.
- NO STANDING-AROUND SHOTS (user rule 2026-11-16 06:12, NEWEST, "never... ever"): ZERO shots of a character just
  standing or sitting there with his mouth open. A shot of a person doing nothing lasts 0.5-1 s MAX. Always motion,
  always explaining the ins and outs of the thing the line is about, zooming in close to the parts when they matter.
  When the voice explains something, the picture shows THAT thing working (cutaway, close-up, action), not a face.
- REALISM STANDARD (user rule 2026-11-16 12:09; LOOK PART RETIRED 16:40, see LOOK = ELEVATOR FALL): keep only its
  real-world shapes + clearly explained, correctly moving mechanisms; NO photoreal textures / shiny metal. Every video
  follows REALISM_STANDARD.md (real 3D models first via the saved Sketchfab key, real-photo textures, close-ups
  inside their real surroundings, physical mechanism motion, complete props, approved parts saved to the kit).
  Use the "Sound Library" cloud environment (it has the Freesound + Sketchfab keys and full internet).
- SOUND LIBRARY (user rule 2026-11-16 10:32): real recorded sound effects come from the permanent library
  library/sfx/ (see library/sfx/SOUND_LIBRARY_TASK.md, LICENSES.csv, INDEX.md). Every video delivers a voice-only
  video AND a _mix.mp4 with library SFX at -14 LUFS. NO MUSIC in any mix (user 12:50: he adds his own music). SFX LEVEL (user 13:13): SFX about 7-8 LU under the voice (not 11), ducking only ~3 dB under speech, so hits are punchy but the voice stays on top. No synthesized stand-ins. Missing sound = add it to
  the library first (Mixkit / Pixabay / CC0 Freesound / user uploads, commercial-OK only, license logged), then use it.
  (This replaces the older "no music / no SFX in the video" lines in Permanent rules > Sound.)
- RETIRED 2026-11-16 16:40 (user: "not going to do any more of those videos trying to be too realistic... the shiny,
  crappy look"): the REALISTIC WORLD rule below is OFF. Look = ELEVATOR FALL (top of this file). Kept only for history:
  REALISTIC WORLD (user rule 2026-11-15 16:13): the CHARACTERS stay exactly our cartoon cast (traced faces/hair, outlines, ALIVE CAST).
  EVERYTHING ELSE looks REAL, like a realistic reference Short
  : ground, sky, clouds, buildings, rooms,
  furniture, vehicles, gear, fabric, metal, and every explained part / cutaway / X-ray. Real photo-based PBR textures
  (CC0 from GitHub: fabien-michel/sweethome3d-textures-ambientcg, struffel/PBR.ONE, repalash/cc0textures-threejs),
  real sky (photo sky / HDRI-style gradient with real cloud volumes, never flat cartoon puffs), real-world shapes and
  proportions, physical light (sun + bounce), soft real shadows, ambient occlusion, gentle depth-of-field and haze.
  Never flat colours, plain boxes, toy shapes, coloured tiles or cartoon clouds. Hero parts glow / sparkle warmly
  when explained. First video under this rule = LOOK TEST of 3 stills before building the rest.
- OPENING_CHECKLIST.md (user rule 2026-11-10, NON-NEGOTIABLE): every Short must pass every line of it (80 % Stayed to
  watch target) before stills, preview and final; mark each line PASS in QC_NOTES.md with the 0.0-2.0 s stills.
  Its PLAYBOOK (hook trigger: danger / paradox / emotion / spectacle) wins over older opening rules here where they
  differ: for a PARADOX the odd subject may be calm (the smiling $1 robber) as long as a big tense REACTION face
  (the shocked teller) is in frame 0 too.
- SAVE EVERYTHING YOU SEND (user 2026-11-17 15:22): the chat can only see what is saved in the repo, not what a session
  shows in its own chat. EVERY image or video you send the user (stills, contact sheets, previews, finals) is ALSO
  saved and pushed in the same step to videos/<Title>/qc/sent/ with the time in the file name (e.g.
  qc/sent/1520_opening_stills.jpg, qc/sent/1545_final_mix.mp4; videos over ~90 MB: push the 4-fps contact sheets
  instead), to your branch AND merged to main, so the chat can review it right away.
- THE USER CHECKS THE VIDEOS (user 2026-11-17 ~10:30): the user reviews and approves every video himself. Do NOT wait for the
  chat / DIRECTOR_NOTES review loop; when stills or a final are ready, push them, send them into the chat with SendUserFile
  (stills as images, finals as the _mix.mp4) plus a push notification, and stop. When the user sends a note, STOP and answer it
  first. (Overrides WAIT FOR THE NOTES YOURSELF / DIRECTOR NOTES below.)
- At the start of every session: read this file, QC_CHECKLIST.md (whole file, the NEVER SEND AGAIN list first) and the
  NEWEST DIRECTOR_NOTES.md note for your video. Say in your first reply that you read all three.
- Before pushing ANY stills, preview or final: check every frame you send against the NEVER SEND AGAIN list and record
  the result per still in QC_NOTES.md. Anything on that list = fix it first, never send it "for the chat to judge".
- When the user or the chat finds a new kind of mistake, add it to the NEVER SEND AGAIN list in QC_CHECKLIST.md in the
  same push, so it can never come back.

## Rendering
- Use the `cartoon-3d-short` skill (`.claude/skills/cartoon-3d-short/`) and its "Render settings" defaults:
  720x1280, normal MSAA anti-aliasing (no supersampling), the video's own post settings (no scenery ink, no motion
  blur, see Permanent rules), concurrency = every
  CPU core (`nproc`), 240-frame chunks via the video's `videos/<Title>/scripts/render_chunks.sh` (run from that folder).
- Run renders as a TRACKED background task (Bash `run_in_background`, timeout 7200000). Never nohup/setsid: the idle
  cloud container is reclaimed and a detached render dies silently.
- During a render, schedule an hourly check-in (the video's `scripts/render_checkin.sh`: judge progress by chunk count and log age,
  never by process names). Restart from the last saved chunk if stalled. Send a push notification ONLY when the render
  stalled (say whether it was restarted) or finished; nothing when it is running normally. Delete the check-in when done.
- Never re-render finished chunks; resume from the last saved one.
- Before any full render, follow the Process in Permanent rules (ONE approval stop: the low-res preview package,
  then the frame-by-frame flash check).

## Look
- Every video follows the style targets in `.claude/skills/cartoon-3d-short/references/user_refs/STYLE_TARGETS.md`
  (the user's targets in date order; the NEWEST target wins where two disagree). They override older skill look values.

## Retention rules (every Short)
- Length: SHORTS ARE 20-30 s (user rule 2026-11-09): scripts are written to 20-30 s of voice, no filler, straight action
  the whole time, strong hook, solid payoff at the very end, goal ~100 % average viewed. The video is exactly as long as
  the user's voice-over. Never stretch, slow down or add filler shots.
- Open with the most striking moment first: no framing question, no dates or setup at the start.
- A visual change (new shot, move, reveal or action) every 2-3 s.
- Mark a midpoint at ~45 % of the runtime for an on-screen question the user adds in CapCut (note its time in
  PROGRESS.md / the delivery message; never burn it in).
- Big payoff late; the aftermath gets one line max.
- NO VERDICT ENDING (user rule 2026-11-15, replaces the 11-11 verdict rule): end ON the payoff word; no opinion,
  question or extra line after it.
- ONE BIG REVEAL, LAST LINE (user rule 2026-11-09): the most surprising fact of the story (e.g. "75 cops were inside")
  is the payoff and goes in the LAST line, never the middle. Viewers leave the moment they get the big surprise.
  The hook teases it without saying it; the middle is rising action only.
- NO SEAMLESS LOOPS (user rule 2026-11-08, replaces the 2026-11-05 loop rule): loops don't work, people don't watch
  to the end. Do NOT plan matching first/last frames, loop clips or a last line that runs into the first. End the
  Short right on the payoff (the instant the last word ends, zero silence after it); a clean, strong final image.
  EXCEPTION (user 2026-11-09): when the SCRIPT is written as a spoken loop (Shop with a Cop: last words "That's
  why..." run into the first line "this woman picked..."), build the picture to loop too: the last frame flows into
  frame 0 with no jump, and the video ends the instant the last word ends.
- No dead air anywhere (no silent gaps in the voice, no tail after the last line).

## Instant hook (every video, user rule 2026-11-04)
- Frame 0 is already moving: the camera is mid-move at full speed (no ease-in) AND a character action or effect is
  on screen within the first second (e.g. a door slam, a coin flip, a splash or a gasp at ~0.2 s, whatever fits THIS
  story). Never open on a still or slow establishing shot.
- INSTANT STAKES FIRST FRAME (user rule 2026-11-05, from the lottery Short: 104.6% viewed but ~47% swiped in the first
  second). Frame 0 is the most dramatic, high-stakes IMAGE in the video, readable in one glance with the sound off
  (e.g. the giant ball swinging in a storm, a panicked face at the window, a fork reaching for the guarded lasagna).
  Never a plain object, an empty set or a calm wide shot. Test: "if a scroller saw only this frame for one second,
  would they stop?" If not, redo it BEFORE the preview package.
  - Change the visuals of the first ~1 s only. NEVER change the voice-over, its timing or the rest of the cut.
- FAST OPENING, NO STILL HOLDS (user rule 2026-11-10, from the Deodorant Tester: its first shot sat nearly still for
  ~4 s and the user had to fix it in CapCut). The opening shot lasts 1-2 s MAX, then a drastic visual change: a
  hard push-in to a face, a cut to a close-up, a reveal, a big action. Through the first ~6 s something new happens
  every 1-2 s. Never a framing that just sits on screen. Push-ins / zoom-ins on faces and the key action are good;
  constant whooshing around tight spaces is not (CALM CAMERA still applies there: purposeful, cinematic moves only).
  Check: in the stills/preview, no shot in the first 6 s lasts longer than 2 s without a clear change.
- PROVEN WINNER vs LOSER (user rule 2026-11-10, from YouTube "Stayed to watch"): "Why Planes Turn Off" kept 76 % and
  doubled our usual views; "Grandpa Heist" kept 56 % and stalled at ~1.2K. Every opening must do what the winner did:
  1. ONE CLEAR DANGER readable in a split second with the sound off (burning plane + escape slide). Never a crowded
     group shot where you can't tell what's happening (Grandpa: 4 grandpas, sparks, an unreadable red blob).
  2. MOTION TOWARD THE CAMERA from frame 0 (passengers sliding at us). Never a near-still camera on a group.
  3. Hook TEXT idea (for the user's CapCut text, note it in the delivery message): curiosity or a viewer benefit
     ("THIS COULD SAVE YOUR LIFE"), never the answer or the big number ("THESE GRANDPAS STOLE 14 MILLION").
  4. FIRST LINE has a twist that raises a question ("Every passenger on this burning plane is about to make it out
     alive" -> how?), not a flat statement of the whole premise.
  5. BRIGHT, COLOURFUL first frame (sky, grass, flames, yellow slide), never a dull grey room.
- HOOK RESEARCH (user rule 2026-11-10, web research): the goal is 80 %+ "Stayed to watch" (user 23:34; research says 70 %+ is strong, under 60 % = the video
  stalls; we average ~59 %). Frame 0 = a THUMBNAIL: it must read in under half a second with the sound off (most
  scrollers start muted). BOTH camera AND character moving in the first second (static openings hold far fewer
  viewers). Put the most striking image first even if it is out of story order. Make frame 0 look different from
  the usual Shorts feed. Every delivery message reminds the user: hook text AND the impact sound both start at 0.0,
  not a beat later; and the hook must be paid off later (no broken promises).
- FIRST-SECOND FORMULA (user rule 2026-11-07, MANDATORY; best openers so far were a person in a life-or-death or
  caught-red-handed moment, weakest were busy wide action shots where the stakes weren't clear at a glance):
  - A big character face mid-reaction filling about a third of the frame, in the first frame: TENSE emotions only
    (shock, panic, fear, strain, guilt, wide-eyed alarm), never smiling, grinning or calm (user rule 2026-11-07).
  - The danger / disaster happening right now, CLOSE to that face (not a wide establishing view).
  - Something moving TOWARD the camera at full speed in the first second (debris, sparks, water, a falling object).
  - One clear, simple, bright, high-contrast picture: one subject, readable on a tiny phone with the sound off;
    never a busy crowd shot or small characters in a big set.
  - Leave clear space in the top third for the user's 3-5 word hook text (added in CapCut, never burned in).
  - The voice-over timing never changes; only the first ~1 s of visuals.
  - Note a big impact sound at 0.0-0.2 s as the first line of the CapCut SFX list.

## Zero dead space
- The voice-over starts at 0.0 s on the first frame: no silent or music-only intro, no static establishing shot. The
  first frame is already in motion.
- Before delivering, check for and remove any dead air at the start (trim the voice file's leading silence; first
  word onset <= 0.1 s in words.json; first frame's camera already moving).

## Copy the LOOK, never the SCENERY (user rule 2026-11-04, applies to every reference and every style target)
- Reference videos and screenshots are loose inspiration for TECHNIQUES (light, detail, texture quality, camera) ONLY;
  never their colours, characters, scenes or signs (Permanent rules). Never carry
  their subject matter into another video: no railroad tracks, ballast rocks, canyon terrain, tools or sparks unless
  THIS story actually has them. Each video's sets and props come from its own script.
- Apply the same cinematic detail to whatever the story needs: a living room gets bold wood-grain floors, a patterned
  rug, textured wallpaper and glowing props; a bank gets marble, brass and glass; an airport gets concrete, steel and
  signage. Same quality, different place.
- Approved example (Style target 5): the Eddie Tipton lottery preview, a colourful interior with a glowing
  $14,000,000 ticket prop. Match its richness and glow, not its room or its ticket.
- Every action the voice-over describes gets a shot that shows it (e.g. "he runs down the tracks" = we see him run).
  The named object or trick must be BIG and readable on a phone: give it a quick close-up (user rule 2026-11-06).

## Characters (user rule 2026-11-04, updated 2026-11-05) - see also Permanent rules below
- Characters match the approved cast sheet exactly: bold black outlines, warm peach skin, big heads wider than the
  torso. Scene light may only gently tint them. (Sheet: `references/user_refs/cast_sheet_approved_2026-11-04.png`.)
  The ALIVE CAST upgrades (approved 2026-11-07: soft shading, back views, squash-and-spin turns, blinks, breathing,
  anticipation, follow-through, talking mouths) are PART of the approved look: keep them, never strip them to
  "match the sheet". The sheet still decides faces, hair, outlines, skin colour and proportions.
- EVERY CHARACTER IS POLISHED (user rule 2026-11-07): every person on screen, any role or age (guards, police,
  firefighters, pilots, workers, ticket takers, crowds, kids, old people), is drawn from the recurring cast and its
  approved drawing system: the cast sheet's faces, real cartoon hair, bold outline, peach skin, big heads and the ALIVE
  CAST shading. Roles change only clothes, hats and props (a hat sits ON TOP of the hair); kids are smaller with the
  same drawing style. Never invent a quick or simplified face (round head, dot eyes, no hair, flat). A truly new face
  goes through the CHARACTER TEST first.
- Characters stand IN the world: detailed clothes for the story, natural poses (lean, crouch, sit, turn, hold things),
  contact shadows, no glow.
- CHARACTER TEST before any video uses a NEW character design: one still in a lit set plus a face close-up (never next
  to another channel's frames); wait for approval, then reuse the approved design. The recurring cast is approved.
- The recurring cast is already approved: no separate face close-up approval; face close-ups go in the preview package.
- Detail carried over from earlier targets: painted textures (wood grain, bricks, fabric), fuller sets with props,
  layered depth, soft contact shadows under characters and objects, gentle warm glow on lamps and windows.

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
- Cast from the recurring cast (`templates/cast/` in the cartoon-3d-short skill: MAIN, SECOND, EXTRA; drawn cast approved 2026-11-05). The approved
  look is `references/user_refs/cast_sheet_approved_2026-11-04.png`: same faces and hair every video, plain grey base
  clothes, outfits change per story (no fixed orange hoodie / purple jacket). No hero / villain roles: either
  character can play any part. Heads slightly uneven and hand-drawn, never perfect circles.
- ELDERLY CAST (user 2026-11-16 16:45, REPLACES the 2026-11-14 sheet, which is deleted): GRANDPA and GRANDMA come from
  `references/user_refs/cast_grandpa_grandma_2026-11-16.png`: their FACES, HAIR and BODIES only. GRANDPA = full wavy
  grey hair (not bald), friendly face, grey eyebrows. GRANDMA = grey hair in a top bun with a wavy fringe, eyelashes,
  rosy cheeks. Both: same simple outlined stick-style bodies, black mitten hands. The user does NOT like the sheet's
  CLOTHES (green cardigan, lavender cardigan, skirt): never use them as default; every video spells out an outfit.
  Trace both hairstyles fresh from the new sheet (front + back) with trace_hair.py, save to the kit on main.
- MARINE UTILITIES OUTFIT (user, 2026-11-15): `references/user_refs/cast_marine_utilities_2026-11-15.png` is the
  approved Marine Corps woodland MARPAT uniform (eight-point cover with EGA, Corporal chevrons, rolled sleeves, coyote
  boots) with its expression range. Use it whenever a video needs a Marine.
- TRACED HAIR ONLY (user rule 2026-11-15, "don't change the hairstyles from the reference sheets"): every character's
  hair is TRACED from the user's sheets in references/user_refs/ with templates/cast/trace_hair.py (MAIN, SECOND,
  FEMALE, GIRL, BOY, GRANDPA, GRANDMA; front AND back view). Never improvise a hairstyle. If a character's hair has not
  been traced yet, trace it first (side-by-side check vs the sheet), save it to the kit on main, then use it.
- Real cartoon hair: soft uneven hairline, bangs / fringe locks, a couple of strand lines in a darker hair tone, an
  outline that follows the hair shape. Never a flat cap or helmet look.
- Normal mouths are simple lines (smile, flat line). Open mouths (shock, shouting, laughing) have a dark red inside.
- Running uses the run cycle in `templates/cast/toon.ts` (`run`, `runK`): upright, both legs bending under the body,
  arms pumping opposite, three-quarter angle; no stiff or sideways legs.
- Characters stay large and fully in frame (never half off the edge).
- ALIVE CAST (user rule 2026-11-07): every new video drives the cast with `AliveActor` (`templates/cast/alive.ts`):
  back view (hair from behind, no face) when walking away with three-quarter / squash in-between turn frames,
  breathing + random blinks when idle, a crouch before jumps and a lean back before grabs / throws, hair and loose
  clothes follow-through, the mouth moving on every spoken word, and gentle soft shading (shadow side away from the
  key light, head highlight, faint rim on skin / clothes, never on hair).
- FULL BILLBOARD CARDS (user rule 2026-11-06): every character card turns to face the camera on every frame, yaw AND
  pitch (turned about the card's mid-height; `LabActor.face()` in the Grandpa_Heist build), so no card is ever seen
  edge-on, foreshortened or at a steep angle, including shafts, stairwells and overhead / low shots. Re-face the cards
  for any extra camera (CCTV feeds, screens, mirrors) before rendering it.
  Exception: the 2-3 frame squash-and-spin / three-quarter in-between of an ALIVE CAST turn is allowed (it is the
  approved turn, not a foreshortened card).
- Characters match the approved cast sheet exactly: bold black outlines, warm peach skin, big heads wider than the
  torso. Scene light may only gently tint them.

### Scenery
- Black outlines ONLY on characters and one or two key props; never on rocks, rails, trees, buildings, crates or
  vehicles (no world ink pass).
- Rocks / gravel in natural browns and greys, not confetti colours.
- Plastic wrap looks like cloudy, wrinkled shrink wrap that hugs the load, never a glass box.
- REALISTIC SHAPES, CARTOON STYLE (a.k.a. SOLID, ROUNDED WORLD; user rule 2026-11-05). Scope: vehicles, trees, buildings and props ONLY. It does NOT change
  the characters, the colour / light rules, the camera or anything else here.
  - Objects have realistic shapes, proportions and detail (like the real thing, simplified), drawn in our cartoon
    style: smooth, rounded and solid, never built from plain boxes or cylinders.
  - Vehicles = ALL vehicles (cars, trucks, police cars, airplanes, helicopters, boats, trains, buses, blimps), outside
    AND inside (cabins, cockpits, seats, overhead bins, dashboards, windows): rounded, curved bodies with beveled edges, real wheels (tyres + hubcaps / rims), windows set into the
    body, headlights / tail lights, shiny paint with soft reflections, glass that reflects. Never boxy.
  - Trees: full, lumpy, layered leaf clusters with tapered trunks and a few branches. Never lollipop / ball-on-stick.
  - Buildings and props: bevels and rounded edges, trim, real details (frames, handles, signs, texture), soft contact
    shadows and ambient occlusion where things meet the ground.
  - Free cartoon / low-poly 3D model libraries with permissive licences (e.g. CC0 Kenney, Quaternius, Poly Pizza
    assets) may be used if the session can download them; record each source in the video README. If downloads are
    blocked, model rounded versions by hand (bevels, lathe / extrude shapes, rounded boxes). Restyle any asset to
    match our palette and light; no outlines on scenery.
  - Sharp and detailed everywhere near the action; only the FAR background may be soft.
  - FREE 3D MODELS FROM GITHUB (user rule 2026-11-07; tested from the chat): `git clone` from github.com works (the
    asset websites kenney.nl, quaternius.com, polyhaven.com and raw.githubusercontent.com are blocked). Find CC0 packs
    with the GitHub API (`curl -s "https://api.github.com/search/repositories?q=..."`), e.g. the
    `KayKit-Game-Assets/*` packs (CC0; City Builder Bits has cars, taxis, buildings, traffic lights) and
    `ToxSam/open-source-3D-assets`; clone with `--depth 1` into the video's `assets/` folder, check each pack's
    LICENSE (CC0, or CC-BY with the credit in the README), record the source. USE THEM for common real-world things
    (vehicles, buildings, street furniture, rocks, trees, furniture, tools) instead of building them from boxes;
    restyle to our palette and light (no outlines on scenery). Story-specific hero props (a fake head, a golden
    toilet, the crown) are still made by hand, with extra care.
- NATURE & SKY TEXTURES (user rule 2026-11-07, UPDATED 2026-11-15: now REALISTIC, see REALISTIC WORLD at the top; the
  points below still apply but in real-photo quality, never painted-flat or cartoon):
  - Grass: tufts and blades with colour variation (not a flat green floor), shorter and patchier where people walk.
  - Dirt / sand / gravel: visible grain, small pebbles, footprints or tyre tracks where the story fits.
  - Rocks: chunky shapes with cracks and darker crevices, never smooth blobs or confetti colours.
  - Trees: bark texture on trunks; layered leaf clusters lit on one side and shaded on the other; forests read as
    full, varied trees, never rows of cones or lollipops.
  - Water: soft ripples, highlights and reflections.
  - Sky: a soft gradient (never one flat colour); layered, puffy clouds with lit tops and shaded bellies; the sun as
    a soft warm glow (never a blown-out white blob); sunsets / dawns warm and natural.
  - Weather: rain falls as soft streaks with splashes and wet, slightly reflective ground; storm clouds layered and
    dark grey but the scene stays readable (CLAUDE.md night / no-flash rules still apply: no lightning flashes).
  - FIRST USE: the first video built after this rule sends one still of its outdoor set (ground, trees, sky) in the
    preview package for the user's approval of the new look; after that it is the default.

### Camera
- One continuous shot, moving from frame one; between scenes the camera flies / zooms through objects (doors,
  windows, screens, lights).
- CALM CAMERA (user rule 2026-11-07, Alcatraz Ch1 review): slow the camera down a lot. Keep ONE quick whoosh / zoom
  fly-through at each scene change, but no constant whipping left and right, no flips or somersaults, and no
  over-zoomed shots where you can't tell what's happening. Hold each shot steady long enough to tell the story, with
  smooth, gentle moves. Check: per-second frame-difference on the preview stays near the calm level (~4-11 on a
  320-px grey diff) except at the scene-change whoosh.
  BENCHMARK (2026-11-07): match deliver/Diamond_Heist_wide.mp4 (avg ~14, only 4 of 40 seconds above 20 on that
  measure). Tight sets (cells, bars, corridors) make any move look faster: move even slower there.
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
- NO SFX-ONLY TRACKS (user rule 2026-11-10): never make or deliver a sound-effects track; only the CapCut SFX list.
- NO MUSIC at all (user rule 2026-11-05): don't write, generate or deliver any music file; the user adds music in
  CapCut. No synthesized sound effects in the video;
  instead a plain-language CapCut sound-effects list (time, what's on screen, what to search for; about 15-20 lines).

### Process
SPEED TARGET (user rule 2026-11-11, "I'm putting my foot down"): a Short takes 30-60 MINUTES from start to final, not
hours. Default = ASAP MODE: no stills stop and no preview stop; the session self-checks hard against QC NEVER SEND
AGAIN + OPENING_CHECKLIST, renders the final, pushes, notifies; the chat checks the final and only the broken
seconds get re-rendered. To make that possible:
- ASSEMBLE, DON'T BUILD: use approved kit sets, cast, outfits, props and the emotions kit only. A video that needs a
  NEW place or hero prop gets it built as a separate kit job first (not on the video's clock).
- Reuse shot templates (drag, push, reaction close-up, walk-in, fly-through) from earlier videos instead of
  inventing new animation.
- SAVE EVERYTHING AFTER EVERY VIDEO (user rule 2026-11-11, "why would we not be doing that every time?"): when the
  final is pushed, every NEW thing the video made goes into the kit in the same push, ready for any set and any
  character: moves (drag, shove, squint, yell...), facial reactions (sad, scared, gasp-then-settle...), sets,
  outfits, props and camera moves. Each gets a name, a one-line "how to use" in the skill README and a still. Fixes
  the chat or user made go into the saved version. Next videos pick from the kit first; nothing gets built twice.
- ONE SHARED KIT ON MAIN (user rule 2026-11-15, "save all of it"): the kit at
  `.claude/skills/cartoon-3d-short/templates/kit` ON MAIN is the only library. Every session uses the kit from main
  (git pull main first; never check out a kit from an older branch). When the final is pushed, the session copies
  EVERY new or improved kit file (sets, cast, outfits, props, moves, faces, stills, README lines) onto MAIN in the
  same push (commit to main directly, merging with whatever is there, never deleting other videos' pieces), so the
  next video has it. A video is not done until its pieces are on main.
- Keep it to 2-3 places and simple props; every line's action must still read.
- Fastest render settings that keep the approved look (all CPU cores, chunked, no extra passes); the wide renders
  after the final is pushed.
- Log start time, final-pushed time and render time in PROGRESS.md so we can see where the minutes go.
ASSEMBLY LINE (user rule 2026-11-05): speed matters, see `ASSEMBLY_LINE.md`. Work straight through with NO check-ins
until step 2; never stop to ask about things these rules already answer.
0. STILLS FIRST (user rule 2026-11-07, replaces "no separate stills approval"): before rendering ANY preview, render
   one full-size still for every shot / beat of the voice-over (about one per 2-3 s, labelled with its time and the
   line it covers) plus a one-line note of the camera move for each shot. Check them against QC_CHECKLIST.md
   (NEVER SEND AGAIN first), push them to your branch as one contact sheet + the single stills, and STOP. The chat
   reviews them first, then the user approves. Only after the user's OK render the preview. Fix rounds also send the
   changed stills first.
1. Build the whole video from the script and the voice-over, then run the
   full self-QC in `QC_CHECKLIST.md` on rendered frames and fix everything it finds. The user should never have to
   point out glitches, character-likeness, movement or background problems.
   LOOK TEST FOR NEW PLACES (user rule 2026-11-07): when a video needs a kind of place we have never built (a prison,
   a palace, an island, a street, a ship...), build ONLY its main set first, rich and finished, with the cast in it,
   and send the user ONE still of it (plus one of the hero prop if the story has one) before building the rest. It is
   a 2-minute check that saves hours. After approval build the video; later videos / chapters reuse the approved set.
   FEWER PLACES, DONE RICHLY: put the detail into the 1-2 main sets of each video; other places are short pass-throughs
   the camera flies through. Never spread the effort over many thin sets.
   PREVIEW GATE (user rule 2026-11-07, MANDATORY before EVERY preview, first send and every resend; the user's time
   is wasted when they find problems we could have found):
   a. Render the preview, then run `scripts/preview_gate.py <preview.mp4> qc/ <voice.wav>` (template in the skill's
      `templates/scripts/`). Fix every automatic FAIL (black / blank / white frames, flashes, loop seam, length,
      shimmer above our approved finals) and re-run until it passes.
   b. Look at EVERY contact sheet in `qc/sheets/` and every magenta image in `qc/shimmer/` yourself, at full size,
      and go through QC_CHECKLIST.md line by line (all "Lessons from ..." sections included).
   c. Independent review = the Claude chat (user rule 2026-11-07, to save usage: NO reviewer subagents). Push the
      gate output (gate.txt, sheets/, shimmer/, loop_seam.png) and the low-res preview to your branch; the chat
      reviews them and answers in DIRECTOR_NOTES.md. USAGE SAVERS: look at the contact sheets rather than many single
      stills, don't re-render the whole preview to check one fix (render just that shot), no timers or watchers.
   d. Every item from the user's previous review gets PROOF: a full-resolution still or crop at the exact time
      showing it fixed. Never write "fixed" without the proof image.
   e. Send with the package a short plain-language QC report: the gate numbers, what the reviewer found and what
      was fixed, and the proof stills for the user's items.
2. Second approval stop (after the stills are approved): send a single preview package = the low-res preview of the WHOLE video + one face close-up of each character. Wait for approval. Fix requested changes and resend only
   what changed. Start the full render only after the user approves.
3. Before any render, check brightness frame by frame for flashes and black / blank frames
   (`videos/<Title>/scripts/flashcheck.py`; template in the skill's `templates/scripts/`); check the final again.
4. Deliver as `deliver/<VideoTitle>_final.mp4` (voice-over only) + the SFX list, and send a push notification.
5. WIDE 16:9 VERSION (user rule 2026-11-05, for long-form compilations): right after the vertical final is delivered,
   render a wide version from the SAME build: 1280x720, same voice-over, same frame count and timing to the frame
   (so the user's CapCut sound track from the Short drops straight onto it). Only the camera framing changes: widen /
   reframe every shot so characters and action sit well in 16:9, no empty or unfinished edges, nothing important cut
   off. Same look. Run the flash check and a quick QC_CHECKLIST pass on it. No new approval stop unless
   something had to change beyond framing. Deliver as `deliver/<VideoTitle>_wide.mp4` (voice-over only) and mention it
   in the delivery message.

## Layout (every video)
- Every new video gets its own `videos/<VideoTitle>/` folder (e.g. `videos/Invisible_Robber/`): `src/` (index.ts,
  Root.tsx, story.ts, world...), `audio/` (voice/, lib/, mix.py, stems/), `scripts/` (render.mjs,
  stills.mjs, render_chunks.sh, render_checkin.sh, mux.sh: run them from the video folder), README/PROGRESS notes.
  Start a new one by copying the newest CHANNEL video folder, never an ad made for someone else: those
  are not the channel look and never a style reference for channel videos (user rule 2026-11-09).
- The finished video is saved as `deliver/<VideoTitle>_final.mp4` (stems in `deliver/stems/<VideoTitle>/`) and merged
  into main. Render chunks, drafts and previews are deleted once the final is delivered.

## Session behaviour
- DIRECTOR NOTES (user rule 2026-11-07): the Claude chat reviews and approves on the user's behalf. Every session
  reads `DIRECTOR_NOTES.md` on main (git pull) after each major step and before sending anything (no timers or
  background watchers: they burn usage), follows the notes
  for its video, writes any question to its video's `QUESTIONS.md` (push, keep working on its best guess, never stall),
  and pushes look-test stills / previews / gate reports to its branch so the chat can review them.
- ONE-LINE NUDGE (user rule 2026-11-08): the chat writes every review, approval and fix list into DIRECTOR_NOTES.md.
  When the user sends "Read the director notes and continue" (or anything like it), git pull main, read the NEWEST note
  for your video and do exactly what it says (approved = go to the next step; fixes = do them, then stop at the next
  approval point). The user should never have to paste fix lists.
- PUSH WHEN READY (user rule 2026-11-10): every time you push something for review and STOP (stills, a kit set,
  a preview, a final), send ONE push notification in plain words, e.g. "Street corner fixes ready for review."
  Also push one if you are blocked. Never for normal progress.
- SEND THE FINAL INTO THE CHAT (user rule 2026-11-16): every time a finished vertical is pushed, also send the video
  file itself into the chat with the SendUserFile tool: the SOUND-EFFECTS version deliver/<Title>_mix.mp4 (user 22:49:
  sound effects + no music is the normal finished video; voice-only stays in deliver/ for his own edits), so the user can watch
  it right there without digging through GitHub. Do this in addition to the push notification, every final and every
  fixed re-delivery.
- NEVER LEAVE THE USER WAITING SILENTLY (user rule 2026-11-14, after Grid Down sat "waiting for the chat's review"
  for over an hour with no push notification): EVERY time you push something and stop or wait (stills, preview,
  FINAL, a question), you MUST send a push notification to the user in plain words saying what is ready and what to do,
  e.g. "Grid Down final is ready. Open your Claude chat and say: check Grid Down." A FINAL is never held for review:
  push it, notify, and the chat checks it after. If you are waiting on the chat and nothing comes within 15 minutes,
  send a second push: "Still waiting for the chat's review of <video>. Open your Claude chat and say: check <video>."
  Never wait silently.
- WAIT FOR THE NOTES YOURSELF (user rule 2026-11-10, so the user never has to nudge you): after you push work for
  review, send the push notification and then WAIT in the same turn for the chat's answer. Run this foreground
  command (timeout 600000), up to 6 times in a row (= 1 hour), until it prints NEW:
  H=$(git fetch -q origin main && git rev-parse origin/main:DIRECTOR_NOTES.md); for i in $(seq 1 19); do sleep 30;
  git fetch -q origin main; [ "$(git rev-parse origin/main:DIRECTOR_NOTES.md)" != "$H" ] && echo NEW && break; done
  On NEW: git pull main, read the newest note for your work and do it (fixes -> push -> notify -> wait again;
  approved -> next step). Say nothing between the waits. After 1 hour with no new note, stop and say so in one line.
- No hooks or automations that re-prompt Claude by themselves (keep render status files git-ignored).
- FRESH SESSION RULE (user, 2026-11-07): one fresh session per video / chapter. A session that has run for hours or
  gone through 2 fix rounds without the main problems fixed must stop; the user starts a new session from the notes.
  Fix rounds REBUILD the broken part; never send a preview where the user's listed problems are only tweaked.
- Build the VERTICAL Short first, then the wide from the same build (also for long-form chapters).
- Keep replies short; don't repeat back what the user asked.
- Give all times in Pacific Time (America/Los_Angeles, PST/PDT), never UTC.
- Never burn captions into the video.
- ONE CONTINUOUS FLOWING CAMERA (user 2026-11-19, reference deliver/DB_Cooper_Remake_final.mp4): no hard cuts. The camera backs
  up, turns and glides in close on whatever the narrator names right now, then backs out, turns and glides to the next thing;
  between places it flies through a porthole / window / door / the water surface. Close-ups get close but never fill the
  screen: the object plus a bit of its surroundings. Smooth and readable, never whip-pans or shaky moves.
