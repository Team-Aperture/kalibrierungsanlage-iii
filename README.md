<p align="center"><img src="docs/brand/banner.png" alt="Die Kalibrierungsanlage III – Die Übergabe" width="720"></p>

# Die Kalibrierungsanlage III — Die Übergabe

<img src="docs/brand/emblem-simple.png" alt="Team_Aperture emblem" width="96" align="right">

**Team_Aperture** — a browser-based **2.5D pixel-art adventure**, the third *Kalibrierungsanlage* game. Four chapters are playable:

- **Kapitel 0 · NULLSIGNAL**, the prologue. A short film shows why you come back: an unplugged kitchen radio, the last bus, and a facility that has been dark for months. Then you wake the lights.
- **Kapitel 1 · NACH DIR.** Someone holds the door. R-3MI and V-TGM ask you to build their next test, and four puzzles later, with two new guests, GUN1-BANDE and Z0TTL-77, you give your first hint instead of receiving one.
- **Kapitel 2 · VIER AUGEN.** B-RADF1SH has two keys that are stuck to their plate. H1 looks twice, HATZZ has already pressed the button, and together they want to show you something they hid at the very top of the building.
- **Kapitel 3 · NOCH EINE RUNDE.** A window in the closed wing has been blinking. Behind it lies an archive of games, five rooms for five generations, and its keeper N3-CR0W, archivist and part-time necromancer, who hasn't finished a single one of them.

All in-game text is German; V-TGM speaks English with German subtitles on every line.

![Wartungszelle, unpowered](docs/images/wartungszelle-dark.png)

*Everything in the image is code: a locked 28-colour palette, Bayer 8×8 dithering, baked per-pixel light, 2:1 isometric projection. No image files.*

## Play

```bash
npm install
npm run dev        # http://localhost:5173/kalibrierungsanlage-iii/
```

Production build and local preview (identical to GitHub Pages):

```bash
npm run build      # type check + static build into dist/
npm run preview    # http://localhost:4173/kalibrierungsanlage-iii/
```

No backend: the game is a static site. Progress and settings are stored in `localStorage`.

### Controls

| | Desktop | Touch |
| --- | --- | --- |
| Walk | WASD / arrow keys, or click the floor | Tap the floor (optional virtual joystick in *Einstellungen*) |
| Use / interact | Click an object, or **E** / Enter / Space | Tap an object |
| Inspect | Right click, or **Q** | Long press |
| Inventory | **I** | *Inventar* button / item strip (portrait) |
| Highlight objects | **Tab** | ◇ button |
| Pause | **Esc** | *Menü* button |
| Puzzle tiles | Click, right click = back; arrows + Enter, Shift+Enter / R = back; **H** hint, **U** undo | Tap, long press = back; on dense boards a ◀ ▲ ▼ ▶ + *Wählen* pad |

## Chapter 0 at a glance (spoilers)

0. **The opening film** — a Tuesday evening in November. The kitchen radio is unplugged and plays the six-second pattern anyway. The last bus, a driver who says the facility has been dark for months, the cooling pond and what lives in it. About two and a half minutes, can be skipped at any time and watched again from *Kapitel*.
1. **Das Erwachen** — darkness, a mechanical sound, an indicator light. Then a terminal flickers on, shows its manufacturer's Team_Aperture emblem, and reports *SYSTEMSTATUS: UNBEKANNT*. The camera reveals the room. Control arrives about 12 s after the film (shorter with *Bewegung reduzieren*).
2. **Die Wartungszelle** — terminal T-01 reports that Netz B is down, fuse F3 is missing and the conduit path is open. Shelf R-2 holds the fuse. The room also has a workbench with a logbook, scratched tally marks, a fan that turns without power, a flickering lamp, the machine *Messwerk M-3*, and transformer TR-1, which you can walk behind.
3. **Puzzle 01 — Der Energiepfad** — a 3×3 conduit matrix in distribution panel V-2 with a welded middle segment and a burnt segment that must stay dead. Three-stage hints, undo, reset, and full keyboard and touch support.
4. **Response** — the lights strike and strobe on, the machine starts, and the door lamp goes red → amber → green. The bolts retract and the bulkhead lifts while the camera pans to it.
5. **Hinter der Schleuse** — an observation walkway above a deep machine hall, with pistons, a giant fan and foreground I-beams. A dead lattice gate is opened with a hand crank from locker 3.
6. **Nullsignal** — terminal T-07 wakes on its own: an incoming signal on channel 0, source not attributable. The hall goes silent. *KAPITEL 0 ABGESCHLOSSEN · DIE KALIBRIERUNGSANLAGE III*, then *Erneut spielen* or *Hauptmenü*.

