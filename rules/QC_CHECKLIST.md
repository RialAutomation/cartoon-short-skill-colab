# CHAT REVIEW STANDARD (user, 2026-11-08 18:30 PT) - the chat must do ALL of this before approving anything
- Step through the WHOLE video every 0.25 s (first 5 s every 0.1 s) at full size, with the voice-over words beside it.
- For every voice line: is the action it describes actually SHOWN, with movement, clearly readable on a phone?
- Flag anything unnatural or unclear: frozen characters (> ~1 s still), props floating or on top of things they should
  be under, continuity jumps, shapes that don't read as what they are (holes, tunnels), faces with odd expressions
  for the moment, heads cut or hidden, giant full-screen faces.
- Never approve from contact sheets alone, and never approve while rushing other work.

# Self-QC checklist (user rule 2026-11-05): run it BEFORE every preview package and before delivery

The user should never have to point out these problems. Claude Code checks for them itself, fixes them, and only then
sends the preview. Look at real rendered frames, not the code: pull a still at every shot change, every character
action and at least one frame per second, plus close crops of faces, feet and floors, and view them.


> PREVIEW GATE (2026-11-07): this checklist is applied through the gate in CLAUDE.md Process step 1 a.-e.:
> `scripts/preview_gate.py` (automatic checks, contact sheets, magenta shimmer maps), your own look at every sheet,
> a fresh independent reviewer subagent, and proof stills for every item the user raised before. No preview is
> sent until all of it is done.

## 1. Glitches
- No flickering, shimmering or crawling lines (thin patterns, grout, railings, window grids, edges): thicken or simplify.
- No z-fighting: floors, walls, decals, rugs and shadows never flicker or tear through each other.
- No black, blank, white or half-drawn frames; no popping objects; no sudden jumps in lighting or colour.
- Camera moves are smooth: no jitter, no snapping, no clipping through walls by accident.

## 2. Characters (compare every face close-up against `references/user_refs/cast_sheet_approved_2026-11-04.png`)
- Face, eyes, eyebrows and mouth match the sheet for that expression; the right expression for the moment.
- Hair matches the sheet exactly (shape, swoop / tufts, colour, strand lines); never a helmet or cap look.
- Head shape slightly uneven like the sheet, big head wider than the torso, bold black outline, warm peach skin.
- Body, arms, legs, ball hands and shoes match the sheet's proportions; limbs never stretch, break, bend backwards or
  detach; no missing or extra limbs.
- Walking / running looks natural (the `run` / `runK` cycle): feet plant on the ground, no sliding, no floating,
  no sinking into the floor, steps match the speed of travel.
- Every character card faces the camera fully (full billboard): never edge-on, squashed or tilted away in steep or
  overhead shots (CLAUDE.md). The quick squash-and-spin in-between frames of an approved turn are fine.
- ALIVE CAST is on for every character (`AliveActor`): soft shading present, back view when walking away (hair to the
  neck, no face), real turns (no one-frame pop), blinks / breathing when idle, mouth moving when they speak.
- Characters are grounded: contact shadows, feet on the floor, correct scale next to doors, desks and each other,
  fully in frame, never clipping through props or each other.
- Same character looks the same in every shot (outfit, colours, size).

## 3. Background and world
- Sets look like real, lived-in places for THIS story: complete rooms and streets, props that make sense, no empty
  grey voids, no floating or half-built objects, no obvious repeated tiling.
- Natural light and colour rules from CLAUDE.md (bright daylight, clean whites, natural ground visible in every shot).
- Scale and perspective make sense (buildings, furniture, vehicles, people).
- Any text or signs are readable and spelled right, or removed.
- Nature & sky textures (CLAUDE.md): textured grass, dirt, rocks and bark; full lit trees; gradient sky with layered
  clouds; soft sun glow; rain with splashes and wet ground. No flat colour floors or skies.
- Realistic shapes, cartoon style (CLAUDE.md Scenery): no boxy vehicles, no lollipop trees, no plain-box buildings or props;
  everything near the action is sharp and detailed, only the far background is soft.

## 4. Story and timing
- First frame = instant stakes (CLAUDE.md "INSTANT STAKES FIRST FRAME"): the most dramatic image, readable in one
  glance with no sound; the last frame still matches it.
- First-second formula (CLAUDE.md): big reacting face (~1/3 of frame), danger close to it, motion toward camera,
  one simple high-contrast subject, clear top third for hook text.
