# Physics Playground — Bridge Builder

[![Physics Sandbox](https://make.fun/badge/best-physics-sandbox-game-20261129-0300.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![Rank](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/hayunkarimun/best-physics-sandbox-game-20261129-0300/rank.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)
[![Reward](https://make.fun/badge/best-physics-sandbox-game-20261129-0300/hayunkarimun/best-physics-sandbox-game-20261129-0300/reward.svg)](https://make.fun/bounty/best-physics-sandbox-game-20261129-0300)

A 2D physics sandbox bridge-builder for the **best-physics-sandbox-game-20261129-0300** bounty.
Span the river with beams and joints, then send cars and trucks across — bridges sag,
strain, snap and collapse under load. Triangles hold; flat lines snap.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static server).
No network, no libraries — plain vanilla JS, own Verlet physics engine.

- **Beam (B)** — click two points to place a beam (wood 10 / steel 25)
- **Joint (J)** — click to drop a joint, then connect it
- **Erase (E)** — click a beam to remove it (small refund)
- **Send Car (V) / Truck (T)** — drive a vehicle across your bridge
- **Drop Crate** — load-test a span with a falling crate
- **Space** pause, **R** reset, **Esc** cancel a beam

Crossings earn +40 budget. A beam turns yellow, then orange, then red as it strains —
past its limit it snaps with a debris burst. Build a truss, not a plank.

## How it works

- `game/src/physics.js` — Verlet point-and-beam engine (gravity, constraints, break strain)
- `game/src/bridge.js` — build state: anchors, joints, beams, budget, score
- `game/src/vehicle.js` — cars and trucks as wheel/body point assemblies
- `game/src/render.js` — sky, cliffs, river, stress-coloured beams, vehicles
- `game/src/input.js` — mouse/keyboard tools with grid + anchor snapping
- `game/src/shots.js` — deterministic screenshot scenes (build / cross / collapse)
- `game/src/config.js` — world geometry, materials, costs

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, stdlib only) copies `game/` and `screenshots/` to `/output`
and writes `/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.

License: MIT.
