# Cartoon Short Skill (free)

This is the skill and the rule book I use to make my cartoon videos on an iPad with Claude Code. I don't draw or animate anything myself.
It's from my YouTube video **"I Made 50 Cartoon Videos With AI on an iPad"** on [@Corporalcurious](https://www.youtube.com/@Corporalcurious).

Each video is 2D cartoon characters in a warm, glowing 3D world, with one smooth camera that follows the story. It's rendered with three.js inside Remotion.

## What you need
- **Claude Pro ($20/month) or higher.** The free Claude plan doesn't include Claude Code. Pro works if you go slow.
- **A free GitHub account.**
- **Your own script and your own narration recording** (I record mine on my iPad).
- **CapCut** (or any editor) to add captions, music and sound at the end.

All of it works in a web browser, even on an iPad. You don't install anything.

## How to use it
1. Tap **Fork** (top right of this page) to copy this whole thing to your own GitHub account.
2. Go to **claude.ai/code** and start a new session with your copy of this repo selected.
3. Paste your script, upload your narration recording, and say:
   **"Use the cartoon short skill to build this video."**
4. Claude Code builds the world, the characters and the camera, then sends you still frames to check.
5. **Check every frame yourself.** You'll catch floating props, cut-off heads and people standing still. Tell it what's wrong, all in one message.
6. **Every time you catch a new mistake, have it added to `rules/BUILD_DOS_AND_DONTS.md`.** That way it never happens again. The AI doesn't remember anything between sessions; this file is its memory.
7. **Final render on your Google Colab GPU:** open `.claude/skills/cartoon-3d-short/colab/cartoon_render_colab.ipynb` in Colab, pick the T4 GPU runtime, put the branch Claude gives you in BRANCH and tap Runtime > Run all. The MP4 lands in Google Drive `cartoon_renders/`.
8. Download the finished video and add captions, music and sound effects in your editor.

## What's inside
| Path | What it is |
|---|---|
| `CLAUDE.md` | Tells Claude Code to read the rules and use the skill at the start of every session |
| `rules/RULES.md` | My full rules file (500+ lines learned the hard way: camera, characters, look, retention, process) |
| `rules/BUILD_DOS_AND_DONTS.md` | Every mistake that cost me a redo, written as do's and don'ts |
| `rules/QC_CHECKLIST.md` | What to check in every frame, plus the "never send again" list |
| `rules/OPENING_CHECKLIST.md` | How to make the first second stop people from swiping |
| `.claude/skills/cartoon-3d-short/` | The skill: `SKILL.md` (the whole process) plus templates, the cast drawing system and a kit of finished sets and props |

## Things to know
- **The rules mention my own videos by name** (Teleport Heist, Lighthouse, DB Cooper and others) as the look to match. Those videos aren't in here, so Claude will use the kit sets and templates instead. Watch them on my channel to see the look.
- **The characters are my cast.** If you want your own, give Claude a clear character sheet (front and back) and ask it to trace the hair and faces from it.
- **Sound effects and music aren't included** (their licenses don't allow sharing them). Add your own in your editor.
- **Usage limits are real.** One message with every fix uses far less than ten little ones, and running at most 3 builds at a time helps.

## Story tips that made people stay
- Open on something that shouldn't be possible.
- Every line after that makes it stranger.
- Don't give away the answer until the very last word, then end the video right there.
- Keep Shorts around 20 seconds.

## Credits and license
This started from the free MIT skill by **Mr omi** (from the video "How to Make Viral Animated Shorts Using Claude (Full Workflow)").
I've rebuilt and added to it over about 50 videos. Code and docs are MIT (see `LICENSE`).
Texture and model credits are listed in each kit folder's README, and they keep their own licenses (CC0, CC BY, CC BY-SA).
