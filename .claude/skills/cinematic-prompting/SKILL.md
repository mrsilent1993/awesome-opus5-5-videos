---
name: cinematic-prompting
description: Write AI-video prompts (Veo, Kling, Runway, Muse…) with real cinematography grammar from the Melies 424-technique library. Use whenever writing or revising video-generation prompts, shot lists or storyboards — especially for the "How Machines Are Made / Inside the Machine" science channel and the "Như Nguyệt 1077 — Một Ngày Ở Đại Việt" history channel.
---

# Cinematic Prompting (Melies 424)

Full library (424 techniques, 13 groups, definition + prompt template each): `melies-424-full.md` in this folder. Search it with `grep -n "\*\*<Technique>\*\*" melies-424-full.md` when you need a technique not listed below.

## 1. The formula — one of each, per clip

```
[Shot Size] + [Camera Movement] + [Camera Angle] + [Lighting]
```

e.g. `Medium close-up, slow dolly in, low angle, low-key firelight`

- **At most ONE** shot size + ONE movement + ONE angle + ONE lighting per clip. Never stack 2 movements (no "dolly in while orbiting and tilting").
- Optional extras, max one each: a lens (`macro`, `35mm`), an atmosphere (`dust motes`, `mist`), a time effect (`speed ramp`, `slow motion`).
- Always add a **"For motion:"** sentence that says what the camera physically does over the clip duration (e.g. "the camera physically dollies forward for 10 seconds").
- Name light **sources** ("one torch on the left", "large softbox overhead"), not moods.
- Atmosphere: name source + direction + what is backlit.

## 2. Channel presets

### A. How Machines Are Made / Inside the Machine (science, clean, readable)

| Use (priority) | Avoid |
|---|---|
| Macro / Extreme Close-Up on parts | Low-Key, Chiaroscuro, Film Noir |
| Insert Shot / Cutaway to the detail being explained | Dutch Angle / Dutch Roll |
| Tracking / Slider / Robo Arm (precise, smooth) | Crash Zoom, Whip Pan, Rapid Zoom |
| High-Key Lighting + Clean Frame | Shaky Handheld, Found Footage |
| Speed Ramp / Time-Lapse for processes | Hyper-saturation, Teal & Orange grade |
| X-Ray (ghosted host shell), Lazy Susan, Overhead Top-Down, Pass Through / Through Object In | |

Default look: `high-key soft studio light from large overhead softboxes, clean frame, natural grade, deep focus`.

### B. Như Nguyệt 1077 — Một Ngày Ở Đại Việt (history, intimate, gritty)

| Use (priority) | Avoid |
|---|---|
| Over-the-Shoulder + Point of View (live through one person) | Crash Zoom, Whip Pan |
| Low Angle (heroic / oppressive) | Dutch Angle overuse |
| Slow Dolly In / imperceptible Push In | High-Key, Glam, Blockbuster Gloss |
| Low-Key + Chiaroscuro (torch, dawn, campfire) | Large army scenes (AI breaks them) — imply with sound, smoke, distant silhouettes |
| Establishing / Extreme Long Shot (river, mist, terrain) | Modern lenses look (anamorphic flare overuse) |

Default look: `low-key, one motivated source (torch / dawn window), chiaroscuro, mist over the river, natural grade, subtle film grain`.

## 3. Core templates (replace [Subject])

**Shot size**
- ECU: `Extreme close-up of [Subject], a single feature filling the frame, texture visible.` Video: lock camera, only tiny motion.
- Insert: `Tight close-up of the object that carries the action near [Subject].`
- Cutaway: `Cutaway from [Subject] to a related detail in the same world.`
- Establishing: `Wide establishing shot of [Subject] and the location at once, time of day and spatial relations declared.`
- ELS: `Extreme long shot of [Subject] as a speck against vast terrain, landscape as the true subject.`
- OTS: `Over-the-shoulder framing of [Subject], near shoulder soft in foreground, far face sharp.`
- Product: `Product hero of [Subject], catalog clarity, controlled reflections, the object as the only subject.`

**Movement** (state duration in "For motion")
- Dolly In: `Physical dolly in toward [Subject], parallax shifting foreground against background. For motion: the camera physically dollies forward toward [Subject] for 10 seconds.`
- Push In (slow): `Imperceptibly slow push in on [Subject], medium into medium close-up.`
- Slider: `Short slider move across [Subject], 60–120 cm lateral travel, subtle parallax.`
- Tracking: `Lateral tracking shot of [Subject], camera matching pace on a parallel path, parallax of foreground, mid-ground and background.`
- Arc: `90-degree arc around [Subject], always facing it, background sliding.`
- Crane Up: `Crane up from [Subject], rising and easing backward to reveal the surrounding scale.`
- Aerial Pullback: `Camera rises and pulls back from [Subject] until the landscape dominates.`
- Lazy Susan: `[Subject] rotates slowly on a turntable while the camera stays put, 360 hero.`
- Pass Through / Through Object In: `The camera travels through the casing of [Subject] into its interior, matter as a door.`
- Static: `Perfectly static locked-off shot of [Subject], composition doing all the work.`

