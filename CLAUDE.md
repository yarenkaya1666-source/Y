# PlanRa (@planra.archive) — reel design language

Reference build: `planra-reel-en/` ("Stair Rules in 30 · No. 01"). Reuse its pipeline for every new PlanRa reel.
Approved by the owner: visual style + voice below. Don't invent a logo or a new palette.

## Format
- 1080×1920, 30 fps, 40–50 s. English.
- Script beats: hook (1 line) → rule / precedent → "Yours:" wrong example(s) with numbers → correct example → 3-step checklist → "Save this for your next …".

## Visual language (Architeens-like, PlanRa brand)
- **Background:** owner's paper texture `planra-reel-en/assets/paper.jpg` (from their plan post; off-white watercolor grain).
- **Drawings:** greyscale 3D line render, orthographic camera that moves axonometric (yaw 36°, pitch 27°) → section (0/0) → back to axo. Thin ink lines (#2B2B2A, 1.5px), treads white, risers #E3E2DD, soft drop shadow on objects, 30 cm tile grid on floor and back wall (#DAD9D4).
- **Section cut:** light — fill #E6E5E0 + fine 45° grey hatch + 3.2px ink outline. Never solid black.
- **Figures:** grey pictograms (#A6A5A0, back limbs #C4C3BE), IK legs that adapt to the geometry; one standing figure for scale in axo.
- **Accent (single):** brand ochre. Box/marker #C7954E, accent text/lines #A8742F. Nothing else coloured.
- **Logo:** ochre dot (#C7954E) inside a soft light-grey disc + "PlanRa" (Inter 600). Top-left white pill with soft shadow. End card = big disc+dot, "PlanRa", "Architect's drawing library", "@planra.archive".
- **Type:** headline Inter Display 800, 84 px, tracking −2.2, black, 2 lines at y≈400/496; one key word in an ochre box (black text). Series tag above: Inter 600 25 px caps, tracking 4, grey #6E6D69 ("STAIR RULES IN 30 · NO. 01"). Labels = white rounded pills with soft shadow, ochre text. Dimensions = ochre lines with 45° ticks, set as dimension strings outside the object.
- **Bottom:** white pill card with the calculation + thin range scale; 3-line grey caption bottom-right (source · rule · "Drawn by PlanRa · @planra.archive"). No burned-in subtitles.

## Voice + audio
- vidIQ voiceover, voice **Liam** (`TX3LPaxmHKxFdv7VOQHJ`, energetic male), generated with `scriptLines` (one per beat), then sped up `ffmpeg -af atempo=1.08`. Not slow.
- Music: soft synthesized lo-fi bed (`src/music.js`), SFX ticks/pops/ding synthesized in `render.js`.

## Pipeline
1. Voiceover → `assets/voice.mp3` (+ `ffmpeg -ac 1 -ar 16000 -f s16le voice.pcm`).
2. Put line start/duration (÷1.08 after speed-up) into `src/prep.js`, run `node prep.js`.
3. Scene in `src/scene.js` (`renderAt(t)`), check frames with `node stills.js <dir> <t…>`.
4. `node music.js <sec>` then `node render.js ../out 4`.
