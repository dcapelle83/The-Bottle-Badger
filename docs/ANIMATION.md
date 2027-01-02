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

## Sequences
A placement can play an ordered list of **steps** (Animation Placer -> **Sequence** tab). Existing `path` placements keep working unchanged; a placement with a `sequence` uses the sequence instead of its path.

Each step has:
- `anim`: any registered BBAnim animation (`duck-fly`, `duck-land-water`, `duck-land-ground`, `bushwhack`, ...). A `once-hold` animation (landing) plays once and holds its last frame for the rest of the step.
- `x`, `y`: the step's target point. The step moves from the previous point (the placement's own `x`/`y` for step 1, otherwise the previous step's target) to this point. Same point = stays put. Values may go outside 0..1 (down to -0.5, up to 1.5) for off-screen starts and exits.
- `duration`: seconds spent moving to the target.
- `hold`: optional seconds to wait at the target after moving.
- `flip`: `auto` (face the direction of travel), `none`, `left`, or `right`.
- `scale`: optional per-step scale (`null` = placement scale).

Sequence settings: `loop` (true = repeat, false = play once and stay on the last frame), `delayMin`/`delayMax` (random seconds hidden between loops), and `schedule`.

- `schedule: "always"` (default, including older imports): existing behavior; plays when the scene is entered.
- `schedule: "daytime"` (**Morning in / Evening out**): uses the game clock. Hidden at night (8:00 PM to 6:00 AM) and during the early morning before arriving. Arrives when the player first leaves home between 6:00 AM and arriveBefore (default 540 = 9:00 AM). If the player stays on the map until arriveBefore, the arrival plays then; first visits later in the day show it already landed. At leaveAfter (default 1020 = 5:00 PM), or on the first map visit after that time and before 8:00 PM, it flies back along its path and stays gone for the rest of that day. Time jumps into or past the departure time hide it immediately, as does darkness. Both events are recorded per day in the game save. Ducks use duck-fly to leave; other animations use their first step's animation.

Choose **Always** or **Morning in / Evening out** in the Animation Placer's **Sequence** tab, where both times can be edited. Older data without these times uses the defaults. Developer mode adds **Preview arrival** and **Preview departure** there; these change the current game's clock but do not consume the daily events. The three shipped overworld ducks use this schedule, including previously saved edits to those ducks.

Example (shipped on the overworld map, `ow-duck-lake-sequence`): fly in from off the left edge, land on the lake near Lake Dive, wait, fly off the top, repeat every 20-40 s.

```js
"sequence": {
  "enabled": true, "loop": true, "delayMin": 20, "delayMax": 40,
  "steps": [
    { "anim": "duck-fly", "x": 0.054, "y": 0.43, "duration": 5, "hold": 0, "flip": "auto", "scale": null },
    { "anim": "duck-land-water", "x": 0.054, "y": 0.43, "duration": 1.5, "hold": 5, "flip": "none", "scale": null },
    { "anim": "duck-fly", "x": 0.1, "y": -0.08, "duration": 4.5, "hold": 0, "flip": "auto", "scale": null }
  ]
}
```

### Building a sequence on your phone
1. Open Developer Tools -> **Animation Placer**, then pick the placement (or add one).
2. Open the **Sequence** tab and tap **Add sequence to this placement**, or **Duck example: fly in, land, wait, fly off**.
3. Tap **+ Add step** for each step. Pick the step's animation, move time, hold, flip and scale.
4. Drag the green **S** pin (start) and the numbered pins on the scene. Tap **Hide** in the top bar to collapse the panel so every pin is reachable.
5. Use **Move up / Move down / Remove step** to reorder, and choose **LOOP** (with random delay min/max) or **PLAY ONCE**.
6. Tap **Play sequence from start** and watch the current step number.
7. In **Export / Import**, copy or download `scene-anims.js` to ship it.
