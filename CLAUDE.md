# Read this first, every session

1. Read `rules/RULES.md`, `rules/BUILD_DOS_AND_DONTS.md`, `rules/QC_CHECKLIST.md` and `rules/OPENING_CHECKLIST.md` in full before building anything.
   They win over any older look values in the skill.
2. Build videos with the `cartoon-3d-short` skill (`.claude/skills/cartoon-3d-short/SKILL.md`). Start from the kit
   (`templates/kit/`: sets, props, cast) instead of building from scratch.
3. The rules name the author's own finished videos (Teleport Heist, Lighthouse, Elevator Fall, DB Cooper Remake and others)
   and paths like `deliver/` or `videos/<Title>/` as references. Those files aren't in this repo. Match the look the rules
   describe in words (warm storybook glow, solid rounded cartoon world, one smooth flowing camera) using the kit sets, and skip
   any step that needs a missing file.
4. Before sending any stills or a final, check every frame against the QC checklist and the do's and don'ts.
5. When the user points out a new kind of mistake, add it to `rules/BUILD_DOS_AND_DONTS.md` and the NEVER SEND AGAIN list in
   `rules/QC_CHECKLIST.md` in the same push, so it never comes back.
6. Explain things to the user in plain, simple words: what to tap and what happens next. No tech jargon.
7. Workflow agreed with the user (2026-12-03, after "Lo scontrino" was finished):
   - Prepare EVERYTHING in this session: scenes, stills, voice levelling, sound effects and music (download them here,
     e.g. Mixkit, and commit them with a licence list), the final mixed sound track, and the word timings and subtitles
     (.ass burned in, plus .srt for Premiere). Commit and push all of it.
   - The pod ONLY renders the picture, then runs ffmpeg to add the committed sound and subtitles. Nothing is downloaded
     or worked out on the pod: every pod minute costs the user money.
   - Give the user ONE line to paste in the pod terminal: clone/pull the repo, then run the video's `render_runpod.sh`.
     It must end by printing "FATTO" and the names of the files to download.
   - Remind them to download the finals (with subtitles, without subtitles, voice-only) BEFORE turning the pod off.
   - Working example: `videos/Lo_Scontrino/scripts/render_runpod.sh` + `scripts/finish.sh`.
