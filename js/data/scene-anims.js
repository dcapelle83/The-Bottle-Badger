// Shipped per-scene animation placements for The Bottle Badger.
// Generated from Developer Tools -> Animation Placer.
// Coordinates (x, y, path.endX, path.endY, sequence step x/y) are normalized 0..1 relative to scene art size.
// Sequence pins may sit outside 0..1 (down to -0.5 / up to 1.5) so they can start or end off-screen.
window.BB_SCENE_ANIMS = {
  "overworld": [
    {
      "id": "anim-myde51yi-02h",
      "anim": "duck-fly",
      "x": 0.0359,
      "y": 0.8065,
      "scale": 0.4,
      "flipX": false,
      "layer": "front",
      "fps": null,
      "mode": null,
      "paused": false,
      "sequence": {
        "enabled": true,
        "schedule": "daytime",
        "arriveBefore": 540,
        "leaveAfter": 1020,
        "loop": false,
        "delayMin": 0,
        "delayMax": 0,
        "steps": [
          {
            "anim": "duck-fly",
            "x": 0.0451,
            "y": 0.5037,
            "duration": 2,
            "hold": 0,
            "flip": "auto",
            "scale": null
          },
          {
            "anim": "duck-fly",
            "x": 0.0408,
            "y": 0.3303,
            "duration": 3,
            "hold": 0,
            "flip": "auto",
            "scale": null
          },
          {
            "anim": "duck-land-water",
            "x": 0.046,
            "y": 0.2899,
            "duration": 3,
            "hold": 0,
            "flip": "auto",
            "scale": null
          }
        ]
      },
      "path": null
    },
    {
      "id": "anim-myde97pn-au4",
      "anim": "duck-fly",
      "x": 0.0629,
      "y": 1.009,
      "scale": 0.36,
      "flipX": false,
      "layer": "front",
      "fps": null,
      "mode": null,
      "paused": false,
      "sequence": {
        "enabled": true,
        "schedule": "daytime",
        "arriveBefore": 540,
        "leaveAfter": 1020,
        "loop": false,
        "delayMin": 0,
        "delayMax": 0,
        "steps": [
          {
            "anim": "duck-fly",
            "x": 0.0604,
            "y": 0.6778,
            "duration": 2,
            "hold": 0,
            "flip": "auto",
            "scale": null
          },
          {
            "anim": "duck-fly",
            "x": 0.0504,
            "y": 0.2834,
            "duration": 3,
            "hold": 0,
            "flip": "auto",
            "scale": null
          },
          {
            "anim": "duck-land-water",
            "x": 0.0368,
            "y": 0.2753,
            "duration": 3,
            "hold": 0,
            "flip": "auto",
            "scale": null
          }
        ]
      },
      "path": null
    },
    {
      "id": "anim-mydeb918-6wm",
      "anim": "duck-fly",
      "x": 0.1006,
      "y": 1.012,
      "scale": 0.34,
      "flipX": false,
      "layer": "front",
      "fps": null,
      "mode": null,
      "paused": false,
      "sequence": {
        "enabled": true,
        "schedule": "daytime",
        "arriveBefore": 540,
        "leaveAfter": 1020,
        "loop": false,
        "delayMin": 0,
        "delayMax": 0,
        "steps": [
          {
            "anim": "duck-fly",
            "x": 0.091,
            "y": 0.6834,
            "duration": 2,
            "hold": 0,
            "flip": "auto",
            "scale": null
          },
          {
            "anim": "duck-fly",
            "x": 0.0668,
            "y": 0.397,
            "duration": 3,
            "hold": 0,
            "flip": "auto",
            "scale": null
          },
          {
            "anim": "duck-land-ground",
            "x": 0.0556,
            "y": 0.3669,
            "duration": 3,
            "hold": 0,
            "flip": "auto",
            "scale": null
          }
        ]
      },
      "path": null
    }
  ],
  "river-trail": [
    {
      "id": "rt-duck-1",
      "anim": "duck-fly",
      "x": 0.14,
      "y": 0.87,
      "scale": 0.95,
      "flipX": false,
      "layer": "front",
      "fps": null,
      "mode": null,
      "paused": false,
      "sequence": null,
      "path": {
        "enabled": true,
        "endX": 0.88,
        "endY": 0.85,
        "duration": 8.5,
        "pingpong": true,
        "autoFlip": true
      }
    },
    {
      "id": "rt-duck-2",
      "anim": "duck-fly",
      "x": 0.84,
      "y": 0.62,
      "scale": 0.9,
      "flipX": true,
      "layer": "front",
      "fps": null,
      "mode": null,
      "paused": false,
      "sequence": null,
      "path": {
        "enabled": true,
        "endX": 0.12,
        "endY": 0.59,
        "duration": 9.5,
        "pingpong": true,
        "autoFlip": true
      }
    },
    {
      "id": "rt-duck-3",
      "anim": "duck-land-water",
      "x": 0.24,
      "y": 0.91,
      "scale": 0.88,
      "flipX": false,
      "layer": "behind",
      "fps": 7,
      "mode": "pingpong",
      "paused": false,
      "sequence": null,
      "path": null
    }
  ]
};
