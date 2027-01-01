// Shipped per-scene animation placements for The Bottle Badger.
// Generated / exportable from the in-game Developer Tools -> Animation Placer.
// Coordinates (x, y, path.endX, path.endY) are normalized 0..1 relative to scene art size.
// Scale is relative to 10% of min(sceneWidth, sceneHeight) (so scale: 1 ~= 48px on a 480px scene).
window.BB_SCENE_ANIMS = {
  "overworld": [
    {
      "id": "ow-duck-lake-sequence",
      "anim": "duck-fly",
      "x": -0.03,
      "y": 0.3,
      "scale": 0.55,
      "flipX": false,
      "layer": "front",
      "fps": null,
      "mode": null,
      "paused": false,
      "sequence": {
        "enabled": true,
        "loop": true,
        "delayMin": 20,
        "delayMax": 40,
        "steps": [
          { "anim": "duck-fly", "x": 0.0538, "y": 0.43, "duration": 5, "hold": 0, "flip": "auto", "scale": null },
          { "anim": "duck-land-water", "x": 0.0538, "y": 0.43, "duration": 1.5, "hold": 5, "flip": "none", "scale": null },
          { "anim": "duck-fly", "x": 0.0998, "y": -0.08, "duration": 4.5, "hold": 0, "flip": "auto", "scale": null }
        ]
      },
      "path": null
    }
  ],
  "river-trail": [
    {
      id: "rt-duck-1",
      anim: "duck-fly",
      x: 0.14,
      y: 0.87,
      scale: 0.95,
      flipX: false,
      layer: "front",
      fps: null,
      mode: null,
      paused: false,
      path: {
        enabled: true,
        endX: 0.88,
        endY: 0.85,
        duration: 8.5,
        pingpong: true,
        autoFlip: true
      }
    },
    {
      id: "rt-duck-2",
      anim: "duck-fly",
      x: 0.84,
      y: 0.62,
      scale: 0.9,
      flipX: true,
      layer: "front",
      fps: null,
      mode: null,
      paused: false,
      path: {
        enabled: true,
        endX: 0.12,
        endY: 0.59,
        duration: 9.5,
        pingpong: true,
        autoFlip: true
      }
    },
    {
      id: "rt-duck-3",
      anim: "duck-land-water",
      x: 0.24,
      y: 0.91,
      scale: 0.88,
      flipX: false,
      layer: "behind",
      fps: 7,
      mode: "pingpong",
      paused: false,
      path: null
    }
  ]
};
