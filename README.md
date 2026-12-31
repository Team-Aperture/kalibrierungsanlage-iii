<p align="center"><img src="docs/brand/banner.png" alt="Die Kalibrierungsanlage III – Die Übergabe" width="720"></p>

# Die Kalibrierungsanlage III — Die Übergabe

<img src="docs/brand/emblem-simple.png" alt="Team_Aperture emblem" width="96" align="right">

**Team_Aperture** — a browser-based **2.5D pixel-art adventure**, the third *Kalibrierungsanlage* game. Five chapters are playable:

- **Kapitel 0 · NULLSIGNAL**, the prologue. A short film shows why you come back: an unplugged kitchen radio, the last bus, and a facility that has been dark for months. Then a screen on the wall explains that you can't come in, because you never signed out after KA-II and are therefore still there.
- **Kapitel 1 · NACH DIR.** Someone holds the door. R-3MI and V-TGM ask you to build their next test, and four puzzles later, with two new guests, GUN1-BANDE and Z0TTL-77, you give your first hint instead of receiving one.
- **Kapitel 2 · VIER AUGEN.** B-RADF1SH has two keys that are stuck to their plate. H1 looks twice, HATZZ has already pressed the button, and together they want to show you something they hid at the very top of the building.
- **Kapitel 3 · NOCH EINE RUNDE.** A window in the closed wing has been blinking. Behind it lies an archive of games, five rooms for five generations, and its keeper N3-CR0W, archivist and part-time necromancer, who hasn't finished a single one of them.
- **Kapitel 4 · BITTE WENDEN.** Tomorrow the facility opens for visitors, so everybody has painted a grand foyer overnight: columns, a fireplace, a lion, all of it plywood. Then an inspector announces himself, and SDBH-R always looks at the back first.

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
| Further verbs | **1** to **9**, as shown on the buttons | Tap the button |
| Inventory | **I** | *Inventar* button / item strip (portrait) |
| Highlight objects | **Tab** | ◇ button |
| Pause | **Esc** | *Menü* button |
| Puzzle tiles | Click, right click = back; arrows + Enter, Shift+Enter / R = back; **H** hint, **U** undo | Tap, long press = back; on dense boards a ◀ ▲ ▼ ▶ + *Wählen* pad |
| Papers and terminals | **E** / Enter / Space: show everything, scroll on, close at the end; Esc closes | Tap: show everything; swipe; *Schließen* |

## Chapter 0 · NULLSIGNAL

**How to get there:** *Neues Spiel*. To play it again later without losing anything else, choose **Kapitel → Kapitel 0 → Von vorn**.

You are completely alone in this one. At the end of KA-II you left, but you never signed off, so for the last 151 days the building has counted you as present, taking part in a test in which you do nothing at all. Whoever is present can't come in, and test subjects don't get any information either. So first you have to leave properly: a form, three stamps and a signature. Nobody else is ever in the room, but the doors, lamps, shelves and coffee machine all have something to report about you, on 112 complaint forms.

Three puzzles, one in each room, and none of them appears anywhere else in the series: **Erst mal Kaffee**, **Bitte nicht knicken** and **Nie zwei, nie keiner**. Each starts with a practice round. Three of the complaints were meant seriously; settling them is optional and needs no puzzle. The chapter opens with a film (about two and a half minutes, can be skipped, and watched again from *Kapitel*) and has a second one near the end.

| | |
| --- | --- |
| ![The break room with its 112 complaints](docs/images/k0/pausenraum.png) | ![A complaint that turns into praise when it is folded](docs/images/k0/knick.png) |
| ![The gallery above the machine hall](docs/images/schleuse.png) | ![The arm that gives the stamps misses the form](docs/images/k0/stempel.png) |
| ![Camera 9 at the bus stop](docs/images/k0/kamera9.png) | ![The opening film: the cooling pond](docs/images/film-teich.png) |

The story notes, all solutions, the comparison with earlier puzzles and the test record are in **[docs/KAPITEL0.md](docs/KAPITEL0.md)** (German, full of spoilers).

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
- and, only for those who ask, **DUNKELPROTOKOLL**, a game for the break room that turned out scary by accident. It says beforehand what it does: whoever is caught without the complete form gets one short fright and starts again at the door. Saying no is a perfectly good answer.

Nobody stays at home: R-3MI, V-TGM, GUN1-BANDE and Z0TTL-77 all turn up, each with scenes of their own, and a few guests from KA-II are heard of again.

Seven new puzzles and the optional eighth, none of which appears anywhere else in the series. Two pairs of rooms can be visited in either order, and seven painted eggs are hidden.

| | |
| --- | --- |
| ![The archive hall](docs/images/k3/archiv.png) | ![The outside door, shut for years](docs/images/k3/aussentuer.png) |
| ![The handheld room in four greens](docs/images/k3/tasche.png) | ![The crypt](docs/images/k3/gruft.png) |
| ![The arcade](docs/images/k3/spielhalle.png) | ![ZU ZWEIT](docs/images/k3/zuzweit.png) |

The story notes, all solutions, the comparison with earlier puzzles and the test record are in **[docs/KAPITEL3.md](docs/KAPITEL3.md)** (German, full of spoilers).

## Chapter 4 · BITTE WENDEN

**How to get there:** finish Chapter 3 (its ending offers *Weiter zu Kapitel 4*), or choose **Kapitel → Kapitel 4** in the main menu. Saves that already have Chapter 3 completed unlock it straight away.

