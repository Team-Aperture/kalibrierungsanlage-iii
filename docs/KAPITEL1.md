# Kapitel 1 · NACH DIR — developer notes

**Spoilers and solutions throughout.** This file is for the team: where to start, what was built, a full walkthrough, how each puzzle compares with the earlier games, what changed from the brief, what was tested and what is still open. Nothing in here is shown in the game.

## Where to start

| You have | Do this |
| --- | --- |
| An old save from Kapitel 0 (finished) | Main menu → **Kapitel** → **Kapitel 1**. The old `ka3.save.v1` is migrated into slot 0 and left untouched. |
| A Kapitel-0 save in progress | **Fortsetzen** continues Kapitel 0 where it was. Its ending offers **Weiter zu Kapitel 1**. |
| No save | **Neues Spiel** starts with Kapitel 0, which has its own notes in [KAPITEL0.md](KAPITEL0.md). |
| A developer build | `npm run dev`, open `/?e2e=1`, then in the console: `__ka3.debugK1('musterhalle', { flags: { 'k1.intro': true, 'k1.door.opened': true, 'k1.reunion': true, 'k1.offer': true } })`. Any room and any story state can be seeded the same way (see `seedRegieBeforeHint` in `tests/e2e/k1.desktop.spec.ts`). |

*Kapitel* only appears once Kapitel 0 is complete. *Neues Spiel* asks before it overwrites anything; *Kapitel* restarts or resumes a single chapter.

## The places

```
Schleuse 0-2 ── Vorraum ── MUSTERHALLE (hub) ──┬── Schrägmagazin ── Rücksteg ─┐
 (from ch. 0)    title,     hosts, visitor     │      (west wing)    (latch)   │
                 Z0TTL-77   button, booth      ├── Rücksteg ◄──── shortcut ────┘
                            window             ├── Rangierboden (east wing, lift)
                                               ├── Lacknische 77 (optional photo stand)
                                               └── Hauspost ── Regie (booth, upstairs)
```

Nine walkable places: Schleuse 0-2 (reused from Kapitel 0 with a new opening), Vorraum, Musterhalle, Schrägmagazin, Rücksteg, Rangierboden, Lacknische 77, Hauspost and Regie. The Rücksteg latch opens only from the Rücksteg side; afterwards it is a two-way door to the hall. Lacknische 77 and the Hauspost are open from the start. The Regie opens once both wings are done and the team has met in the Hauspost; before the birds arrive it is an empty booth to look around in.

## Walkthrough

### Opening and reunion

1. Kapitel 1 starts on the Kapitel-0 catwalk. T-07 still shows the stored six-second signal. Behind the wired glass a flipper reaches for the switch: „Hältst du mal kurz?“ – „Mach ich doch.“ – „Die Tür.“ – „Nach dir.“ Control returns at once.
2. **Vorraum**: the chapter title is on the wall as you walk through the light. Z0TTL-77 is halfway up a crate, capping a marker next to a wet smile, and tells you (if you ask) that R-3MI has been rehearsing a speech since this morning.
3. **Musterhalle, the reunion**: R-3MI and V-TGM are already there, warming up by the radiator next to the entrance, where their two cups stand. They have not noticed you, so you overhear the rehearsal until V-TGM says “Turn around.” Then choose a reply:
   - „… Hiii.“ — R-3MI waves. At the end of the chapter the twice-folded note lies on the visitor button.
   - „Bleibt die Tür offen?“ — R-3MI walks to the Vorraum door, puts a wedge under it and comes back. The wedge is still there later (door description).
   - „Was habt ihr mir damals verschwiegen?“ — a direct answer now, and a thank-you later when you ask R-3MI about the keys.
4. **What happened in KA-II, in plain words**: their authorisation was gone and yours was not, so they called you; they told you what you were repairing but not that the facility would then be theirs; that was not fair, and R-3MI is sorry. A pause. You can answer three ways (thank them, say you do not know yet whether you trust them, ask why now). Nobody asks to be forgiven; „Ich weiß noch nicht, ob ich euch vertraue“ comes back once, gently, after the shift.
5. **The offer**: they want to reopen the test chambers and go in first. You sit in the booth, build the test and give the hints. Then GUN1-BANDE and Z0TTL-77 come in and explain the two missing things: the window (west) and the desk (east). Both wings are open from here.
6. Optional: the visitor button. A distant *ding* from the east, a brass flag rises behind the round window, a spring resets it. If you never press it, one of the Gunibande heads tries it in passing.

