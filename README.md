# ASHWOOD

**Sanitarium · Vermont · 1994**

> "My sister signed herself in. She never signed out."

ASHWOOD is a slow-burn survival horror game. You play Ell, a court stenographer from Montpelier. Your sister Nora stopped writing three weeks ago. Her last letter told you to stay away. You drove up in the first snow anyway.

ASHWOOD comes in two versions:

- **2D version** - plain JavaScript and Canvas 2D (a raycaster). No dependencies, no build step. Open `index.html` and play.
- **3D version** - a real 3D first-person version built with Three.js. Real walls, tall ceilings, 3D props, a flashlight with shadows, and the same six zones, puzzles and four endings. Open `3d/index.html` and play.

![ASHWOOD - Entrance Lobby](docs/shots/lobby.jpg)

## Play

**Online:** play in your browser at https://monstroussh4rj.github.io/ASHWOOD/

**Offline:** download or clone the repository, then open `index.html` in a modern browser. It works from `file://`.

To run from a local server instead:

```bash
node tools/serve.js
# 2D: http://127.0.0.1:8123/
# 3D: http://127.0.0.1:8123/3d/
```

## 3D Version

**Online:** https://monstroussh4rj.github.io/ASHWOOD/3d/

**Offline:** open `3d/index.html`. It also works from `file://`.

The 3D version reads the same zone data as the 2D game (`js/maps.js`). Each zone is rebuilt as real geometry: walls, floors, ceilings, door frames and doors, lamps and props. Textures (tile, plaster, stone, glass, wood, dirt, stained glass) are generated in code on canvas.

![ASHWOOD 3D - Entrance Lobby with flashlight](docs/shots3d/torch.jpg)
![ASHWOOD 3D - Chapel](docs/shots3d/chapel.jpg)

What is in the 3D version:

- Six zones with real 3D geometry and ceilings from 2.6 to 5.6 metres tall.
- Real rigid-body physics with cannon.js: pushable crates, loose cans, bottles and books, a weight plate, and crates that block your path.
- Three new puzzles: put a crate on the glasshouse scale plate, turn the drain-room valves in the right order, and ring the chapel bells in the right order. Each one hides a story document.
- Story: a prologue on the title screen, story beats as you go deeper, and a casebook (`J`) that lists your task, the story so far, the documents you read and the puzzles you solved.
- Normal maps on walls, floors and ceilings, so tiles, planks and stone catch the flashlight with real surface depth.
- First-person mouse look and pointer lock, walking, running, crouching.
- Flashlight spotlight with shadows, flickering ceiling lamps, fog per zone, ACES tone mapping.
- 3D props built from the map data: beds, tubs, boiler, pews, altar, organ, stained glass, plants, crates, shelves and more.
- Doors (plain, keycard, keypad 419), items, notes, and the three candles.
- Enemies (husk, choir, Warden) with walk and attack animation, and weapons: knife, steel pipe, revolver with aim, ammo and reload.
- Health and numbness, calm injectors, the same four endings: **A QUIET**, **B ASH**, **C WITNESS**, **D LULLABY**.
- Vendored Three.js r149 (`3d/vendor/three.min.js`, MIT licence). No network calls.

Controls: `W A S D` move, mouse look, `Shift` run, `C` crouch, `E` use / take / read / open, `J` casebook, left click attack, right click aim, `F` flashlight, `Q` calm injector, `G` reload, `1` `2` `3` or mouse wheel weapon, `Esc` pause. Click the game view to lock the mouse. Walk into a crate to push it. Hit a loose object with a weapon to knock it over.

![ASHWOOD 3D - East Wing](docs/shots3d/eastwing.jpg)
![ASHWOOD 3D - Greenhouse](docs/shots3d/greenhouse.jpg)
![ASHWOOD 3D - Glasshouse scale plate and crates](docs/shots3d/plate.jpg)
![ASHWOOD 3D - Drain room valves](docs/shots3d/valves.jpg)
![ASHWOOD 3D - Chapel bells](docs/shots3d/bells.jpg)
![ASHWOOD 3D - Hydrotherapy](docs/shots3d/hydro.jpg)
![ASHWOOD 3D - Sublevel 4](docs/shots3d/sublevel.jpg)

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
docs/shots/         Screenshots of the 2D game

3d/index.html       Page, HUD, screens, styles for the 3D version
3d/vendor/          Three.js r149 and cannon.js 0.6.2 (local copies)
3d/core3d.js        Helpers, materials, procedural textures, normal maps
3d/props3d.js       Prop builders: furniture, garden, hydrotherapy
3d/props3d-b.js     Prop builders: chapel, wall pieces, people
3d/world3d.js       Zone builder: walls, doors, lamps, items, exits, actors, weapons
3d/state3d.js       State, items, doors, keypad, targets, endings
3d/extras3d.js      Story documents, new puzzles, physics, casebook, test hooks
3d/main3d.js        Renderer, input, enemies, HUD, main loop
tools/test3d.js     Scripted 3D flow test via headless Chrome
tools/shot3d.js     Headless 3D screenshots
tools/make-shots3d.ps1  Converts 3D screenshots to README JPEGs
docs/shots3d/       Screenshots of the 3D version
```

## Checks

```bash
node tools/check-maps.js    # map integrity: expects "ALL MAPS OK - 6 zones"
node tools/smoke-test.js    # full game flow: expects "SMOKE TEST OK"
node tools/shot.js          # headless screenshots (needs the local server on port 8123)
node tools/test3d.js        # 3D flow test: expects "77 passed, 0 failed" (needs the local server)
node tools/shot3d.js        # 3D headless screenshots (needs the local server)
```

`smoke-test.js` covers the keypad, casebook, combat, reload, weapon wheel, doors, prop collision, injector, all four endings, and save/load.

## Notes

- No dependencies. No network calls. No analytics.
- Saves are stored in the browser (`localStorage`).
- Built for keyboard and mouse on a desktop browser.