**Angle**
- Low Angle: `Low-angle shot looking up at [Subject], converging verticals.`
- Overhead: `Overhead top-down shot of [Subject] at 90 degrees, shadows as drawing.`
- POV: `What [Subject] sees: the world at their eye height, no shoulder in frame.`
- Object POV: `Seen from the point of view of [object], the thing looking.`
- Eye Level: `Eye-level shot of [Subject], horizontal sightline, no power tilt.`

**Lighting**
- High-Key: `High-key lighting, low contrast, large soft sources, protected whites, highlights keep texture.`
- Low-Key: `Low-key lighting on [Subject], most of the frame in deep shadow, one pool of light from [named source], 8:1 contrast.`
- Chiaroscuro: `One source, fast falloff, modeled planes — [name the lamp/torch].`
- Rim: `Thin backlight rim separating [Subject] from the background.`
- Volumetric: `Visible beams from [window/sun] through [haze/dust/smoke].`
- Candlelight: `Small warm flame close to [Subject], ~1800K, no electric fill, corners fall dark.`
- Golden Hour / Blue Hour: `sun just above horizon, long warm shadows` / `deep cobalt sky still glowing, warm practicals on, no sun disk`.

**Lens / time / effect**
- Macro: `Macro lens on a detail of [Subject], a world in a centimeter.`
- Probe lens: `Probe-lens view gliding through the machinery of [Subject], impossible proximity.`
- Rack focus: `Rack focus from foreground part to [Subject] over two seconds.`
- Speed ramp: `Real-time approach, a stretched slow-motion beat, then recovery.`
- Time-lapse: `Time-lapse of [process], hours compressed into seconds.`
- X-Ray: `X-ray view of [Subject], interior structure readable as a diagram, no thermal palette.`
- Dissolve / Match Cut: name both images and the shared shape/motion.

**Atmosphere** (name the source + backlight)
- Mist, Atmospheric Haze, Smoke, Dust Motes, Sparks and Embers, Steam, Rain, Fog.

## 4. Checklist before handing over a prompt

1. Exactly one shot size, one movement, one angle, one lighting.
2. "For motion:" sentence with the clip length (Veo 8 s; Kling/Runway 10 s).
3. Channel preset respected (nothing from the Avoid column).
4. Light source named; atmosphere attached to a source.
5. Consecutive clips vary shot size (wide → medium → ECU) so the edit breathes.
6. Keep the series' fixed lines (e.g. `Framing:` ghost host-object line, `Audio:`, `Narrator (...)`, "No on-screen text").

### C. POV Kỹ Sư Tí Hon (comedy explainer, 9:16, hand-drawn colored pencil)

| Use (priority) | Avoid |
|---|---|
| Low Angle / Worm's-eye (parts tower over the tiny engineer) | Crash Zoom, Whip Pan, Handheld |
| Macro-lens feel + shallow focus (miniature world) | Low-Key / Noir (machine must stay readable) |
| Object POV (ride the bill / gas / light pulse) + Tracking | Dutch Angle |
| Static Locked-Off for gags; Slow Push In for reveals | Two effects in one clip (no push-in + rack focus) |
| Close-up to lens for the punchline (lip-sync, sheet expressions: neutral / surprised / happy) | Readable text on props (AI garbles it) |

- Paste the same CHARACTER + STYLE block in every clip and attach the character sheet.
- 5 clips per episode (9+9+9+9+8 s), shot sizes vary: wide → medium → close/object POV → medium → close-up punchline.

## 5. Timeline grammar (100 vận kính Feishu, tested 88/100)

