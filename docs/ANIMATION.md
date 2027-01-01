# Bottle Badger Animation System (`window.BBAnim`)

`js/core/anim.js` provides a lightweight shared sprite-animation engine that any scene or character action can use without spinning up a second `requestAnimationFrame` loop.

## Supported Formats
- **Sprite sheets** (row-major grid of `cols × rows`, WebP preferred with automatic PNG fallback). Non-divisible sheet sizes (e.g., `384×250` or `330×256`) are sliced with integer rounding so frames never clip or drift.
- **Separate frame lists** (`frames: ['rail-prune-1.webp', ...]`, with optional `fallbackFrames`).

## Playback Modes
- `loop` — repeats continuously (`0..N-1`).
- `once-hold` — plays once and holds on the final frame, invoking `onComplete(instance)` once.
- `pingpong` — bounces back and forth (`0, 1, 2, 1, 0...` — ideal for 3-frame climb cycles).

## Adding a New Animation Pack (One Registry Entry)
1. Drop your WebP + PNG sheets (or frame files) into `assets/anim/<pack-name>/`.
2. Register the animation once in `js/core/anim.js` (or your scene file):

```js
BBAnim.register('my-bird-fly', {
  src: 'assets/anim/birds/bird-fly-sheet.webp',
  fallbackSrc: 'assets/anim/birds/bird-fly-sheet.png', // optional; auto-falls back .webp -> .png
  cols: 3,
  rows: 2,
  frames: 6,
  fps: 9,
  mode: 'loop' // 'loop' | 'once-hold' | 'pingpong'
});
```

Or for separate frame files:

```js
BBAnim.register('bushwhack', {
  frames: [
    'assets/player/rail-prune-1.webp',
    'assets/player/rail-prune-2.webp',
    'assets/player/rail-prune-3.webp'
  ],
  fps: 10,
  mode: 'once-hold'
});
```

## Playing in a Scene's Existing RAF Loop
```js
const duck = BBAnim.create('duck-fly', { flipX: false });

// Inside your scene's requestAnimationFrame(frame):
duck.update(dt);
duck.draw(ctx, x, y, 48, 48, { anchor: 'center' });

// Switch to a landing sequence and hold the last frame:
duck.play('duck-land-water', {
  onComplete: () => { /* rest or take off later */ }
});
```

## Why Player Walk/Dig/Climb Stayed on `bbCalDraw`
The player's core walk/dig/climb/flashlight renderer (`bbPlayerDraw`, `bbClimbDraw`, `bbWorkDraw` in `js/core/player.js`) integrates tightly with `bbCalDefaults` and the live `bbCalibrationPanel` (per-frame X/Y/scale calibration overrides and negative frame indices for mirrored poses). Keeping those on `bbCalDraw` avoids breaking Dustin's calibration workflow, while new animations (ambient ducks, bushwhacking, and future packs) run cleanly through `BBAnim`.

## Using the In-Game Animation Placer
Open **Developer Tools** -> **Animation Placer** (available in Developer Mode on both phone and desktop):

1. **Pick or jump to a scene**: The placer automatically attaches to your current scene. Use the **Jump to scene** dropdown in the top bar to switch to any scene (River Rail Trail, any Brewery Ruins room, Old Farm, Barn, Wood Job, Dumps, Rail, Overworld, etc.) without leaving the placer.
2. **Place & move animations**:
   - Tap **+ Add Here** (in the **Edit** tab) or toggle **+ Tap Place** and tap directly on the scene to drop an instance.
   - Drag any instance directly on the scene to move it, or use the **Nudge** (arrows) buttons for fine 0.5% adjustments.
   - Scale with the **Scale** slider, **two-finger pinch** on phone, or **mouse wheel** on desktop.
   - Toggle **Flip X**, **Layer** (`Behind` / `Front` of player), **FPS override**, **Play/Pause**, **Duplicate**, or **Delete**.
   - Tap **Hide** in the top bar to collapse the drawer and view the full scene unobstructed while dragging or pinching.
3. **Optional start -> end path** (**Path** tab):
   - Enable **Path** to animate an object from its start point to an **END** pin (like ducks flying across the river). Drag the orange **END** pin directly on the scene and adjust **Duration**, **Ping-pong**, and **Auto-flip X**.
4. **Load a new local sheet or frame set** (**Load Sheet** tab):
   - Pick a PNG/WebP sprite sheet (or multiple frame files) from your device, enter **Name**, **Cols x Rows**, **FPS**, and **Mode**, and preview it live.
   - Tap **Register & Place on Scene** to test it right away, then copy the generated `BBAnim.register(...)` snippet and target folder (`assets/anim/<name>/`) into the repo when ready to ship.
5. **Save & export** (**Export / Import** tab):
   - All edits auto-save in `localStorage` (`bb-scene-anims-dev-v1`) and render live in the game for your developer save.
   - Positions and scale are stored relative to scene art dimensions (`0..1`), so placements stay aligned on both phone and desktop.
   - Tap **Copy scene-anims.js** or **Download scene-anims.js** and replace `js/data/scene-anims.js` to ship your placements with the game. Use **Reset Scene** or **Reset All** anytime to revert back to `js/data/scene-anims.js`.
