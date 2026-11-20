# Assembly line for Shorts (user rule 2026-11-05)

Goal: 3-4 finished Shorts a day, smooth and steady, without spending all day on it.

## The line
| Station | Who | What |
|---|---|---|
| 1. Scripts | User + Claude chat | Write 4-5 scripts in one sitting (hook = most striking moment, quick story, payoff that runs straight into the loop). |
| 2. Voice | User | Record all voice-overs in one sitting. Send them to the Claude chat. |
| 3. Upload | Claude chat | Trims each recording for the loop (no dead air, last word flows into first) and saves it as `videos/<Title>/audio/voice/<name>_tight.wav` with a README. |
| 4. Build | Claude Code (one session per video, 2-3 in parallel) | Builds straight through from the kickoff prompt below. No check-ins. Runs `QC_CHECKLIST.md` on rendered frames and fixes everything before the preview. |
| 5. Approve | User | ONE stop: low-res preview + loop clip + face close-ups. Approve or list fixes in one message. |
| 6. Render | Claude Code | Fast render defaults, hourly check-in, push notification only when done or stalled. |
| 6b. Wide | Claude Code | Renders `deliver/<VideoTitle>_wide.mp4` (16:9, same timing) from the same build. |
| 7. Finish | User in CapCut | Music, sound effects (from the SFX list), captions, midpoint question. Post. |

## Kickoff prompt (paste into a NEW Claude Code session; fill in the 3 blanks)
```
New video: "<TITLE>". Build it in videos/<Folder>. Voice-over: videos/<Folder>/audio/voice/<file>_tight.wav
(already trimmed, don't re-trim). Script: <paste script>.
Follow CLAUDE.md and ASSEMBLY_LINE.md: build straight through, then ONE preview package for my approval.
```

## Rules that keep the line fast
- Recurring cast only (approved); new character designs need a character test, so avoid them unless the story needs one.
- Video length = voice-over length. Every Short is a seamless loop (CLAUDE.md).
- Never re-render finished chunks. Keep replies short. One message per round of fixes.

## Long-form compilations
- Every Short also gets a 16:9 wide version (CLAUDE.md Process step 5) with identical timing.
- After the user finishes a Short in CapCut (sound effects + music, length NOT changed), they send the exported Short
  to the Claude chat, which lays its sound track under `<VideoTitle>_wide.mp4` and saves `deliver/<VideoTitle>_wide_sound.mp4`.
- Every ~12 science Shorts (or a themed set of story Shorts) become one long-form video: intro + wide segments +
  recorded bridge lines between them, assembled in CapCut.

## Scripts must also fit the long-form video (user rule 2026-11-05)
- Every script stands on its own (no references to other videos) and its first line works as a segment opener.
- The loop tail (the half-line that runs into the first line, e.g. "...So believe it or not,") is always a separate
  phrase, and the sentence before it finishes the story on its own (e.g. "...nobody's left to fly the plane.").
- In the compilation the user simply cuts the loop tail in CapCut. No extra recordings, no re-renders.

## Long-form bridges and re-hook (user rule 2026-11-07, from the first long-form: ~40% avg viewed, viewers left
## after a segment's payoff)
- RE-HOOK at about the halfway mark: a bridge line reminding viewers the craziest story is still coming (it is last).
- Every bridge line promises something bigger next, never just introduces the next story.
- A comment prompt early (around the 2nd bridge), not only in the outro.
- Each bridge's teaser clip starts on action from the next story, never a calm shot.

## Drop-off check (user rule 2026-11-07, MANDATORY for every script)
Goal: average view percentage 100-110%. Viewers drop off around 70-80% of the runtime when they feel they already got
the payoff. Before any script is recorded, check that stretch:
- Nothing ANYWHERE before the payoff sounds like the answer or the end (no "never seen again", "never found",
  "gone forever", "busted"), even with a promise attached; 70-80% is just where it hurts most.
- Put a cliffhanger bridge at that point that promises more ("And that's not even the strangest part.").
- Keep the middle fast: short punchy beats, no slow lists of five items.
- The real payoff comes in the last few seconds, then straight into the loop tail.
- Reveal + promise in the SAME line (user rule 2026-11-07): whenever a line gives something away, that same line
  promises something better still to come (e.g. "Both pilots being gone wasn't even the strangest part.").

## Chapter long-forms (user rule 2026-11-07): wide FIRST, vertical Shorts from the same build
For a single-story long-form (e.g. "The Alcatraz Escape"), the story is built in chapters of about 45-60 s.
- Wide 16:9 (1280x720) is the PRIMARY version: the long-form is every chapter in order, flowing straight on.
- Every chapter ALSO gets a vertical 9:16 (720x1280) Short rendered from the same build at the same time (same
  voice-over, same frame count and timing; only the camera framing changes, like the wide rule in CLAUDE.md but in
  reverse). Deliver deliver/<Story>_chNN_<name>_wide.mp4 and deliver/<Story>_chNN_<name>_short.mp4.
- Scripts: every chapter stands on its own as a Short. Its first line is a hook (it doubles as a re-hook inside the
  long-form), its payoff lands at its end, and its last line promises the next chapter. Chapters that work as Shorts
  also get a separately recorded loop tail (cut in the long-form, kept in the Short), following all the Short script
  rules (drop-off check, give-away + promise, no ending-sounding lines mid-chapter).
- Each chapter's Short version follows the Short rules (instant-stakes first frame, first-second formula, seamless
  loop with its own tail); the long-form version has a cold open, a halfway re-hook and an early comment prompt.
- One Claude Code session per chapter (2-3 in parallel), each with its own voice file; the chat assembles the
  long-form from the chapter wides and lays the user's CapCut sound on them, as with compilations.
