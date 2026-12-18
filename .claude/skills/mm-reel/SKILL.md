---
name: mm-reel
description: Make a Motocross Manager Instagram Reel end to end - a true story or mechanic from the game, a triple-hook voice-over script, Gemini/Kokoro voice, Remotion render in the game's look, caption. Use for any reel, short video or "make a reel" request for the game.
---

# mm-reel

One reel = one true thing from the game, told in 20-30 s, 1080x1920, voice-over plus burned-in captions.
Everything here runs in a cloud session: no sign-ins and no paid tools except the optional Gemini voice.

## 0. Setup (once per container, about 1 min)

```bash
bash .claude/skills/mm-reel/scripts/setup.sh      # from the mm-social checkout
```

This installs the Remotion template's deps, the local Kokoro voice (`~/.venvs/reel`, `~/.cache/kokoro`) and the
third-party skills used below (`ig-reel`, `ig-human`, `ig-caption`, marketingskills `video`/`social`; all MIT).
Working copies go in `/tmp/reel-<topic>/`: copy `template/` there, never edit the template in place for one reel.

## 1. Pick the one true thing

First read the insights of the last posts (routine in `/channel_private/instagram.md`) and lean towards what reached
most people: so far real-world-pack story reels. Alternate the audience: motocross fans one reel, management-game
fans the next. Then pick either a **mechanic** that is on main (for an unreleased one, the caption says it's coming) or a **story from a
fixed-seed season**. Check `POSTED.md` so it isn't a repeat. Follow `/channel_private/instagram.md` for topic rules
(big systems, no real rider/team/brand names, no hype).

For a story, find a seed instead of inventing one: copy `scripts/storyfinder.test.ts` into the game repo's `src/`
(temporary, never commit it), run it, then delete it:

```bash
SEEDS=12 OUT=/tmp/stories.json npx vitest run src/storyfinder.test.ts                       # built-in world (demo)
SEEDS=12 RULESET=ama PACK=packs/world-2027-v1.json OUT=/tmp/stories.json npx vitest run src/storyfinder.test.ts
```

It plays whole seasons and the off-season after with the game's own engine (~3 s each) and writes, per seed:
`titles` (per class and championship, or division such as 250SX East/West: standings per round, leader changes,
final gap, a countback tie), `nights` (per round and class: podium, injuries with the session they happened in,
LCQ riders in the top 5, charges of 10+ places to the podium, wet tracks) and `market` (pre-contracts, promotions,
renewals, move-ups, with from/to team and the rider's final position). **Every number on screen and in the voice
comes from that output.**

**A story does not have to be a title race** (Kai, 2026-12-18). Look across all of it: a lead lost to one crash, a
rider out of the LCQ winning the main, a tie settled on countback, the champion leaving his team, a junior's rise.
Pick the one with a turn in it (a snapback), not just a big number.

**Worlds** (Kai, 2026-12-18): mix the built-in world (made-up names, all in the demo) and the world 2027 data pack
(real riders and teams). A reel on the pack says so in the caption, and that the pack is **not in the demo**.
Used already: seed 7 world 450 (title race, `examples/`); seed 10 AMA 450 on the pack (heat-race injury); seed 3 AMA on the pack (Jett Lawrence pre-contract chain, market).

## 2. Script: the triple hook (Kallaway)

The first 2-3 seconds are three moves, written before anything else:
1. **Context**: the topic in the very first words, said, shown and written at once.
2. **Lean**: a stat, a stake or a surprise that makes the viewer want more.
3. **Snapback**: pull the viewer the opposite way ("Three rounds later, he'd lost the lead.").

Then 2-4 short beats that pay it off (one idea each, the frame changes every beat), and a closing line that
echoes the hook, followed by a short last line that says the demo plays best on PC ("Free demo in bio. It plays
best on PC."), spoken over the `EndCard`. 55-75 spoken words in total. Write 3 hook variants and score them with
`python3 ~/.claude/skills/ig-reel/hookscore.py hooks.txt`; take the top one only if it scores 55 or more, else rewrite.
Run the script through `/ig-human` and `docs/marketing/voice.md` of the game repo (no hype words, no fake urgency).

Write the script as `script.json` (see `examples/title-race-seed7.script.json`): one entry per beat with a
`key`, the `text` and the pause after it; `say` spells names for the voice only ("Růžička": "Roozhitchka",
"450": "four-fifty"); the captions keep the real spelling.

## 3. Voice

```bash
~/.venvs/reel/bin/python -I .claude/skills/mm-reel/scripts/tts.py script.json /tmp/reel-<topic>
```

**Default: ElevenLabs, voice George** (`"engine": "elevenlabs"`, `"voice": "JBFqnCBsd6RMkjVDRZzb"`, warm British storyteller; Kai
2026-12-18: "George is a good voice"). Env `ELEVENLABS_TOKEN`. Set `"continuous": true` so all lines are ONE take (smooth,
no seams between clips; line and word times come from the character timestamps, captions follow the spoken words) and
`"voice_settings": {"stability": 0.4, "style": 0.35}` (lower stability = livelier; 0.5 sounded monotone). Gaps are 0.
Only the account's premade voices work: Voice Library voices (Louis, James, Mark) fail with 402 on this plan. Other
premade male voices: Liam, Brian, Eric, Will, Daniel (British), Chris, Roger.
Free fallbacks, used automatically when ElevenLabs has no key or fails: Kokoro `bm_george` (British, closest to George;
also `bm_lewis`, `bm_daniel`), then Gemini (key out of credit 2026-12-17). Tell Kai when a fallback was used.
It writes `public/vo.wav` and `src/vo.json` (line timings and per-word times).

## 4. Build the reel (Remotion)

- Copy `src/reels/title-race.tsx` to `src/reels/<topic>.tsx` and point `src/Root.tsx` at it. Scenes start at their
  voice line (`<Scene k="lean" until="snap">`), so timing follows the voice by itself.
- **Every reel shows `<PcNotice />`** (Kai, 2026-12-18): a quiet grey "Motocross Manager · plays best on PC" line at
  the top for the whole video (subtle on purpose: Kai rejected a pill and a big card) (many people open the browser demo on a phone and few download it). Render it once at the root, after the
  scenes; keep the scene heads below it (they start at y 280). Never drop it for one reel. End on `EndCard`.
- Use the shared blocks in `src/components.tsx`: `Head` (the on-screen hook per beat, at most ~6 words), `Row`
  (standings row with team colours), `LineChart`, `Count`, `Tween`, `Captions`, `EndCard`. Colours are the game's
  tokens (`C`); fonts are Barlow / Barlow Condensed with latin-ext, so accented names render. Load nothing from a CDN.
- Data goes in `src/data/<topic>.json`, straight from the sim output.
- Real game footage: record the screen with Playwright (as `docs/marketing/tools/instagram-shots.cjs` in the game
  repo does, 540x960 or 1080x1920), put it in `public/`, and show it with `<OffthreadVideo>` inside a scene.
- Safe zone: anything to read sits between y 250 and 1536 and outside the right 140 px.

## 5. Check, render

```bash
npx remotion still src/index.ts Reel /tmp/s.png --frame=<n>      # one still per scene, plus mid-transition
npx remotion render src/index.ts Reel out/reel.mp4               # ~45 s for 28 s of video
```

Look at the stills before rendering: overlaps, text outside the safe zone, wrong glyphs in names, numbers that don't
match the data. After rendering, check the file: duration, frame count (duration x 30) and a frame at a known time.

## 6. Caption and publish

Caption per `/channel_private/instagram.md` and the game repo's `docs/marketing/voice.md` (`/ig-caption` can lint it).
Every caption ends with the demo line plus the PC line, e.g. "Free demo in bio, you get the whole first season. It
plays best on PC, so grab it on your computer. Full game from $4." Then publish as a Reel through the Graph API exactly as that file says (video URL on raw.githubusercontent.com of
this repo, `posts/<date>-<topic>/reel.mp4`, poll until FINISHED). Keep `script.json`, the reel's `.tsx` and its data
next to the video in `posts/<date>-<topic>/` so it can be re-rendered, and log it in `POSTED.md`.

## Coenen reel = the pace and style Kai wants ("speed and hooks and style is very good", 2026-12-18)
`posts/2026-12-18-coenen-anaheim/`: about 22-26 s, 7 lines, one fact per scene, almost no detail. Hook is a question
with the stake and the sim count in it ("Could both Coenens win Anaheim 1? I ran it a hundred times." scored 51 OK, the
long statement version 45 WEAK: keep a hook under about 12 words, ~4 s). Then the lean (two numbers), the snap
("Both on one night? Seed ninety-six."), two short payoff lines, "One in a hundred.", then the CTA. Contractions, short
sentences that run into each other, no stats beyond the ones the story needs. Do NOT list heat results or extra riders
(Kai: "too detailed"). Always: one continuous voice take, word-synced captions, scored hook, ig-human pass.

## Style examples (Kai, 2026-12-18: "these are what I'm after")
`posts/2026-12-18-race-fatigue/` (motocross fans) and `posts/2026-12-18-junior-outgrows/` (management fans): realism
and depth, a story of choices and consequences, almost no numbers, plain placeholder visuals. Avoid number-heavy
reels (the R&D sample was rejected as too detailed). Each folder has script.json, the .tsx and caption.txt.
`posts/2026-12-18-sx-heat-race/` (seed story, not a title race): a Supercross lead of 47 points lost to one crash in
a wet heat race, on the world 2027 pack. Shows how a story reel uses the story finder's output (`sx-heat-seed10.json`).
