# ASHWOOD 3D

**Sanitarium · Vermont · 1994**

> "My sister signed herself in. She never signed out."

ASHWOOD is a slow-burn survival horror game. You play Ell, a court stenographer from Montpelier. Your sister Nora stopped writing three weeks ago. Her last letter told you to stay away. You drove up in the first snow anyway.

This is a real 3D first-person game built with Three.js and cannon.js. Real walls, tall ceilings, 3D props, a flashlight with shadows, rigid-body physics, and six zones with puzzles and four endings.

![ASHWOOD 3D - Entrance Lobby with flashlight](docs/shots3d/torch.jpg)
![ASHWOOD 3D - Chapel](docs/shots3d/chapel.jpg)

## Play

**Online:** play in your browser at https://monstroussh4rj.github.io/ASHWOOD/

**Offline:** download or clone the repository, then open `index.html` in a modern browser. It works from `file://` with no network calls.

To run from a local server instead:

```bash
node tools/serve.js
# http://127.0.0.1:8123/
```

## Features

- Six zones with real 3D geometry and ceilings from 2.6 to 5.6 metres tall.
- First-person mouse look and pointer lock, walking, running, crouching.
- Flashlight spotlight with shadows, flickering ceiling lamps, fog per zone, ACES tone mapping.
- Normal maps on walls, floors and ceilings, so tiles, planks and stone catch the flashlight with surface depth.
- Procedural textures (tile, plaster, stone, glass, wood, dirt, stained glass) generated in code on canvas.
- 3D props: beds, tubs, boiler, pews, altar, organ, stained glass, plants, crates, shelves and more.
- Doors (plain, keycard, keypad 419), items, notes, and the three candles.
- New puzzles: put a crate on the glasshouse scale plate, turn the drain-room valves in the right order, and ring the chapel bells in the right order. Each one hides a story document.
- Physics (cannon.js): pushable crates, loose cans, bottles and books, a weight plate, and crates that block your path. Walk into a crate to push it. Hit a loose object with a weapon to knock it over.
- Story: a prologue on the title screen, story beats as you go deeper, and a casebook (`J`) that lists your task, the story so far, the documents you read and the puzzles you solved.
- Enemies (husk, choir, Warden) with a real animated character model and weapons: knife, steel pipe, revolver with aim, ammo and reload.
- Health and numbness, calm injectors, the same four endings: **A QUIET**, **B ASH**, **C WITNESS**, **D LULLABY**.
- Vendored Three.js r149, its GLTFLoader and cannon.js 0.6.2 (`vendor/`, MIT licence). No network calls.
- Enemies use a real animated character model (Mixamo "Remy"): idle, walk, run (Warden) and punch clips. Each type gets its own patient look made in code on canvas (tint, grime, stains, blood, matte cloth): the husk is green and hunched, the Choir is chalk-white and slow, the Warden is tall, dark and bloody. `W3.loadModel(url)` in `core3d.js` loads `.glb` files.
- Mixamo file in `assets/models/`: `remy.glb`, the character "Remy" with four clips in one file: `idle` (3.3 s), `walk` (1.0 s), `run` (0.7 s), `punch` (1.3 s).
- Sketchfab props in `assets/models/`: `hospital-bed.glb` replaces the box bed in the East Wing, `old-rusty-wheelchair.glb` replaces the box wheelchair in all zones. Both are CC Attribution.
- A `.glb` file needs the local server. Browsers block file reads from `file://`, so start `node tools/serve.js` for the 3D build with models. On the online site the models load from `assets/models/`.

## Controls

| Key | Action |
| --- | --- |
| `W A S D` | Move |
| Mouse | Look up, down and around |
| `Shift` | Run |
| `C` | Crouch (quiet) |
| `E` | Use, take, read, open |
| `J` | Casebook |
| Left click | Attack |
| Right click | Aim (revolver) |
| `F` | Flashlight |
| `Q` | Calm injector |
| `G` | Reload |
| `1` `2` `3` or wheel | Weapon |
| `Esc` | Pause |

Click the game view to lock the mouse.

## The Sanitarium

Six connected zones, each with its own texture set, lighting, ceiling height and props:

| Zone | What is inside |
| --- | --- |
| Entrance Lobby | The front door chains behind you. Notes, the brochure, a flashlight. |
| East Wing | Patient wards, the Warden's corridor, the first tape. |
| Greenhouse | Nightshade beds, the scale plate puzzle, the second tape. |
| Hydrotherapy | Tubs, boilers, the drain-room valves, the fuses and breaker. |
| The Choir Chapel | Three candles, three bells, a hidden stair, the third tape. |
| Sublevel 4 | Dr. Marsh's office, the files, and the little one, Wren. |

![ASHWOOD 3D - Glasshouse scale plate and crates](docs/shots3d/plate.jpg)
![ASHWOOD 3D - Drain room valves](docs/shots3d/valves.jpg)
![ASHWOOD 3D - Chapel bells](docs/shots3d/bells.jpg)
![ASHWOOD 3D - East Wing](docs/shots3d/eastwing.jpg)
![ASHWOOD 3D - Greenhouse](docs/shots3d/greenhouse.jpg)
![ASHWOOD 3D - Hydrotherapy](docs/shots3d/hydro.jpg)
![ASHWOOD 3D - Sublevel 4](docs/shots3d/sublevel.jpg)

## Project Layout

```
index.html          Page, HUD, screens, styles
js/maps.js          Zone data: walls, doors, items, notes, props, enemies, exits
vendor/             Three.js r149, GLTFLoader and cannon.js 0.6.2 (local copies)
assets/models/      .glb models (Mixamo, Sketchfab, Blender) and their licences
tools/fbx2glb.py    Headless Blender script: Mixamo .fbx to .glb
core3d.js           Helpers, materials, procedural textures, normal maps
props3d.js          Prop builders: furniture, garden, hydrotherapy
props3d-b.js        Prop builders: chapel, wall pieces, people
world3d.js          Zone builder: walls, doors, lamps, items, exits, actors, weapons
state3d.js          State, items, doors, keypad, targets, endings
extras3d.js         Story documents, new puzzles, physics, casebook, test hooks
main3d.js           Renderer, input, enemies, HUD, main loop
tools/serve.js      Local static server
tools/test3d.js     Scripted 3D flow test via headless Chrome
tools/shot3d.js     Headless 3D screenshots
tools/make-shots3d.ps1  Converts 3D screenshots to README JPEGs
docs/shots3d/       Screenshots of the game
```

## Checks

```bash
node tools/test3d.js        # 3D flow test: expects "77 passed, 0 failed" (needs the local server on port 8123)
node tools/shot3d.js        # 3D headless screenshots (needs the local server)
```

`test3d.js` covers the whole route: prompts, items, keycard door, keypad 419, fuses and breaker, candles, physics crate push, the scale plate, valves and bells puzzles, the casebook, all three tapes, and endings A, B, C and D.

## Notes

- No network calls. No analytics.
- Endings unlocked are stored in the browser (`localStorage`).
- Built for keyboard and mouse on a desktop browser.