- Every action the voice-over describes is shown on screen at the moment it's said.
- A visual change every 2-3 s; no dead air; voice and picture in sync.
- Seamless loop: last frame = first frame, motion continues across the cut, no fade, video ends as the last word ends.

## Lessons from 2026-11-05 previews (check every time)
- Camera never hugs a wall, window frame or prop so the screen is mostly one blank surface (not even for 0.5 s),
  and never passes so close to a post / mullion that it sweeps across the frame.
- Weather stays where it belongs: rain, snow and wind are OUTSIDE unless the story says otherwise; interiors stay dry.
- Every character (extras included) has arms, hands, legs and feet, and does what the voice-over says (e.g. "taps
  the glass" = a visible hand tapping the glass).
- Faces fill the screen only as quick beats (max ~1.5 s); seat / room scenes show the characters and their set.
- Loop seam measured: the picture change from the last frame to frame 0 must be within the normal neighbouring-frame
  range (no zoom, pose or expression pop).
- The SFX list is regenerated from the FINAL cut after every change (weather, timing, shots), never left from an
  earlier preview.

## Lessons from 2026-11-06 previews (D.B. Cooper, Antwerp; check every time)
- NO BLANK PASS-THROUGHS: when the camera flies through a door, window, wall or cloud, no frame may be mostly one
  plain surface (beige wall, white fog, grey cloud). Check every pass-through frame by frame; if it goes blank,
  shorten it, add detail, or use a matching cut instead (coin to coin, face to face).
- NIGHT STAYS READABLE: in every night or dark shot you can clearly see the ground / treetops, the characters'
  faces and the key object (moonlight, lightning, warm street or cabin lights). Measure it: no shot may be the
  darkest stretch of the video unless the key object is still easy to read.
- NO WASH-OUTS: bright interiors (cabins, aisles, fog) keep colour and detail; never near-white.
- EVERY CHARACTER FULLY IN FRAME, EVERY SHOT, including frame 0 and the matching last frame: no head, face or body
  cut by the left / right edge. Bunch groups together or pull back.
- KEY ACTIONS BIG: anything the voice-over names (a trick, a tool, a note, a prop) gets at least one quick close-up
  where it is big and obvious on a phone screen (e.g. hairspray hitting a sensor, foam pressed on, a plate taped on).
  Never only a tiny object on a big wall.
- PROPS MAKE SENSE: if the story needs an item (a parachute for a jump, a bag for the cash), the character visibly
  has it at that moment.
- MID-AIR / HEIGHT READS: when a scene is in the sky, it must be obvious at a glance (clouds rushing past, wind on
  clothes, ground far below), never something that could read as parked on the ground.
- CLOSE-UPS STILL READ: a close-up never fills the screen with one plain surface (plain bread, plain paper); keep the
  shape and a detail (bite mark, crust, label) visible.

## Lessons from the 2026-11-07 Golden Toilet build (check every time)
- Facial hair and props on faces must clearly read as what they are: a mustache is hair-shaped with the same bold
  outline style as the hair (never a flat dark blob); masks / disguises clearly read as masks. No unexplained black
  shapes over eyes or mouths; otherwise every face matches the approved cast sheet and the ALIVE CAST test.
- Groups stay readable: every character fully in frame, heads not overlapping or cut by the edges, and the key prop
  clearly visible.
- Story outfits on every character (e.g. thieves: dark work jackets or hoodies, gloves, beanies), not the plain grey
  base; vary builds and heights so a crew never looks like copies of one card.
- Hands visibly grip what they hold (tools with both hands where natural), never floating next to them; feet planted
  on the floor with contact shadows.

## Lessons from the 2026-11-07 Golden Toilet preview (check every time)
- Effects read as what they are: water = a clear blue-white arcing stream with droplets, a spray cone and a wet
  splash / puddle on the floor (never white petals or spark bursts); sparks only where the story has sparks.
- Tools and props swung or held stay fully in frame for the whole swing (heads of hammers, axes, bats never cut by
  the frame edge); reframe or pull back instead.
- Phones, tablets and papers face the person holding them: from the front we see the back of the phone; show the
  screen only in an over-the-shoulder shot or a quick close-up of the screen itself. Hold it naturally in one hand at
  chest height, thumb on the screen.
- The camera never passes through or clips a character card (no half-transparent faces, no props showing through a
  head); keep a minimum distance from every card and push in only to a full, clean face.
- Faces and hair match the approved cast sheet exactly (warm peach skin, not orange or brown from scene light; the
  sheet's hair shapes, not loose spiky pieces); compare every character's close-up side by side with the sheet.
- Full-screen face close-ups last at most ~1.5 s, then pull back (CLAUDE.md camera rule).
- Key moments involving people are never shown as tiny figures in a big set (e.g. the crew carrying the loot):
  keep the characters large in frame.

## Lessons from the 2026-11-07 Louvre Heist preview (check every time)
- Continuity: keep a list of who is where and what they wear/ride in every shot (same number of people, same
  vehicles and colours, same seats). Nobody appears, vanishes or swaps outfits or vehicles between shots unless the
  voice says so.
- Riders sit ON the vehicle: legs bent over the seat, feet on the footboard or pedals, hands on the handlebars, the
  body moving with the vehicle (never a torso floating above the seat).
- Nobody looks floating: every standing character has a real textured ground under the feet with a contact shadow,
  and props held at the end of a visible hand (a phone at the end of a long stick arm reads as floating).
- Railings, bars, cages and window frames never cut across a face; shoot over or between them.
- Heists, crimes and danger are played tense (focused, nervous, straining, alarmed); smiles only in a celebration
  beat the voice calls for.
- Tools read at a glance (a disc cutter looks like a disc cutter with a glowing disc, not black sticks).

## Lessons from the 2026-11-07 Ghost Blimp preview (check every time)
- Every camera move has a story reason (user rule 2026-11-07): a whip, fast zoom or fly-through is great when it
  shows something the voice says (a reveal, an impact, jumping to the next place or the named object). No moves
  for their own sake, and no yo-yo zooms (window -> face -> window again and again). Otherwise one smooth push or
  pull per beat, then a steady, readable framing for about 1.5 s.
- Inside small spaces (cabins, gondolas, cockpits) keep a medium shot that shows the room and the people;
  props get ONE quick close-up when the voice names them, not a chain of full-screen prop close-ups.
- The camera never flies through a wall into empty space or out the back of a set.
- Flicker test on rendered frames, not by eye: for each frame pair, count pixels that jump up then back down
  (or down then up) by more than ~25 levels over 3 frames; anything above ~1 % of a static area is shimmer
  (z-fighting / coplanar panels, decals, fine seams, shadow acne). Fix with offsets, polygonOffset, thicker
  seams, or merged geometry, then re-test.
- Ground and sky outdoors follow the nature & sky rule even from the air (no flat green floors, no blank white
  below the clouds).

## Lessons from the 2026-11-07 Alcatraz look test (check every time)
- EVERY character (any role or age: guards, police, firefighters, workers, ticket takers, crowds, kids) is ALWAYS a recurring cast face from the cast sheet with their
  approved hair, big heads and ALIVE shading; the cap or helmet sits on top of the hair. Never invent a new face, a
  small round head with dot eyes, or a hat that swallows the head.

## 5. Report
- In the preview package, add 2-4 plain-language lines: what was checked and what was fixed. Never send a preview
  with a known problem on this list; fix it first.

## NEVER SEND AGAIN (user's repeated complaints, 2026-11-07; check every preview against this list FIRST)
- (Christmas Robber 2026-11-19) A FACE PARKED FULL-SCREEN (0.75-2.75 s, 9-12 s): a close-up shows head + shoulders + some street, never a face filling the frame, never held > 1 s; he DOES something new every ~0.5 s (stuff, pat, tip head, wave, stroll, stroke beard, fan the cash).
- (Christmas Robber) WHITE HAIR / BEARD TURNING GREY in some shots: light the white-haired card from the camera side with high ambient so white stays white; check every shot.
- (Christmas Robber) A COAT THAT READS AS A STRIPED VEST: sweater knit drawn over the coat panels. A coat = its own panels drawn on top, fold-down collar, buttons, pockets, hem past the hips.
- (Christmas Robber) THROWN MONEY HANGING UP HIGH LIKE A CLOUD: bills go up only a little and FLUTTER DOWN all round him, landing on the ground before the end; never in front of his face.
- (Christmas Robber) A BANK THAT IS A PLAIN CREAM BOX with a teller doing nothing: rich set (marble, brass windows, panelling, rope line, lamps, vault, tree) and the teller acting every beat (eyes wide, back up, duck to the drawer, stacks up and across).
- (Christmas Robber) A TAME FRAME 0: the hero big, the reaction faces big enough to read (terrified, hands up, recoiling), nobody "just standing".
- DART TIPS AS BALLS (user 2026-11-17, Carnival Games): a dart point is a slim steel spike tapering to a SLIGHTLY rounded-over end (dull darts), never a round ball on the tip. Props match the real object.
- PRISONERS IN FRONT OF / STUCK IN THE BARS (user 2026-11-17 14:49, Teleport Heist look test): jailed characters stand fully INSIDE the cell, a step BEHIND the bars, face lined up in a bar gap from the camera; never level with the bars, never drawn over them, never half in / half out. Door locks, rails and mitten hands never sit over a face.
- A SOFT ACTION OPENING (user 2026-11-17 14:46, Teleport Heist): when the spec asks for a crash / launch / explosion opener, the character never just stands in front of the effect. Real physics every frame: launched on an arc, impact, debris / money exploding, a bounce, then frantic action; camera follows it.
- HANDS / HEADS / BODIES THROUGH SCENERY (user 2026-11-17, Bank That Got Richer: a gang member's hand through the floorboards): no hand, arm, head or body part melts through floorboards, walls, rims or props. Characters coming up through a hole keep their hands ABOVE the floor or inside the opening. Everything moves for a reason; nothing floats. A rifle is held right side up (trigger guard + lever DOWN), gripped in both hands, and aimed AT its target.
- WIDE ROUND OPEN MOUTH / MOUTH HELD OPEN (user 2026-11-17 09:17): any big round open mouth, or any mouth left open longer than 0.5 s on a reaction or idle. Act shock with eyes, brows, head and body; mouth closes.
- GEMS / GOLD / COINS FLOATING (user 2026-11-17 09:44): anything drifting or hovering out of hands, sacks, scoops or jars. Poured things tip out, fall, bounce and settle under gravity.
- RAISED HAT / PROP COVERING ANOTHER CHARACTER'S HEAD (Shovel Seller 11-17 09:20): a hat, bottle or tool held up by one
  character must never sit over anyone else's face or head; leave clear space between them (occlusion check FAILs it).
- TOOL POKING IN FROM THE FRAME EDGE WITH NO HOLDER (Shovel Seller 11-17 09:20): a pickaxe, shovel or prop entering the
  frame with its person cut off. Every miner in shot is whole, or fully out of frame together with his tool.
- A head or body sliced by a prop, another person or a wall (Shovel Seller 6.6 s miners, 15.6 s pan stack), or a prop with a stray floating disc/oval. Run the occlusion check (CLAUDE.md NOTHING CUTS INTO A CHARACTER).
- Body parts that look cut up or swapped (a chopped torso reused as a backside, arm pieces used as legs, a body that looks detached from the head). Every pose uses the character's own whole body; if a pose can't be drawn cleanly, pick a different angle (Wishing Well crawl, 2026-11-16).
- BODIES CUT OFF (Wishing Well 11-16 20:50): a character cut by the frame edge, sunk into a floor or melting into a prop
  (the girl into the well stones, the crawling boy cut at the floor). Hair to shoes inside the frame, clear space round
  every card; pull the camera back or move the character, never sink a card into the ground to fake a pose.
- A HERO PROP THAT CHANGES BETWEEN SHOTS (Wishing Well 11-16 20:50): the flashlight in his mouth became a lantern in the
  tunnel. The same prop (same shape, size, colour) in every shot; a held object moves hand to mouth with a visible move.
- CHARACTERS HALF HIDDEN BY PROPS (user 2026-11-16, Wishing Well girl behind the well): never stage a character so a
  prop cuts off half the body and they look "half missing". Whole body visible, or clearly leaning over / behind it.
- PROPS HELD IN THE MOUTH / HANDS MUST LOOK HELD (user 2026-11-16 19:46): a flashlight in the teeth goes INTO the mouth
  with the lips wrapped around it and moves with the head; held props sit in the mitten hand. Never floating or pasted on.
- WRONG TIME-OF-DAY LIGHTING (user 2026-11-16 19:37): glowing lamps / lanterns / windows / string lights / bloom in a
  daytime shot, or a daylight sky with night glow. Glow only at night, dusk or in dark interiors; daytime = sunlight.
- GLARE / FLICKER / DOUBLED PARTS (user 2026-11-16 16:27, Brakes: "absolutely horrendous"): bright white glare off
  metal everywhere, flickering surfaces, two tyres stuck on top of each other, and close-ups where you can't tell what
  is being explained. Before sending, ask: does it look right, and can a viewer tell what this shot explains?
- WIDE NOT SAVED (user 2026-11-16, Parachute Fail: the wide was rendered into out/, which git ignores, and was lost when
  the session ended). out/ is NEVER a delivery. A video is not done until deliver/<Title>.mp4, _mix.mp4, _wide.mp4 AND
  _wide_mix.mp4 are all copied to deliver/, pushed, and merged to main; check with `git ls-tree origin/main deliver/`.
- NOT-REAL-LOOKING OBJECTS / VOIDS (Brakes, Bank Vault, ATM 11-16, user): parts floating in an empty coloured void;
  cartoon polka-dot or flat textures; toy blobs with sparkle stars; beads instead of flowing fluid; a bolt with no
  head, a rope ending in mid-air, a wrench floating round threads; a paper-thin mattress; a machine that doesn't
  look like the real one (the ATM). Check every still against REALISM_STANDARD.md and a real photo.
- FLAT PAINTED ROPES / STRAPS ON A CARD (Bank Job 11-16, user): a rope, cable or strap wrapped round a character is a real round 3D object (soft, sagging, looping in front of AND behind the body), never stiff flat red bands with black outlines drawn on the card.
- A CHARACTER JUST STANDING/SITTING THERE (user 11-16: "never, ever"): no shot of a person doing nothing longer than
  0.5-1 s, no mouth-open staring shots. While the voice explains, show the thing working up close.
- ARMS THROUGH CAR DOORS (Bank Job 11-15, user): an arm out of a car window rests ON TOP of the door (elbow on the sill, forearm lying across the door top, hand draped over the outside), never poking out of the door side or floating; check it from the side and from above.
- SKIN-COLOURED TUBE ARMS (Bank Job 11-15, user: "don't put a white human arm on a stick lady"): skin-coloured tube arms on the cast: arms are thin black stick lines with round black hands, in every shot including close-ups.
- A CRASH YOU CAN'T SEE (Seatbelt 11-15, asked 3 times): when the script has a crash, both vehicles are in the same
  frame and the impact (crumpling metal, flying glass, both cars jolting) happens ON SCREEN in the first second.
- A DRIVER STANDING IN FRONT OF HIS SEAT (Seatbelt 11-15): people in vehicles SIT in the seat (bottom on the cushion,
  back on the backrest, legs into the footwell, hands on the wheel), doors closed, never standing or facing out.
- A FLOATING SEATBELT (Seatbelt 11-15): seatbelts are real 3-point belts: flat webbing from a pillar anchor above the
  shoulder, across the chest to a buckle at the inner hip, lap belt to an outer floor anchor. Never a loose V shape.
- CARTOON-LOOKING WORLD (user 11-15 16:13 on Parachute Fail: "I need much better graphics... way more realistic"):
  flat colour tiles for ground, cartoon puff clouds, plain boxes (orange-box desk, black-box rig), toy props. Only the
  CHARACTERS are cartoon; everything else real (CLAUDE.md REALISTIC WORLD).
- Parachute stills 11-15: a canopy built as a row of separate floating eggs (a canopy is ONE connected fabric wing with
  cells, lines meeting at risers); a black blob head from behind (back view = helmet with straps/visor detail and
  edges, never a featureless ball); a full-screen prop held ~3 s (max 1.5 s); a near-BLACK frame (30.2 s); a
  suspension line drawn through a face; a cardboard-flat side character at a box desk; a tiny character lost in a big
  empty sky; horizontal banding lines across the sky (22.45 s); a white ball as a pilot chute (real = fabric dome
  with mesh + spring).
- ANYTHING THAT DOESN'T LOOK LIKE ELEVATOR FALL (user 11-15: Two Plates + Soldier's Meal "awful, all of it", not used).
  Compare every still with videos/Elevator_Fall (deliver/Elevator_Fall.mp4): same richness, glow and motion, or fix it.
  Read ELEVATOR_FORMULA.md first.
- GLITCHY / FLICKERING BACKGROUNDS (Two Plates, Soldier's Meal 11-15): walls, floors, wallpaper, tablecloths or sky
  that crawl or shimmer. Run flickermap.py on EVERY final; any non-motion flicker = re-render that part.
- THINGS HAPPENING OUT OF NOWHERE (Soldier's Meal 11-15): a door opening, a person or prop appearing with no cause
  shown. Every change on screen has a visible reason (a hand pushes the door, someone walks in).
- STORIES THAT DEPEND ON ACTING (11-15): sitting, missing someone, hugging, crying as the main action. Flat cards look
  stiff. The story must live in objects and action that move and light up.
- STIFF ANIMATION: characters standing or sitting still while the voice talks. Something moves every second.
- HALF-CUT CLOSE-UP SUBJECT (Two Plates 11-15): the object a close-up is about (clock, sign, note, face) is always fully
  in frame and centred, never cut by the frame edge.
- STREAMING TEARS (user 11-15, "looks ridiculous"): never tear drops or streaks running down cheeks. Sadness = brows
  and mouth; emotional moments may have at most a tiny shine in the inner eye corners.
- HELMET / BOWL HAIR IN BACK VIEWS (Soldier's Meal 11-15): the back of a head is never a smooth brown bowl with
  vertical strand lines and a wavy edge. Back views use the character's traced hair shape and texture from behind
  (short cuts show skin at the back/sides).
- OFF-MODEL CHARACTERS (Soldier's Meal 11-15): improvised hairstyles or reinvented outfits/uniforms. Every character
  matches its approved reference sheet exactly (kit cast on main + references/user_refs/*); no new hairstyles ever.
- NO TEARS (user 11-15, Two Plates: "that looks ridiculous"): never tear drops or streaks on a face. Sad = brows up in
  the middle, eyes lowered, small downturned mouth. Touched = at most a tiny shine in the inner eye corners.
- CROWDED GROUP SHOTS (Two Plates 11-15, chat): a dinner table / porch / doorway where people overlap and faces hide
  behind each other. Spread the group out (bigger / longer table, people across the porch AND the steps), clear gaps,
  every face readable, the hero in the middle. Pushing in: never through other people's heads (zoom from further back).
- GIANT BLURRY FOREGROUND HAND (Grid Down + Power Outage, 11-14): a hand or object close to the camera that turns into
  a huge out-of-focus black ball covering the frame. Hands holding phones, dials or valves stay normal size, fully
  visible and sharp; stage close-ups from the side.
- SMOKE / FUMES THAT LOOK LIKE STAINS (Power Outage 11-14): smoke, steam and fumes are soft, see-through, MOVING wisps
  in the air, never dark patches painted on walls.
- FLICKERING / GLITCHY FLOORS, GROUND AND SKY (user 11-14, "very common lately"): before ANY final render, render a
  2-3 s test strip of every set (floor/ground + sky, real camera move), run the flicker map, fix to clean, log PASS per
  set in QC_NOTES.md; run it again on the whole final + wide before pushing and re-render only bad seconds.
- CRAZY TALKING MOUTH (user 11-13, "it looks ridiculous"): talking mouths open only a little (max ~1/3 as tall as
  wide), at a natural ~3-4 opens per second following the syllables, fully closed in pauses. Never a huge wide-open
  mouth, never fast flapping, never snapping between fully shut and fully open. Check a 1-s frame strip of talking.
- HELD SIGNS / BOARDS (user 11-11, Airline Seat): hands grip the OUTSIDE LEFT and RIGHT EDGES of the sign, fingers curled over the edge. Never hand dots floating in the middle of the sign or covering its words.
- LAZY OPEN-MOUTH SHOCK (user 11-11): using the wide open mouth as the default reaction. Pick the real emotion from the
  cast's expression set (scared, worried, pained, annoyed, embarrassed, smug...): brows and eyes carry it, mouth
  mostly closed. Open mouth only for a shout, a laugh or a split-second gasp.
- CAMERA STARING AT A FACE (user 11-11, $1 robbery teller opening): a shot that sits on one face for seconds. Opening
  shots last ~1 s with a move + an action, then cut.
- FROZEN FACES (user 11-11): a mouth hanging wide open (or any big expression) held still for seconds. Real reactions MOVE:
  a gasp = mouth snaps wide open for ~0.2-0.4 s, then settles into a distressed / scared face (tight mouth, wide
  eyes, brows up), with blinks and small changes. Shouting / straining faces change with each push or word. No
  expression held unchanged longer than ~0.5 s in the first 6 s, ~1 s anywhere else.
- GRANDPA-HEIST OPENING (56 % stayed): crowded unreadable group shot, near-still camera, dull grey room. Frame 0 = one clear danger, motion toward camera, bright (see CLAUDE.md PROVEN WINNER vs LOSER).
- STILL OPENING: the first shot holding the same framing for more than 2 s (Deodorant Tester ~4 s). First 6 s = a new move, close-up or action every 1-2 s.
- SLOW, DRAGGING ACTION anywhere (Louvre Heist: the furniture lift creeping up the wall was "unbearable"). A slow
  process (lift rising, door opening, walking across a room) never plays out in real time: show the start, cut or
  push in to a close-up, show it arriving - no single slow move longer than ~2 s without a change.
- (Deodorant Tester 2026-11-10) THE ACTION THE LINE NAMES IS NOT SHOWN: if the voice says she sniffs, her nose is IN the
  cone at his armpit; "so many feet" = bare feet on visible legs. Check every still: "can I see exactly what the line says?"
- ANTENNA ARMS: a raised arm drawn as a thin line rising from BEHIND the head to a ball on top. Raised arms leave the side
  of the torso, outside the head silhouette, elbow bent, hand out to the side.
- BODY PARTS WITHOUT A BODY: feet / hands floating in front of a character with no legs or arms connecting them.
- GREEN STINK LINES / SMELL CLOUDS unless the user asks for them.
- WASHED-OUT WHITE ROOMS and toy-like props: rooms are warm and textured, props (products, chairs, boxes) look real.
- HOODIE HOOD AS A DISC (user 2026-11-10, "been bugging me for a while"): a hood must DRAPE like a real sweatshirt hood: soft folds lying on the shoulders and back, slightly lumpy, open in a U/V at the front of the neck, never a flat round collar ring / disc around the neck. Fix it once in the cast templates so every video gets it.
- (2026-11-09 Shop with a Cop) Characters passing through closed doors or car bodies: a door is OPENED before anyone goes through it. Every girl / woman = the traced FEMALE cast member (only hair colour, clothes, size change); never mixed or puffy "broccoli" hair.
The user should never have to point these out again. Any one of them = fix before sending.
- Helmet / bowl hair (one shape with the face cut out, straight sides, scalloped hem): hair is layered locks with pointed tips and curved strands.
- Objects clipping / melting into each other (a cart sunk into a police car, Shop with a Cop 11-09): every object stands clear on the ground.
- Camera whipping: constant left/right whips, flips, somersaults, over-zoomed shots. Only ONE quick whoosh at each
  scene change; calm, steady shots otherwise (CLAUDE.md "CALM CAMERA"). Measure per-second frame difference.
- Floor / surface glitching: flicker, shimmer, z-fighting, rainbow or neon streaks on edges.
- Sitting characters: hips on the seat, thighs over the edge, knees bent, feet on the floor; never legless or
  sunk/melted into a couch, chair or bed. Furniture level with every foot on the floor (check from the camera).
- Things floating: props or characters sitting ON TOP of things instead of IN them (a head on a pillow must be
  tucked under the blanket with a body shape; feet on the ground; objects resting with contact shadows).
- Heads or faces cut off at the frame edge.
- Empty or unclear shots: rubble, bare corridors, close-ups of nothing, a limb poking into frame. Every second shows
  a character doing what the voice-over says, readable on a phone.
- Unfinished sets: plain box buildings, flat trees, flat or blown-out white sky (NATURE & SKY TEXTURES rule).
- Hair or props that read as something else (hair that looks like rocks / plaster, a helmet, a cap).
- Actions the voice-over describes that don't visibly happen (a head that should roll must clearly roll).
- Weak first frame: not a big tense face close to the danger (FIRST-SECOND FORMULA).

### Added 2026-11-09 (Alcatraz Ch1 final, Louvre final, Selfie Mugshot stills) - same priority, check FIRST
- HANDS: every object a character holds (phone, print, broom, flashlight, tool, sack) is IN a cast-style hand at the end
  of an arm from the shoulder, at normal arm length. Never a floating object, never a stretched / stick arm, never a
  realistic peach hand on a cartoon arm, never a broom or tool moving by itself.
- BODIES: characters in cars, at desks, behind counters show shoulders and torso; never a head floating over a seat or
  behind a desk.
- FACING: characters look at what they react to (screens face the people reading them; a person slapping a poster
  faces the board). Nobody acts with their back to the thing they touch.
- PROP LOGIC: a photo / screen / poster shows what the voice says (a selfie "sitting in his car" is taken in the car);
  the same prop looks the same in every shot; no stray props (cups, cards) floating near faces.
- TEXT ON SCREEN: every word of a message / sign is inside the frame and readable; no over-zoomed text cut at both edges.
- REPEATED SETS: "three different X" means three different-looking X in one move; never the same set shown again and
  again with the camera jumping back and forth.
- FRAMING: no car pillar, bar, frame or wall edge cutting across a face or head.
- BASE / LOOK: start from a CHANNEL video (Louvre_Heist, Alcatraz Ch1), never a client ad (*_Ad); compare the look with
  deliver/Louvre_Heist_final.mp4 before sending.
- BLOB OVER THE MOUTH (Train Pushers v2): no blush / pressure disc, sticker or prop covering a mouth. Squished
  faces tint the cheek only; the mouth is always visible.
- CONTROLLER / HELD PROPS BACKWARDS (GTA6 Wait): buttons and screens face the character, never the camera.
- BLOB / STICK HANDS (GTA6 Wait): only the Teleport_Heist rig hands; a hand never covers an eye like an eyepatch.
- TUBE BEARD (GTA6 Wait): beards are fluffy, wavy, widest at the chest, flowing over the lap; never a stiff pole.
- FLOATING SITTER (GTA6 Wait): sitting = on the cushion; standing = feet on the floor, never on a prop.
- LIGHT RECOLOUR (GTA6 Wait): coloured light tints on top; never turns skin or hair purple/pink.
- POPPING ACCESSORIES (GTA6 Wait): nothing appears/disappears between shots; nothing added that isn't on the sheet.
- REPEATED CLIPS (Making Of 50): no source range used twice; clip_usage.txt checked before every render and after every swap.
- OLD NUMBERS (Making Of 50): charts and stats on screen must match the narration's current numbers.
- (GTA6 Wait final 2026-11-19) DAY/NIGHT STROBE: the window flipping day <-> night several times a second. The sky changes once or fades slowly; lamp off in daylight.
- (GTA6 Wait final) ONE-FRAME POSE POPS: a card tipped flat sideways for 1-3 frames. Every move has a start, middle and end.
- (GTA6 Wait final) REPEATS OF FIXED ITEMS: tube beard, tears, controller buttons facing the camera all came back after the fix prompt. Check every item of the last fix list against the final before pushing.
- (Lo scontrino final 2026-12-03) VOICE TOO LOUD + CLIPPING: the voice went into the MP4 with peaks at -0.5 dBFS on almost every
  line, so the AAC encoding pushed it over and it crackled. Always run the voice (and any mix) through a leveller first:
  about -20 LUFS, gentle 2:1 compressor, limiter, true peak <= -2 dBTP measured on the WAV before muxing.
- (Lo scontrino final 2026-12-03) A FINAL WITH NO SOUND EFFECTS: the sound-download step failed quietly and only the voice
  video came out. The final step must print how many sounds were found and stop with a clear error if the mix failed.
- (Lo scontrino 2026-12-03) A POD COMMAND THAT NEEDS A FILE THE NEW POD DOES NOT HAVE: the user pasted the finishing
  command on a fresh pod, and it failed because the rendered video was not on it. That was money spent for nothing. Before giving a pod command,
  say which files it needs and where they come from.
- (Lo scontrino Ep. 2 2026-12-03) FLICKERING PARTS ON THE POD RENDER: crawling sun shadows (shadow camera re-aimed every
  frame), shadow acne on flat floor props, tiny bright bulbs twinkling, surfaces a few mm apart. Fix list in
  BUILD_DOS_AND_DONTS.md (2026-12-03 flicker); check the code for all five before giving the pod command.
- BEFORE PUSHING STILLS: go through this whole NEVER SEND AGAIN list still by still and write in QC_NOTES.md, per still,
  "hands / body / facing / props / text / framing: OK" or what you fixed. A still that fails any line is not sent.
