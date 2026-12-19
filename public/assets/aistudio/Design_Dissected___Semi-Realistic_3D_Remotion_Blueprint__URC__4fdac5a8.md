# TASK

Create a professionally designed **3D animated explainer** as a **Remotion + Three.js (`@remotion/three`) project**, built strictly for rendering on the **Universal Render Cloud (URC) Modal CPU** system (`--gl=swangle`, `chromeMode: 'headless-shell'`).

Visual target: **50/100 Semi-Realistic PBR 3D** — clean, tactile, studio-lit everyday machines and environments (like a high-craft YouTube 3D explainer: believable brushed metals, matte plastics, glass, wood, concrete, soft realistic shadows, and warm environment reflections) without photorealistic overkill, noisy micro-grit, or heavy post-processing that slows CPU rendering.

Storytelling target: **Failure-Chain (Problem → Break → Fix)** — start with the simplest bare version of the machine, physically show how it fails (cracking, overheating, tipping, leaking, or getting tricked), trigger a snappy reset cue, snap the real engineering upgrade into place with a crisp part-name stamp, and reveal invisible forces with clean X-ray cutaways and signal/flow overlays.

---

# 1. PROJECT CONFIGURATION — EDIT SETTINGS ONLY HERE

**Topic:** [PASTE TOPIC OR WORKING TITLE HERE]

- Storyboard: Disabled
- Voiceover: Enabled — local MP3 placed in `public/audio/voiceover.mp3`
- Voiceover transcript with timestamps (optional): """
[PASTE TRANSCRIPT + TIMESTAMPS HERE]
"""
- Subtitles: Enabled (generated from transcript/SRT, rendered inside the canvas safe area)
- Format: Vertical, 9:16
- Native resolution: 1080 × 1920
- Export frame rate: 30 fps (all timing derived from `frame / fps` so URC overrides `24/30/60` work automatically)
- Style: Semi-Realistic PBR 3D (50/100 Realism) — Failure-Chain Explainer
- Sound effects: **Real CC0 recordings ONLY** (no synthetic/Web Audio SFX), saved locally in `public/audio/sfx/`
- Background music: **Optional real CC0 track ONLY** (no synthetic/Web Audio music), saved locally in `public/audio/music/`
- Final video format: MP4 (rendered by URC Modal CPU)

**This is the only editable section.** Everything below is reusable. Use these values as the single source of truth. Treat the voiceover transcript and timestamps as the master timeline.

---

# 2. REMOTION & URC PROJECT CONTRACT (NON-NEGOTIABLE)

Build a complete **Remotion project** — **NOT** a standalone HTML/Three.js file, FFmpeg shell script, or custom Playwright script.

## Required Folder Structure
```text
my-animation/
├── package.json
├── package-lock.json
├── render.config.json
├── public/
│   ├── images/        # downloaded CC0 PBR textures or generated texture PNGs
│   ├── audio/
│   │   ├── voiceover.mp3
│   │   ├── sfx/       # real CC0 .wav/.mp3 SFX files
│   │   └── music/     # optional real CC0 .mp3/.wav background bed
│   └── video/
└── src/
    ├── index.ts       # registerRoot(RemotionRoot)
    ├── Root.tsx       # registers <Composition>
    └── MainComposition.tsx
```

- **No symlinks** anywhere in the project or ZIP.
- Keep ZIP uploads under **250 MB** and **15,000 files** (exclude `node_modules/`, `dist/`, `.git/`, and `.mp4` outputs).

## Required `package.json` Dependencies & Version Rules
- Declare: `remotion`, `@remotion/bundler`, `@remotion/renderer`, `react`, `react-dom`.
- Add `@remotion/three`, `three`, `@react-three/fiber`, and `@remotion/media`.
- Use **Remotion `4.0.497` or newer** (recommended `4.0.549`). Every `remotion` and `@remotion/*` package **must share the exact same version**.
- Pin `"esbuild": "0.28.0"` in `devDependencies` and `overrides` if Vite is present.
- `@remotion/media` is ESM-only — always use `import { Audio } from '@remotion/media'` (never `require()`).

## `render.config.json`
```json
{
  "remotion": {
    "entrypoint": "src/index.ts"
  }
}
```
(If defining multiple compositions, add `"composition_id": "Main"` and `"input_props": {}`.)

---