A curious playthrough (reading terminals, the logbook and the shift log, inspecting everything) is designed for roughly 12–18 minutes; this is an estimate, not a measured play test. The automated end-to-end playthrough, which knows the solution, takes under 2 minutes.

| | |
| --- | --- |
| ![Puzzle](docs/images/puzzle.png) | ![Lit room](docs/images/wartungszelle-lit.png) |
| ![Observation walkway](docs/images/schleuse.png) | ![Phone portrait](docs/images/phone-portrait.png) |
| ![The opening film: the cooling pond](docs/images/film-teich.png) | |

## Chapter 1 · NACH DIR

**How to get there:** finish Chapter 0 (its ending offers *Weiter zu Kapitel 1*), or choose **Kapitel → Kapitel 1** in the main menu once Chapter 0 is complete. Old saves from before Chapter 1 are migrated automatically and the original is kept.

Nine places behind Schleuse 0-2: a guest entrance, the huge Musterhalle with its booth and visitor button, two wings in either order (**Doppelblick**, parallax in a storage rack, and **Sperrgut**, steering a three-square desk onto a lift), a postal room where you play **Die letzte Reihe** in two rounds against both possible replies, and the Regie, where you build **Dein erster Versuch** for the two hosts, give them a hint and watch them play it. Lacknische 77 holds an optional fifth puzzle and a photograph.

Every puzzle opens with one sentence saying the goal, numbered steps and a status line that explains what is right or wrong at the moment; three help stages are always available. An *Als Nächstes* line under the status bar names the next step (it can be switched off in the settings). The four hosts and helpers have new scenes at every stage of the story and answer questions if you ask them.

| | |
| --- | --- |
| ![Reunion with German subtitles](docs/images/k1/reunion.png) | ![The hall after the shutter opens](docs/images/k1/hall-light.png) |
| ![Doppelblick](docs/images/k1/doppelblick.png) | ![Die letzte Reihe](docs/images/k1/letzte-reihe.png) |
| ![HINWEIS GEBEN](docs/images/k1/hinweis-geben.png) | ![The photo](docs/images/k1/photo.png) |

**Length:** nobody has timed a real visit yet. The automated playthroughs, which know every solution and skip every line instantly, take about 3.5 minutes (west wing first) and 4.6 minutes (east wing first, with the photo). The main path shows about 1,870 words of dialogue, roughly 9–12 minutes of reading on top of that; the optional conversations come on top. The full walkthrough, the comparison with earlier puzzles, the list of changes from the brief and the test record are in **[docs/KAPITEL1.md](docs/KAPITEL1.md)** (spoilers).

## Chapter 2 · VIER AUGEN

**How to get there:** finish Chapter 1 (its ending offers *Weiter zu Kapitel 2*), or choose **Kapitel → Kapitel 2** in the main menu. Saves that already have Chapter 1 completed unlock it straight away.

Everything is open now. So what does a key do? H1-HATZZ walked through every door of KA-II before anybody else was allowed in, and every mistake you never tripped over there is one they tripped over first. From B-RADF1SH's workshop in the basement you ride up through the house in a paternoster that never stops: a test track, a lost-property office, a hall with real windows, and finally the roof.

Six new puzzles and an optional seventh, none of which appears anywhere else in the series: **Die Ruheplatte**, **Im Gleichschritt**, **Schließfächer**, **Der Leuchter**, **Vier-Augen-Schloss**, **Lastenbühne** and **Der Abdruck**. Each starts with a practice round. Two of the places can be visited in either order, and seven things in the building are not quite right; finding them is what H1-HATZZ used to do for a living.

