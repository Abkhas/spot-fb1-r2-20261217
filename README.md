# THE SUNRISE ORCHARD ATLAS

[![make.fun competition](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/spot-fb1-r2-20261217/rank.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/Abkhas/spot-fb1-r2-20261217/reward.svg)](https://make.fun/c/best-spot-the-difference-game-20261216-0400)

A bright painted spot-the-difference game about floating orchard islands at sunrise. Two near-identical hand-painted plates sit side by side; find all 14 differences before the clock and the rival run out.

Entry for the make.fun bounty **best-spot-the-difference-game-20261216-0400**:
<https://make.fun/c/best-spot-the-difference-game-20261216-0400>

## Play

Static files under `game/`, no build step, no network requests.

```bash
node serve.ts --port 8090
# open http://localhost:8090/
```

Or serve `game/` with any static HTTP server and open `index.html` in desktop Chrome.

### Controls

- **Mouse click** on either panel: mark a difference. A wrong tap costs 5 seconds and breaks your streak.
- **BANK** (`1`): secure the carry pot plus 100 and reset the streak.
- **CARRY** (`2`): add 100 + 25 × streak to the risky carry pot and raise the streak.
- **UV LAMP** (`3`): costs 10 seconds, reveals one hidden difference.
- **HINT** (`4`): costs 15 seconds, narrows the hunt to a region.
- **Enter**: advance after a cleared plate. **R**: restart the run. **M**: mute. **Esc**: close overlays.
- **C** opens the Codex, **A** opens the Atlas map.

## What is in the game

- **2,880 plates** across **11 atlas regions** (10 regions of 262 plates, the last of 260), each plate a deterministic, seeded, uniquely signed scene.
- **40,320 differences** (14 per plate), **154 kinds** across 14 families and 11 variants each, with zero fillers and a minimum difference spacing of 53.95 scene units.
- **Riddle chain**: every plate carries a line that links to the next plate's riddle.
- **Rival MARMALADE VANE** steals one difference every 18 seconds; a steal takes the whole carry pot and resets the streak.
- **Keeper KEEPER JUNIPER QUINCE** logs every find, bank, carry, steal and wrong tap in the on-screen keeper log.
- **Codex** of all 154 kinds, **atlas map** with wing completion, and a **final bell** when all 2,880 plates are cleared.
- Blind tapping is negative-EV: a random tap hits with probability 0.0733, so the validator's best blind-tap EV is −16.579 seconds per tap.

## Screenshots

| | |
|---|---|
| ![Cover](screenshots/1-cover.jpg) | ![Hunt](screenshots/2-hunt.jpg) |
| **Cover** — live hunt panels, 40,320 counter, priced decision deck | **Hunt** — 7/14 found, streak ×4, rival pressure |
| ![Codex](screenshots/3-codex.jpg) | ![Atlas](screenshots/4-atlas.jpg) |
| **Codex** — all 154 kinds across 14 families | **Atlas** — 11 regions, wing completion |

## Validator

`node tools/validate.mjs` checks plate count, difference count, kind coverage, spacing, bounds, unique plate signatures, riddle chain and blind-tap EV. Current output:

```json
{
  "ok": true,
  "checks": {
    "plateCount": true,
    "diffCount": true,
    "perPlateDiffs": true,
    "kindCount": true,
    "familyCount": true,
    "regionCount": true,
    "allKindsCovered": true,
    "uniqueKindIds": true,
    "uniqueKindNames": true,
    "allFamiliesPerPlate": true,
    "everyDiffNamed": true,
    "noDuplicateKindsInPlate": true,
    "noFillers": true,
    "spacing": true,
    "bounds": true,
    "uniquePlates": true,
    "riddleChain": true,
    "blindTapNegativeEv": true
  },
  "stats": {
    "plateCount": 2880,
    "diffCount": 40320,
    "kindCount": 154,
    "familyCount": 14,
    "variantsPerFamily": 11,
    "regionCount": 11,
    "regionPlateCounts": [262, 262, 262, 262, 262, 262, 262, 262, 262, 262, 260],
    "kindsCovered": 154,
    "minKindOccurrences": 253,
    "maxKindOccurrences": 264,
    "uniqueSha256Signatures": 2880,
    "minDiffSpacing": 53.95,
    "riddleChainLinks": 2880,
    "blindTapHitProbability": 0.0733,
    "blindTapTimeValue": 5.556,
    "blindTapEvAtZero": -18.411,
    "blindTapEvMax": -16.579,
    "blindTapBestStreak": 0
  },
  "failures": []
}
```

## Source layout

```
game/
  index.html
  src/
    config.js          view, scene, layout, timing, scoring, palette
    random.js          seeded PRNG and hashing helpers
    atlas-regions.js   11 atlas regions and their plate ranges
    kinds-data.js      the 14 difference families and 154 kind definitions
    kinds.js           kind lookup and naming
    plate-slots.js     the 14 difference slots on a plate
    riddles.js         riddle chain lines
    plate.js           deterministic plate generator and signature
    sha256.js          pure-JS SHA-256 for plate signatures
    validator.js       all 18 game-content checks
    game-state.js      run state, bank/carry, rival steal, UV, hint, timer
    renderer.js        mode dispatch for the canvas renderer
    paint-utils.js     shared painting primitives
    paint-sky.js       sunrise sky and sun
    paint-skyprops.js  clouds, kites, birds, distant isles, sky boats
    paint-land.js      island terrain, water, bridges
    paint-orchard.js   hero tree, fruit basket, cottage, crates, signpost, lanterns
    paint-overlays.js  rings, markers, UV and hint overlays
    paint-hud.js       HUD, decision deck, keeper log, codex, atlas, bell
    shots.js           staged screenshot states
    input.js           mouse and keyboard input
    audio.js           WebAudio synthesised sound
    main.js            canvas boot, loop, hit tests
tools/
  validate.mjs         validator entry point
main.ts                builds out/ (game/, screenshots/, dossier.json)
serve.ts               local static server for game/
vendor/
  makefun-game.ts      kit dossier builder, unchanged
screenshots/           four 1024x640 JPEG captures of the game
shots.json             screenshot query list
.makefun/owner.json    wallet claim file
```

## License

MIT. See [LICENSE](LICENSE).