Is it still beautiful once you know how it's made? Everybody has hidden whatever they are ashamed of behind the scenery, and SDBH-R, the external inspector, came in through the back and has already seen it all. His face is a split-flap display with six places that shows what he really thinks. In his bag is an old photo of chamber 04 from KA-I, taken from behind. The front of that chamber is still standing next to the foyer; behind its wall there has been nothing since the shutdown, and by tonight everything has to be set up there again exactly as in the picture. The opening film recaps the night before, H1 counts the job through once, and Z0TTL-77 hands you a map with a list of what the photo still asks for. You work your way through

- a painted **foyer** and, on the other side of a painted door, **the same wall from behind**: walking through turns the whole picture over like a card;
- a **store for signs** that went wrong;
- a corner of **KA-II** that is still standing where it always stood;
- **chamber 04** from KA-I as a stage set, so big that you walk across the page, and the stage behind it where somebody has to make the beam;
- a **darkroom** in nothing but red.

Seven new puzzles and an optional eighth, none of which appears anywhere else in the series. Two pairs of places can be visited in either order, and nine things have a back worth looking at.

| | |
| --- | --- |
| ![The foyer at noon](docs/images/k4/foyer.png) | ![The same wall from behind](docs/images/k4/rueckgang.png) |
| ![Chamber 04 from the front](docs/images/k4/kammer.png) | ![The stage behind it](docs/images/k4/buehne.png) |
| ![The old photo](docs/images/k4/foto.png) | ![The darkroom](docs/images/k4/dunkelkammer.png) |

The story notes, all solutions, the comparison with earlier puzzles and the test record are in **[docs/KAPITEL4.md](docs/KAPITEL4.md)** (German, full of spoilers).

## Branding

The Team_Aperture emblem (a small red robot and a taller green robot high-fiving inside a red/green ring) and the KA-III banner are pixel art generated from the same 28-colour palette as the game. There is a reusable logo system with four emblem sizes (full, simple, screen, badge), subtle light animation and a CRT boot reveal. The marks appear on:

- the boot screen, title screen, menus, HUD, favicon and ending;
- in the world, on the screen in the first room and on terminal T-07, a painted mural in the machine hall, and crate stickers.

Details: **[docs/BRANDING.md](docs/BRANDING.md)**.

| | |
| --- | --- |
| ![Title screen](docs/images/title.png) | ![Boot screen](docs/images/boot.png) |
| ![The first screen with the emblem](docs/images/inworld-screen.png) | ![Hall mural](docs/images/inworld-hall-zoom.png) |

## Tests

```bash
npm test           # unit tests (Vitest): projection, depth sort, collision, A*, puzzle state space, saves, room reachability
npm run test:e2e   # browser tests (Playwright) against the production build
```

The end-to-end suite builds the site, serves it with `vite preview` and plays it in Chromium on four profiles: desktop 1280×720, laptop 1366×768, Pixel 7 portrait and Pixel 7 landscape. It covers:

- **Full playthroughs** with mouse + keyboard and with touch only.
- **Movement**: all directions, walls, rapid retargeting, unreachable targets.
- **Inspection and the inventory**, including "Benutzen mit …".
- **Saving and reloading** mid-puzzle, after the door opens and after the room change.
- **Ending and replay**.
- **Systems**: pause, settings persistence, corrupt and incompatible saves, live resizing and orientation, reduced motion, the Canvas renderer fallback, and that the open window always gets the keys, even on a slow machine or after a click beside it.
- **Layout checks**: no page scrolling, integer pixel scaling, touch targets at least 44 CSS px.
- **Chapter 0**: all three stamps with mouse and keyboard and with touch only, all real complaints, a save from the first released version, reloads in the middle of two boards and between the file, the signature and the signal, and every board by touch in portrait and landscape.
- **Chapter 4**: the whole chapter in both orders with real moves on every board (shadows are dragged, not set), everything optional, reloads in the middle of the big scenes and after one move on each of the eight boards, and every board by touch in portrait and landscape.
- **Chapter 3**: the whole chapter in both orders with real moves on every board, everything optional, reloads in the middle of scenes, boards and the evening, and every board by touch in portrait and landscape.
- **Chapter 2**: the whole chapter in both orders with real moves on every board, all optional finds, reloads in the middle of a board and in the middle of the big scenes, a two-chapter save from the released version, and every board by touch in portrait and landscape.
- **Chapter 1**: both wing orders with real clicks (from an old v1 save through chapter select), the Rücksteg shortcut, a run that skips the optional workshop, the photo taken early, an early look into the Regie, a mid-prologue v1 save, repeated Schleuse 0-1 / 0-2 round trips, reloads during the hint call, the live draw and the final call, quitting to the main menu mid-scene, and every chapter-1 puzzle panel by touch in portrait and landscape.

The unit tests also re-check every reference number from the chapter-1 brief (puzzle state spaces, unique solutions, shortest routes, the 36 hint cases), prove by independent enumeration that the boards of chapters 2 to 4 can be solved and, where only one answer is meant, that there is only one, and walk every story step of chapters 2 to 4 to make sure every usable object can be reached and every conversation has more than one line.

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
docs          architecture notes, chapter notes (KAPITEL0.md to KAPITEL4.md) and screenshots
```

See **[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)** for the rendering decisions, the systems, and a step-by-step guide to adding rooms and chapters.

## Credits and licences

- Code, art and sound are generated in this repository by Team_Aperture.
- The Team_Aperture emblem and the KA-III logo are Team_Aperture's own marks, redrawn here as pixel art. They are not Portal / Aperture Science branding.
- Fonts: Share Tech Mono, Space Mono and VT323 (SIL Open Font License), bundled via Fontsource.
- Engine: Phaser 3 (MIT).