| | |
| --- | --- |
| ![B-RADF1SH's workshop with H1-HATZZ](docs/images/k2/werkstatt.png) | ![The paternoster below the basement](docs/images/k2/umlauf.png) |
| ![Im Gleichschritt](docs/images/k2/gleichschritt.png) | ![The lost-property office](docs/images/k2/fundbuero.png) |
| ![The Lichthof by moonlight](docs/images/k2/lichthof.png) | ![Der Leuchter](docs/images/k2/leuchter.png) |

The story notes, all solutions, the comparison with earlier puzzles and the test record are in **[docs/KAPITEL2.md](docs/KAPITEL2.md)** (German, full of spoilers).

## Chapter 3 · NOCH EINE RUNDE

**How to get there:** finish Chapter 2 (its ending offers *Weiter zu Kapitel 3*), or choose **Kapitel → Kapitel 3** in the main menu. Saves that already have Chapter 2 completed unlock it straight away.

Is a game allowed to end? Since the power cut every game in the archive hangs exactly where somebody last stopped playing. N3-CR0W keeps them all, reads a page of stoic calm every morning, and has one machine under a red cloth that he switched off himself, years ago. The rooms celebrate kinds of games, not particular ones; every game in there, with its name, art and sound, was made up for this chapter:

- a **handheld** in four shades of green, where whatever you can't see at this contrast doesn't exist;
- a ridiculously dramatic **crypt** in which you play the necromancer and help everybody back up;
- an **arcade** whose hero only ever walks straight ahead;
- a **point-and-click** play with nine verbs, each good for one use;
- a room of **four-second games** (without a clock) whose house rules pile up and never leave again;
- the machine under the cloth, **ZU ZWEIT**, for two players;
- and, only for those who ask, **DUNKELPROTOKOLL**, a game for the break room that turned out scary by accident. No jump scares, you can't lose, and saying no is a perfectly good answer.

Seven new puzzles and the optional eighth, none of which appears anywhere else in the series. Two pairs of rooms can be visited in either order, and seven painted eggs are hidden.

| | |
| --- | --- |
| ![The archive hall](docs/images/k3/archiv.png) | ![The outside door, shut for years](docs/images/k3/aussentuer.png) |
| ![The handheld room in four greens](docs/images/k3/tasche.png) | ![The crypt](docs/images/k3/gruft.png) |
| ![The arcade](docs/images/k3/spielhalle.png) | ![ZU ZWEIT](docs/images/k3/zuzweit.png) |

The story notes, all solutions, the comparison with earlier puzzles and the test record are in **[docs/KAPITEL3.md](docs/KAPITEL3.md)** (German, full of spoilers).

## Branding

The Team_Aperture emblem (a small red robot and a taller green robot high-fiving inside a red/green ring) and the KA-III banner are pixel art generated from the same 28-colour palette as the game. There is a reusable logo system with four emblem sizes (full, simple, screen, badge), subtle light animation and a CRT boot reveal. The marks appear on:

- the boot screen, title screen, menus, HUD, favicon and ending;
- in the world, on terminals T-01 and T-07, a painted mural in the machine hall, and crate stickers.

Details: **[docs/BRANDING.md](docs/BRANDING.md)**.

| | |
| --- | --- |
| ![Title screen](docs/images/title.png) | ![Boot screen](docs/images/boot.png) |
| ![T-01 with the emblem](docs/images/inworld-t01.png) | ![Hall mural](docs/images/inworld-hall-zoom.png) |

## Tests

```bash
npm test           # unit tests (Vitest): projection, depth sort, collision, A*, puzzle state space, saves, room reachability
npm run test:e2e   # browser tests (Playwright) against the production build
```

The end-to-end suite builds the site, serves it with `vite preview` and plays it in Chromium on four profiles: desktop 1280×720, laptop 1366×768, Pixel 7 portrait and Pixel 7 landscape. It covers:

- **Full playthroughs** with mouse + keyboard and with touch only.
- **Movement**: all directions, walls, rapid retargeting, unreachable targets.
- **Inspection and the inventory**, including "Benutzen mit …".
- **The puzzle**: short circuit, undo, reset, welded tile, keyboard control and hints.
- **Saving and reloading** mid-puzzle, after the door opens and after the room change.
- **Ending and replay**.
- **Systems**: pause, settings persistence, corrupt and incompatible saves, live resizing and orientation, reduced motion, the Canvas renderer fallback, and that the open window always gets the keys, even on a slow machine or after a click beside it.
- **Layout checks**: no page scrolling, integer pixel scaling, touch targets at least 44 CSS px.
- **Chapter 3**: the whole chapter in both orders with real moves on every board, everything optional, reloads in the middle of scenes, boards and the evening, and every board by touch in portrait and landscape.
- **Chapter 2**: the whole chapter in both orders with real moves on every board, all optional finds, reloads in the middle of a board and in the middle of the big scenes, a two-chapter save from the released version, and every board by touch in portrait and landscape.
- **Chapter 1**: both wing orders with real clicks (from an old v1 save through chapter select), the Rücksteg shortcut, a run that skips the optional workshop, the photo taken early, an early look into the Regie, a mid-prologue v1 save, repeated Schleuse 0-1 / 0-2 round trips, reloads during the hint call, the live draw and the final call, quitting to the main menu mid-scene, and every chapter-1 puzzle panel by touch in portrait and landscape.

The unit tests also re-check every reference number from the chapter-1 brief (puzzle state spaces, unique solutions, shortest routes, the 36 hint cases), prove uniqueness and shortest solutions of the chapter-2 boards by independent enumeration, and walk all 14 story steps of chapter 2 to make sure every usable object can be reached and every conversation has more than one line.

Run `npx playwright install chromium` once before the first run. If a Chromium is already installed, set `PW_CHROMIUM_PATH` to its binary instead; the helper scripts in `scripts/` use it too.

## Performance

Measured in a headless Chromium on a cloud machine with four cores and no graphics card (software GL, SwiftShader):

| | Start to title screen | First visit to a room | Game logic per frame |
| --- | --- | --- | --- |
| Desktop 1280×720 | ≈ 1.8 s | 0.3–0.9 s | ≈ 0.03 ms |
| Pixel 7 emulation, CPU throttled 4× | 2.8–4.0 s | 0.6–3.1 s | < 0.1 ms |

A room paints its textures on the first visit. The table shows the five rooms of chapter 2 entered cold, as from the chapter list. During play, the neighbouring rooms are painted ahead of time.

With software compositing, the full-screen CRT overlay costs about a third of the frame rate. So the game watches the first seconds of play and switches to **Leistungsmodus** (no CRT overlay, fewer particles) if it drops below 40 fps. The setting can be changed in *Einstellungen*. With GPU compositing the overlay should be cheap, but this has not been measured on physical devices.

## Deployment (GitHub Pages)

`vite.config.ts` uses the base path `/kalibrierungsanlage-iii/` in every mode, and all asset URLs are relative to it.

1. Push to `main`.
2. In the repository settings, go to **Pages → Build and deployment → Source** and choose **GitHub Actions**.
3. `.github/workflows/deploy.yml` runs the type check, unit tests and build, then publishes `dist/`.

The site is served at `https://<owner>.github.io/kalibrierungsanlage-iii/`. Any other static host works too: upload `dist/` into a folder called `kalibrierungsanlage-iii`.

## Project structure

```
src/core      pure engine math (projection, depth sort, collision, nav grid)
src/art       procedural pixel-art pipeline (G-buffer, baked lighting, Bayer dithering, overlays, player sprite)
src/art/brand Team_Aperture emblem + KA-III banner (logo system, animation, decals, monitor rasters)
src/content   layouts, item texts, hint texts
src/game      app, scenes, rooms (verbs + German texts + scripts), player, puzzle logic, input
src/state     save data, validation/normalisation, settings
src/film      the short pixel-art films (opening, lift rides, sunrise, the closed wing, credits) and their player
src/ui        HTML/CSS interface (HUD, dialogue, menus, inventory, terminal, puzzle panels)
src/audio     synthesized WebAudio sound
scripts       helper scripts: pictures for the docs, timing, logo export
tests/unit    Vitest
tests/e2e     Playwright
docs          architecture notes, chapter notes (KAPITEL1.md, KAPITEL2.md, KAPITEL3.md) and screenshots
```

See **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** for the rendering decisions, the systems, and a step-by-step guide to adding rooms and chapters.

## Credits and licences

- Code, art and sound are generated in this repository by Team_Aperture.
- The Team_Aperture emblem and the KA-III logo are Team_Aperture's own marks, redrawn here as pixel art. They are not Portal / Aperture Science branding.
- Fonts: Share Tech Mono, Space Mono and VT323 (SIL Open Font License), bundled via Fontsource.
- Engine: Phaser 3 (MIT).