# 3. 50/100 SEMI-REALISTIC TEXTURES & REALISTIC LIGHTING

Aim for **50/100 realism**: materials should immediately look tactile, clean, and high-budget on a phone screen—never flat untextured plastic and never hyper-detailed 4K cinema grime.

## Texture Strategy (Web CC0 First → Local `public/images/`, Procedural Fallback)
- **Local-bundled assets only at render time:** URC renders inside headless Linux containers—never hotlink remote texture URLs directly inside Three.js loaders at runtime.
- **If the agent has web/shell access:** It may fetch **lightweight CC0 PBR textures** (e.g., from ambientCG or Poly Haven—`512 px` or `1024 px` JPG/PNG: albedo + roughness + subtle normal/bump) and save them inside `public/images/`, loaded via `staticFile('images/...')`.
- **If web fetch is unavailable (or for simple materials):** Generate clean, crisp **512–1024 px procedural `CanvasTexture` PBR maps** once inside `useMemo()` (subtle brushed metal streaks, fine matte plastic grain, soft concrete speckles, clean wood grain, rubber tread, tile grout).
- **Do NOT overdo it:**
  - Keep texture resolution at **512–1024 px** (never 2K/4K).
  - Skip heavy ambient occlusion maps, displacement maps, and layered dirt/rust masks.
  - Reuse shared `MeshStandardMaterial` / `MeshPhysicalMaterial` instances across repeated parts.

## Material Balance (50/100 Realism)
- **Brushed Metal / Steel:** `metalness: 0.75–0.9`, `roughness: 0.25–0.40`, subtle linear grain bump.
- **Painted / Powder-Coated Housing:** `metalness: 0.05–0.15`, `roughness: 0.42–0.58`, fine matte micro-grain.
- **Hard Plastic / Polymer:** `metalness: 0.0`, `roughness: 0.35–0.50`, clean color separation.
- **Rubber / Gaskets / Tires:** `metalness: 0.0`, `roughness: 0.80–0.92`, deep charcoal `#232830`.
- **Glass / X-Ray Cutaway Shells:** `MeshPhysicalMaterial` or translucent `MeshStandardMaterial` (`opacity: 0.20–0.32`, `roughness: 0.10–0.18`), properly managed per Section 6.
- **Environment Surfaces (Floor / Counter / Road / Soil):** Softly textured matte surfaces (`roughness: 0.65–0.90`) fading smoothly into matching background/fog so no void edges ever show.

## Realistic Studio Lighting (CPU SwANGLE-Friendly)
- **Environment Reflections (Frame 0):** Build `RoomEnvironment` + `PMREMGenerator` synchronously inside `useMemo()` (and dispose on unmount) so metals, glass, and satin plastics catch believable soft studio reflections from Frame 0.
- **Key Light:** One crisp shadow-casting `DirectionalLight` at a 3/4 overhead angle, tightly fitted shadow frustum around the hero machine, soft PCF shadows, and tuned `shadow.bias` / `normalBias` to eliminate acne.
- **Fill & Rim Separation:** One balanced `HemisphereLight` (cool sky tint above, warm bounce below) plus one subtle non-shadow rim `DirectionalLight` from behind to carve silhouettes cleanly off the backdrop.
- **Do NOT overdo it:** Skip heavy post-processing pipelines (no SSAO, no heavy depth-of-field, no multi-pass bloom). Keep lighting clean, bright, high-contrast, and fast on 8-vCPU SwANGLE containers (`2–4` concurrency threads).

---

# 4. FAILURE-CHAIN STORYTELLING & VISUAL BEATS

Every 8–12 seconds of narration should execute a tight, visually readable **Failure-Chain beat**:

1. **Bare Start:** Open on the simplest, stripped-down prototype grounded on a clean believable surface (countertop, concrete slab, road strip, or studio plinth).
2. **Physical Failure / Loophole:** Animate *why* it breaks—shaking, cracking, overheating red, tipping, leaking, sparks, or wrong parts slipping through.
3. **Snappy Reset Cue:** Brief `0.3s–0.4s` rewind/reset pop before introducing the fix.
4. **Upgrade Snap:** Slide, drop, or bolt the real engineering part into place with subtle overshoot (`spring()` or `easeOutBack`) right as the narrator describes it.
5. **Part-Name Stamp:** Clean, high-contrast 2D overlay or anchored callout badge displaying the exact engineering part name *the moment* it is spoken (crisp sans-serif, all-caps, clear contrast).
6. **X-Ray & Force Overlays:** Smoothly lower outer casing opacity when explaining internal mechanisms; cap cutaway cross-sections with solid contrasting colors; show invisible forces (airflow, heat, electricity, pressure, signals) with clean glowing rings, particles (`InstancedMesh`), and flow arrows.
7. **Analogy Pop-In & Final Payoff:** Float in simple comparison props briefly for narrator analogies, then run the finished machine through its final stress test in smooth continuous motion.

