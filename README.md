# ASHWOOD

**Sanitarium · Vermont · 1994**

> "My sister signed herself in. She never signed out."

ASHWOOD is a slow-burn survival horror game. You play Ell, a court stenographer from Montpelier. Your sister Nora stopped writing three weeks ago. Her last letter told you to stay away. You drove up in the first snow anyway.

The game is plain JavaScript and Canvas 2D. It has no dependencies and no build step. Open `index.html` and play.

![ASHWOOD - Entrance Lobby](docs/shots/lobby.jpg)

## Play

**Online:** open the GitHub Pages link for this repository (enable Pages on the `main` branch if it is not on yet).

**Offline:** download or clone the repository, then open `index.html` in a modern browser. It works from `file://`.

To run from a local server instead:

```bash
node tools/serve.js
# http://127.0.0.1:8123/
```

## The Sanitarium

Six connected zones, each with its own texture set, lighting, ceiling height and props:

| Zone | What is inside |
| --- | --- |
| Entrance Lobby | The front door chains behind you. Notes, the brochure, a flashlight. |
| East Wing | Patient wards, the Warden's corridor, the first tape. |
| Greenhouse | Nightshade beds, mist, the second tape. |
| Hydrotherapy | Tubs, boilers, the bath that took the Warden's face. |
| The Choir Chapel | Three candles, a hidden stair, the third tape. |
| Sublevel 4 | Dr. Marsh's office, the files, and the little one, Wren. |

![ASHWOOD - Chapel](docs/shots/chapel.jpg)
![ASHWOOD - East Wing](docs/shots/eastwing.jpg)

## Features

- Raycasting engine in Canvas 2D. Walls, floors, ceilings, doors, and sprites are all drawn at runtime.
- Realistic procedurally painted textures and props: plaster, tile, glass, stone, wood, metal, beds, desks, shelves, cabinets, crates, barrels and more.
- Dynamic zone ceilings up to 3.4 units tall, so tall rooms read as tall.
- Light and darkness: torch, lamp glow, and a limited view distance.
- Stealth and fear: crouch to stay quiet, aim, use the weapon wheel, and watch your numbness.
- Calm injectors: each one raises numbness. High numbness changes the ending you reach.
- Notes, casebook, keypad, save and load.
- Four endings: **A QUIET**, **B ASH**, **C WITNESS**, **D LULLABY**.
- Procedural audio. Music and sound effects are generated in the browser.

![ASHWOOD - Greenhouse](docs/shots/greenhouse.jpg)
![ASHWOOD - Hydrotherapy](docs/shots/hydro.jpg)

## Controls

| Key | Action |
| --- | --- |
| `W A S D` | Move |
| Mouse | Look up, down and around |
| `E` | Use, read, open door |
| Left click | Attack |
| Right click | Aim |
| `C` | Crouch (quiet) |
| `Q` | Calm injector |
| `F` | Torch |
| `G` | Reload |
| Hold `R` | Weapon wheel |
| `1` `2` `3` | Quick weapon |
| `TAB` | Casebook |
| `ESC` | Pause |

## Project Layout

```
index.html          Page, HUD, screens, styles
js/maps.js          Zones, walls, doors, items, notes
js/gfx-core.js      Color and drawing helpers
js/gfx-tex.js       Wall, floor and ceiling textures
js/gfx-sprites.js   Props: desk, chair, shelf, cabinet, filing, crate, barrel, ...
js/gfx-props.js     Large props: bed, tub, boiler, tank, ...
js/gfx-chapel.js    Chapel art
js/gfx-garden.js    Greenhouse art
js/gfx-actors.js    Nora, the Warden, enemy sprites
js/engine.js        Raycaster renderer, lighting, weapon view
js/audio.js         Procedural sound
js/game.js          Game logic, HUD, puzzles, endings
tools/              Helper scripts: server, map check, smoke test, screenshots
docs/shots/         Screenshots for this README
```

## Checks

```bash
node tools/check-maps.js    # map integrity: expects "ALL MAPS OK - 6 zones"
node tools/smoke-test.js    # full game flow: expects "SMOKE TEST OK"
node tools/shot.js          # headless screenshots (needs the local server on port 8123)
```

`smoke-test.js` covers the keypad, casebook, combat, reload, weapon wheel, doors, prop collision, injector, all four endings, and save/load.

## Notes

- No dependencies. No network calls. No analytics.
- Saves are stored in the browser (`localStorage`).
- Built for keyboard and mouse on a desktop browser.