### West wing · Doppelblick (Schrägmagazin, Rücksteg)

- Inspect the rack: a front mounting shoe is missing (bay 2, front row).
- Optional but useful: go into the **Rücksteg**, inspect the welded cable guide behind bay 5 (third row) and have it marked with chalk: Z0TTL-77 does it if there, otherwise you take the chalk from the crate by the door and draw the cross yourself. Open the latch: it becomes a shortcut to the hall.
- Use the eyepiece. Two rehearsals come first (or skip them): one hook where a beam from the left crosses one from the right, then two hooks with a missing holder that rules out one of two answers. Then place four handles and pull.
- **Solution**: bay 1 row 2, bay 3 row 1, bay 4 row 3, bay 4 row 4 (`(1,1) (3,0) (4,2) (4,3)` in the brief's notation). Handles only fit where two beams cross; both rings and notches count along as you place them. A wrong set says which hook is missing or blocked; handles stay where they are.
- The slats rise one after another and a band of warm light crosses the hall. If the desk was already delivered, its bell catches the light.

### East wing · Sperrgut (Rangierboden)

- Z0TTL-77 has marked both ends of the desk: a full heart at the front, an outline heart („das frische“) at the back.
- Use the console. Six keys: two pushes, and two turns around each heart. A green outline on the lift shows where the desk has to end up. A move that does not fit marks the area that would have to be free and says what is in the way.
- **Solution** (one of four shortest, 11 moves): east, clockwise about the full heart, clockwise about the outline heart, east ×3, clockwise about the outline heart, north, counterclockwise about the full heart, east ×2. Docked means the full heart is on the right. Swapped ends do not count.
- The desk rides the lift up. Optional: inspect the back of the lift afterwards for the FRIGO slip, and again for ANNAHME VERWEIGERT.

### Hauspost · Die letzte Reihe

- After both wings a ceiling speaker calls everyone to the Hauspost. Six mail penguins arrive on the rail: bell, cup, feather, bell, feather, cup.
- You and GUN1-BANDE alternate taking a bird from either end, you first. Each of the two baskets must end up with one bell, one cup and one feather. You play two rounds with the same first bird: in round 1 the left head answers, in round 2 the right one.
- **Solution**: take the **left** bell first. Round 1: they take the left cup, you take the right cup. Round 2: they take the right cup, you take the left cup. The rest of each round plays itself. Starting on the right cannot work in both rounds („Anderer erster Vogel“ puts everything back).
- The baskets are stacked and the birds ride the rail up to the Regie in the original order.

### Regie · Dein erster Versuch and the hint

1. The desk: Z0TTL-77's sample gag (two birds that both match the clue wave at the same time).
2. **Test bauen**: put a headpiece on each bird. Two caps, two funnels, two propellers; each bird's socket refuses one kind (caps on birds 1–2, funnels on 3–4 and propellers on 5–6 do not fit).
3. The birds stand in three boxes by belly, and under each one you see which headpieces fit. **Probelauf** draws every bird in front of you and marks each box. If two birds in a box look alike, it stops there and says why the hosts could only guess. Fair builds (head per bird, 1 = cap, 2 = funnel, 3 = propeller): `223311`, `231321`, `233112`, `233121`, `323121`, `331122`. A nice wrong one to try: `231312`.
4. Pick a nameplate (*Doppelt gesehen*, *Sechs auf einen Streich*, *Nach dir*; *Amtlich unrund* after the photo).
5. **Probe starten**: the hosts practise calling the desk. The paper label on the button reads BITTE NICHT SO FEST. The bell, the paper strip with the familiar signature, **HINWEIS ANGEFORDERT**.
6. **HINWEIS GEBEN** at the document camera: the wanted bird stands in the middle. Put the *other* bird with its headgear on R-3MI's place and the *other* bird with its belly on V-TGM's place; a small check list on each place shows what matches. The wanted bird itself gets a privacy blind from Z0TTL-77. Send it: the hosts reason out loud and find the bird.
7. **Live-Test starten**: a new target. Each host calls out what they see, both name their two candidates, and only then do they agree. The bird walks the nameplate to the desk; the Gunibande heads lean together.
8. „Geh ruhig runter. Ich glaube, R-3MI möchte dir etwas sagen.“ In the hall, R-3MI comes over: „Weißt du, was ich gut fand? … Dass du mir nicht einfach den richtigen gezeigt hast.“ Both hosts then sit down by the bench. (If you skip the walk, the same line plays through the glass before the call.)
9. **Schicht abschließen**: the floor is empty. *Ding.* FERNLEITUNG. B-RADF1SH finishes the sentence from KA-II and asks for help: two keys have been stuck to their plate since the summer, and the clamp only opens for four eyes. The two of them can be heard squabbling in the background. The ending shows the record of the first **given** hint and offers *Weiter zu Kapitel 2* (the lift behind the Regie, see [KAPITEL2.md](KAPITEL2.md)). *Weiter umsehen* returns you to the chapter.

### Optional

- **Lacknische 77 · Würfel**: the camera wants the smile in front and a heart on top. A picture beside the stand shows the pose. Three moves on the arrows around the cube: down, right, down. Press the shutter for the photo of everyone together. The photo is then clipped to the desk; taken before the desk is delivered, it waits in a clip on the lift.
- Graffiti trail: the smile in the Vorraum, a half-finished heart in the hall during the second wing, two cubes nudged together later, and finally a tiny heart on the operator's side of the desk.
- The flag behind the round window gets a thank-you note if anyone pressed the button.

## The puzzles and their closest relatives

Checked against KA-II's `DIFFICULTY.md` and `chapter9/chapter9.js` (anlage-ii `43d0a69`), KA-I's chamber list in `kalibrierungsanlage/index.html` (`44c397a`) and the brief's own list of the earlier repertoire. This is not a complete historical check of every branch.

| Puzzle | Player action | What to figure out | World response | Closest earlier puzzle | Why it is not the same deduction |
| --- | --- | --- | --- | --- | --- |
| **Doppelblick** | Place four handles in a 6×4 rack, pull | Which depth explains both silhouettes, using two physical exclusions | Shutter slats rise; light crosses the hub | KA-II Ch3 stage 3 (two complementary passes, each leaves two options) and KA-I Kammer 02 *Raumspalt* (spatial placement) | Reconstructing depth from two angled projections (parallax), with evidence found by walking behind the rack |
| **Sperrgut** | Drive a 3-cell desk with two partners | Which end stays put and what the other end sweeps | Desk rolls into the lift; bell rings behind the shutter | KA-I Kammer 03 *Trägheitsprüfung* (moving a body on a grid) | Rigid body with a pivot sweep frame, no momentum or sliding |
| **Die letzte Reihe** | Alternate taking birds from either end; play two rounds with the same first bird | A strategy that works against **every** reply | Baskets are packed; birds ride the rail in order | None found. Nearest in spirit: KA-II Ch2 *Frostmuster* (a partition that must work) | An adversarial game with a proof against both replies; no earlier puzzle has an opponent |
| **Dein erster Versuch** | Put headgear on six birds, test fairness | A design in which two partial views always identify exactly one bird | The hosts really play the test you built | KA-II Ch3 stage 3 and Ch1 P2 *dual-signal* (reading two partial views) | Roles reversed: the player designs the partial views for someone else, for every possible draw |
| **Hinweis geben** | Choose two decoys for the camera | What each single clue misses, without giving the answer | The hosts reason out loud and find the bird | KA-II's three-step hint ladders (receiving hints) | The player writes the hint; a deliberately wrong example is the right move |
| **Würfel** (optional) | Tip and turn a decorated cube | Which orientation shows smile front and heart top | The photo with everyone in it | KA-I Kammer 03 (a cube on a grid) | Orientation in 3D with all six faces attached, no sliding or maze |

Doppelblick and *Dein erster Versuch* share the idea "two partial candidate sets intersect in exactly one". That is deliberate: the west wing teaches it as a solver, and the bench turns it around so the player builds it for someone else.

## Second pass after the first play-through

Remi played the chapter and asked for clearer puzzles, characters who talk more than one line, and a reunion that reads well. What changed:

- **Every puzzle board was redrawn around the same four things**: one plain sentence saying the goal, numbered steps, a status line that says what is right or wrong *now* and why, and a picture legend where a symbol needs one. Boards are larger, ticks and crosses back up every colour, and buttons that cannot be used yet look like it. The rules and solutions are the same as before; the help steps were rewritten to match.
  - *Doppelblick* draws the two sight lines through the rack and has two rehearsals instead of one probe.
  - *Sperrgut* shows a green ghost of the finished position on the lift and has pictogram keys.
  - *Die letzte Reihe* is played as two rounds with animated birds instead of being proven on two trays.
  - *Dein erster Versuch* sorts the birds by belly, shows what fits, and plays the rehearsal bird by bird.
  - *Hinweis geben* compares each example with the wanted bird live.
  - *Würfel* shows the wanted picture and moves the cube the way the arrows point.
  - *Der Energiepfad* (Kapitel 0) got the same goal, steps and legend. (It has since been replaced, see [KAPITEL0.md](KAPITEL0.md).)
- **A goal line** under the status bar and in the pause menu says what to do next and where (`src/game/goal.ts`). It never names a solution and can be switched off in the settings.
- **Conversations** (`src/content/k1/talks.ts`): everyone has at least one real scene per story stage, short repeats afterwards, and questions you can ask. Nobody's line is needed to finish the chapter. A unit test keeps every scene at three lines or more and every V-TGM line subtitled.
- **The reunion** was restaged and rewritten (see the walkthrough), and the hall is lighter, with a warm lamp over the meeting place.

## What changed from the brief, and why

- **The reunion says more than the brief's version.** The three replies, their consequences and the offer are the brief's, but much of the wording is new: the hosts now also say why they called you in KA-II and that leaving it out was wrong. R-3MI apologises; the player is never asked to forgive.
- **A Vorraum between Schleuse 0-2 and the hall.** The Kapitel-0 catwalk geometry has no room for the title wall and Z0TTL-77's crate. A separate small space keeps the match cut through the same door and keeps collision flat.
- **The quiet line is said face to face.** The brief places R-3MI's line after the live test, then asks for a moment downstairs on R-3MI's spot. Here the Regie sends you down („Geh ruhig runter.“), R-3MI walks over and says it in the hall, and both hosts then sit down so the spot by the button is free. Players who skip the walk hear the line from the Regie before the call, so nobody misses it.
- **Doppelblick and Sperrgut use panels over the live world.** The brief allows an enlarged view and a handling mode. Sperrgut docks the panel at the bottom so the real desk moves and previews in the room above it.
- **Handcrafted layouts only.** The brief's "optional tested variants on replay" were not built; every reference number is pinned by unit tests instead. Variants would each need their own uniqueness proof and hint texts.
- **The hosts sit by the bench after the chapter.** This was added so the ending has somewhere to go back to, and the talk with them changes to a short closing exchange.
- **Pausing works in the middle of a conversation.** Kapitel 0 ignored Escape while a line was open. The brief asks for quitting mid-turn and returning through the menu, so the pause menu now opens over dialogue, and dialogue keys are ignored while it is open.

## What was actually tested

Automated, in this container's headless Chromium (software rendering). The first version and the second pass have both been played by a person, the second one on a phone. The new closing call has only been played by the tests.

- **Unit tests (Vitest)**: every reference number in the brief — 4 → 2 → 1 Doppelblick layouts, 66 desk states with four shortest 11-move routes and the witness, the Reihe proof against every reply (and the counterexample for a right-hand start), 90 → 10 → 6 fair builds and the bad sample, all 36 hint cases with exactly one decoy pair, 24 cube orientations with one goal pose and a three-move solution. Plus the goal line and the conversations at every story stage, save migration (v1 → v2, legacy kept), validation of every chapter-1 field, and room reachability (every exit approach reachable, every arrival outside the target room's exits).
- **End-to-end (Playwright, production build)**:
  - *West first*: an old completed v1 save, chapter select, the Rücksteg shortcut, the workshop skipped, the full Regie with an unfair build first, plate *Nach dir*, the quiet line from the Regie, the call and the ending.
  - *East first*: the photo taken early (it waits on the lift), the FRIGO slip, a reload in the middle of the chapter, the west wing without the rear evidence, an early Regie visit before the birds, plate *Amtlich unrund*, the quiet line in the hall, *Weiter umsehen*.
  - *Old saves*: a mid-prologue v1 save resumes Kapitel 0, its ending leads into Kapitel 1, three round trips through Schleuse 0-1 and 0-2, slots checked.
  - *Robustness*: a reload during the hint call, a reload during the live draw (same bird afterwards), *Speichern & Hauptmenü* in the middle of the closing scene (nothing continues behind the menu), a reload while FERNLEITUNG waits to be answered (the call comes back; no duplicate hosts).
  - *Phones (portrait and landscape, touch only)*: every chapter-1 panel — no overlapping targets, every target at least 44 CSS px or the focus-and-confirm pad shown, all buttons inside the viewport, no horizontal scroll.
  - Completion tests use real clicks and taps on the canvas (with the exact object under the pointer verified). A developer shortcut is used only for isolated checks (the robustness and phone tests seed a story state).
- **Looked at** (screenshots inspected; the second pass at 1280×720, 844×390 and Pixel 7): every rebuilt board, the reunion, the hall and the goal line. From the first pass: guest entrance, hall before and after the shutter, the birds, the Regie through the glass and the photo. Dense boards on phones have a focus-and-confirm pad.
- **Found while checking the second pass**: on phones, everything above the docked desk panel was black, so the desk could not be seen moving. Chromium skipped drawing the canvas there because the scrolling panel had a fully opaque background. Scrolling panels now use a 99 % background, and the phone test measures that the room is really drawn. The first version had the same background.
- **Found by a person in the released version**: after the visitor button had been pressed, R-3MI's way back was planned on the Regie's own floor, so he ended up hovering in front of the booth wall. Characters on another floor level now walk straight, both hosts stay in view on phones, and every playthrough test checks that nobody stands where nobody can stand.
- **Found by an earlier full run**: a room's guests only became obstacles one frame after the room opened, so a walk started in that instant could plan a path straight through Z0TTL-77 and stop with *Dorthin führt kein Weg.* Fixed in `WorldScene.create` (the cast and the camera are settled before the first input). The window was reproduced on the old build in 5 of 6 tries and was gone in 8 of 8 on the new one. It affected every room with a standing guest; a person can hardly act within that instant, but the automated tests could.

Not tested: screen readers, a narrow phone below 360 px, tab hiding during a cutscene, sound by ear.

## Timing

| Run | Time | What it means |
| --- | --- | --- |
| Automated, west first, workshop skipped | 3.5–3.7 min | Knows every solution, skips every line instantly |
| Automated, east first, photo, reload | 4.6–4.8 min | Same, with the optional photo stand |
| Main-path text (recorded in the west-first run) | 183 lines · 1,870 words | Every line the run was shown, V-TGM counted in English; without the optional conversations. Repeat it with `KA3_SAID=<file>` |

The runs were measured with three tests sharing the machine. At 150–220 words per minute those 1,870 words take about **9–12 minutes** to read. Added to the 3.5 minutes of walking, animation and camera time in the automated run (which skips every line as soon as it appears), a player who already knew every solution and read every line would need roughly **12–16 minutes**. Thinking through the puzzles for the first time, optional conversations, the photo stand and the graffiti trail all come on top and are not measured.

These are not play-test numbers. The brief's planning scale suggests 11–16 real minutes for a first visit; nobody has timed a real visit yet.

## Remaining gaps

- **Ambience**: chapter-1 rooms share two background beds (the hall and a workshop hum). Places are told apart by their prop sounds (rail, lift, bell, little feet, marker cap), not by distinct beds.
- **No replay variants** (see above).
- **No structured play test with several people, no screen-reader pass.**
- The music motif is a single short cue at the nameplate; Remi's music work can replace it.