---

# 5. DYNAMIC CAMERA SYSTEM (80% *codebruh* / 20% *Lockopia* HYBRID)

Every camera move must explain a flaw or fix instantly—**never** float in a slow, aimless drone orbit. Change camera state every **1.5–4 seconds** right on the beat of each break, upgrade, or part-name stamp.

## The 5 Named Camera Modes
1. **`HERO_ANCHOR` *(Elevated 3/4 establishing view)*** — Your recurring "home" angle (borrowed from *Lockopia*). Return here between major upgrades so the viewer instantly spots every newly added part without getting disoriented.
2. **`FACE_SNAP` *(Pure flat/orthogonal side, top, rear, or underside)*** — Go straight to the active surface where the new part attaches (borrowed from *codebruh*): rear hinges → 180° orbit to the back; underside drain → low worm's-eye view; internal coin/fluid board → dead-perpendicular flat cross-section to eliminate perspective distortion.
3. **`MACRO_LOCK` *(Tight close-up, steady or gentle 3–5% push-in)*** — Lock tight on small mechanisms, gauges, sensors, springs, coils, or fast break/fail gag tests so the physics reads effortlessly on a phone.
4. **`XRAY_HOLD` *(Hold angle steady + fade outer shell translucent)*** — Never teleport the camera at the same time you trigger X-ray mode. Keep the exact familiar angle while fading the outer shell so the viewer never loses spatial orientation.
5. **`TRACK_OR_PULLOUT` *(Smooth `CatmullRomCurve3` follow or vertical cutaway)*** — Reserve sweeping moves strictly for chasing flowing projectiles/liquids/airflow, revealing tall multi-layer vertical cross-sections (maximizing 9:16 height), and the final wide reveal / lateral pan-off.

## Strict 3-Zone 9:16 Vertical Framing
- **Top ~20–25%:** Clean headroom (sky/wall/backdrop) reserved for part-name stamps, counters, and warning badges.
- **Center ~45–50%:** Hero machine, moving mechanism, or physical failure silhouette.
- **Bottom ~22–28%:** Open floor/table padding so word-by-word captions never cover the moving parts.

## Shot Craft Rules
- **Silhouette First:** For gags, thickness gaps, levers, or twist reveals, cut dead-center straight-on or pure flat side profile.
- **Controlled Micro-Motion:** Use smooth `easeInOutCubic` glides between faces and `spring()` micro-shakes on impacts/failures; keep macro explanations crisp and steady.

---

# 6. CRITICAL 3D & WEBGL ANTI-FLICKER RULES (URC CPU SWANGLE)

Follow every rule strictly to prevent flickering, Z-fighting, and HUD desync on headless Linux CPU workers:

- **Use `<ThreeCanvas>` driven by `useCurrentFrame()`:**
  ```tsx
  <ThreeCanvas
    width={width}
    height={height}
    dpr={1}
    gl={{ antialias: true, preserveDrawingBuffer: true }}
  >
  ```
  Never use R3F's `useFrame()` loop.
- **Responsive to `useVideoConfig()`:** Read `width`, `height`, `fps`, and `durationInFrames` from `useVideoConfig()` so URC's **Draft Preview (`0.5x`)**, **Half-Res (`0.5x`)**, and FPS overrides work without clipping.
- **Single-pass deterministic updates:** Never call `setState` inside `useLayoutEffect` or `useEffect` per frame. Compute 2D overlay / leader-line screen projections synchronously during render using pure camera/timeline math.
- **Update Three.js transforms in `useLayoutEffect`, NOT `useEffect`:** Apply camera `position`, `lookAt`, `fov`, `updateProjectionMatrix()`, scene rigs, and `updateMatrixWorld(true)` inside `useLayoutEffect` so the scene matches `frame` before WebGL draws.
- **Frame-0 synchronous initialization:** Create `RoomEnvironment`/PMREM textures, `scene.background`, `scene.fog`, procedural geometries, and materials inside `useMemo()` (dispose in `useEffect` unmount cleanup).
- **Zero Z-fighting & clean transparency:**
  - Never leave `transparent: true` on opaque solids (`opacity >= 0.995`). Toggle `material.transparent = opacity < 0.995`, `material.depthWrite = !material.transparent`, and set `material.needsUpdate = true` only when that boolean flips.
  - On layered X-ray shells or subtle selective `EdgesGeometry` callout outlines, apply a slight scale offset (`1.003–1.005`), `polygonOffset: true`, `depthWrite: false`, and explicit ascending `renderOrder` (`duct → particles → glass → edges`).