Full library: `van-kinh-100-feishu.md` in this folder (100 techniques #01–#100, each a tested prompt + pass/partial notes). Find one with `grep -n "^#### #69" van-kinh-100-feishu.md`.

The Melies formula decides WHAT the shot is; the timeline grammar tells the model WHEN each thing happens. Use both: the formula line first, then a timestamped `[Shot 1] Camera timeline:` paragraph instead of a loose "Scene:" + "For motion:".

Skeleton (scale timestamps to clip length; library prompts are ~6 s, Muse clips 8–9 s):
```
<one-sentence summary: movement + subject + purpose>
<style line>, <lens>, <named light source>, real-time 1x speed. All left/right directions are from the viewer's perspective.
[Shot 1] Camera timeline: <movement name>. At 0.0 s, <start frame: shot size, subject position, pose>. From 0.3 s to X s, <camera path + pace + what is revealed>. At Y s, <one beat of action/expression>. From Y s to END s, <settle/landing frame>. Single continuous uncut take.
```
Rules:
- Exact second marks for every beat; never "then…" without a time.
- Speed changes are written as a ramp with numbers: `fast 1.5x -> ultra-slow 0.15x -> 1x` and the second they switch (#92).
- End with `Single continuous uncut take.` (prevents hidden cuts) and add `zero text, no numbers, no logos anywhere`.
- Placeholders: `<Subject 1>` = subject, `<Subject 2>` = setting, defined in two lines above the prompt.

### 5 red lines (raised pass rate 50% → 92%)
1. Foreground occlusion ≤ 1 s: start with the blocker at ≤ 1/3 of frame, write `clears completely within 0.8 seconds, zero blackout`.
2. No signs/lettering in cities or machines: replace with unlit tubes, reflections, bokeh + `zero text, no signboards, no lettering anywhere`.
3. Big orbits: single centered subject, `strictly unidirectional clockwise 360-degree orbit without reversing`; any recurring character → attach the reference sheet.
4. Whip pan/tilt: one direction, one light zone, once: `single unidirectional whip pan with 0.6s continuous motion blur smear`.
5. Side tracking: wide open space, never narrow alleys: `strict 90-degree side profile parallel tracking, never drifting behind the subject`.

### Best picks for the inside-the-machine channels (preset A and C)
- #69 Macro Extreme Push-In — creep millimeter by millimeter toward one part.
- #93 Probe-Lens Micro Pass-Through — thread under gear bridges/rollers, `zero dark occlusion`.
- #92 Speed Ramp fast→slow→fast — the "4x→1024x SLOWER" chapters.
- #07 Low-Angle Floor Push, #19 Low-Angle Tilt Up, #12 Tilt Up Reveal — giant parts towering over the tiny engineer.
- #36 Top-Down Drop-In / #35 God's-eye Pull-Up — "ALL TOGETHER" overview.
- #55 Through-Glass Push, #98 Simulated One-Take — entering the machine / following the flow.
- #74 Hands-Down POV, #08 Breathing Push — punchline close-ups.

## 6. Style library — 224 phong cách (PC001–PC224, cập nhật 16/12)

Full list: `phong-cach.md` in this folder (index table with code / name / group / best channel, then one entry per code: source, description, prompt or keywords; Chinese prompts kept verbatim for Flow). Look one up with `grep -n "^### PC086" phong-cach.md`; list a channel's picks with `grep "Tiny Engineer" phong-cach.md` (channels: Tiny Engineer, Đại Việt, Đại Việt ngoại truyện, Ancient Armies, Lam Sơn, Giỏ Cam, X, làng quê, cưới, Linh; since 16/12 a row can list several channels split by " / ", so grep the name without the pipes).

How to use a style code in a video prompt:
- The style goes ONLY in the `STYLE:` line; the formula line, timeline, character block and red lines stay the same. Swapping style = swapping one line.
- Translate a Chinese entry into a short English STYLE line (Muse/Veo read English better); keep its material words (matte clay, resin face, wireframe on blue grid…).
- Drop anything in a style entry that breaks the red lines (on-screen text, captions, UI labels, signboards): HUD/text is added in editing, never generated.
- Recurring character + new style → always attach the character sheet and say "rebuilt in this style, same outfit and proportions".
- Entries marked "(không có prompt nguyên văn)" are keywords only: write the STYLE line yourself.

### Tiny Engineer — ready STYLE lines (swap into any episode)
| Code | STYLE line |
|---|---|
| PC086 3D cutaway (default for "3D cắt đôi") | clean 3D product-cutaway render, the machine sliced open along its side like a technical cutaway model; brushed steel, dark rubber, colored plastic parts; pale gray studio background; one amber glow marks the working part. |
| PC002 clay stop-motion | handmade clay stop-motion miniature: matte clay with visible thumb marks, slightly jerky 12 fps stop-motion movement, real miniature set, soft side light, real contact shadows; no glossy plastic. |
| PC007 sculpted puppet | tactile sculpted puppet cinema: resin-matte faces, real felt and embroidered fabric, miniature aged wood and brass set, close-up film photography, soft warm-cool side light. |
| PC128 blueprint | blueprint animation: white line wireframe on a deep blue grid, parts drawn stroke by stroke, dimension arrows without numbers or letters. |
| PC200 X-ray | X-ray view: the machine glowing translucent blue-white on a black background, inner parts readable as a diagram, no thermal palette. |
| PC073 low-poly | low-poly 3D, under 300 flat-shaded faces per object, hard light, pastel gradient sky. |
| PC184 steampunk / PC178 clockpunk | brass, copper and riveted iron, exposed gears and steam pipes, warm gaslight (use for history-of-the-machine episodes). |

### Added 16/12 (PC205–PC224) — what each means for us
- Workflow styles we already follow, now named: PC214 seamless loop (last frame = first frame, every Tiny Engineer episode), PC222 editable motion-type layer (= our HUD-in-editing rule), PC223 code/CC0 sound synced to picture (= section 7 SFX Kit), PC221 layered set (foreground/mid/back/sky built separately).
- PC220 animatic: cut still keyframes to the real voice + music timing before spending Muse credits. Use it whenever an episode has more than 4 clips.
- Tiny Engineer: PC212 single-file HTML 3D world and PC210 global-illumination look-dev point at the code route (section 8 / teardown skill), not at Muse.
- Đại Việt ngoại truyện: PC205 ink wash on dó paper, PC224 ink figure steps out of the paper into the real world (five materials in one take, one vermilion accent, ends on real wet footprints), PC208 same place two eras, PC209 ruins reclaimed by nature. PC205/PC224 say "paste the STYLE LOCK from mau-prompt-thuy-mac-16-12.md / mau-prompt-thuy-mac-vao-doi-that-16-12.md": those files are NOT in this repo yet, so ask Anh for them; until then write the STYLE line from the entry's description.
- PC206–PC223 come from the Movez Astra playbook, rewritten in our own words; never paste their original prompts.
- Mega-libraries listed at the end of the file (Odysseus 5,109 styles, VigoZhao 351, Clio 414) are for digging deeper; skip SenpaiSpide664/ai-visual-prompt-cookbook (suspicious installer).

Channel notes from the library (14/12): real-3D teardown channels win at 57–158 s and "one strange part inside" beats "how the whole machine works"; washing machine, fridge, microwave, drill are saturated; pixel-art cutaway (PC068) is @engineeredwithin1's look — borrow its mechanics (PC122), not its look.

## 7. Sound effects — SFX Kit (wyzowl/sfx-kit, CC0, 320 WAV 48 kHz)

Get it: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/wyzowl/sfx-kit` (119 MB). Read its `GUIDE.md` table "On screen → sounds", pick from `catalogue.md`, place with `sounds.json`.
- One placement rule: `start = moment − sync.at` (divide by rate if sped/slowed, within `adapt.rate`).
- While the voice runs, lower each sound by its `under_voiceover_db`; skip sounds whose `avoid_for` starts "On top of speech" (booms, stings, alarms) under narration.
- Tiny Engineer cue map: hook number → `impact-heavy-firm` + `data-number-land`; chapter card → `whoosh-medium-soft`; "Nx SLOWER" → `faller-1s-soft`; back to REAL SPEED → `reverse-whoosh-short-soft`; part moving in slow-mo → `foley-paper-slide`/`mechanical-*` at rate 0.9; error/double → `digital-denied` + `notification-error-soft`; REJECTED stamp → `impact-heavy-hard`; ALL TOGETHER → `riser-2s-soft` ending on `impact-heavy-hard`; counting → `money-notes`/`data-countup-*`, landing `data-number-land`; loop cut → `reverse-whoosh-medium-soft` arriving on the last frame.
- Script: `pov-ky-su-ti-hon/format-moi/code/sfxmix.py <music_bed.wav> <hud.json> <out.wav>` (writes a cue sheet next to it), then loudnorm to −16 LUFS, true peak ≤ −1 dB.

## 8. Code-rendered styles — Explainer Video engine (doorlessai/explainer-video, MIT, 132 styles)

$0 alternative to Muse/Veo when exact parts, labels and numbers matter: every style is a deterministic Three.js/Canvas template rendered to 1080p MP4 (16:9 or 9:16) with procedural music + Foley.
- Setup (cloud session): `git clone --depth 1 https://github.com/doorlessai/explainer-video && cd explainer-video && npm install`; Python venv with `numpy scipy soundfile pillow` on PATH; `CHROME_PATH=/opt/pw-browsers/chromium`.
- Render a style demo: `node core/build-film.mjs <style-id> --aspect 9:16 --fps 30 --out out.mp4` (machine-cutaway-3d, 24 s 9:16: ~5 min on the cloud CPU renderer). Custom film: author `index.html` per `skills/explainer-video/SKILL.md`, run `core/render/readcheck.mjs --aspect both` first.
- Picks for our channels: Tiny Engineer / How Machines → `machine-cutaway-3d`, `lesics-engineering-3d`, `industrial-flow-cutaway`, `exploded-3d`, `civic-infra-exploded`; Lịch sử Việt → `heritage-architecture-walk`, `ancient-athens-3d` (3D reconstruction walk), `epichistory-3d-campaign`, `ancient-civ-mapboard`, `illustrated-civilization-story`. Catalogue: `styles/INDEX.md`. Sample: `style-samples/explainer-video/machine-cutaway-3d-916.mp4`.