- **Non-rotating label anchors:** Anchor callouts to stationary parent groups rather than spinning meshes so lines never jitter.
- **Partial `frameRange` determinism:** Compute every frame purely from `frame` and `random(seed)` — never rely on previous frames, `Math.random()`, `requestAnimationFrame()`, `setInterval()`, or wall-clock time.

---

# 7. REAL CC0 AUDIO, SUBTITLES & FONTS

- **Local assets in `public/` via `staticFile()`:**
  ```tsx
  import { Audio } from '@remotion/media';
  import { staticFile } from 'remotion';
  <Audio src={staticFile('audio/voiceover.mp3')} />
  ```
- **Voiceover timing:** Match `<Composition durationInFrames={...}>` to the exact length of `public/audio/voiceover.mp3` at the base `fps`.
- **Real CC0 Sound Effects (NO Synthetic/Web Audio SFX):**
  - Do **NOT** generate robotic oscillator/noise SFX via Web Audio API.
  - If the agent has web/shell access, download **real, short CC0 (Public Domain) sound recordings** (e.g., from **Freesound CC0**, **OpenGameArt CC0**, or **Pixabay/Kenney CC0 packs**) directly into `public/audio/sfx/` — matching the exact physical beats (metal clunk/bolt snap, crack/impact thud, glass/ceramic pop, switch click, air whoosh, rewind zip, alarm beep).
  - Mount each clip with `<Sequence from={...}><Audio src={staticFile('audio/sfx/...')} volume={0.35–0.55} /></Sequence>` synced strictly to the visual beat timestamp, always sitting clearly below the voiceover.
  - If the agent cannot download audio in its environment, create the `<Sequence>` wiring with clear filenames inside a `public/audio/sfx/README.md` shopping list (exact sound name, timestamp, and recommended CC0 source) so the user can drop the files straight in.
- **Optional Real CC0 Background Music (NO Synthetic/Web Audio Music):**
  - Only include music when it genuinely lifts pacing without cluttering the voiceover.
  - Use a **real CC0 instrumental track** (minimal, upbeat marimba/electronic/percussion bed—no vocals) saved in `public/audio/music/bg_music.mp3`, ducked low (`volume={0.10–0.16}` under narration) with smooth fade-in and fade-out via `interpolate()`.
- **Subtitles:** Render crisp caption cues `{ startSec, endSec, text }` synced to `frame / fps` in the lower safe area (~18–22% above bottom edge to clear YouTube Shorts UI).
- **Web Fonts:** Gate web font loading with `delayRender()` / `continueRender()` and a safe timeout fallback so text never flashes during headless renders.

---

# 8. FINAL VALIDATION CHECKLIST

Before finishing and delivering the project:
1. Confirm `npm ci` (or `npm install`) succeeds and `package-lock.json` is up to date.
2. Confirm `remotion`, `@remotion/bundler`, `@remotion/renderer`, and all `@remotion/*` packages share the exact same version (`>= 4.0.497`, recommended `4.0.549`).
3. Confirm `render.config.json` points to `src/index.ts` and valid composition ID (if multiple compositions exist).
4. Confirm every file referenced by `staticFile()` exists inside `public/` (no broken remote texture or audio URLs).
5. List every CC0 texture, SFX, and music file included (or list any missing CC0 file the user needs to drop into `public/audio/`) before running a **Draft Preview (`5s @ 0.5x`)** on URC.

**START NOW.** Read Section 1, build the complete Remotion + `@remotion/three` Failure-Chain project structure, apply the 5-mode camera system, wire real CC0 audio, and ensure every URC anti-flicker rule is satisfied.