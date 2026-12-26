# Kapitel 2 · VIER AUGEN

Entwicklungsnotizen: Geschichte, Orte, Rätsel, Lösungen, Tests. **Voller Spoiler.** Wer nur spielen will, sollte hier nicht weiterlesen.

## So kommt man hin

| Ausgangspunkt | Weg |
| --- | --- |
| Kapitel 1 gerade abgeschlossen | Das Ende bietet **Weiter zu Kapitel 2** an. |
| Alter Spielstand mit abgeschlossenem Kapitel 1 | Hauptmenü → **Kapitel** → **Kapitel 2**. Der Spielstand bleibt, wie er ist, und bekommt nur ein neues Fach dazu. |
| Entwicklung | `npm run dev`, dann `/?e2e=1` öffnen und in der Konsole `__ka3.debugK2('lichthof', { flags: { 'k2.intro': true, … }, k2: { … }, arrival: 'saved' })`. Beispiele stehen in `tests/e2e/k2.mobile.spec.ts`. |

## Worum es geht

Alles ist offen. Was macht dann ein Schlüssel?

H1-HATZZ sind zwei Schlüssel mit je einem Auge. Zusammen haben sie zwei Augen, mit dir vier. Sie sind die Anlage
abgelaufen, bevor irgendjemand anders hineindurfte: der Vorab-Lauf. Jeder Fehler, über den in KA-II niemand gestolpert
ist, ist einer, über den die beiden vorher gestolpert sind. Seit der Übergabe klemmen sie auf ihrer Ruheplatte fest.

B-RADF1SH bekommt sie allein nicht los. Mit dir zusammen geht es. Danach wollen H1-HATZZ dir etwas zeigen, das sie beim
Vorab-Lauf ganz oben auf dem Dach versteckt haben. Der Weg dorthin führt einmal durch das ganze Haus, von unten nach oben,
im Umlaufaufzug, der nie anhält.

Was die beiden unterwegs lernen: Ein Schlüssel muss nichts aufschließen. Er kann auch einfach mitgehen.
Das ist, wofür sie da sind. Auf ihrer Platte steht es schon die ganze Zeit, nur hingen sie selbst davor: WEGBEGLEITUNG.

### Was sich durch das Kapitel zieht

| Faden | Anfang | Auflösung |
| --- | --- | --- |
| Der Hebel ohne Beschriftung | Hängt frisch geölt in B-RADF1SHs Werkstatt, seit KA-II. Niemand weiß, wofür. HATZZ zieht ihn (oder lehnt sich sehr vernünftig dagegen). Es passiert nichts. | Auf dem Dach: Er schaltet die große Leuchtschrift ein. Sie brennt seit Stunden, und alle haben von innen nichts davon gemerkt. |
| R-3MI im Umlaufaufzug | Fährt im Kreis, weil er sich nicht traut auszusteigen. Kommt in jedem Raum vorbei und ruft jedes Mal etwas anderes. | H1-HATZZ steigen ein und mit ihm wieder aus. H1 ist es beim Vorab-Lauf genauso gegangen. |
| Die Treppe | Hinter einer Tür in der Werkstatt. Fragt man danach, sagt B-RADF1SH nur: „Nach oben.“ | Auf dem Dach steht er schon da. „Treppe.“ Achtundneunzig Stufen. |
| Der Bus | Im Vorspann von Kapitel 0 sagt der Fahrer: „Da ist doch seit Monaten alles dunkel.“ | Im Morgengrauen hält der erste Bus unter der Leuchtschrift, und der Fahrer blinkt. |
| Die Dose | H1-HATZZ haben beim Vorab-Lauf eine Dose mit einem Logbuch versteckt. Seitdem wartet sie. | Du trägst dich ein und legst etwas hinein. |
| Das Abzeichen „???“ | Die beiden hatten beim Vorab-Lauf alle Abzeichen, bevor das letzte erfunden war. | V-TGM hat es seit Monaten dabei. Niemand weiß, wofür es ist. Also ist es für alle drei. |

Wer das Signal auf Kanal 0 geschickt hat, bleibt offen. Ganz am Schluss sehen nur H1, HATZZ und du ein Fenster in
Flügel C, das im selben Muster blinkt. Mehr wird nicht verraten, auch nicht über das nächste Kapitel.

### Drei Hüte (freiwillig)

Im Fundbüro liegen ganz oben im Regal drei Klappzylinder. Wer das Regal untersucht, nachdem H1 und HATZZ wach sind, löst die
Szene aus. H1 und HATZZ bekommen je einen, und die Hüte sind ein ganzes Stück höher als die beiden selbst. („Zylinder“ heißt
auch das Teil im Schloss, in das der Schlüssel kommt.)

* **Auf und ab:** Wer H1 oder HATZZ anspricht, kann die Hüte abnehmen und wieder aufsetzen lassen. In Kapitel 3 geht es so
  weiter, wie Kapitel 2 verlassen wurde. Merkzeichen: `k2.hut` (gefunden), `hut.ab` und `hut.auf` (im Fach des jeweiligen Kapitels).
* **Im Umlaufaufzug** passen sie nicht: H1s Hut biegt zweimal ab, HATZZs endet auf deinem Kopf.
* **Der dritte** ist für den Wels. Bei der ersten Fahrt mit Hut geht es unten herum, am Bullauge vorbei (`k2.hut.wels`).
  Danach sieht man ihn vom Dach und aus den Fenstern im Lichthof damit schwimmen.
* **Mit fertigem Spielstand:** Nach dem Abschluss fährt die Lastenbühne vom Dach wieder hinunter, und HATZZ erinnert auf
  Nachfrage daran. Oben ist dann schon Morgen, also auch in den Fenstern des Lichthofs. Wer im Fundbüro allein mit den beiden
  ist, liest auf einem Kärtchen, was sonst Z0TTL-77 sagt.
* Technik: Die Hüte sind keine Bilder, sondern werden entlang einer Linie gezeichnet (`src/art/actors/hut.ts`), damit sie
  schwingen, umknicken und sich zusammenklappen können. Mit *Bewegung reduzieren* stehen sie still.

### Regeln für die Figuren

* **H1** (Bernstein, Augenbraue): schaut zweimal hin, sammelt Schrauben, glaubt einem Schild erst, wenn es auch stimmt.
* **HATZZ** (Mint, lachendes Auge): hat den Knopf schon gedrückt.
* Beide zusammen sind H1-HATZZ. „Der Bindestrich sind wir beide.“ Keine Pronomen im Singular, keine Vermutungen darüber,
  wer dahintersteckt. Anspielungen auf den Vorab-Lauf sind freundlich und nie auf Kosten der beiden.
* **B-RADF1SH** (gelber Fisch): ruhig, praktisch, trocken. In KA-II „er“.
* **Z0TTL-77** und **V-TGM** ohne Pronomen; V-TGM spricht Englisch, jede Zeile mit deutscher Übersetzung.
* Der Mensch am Steuer heißt weiterhin TESTPERSON und redet in ganzen Sätzen mit.
* Witze werden ausgesprochen. Wer nur Kapitel 2 spielt, versteht alles.
* Keine Zeile ist länger als 190 Zeichen und keine Szene kürzer als drei Zeilen. Das prüft `tests/unit/story.test.ts`.

### Anspielungen auf den Test von KA-II

Sechs Erinnerungen von H1-HATZZ gehen auf Dinge zurück, die beim Betatest von KA-II wirklich aufgefallen sind. Sie stehen
in den Kommentaren von KA-II (Stand `43d0a69`):

| Im Kapitel | In KA-II |
| --- | --- |
| Der Pappknopf `[ MENÜ ]` im Glaskasten | Es gab in den Sektoren keinen Weg zurück ins Menü (`tests/test_menu_link.js`). |
| Das Regal vor dem Übungsarm | Der Archivarm in Sektor 8 stand halb hinter einem Regal (`tests/test_hotspots_front.js`). |
| EINER DAVON STIMMT NICHT · ES WAREN 2 | Die Streckenabnahme sagte „einer“, auch wenn zwei falsch waren (`tests/test_ch5_terminal.js`). |
| DA FEHLEN NOCH ZWEI | „Da fehlen Fragmente“ klang wie „noch nicht fertig“ (`chapter8/chapter8.js`). |
| Siebzig Striche an der Tafel | Zwei Stellen wurden durch Ausprobieren gelöst (`chapter3/chapter3.js`, `tests/test_ch5_terminal.js`). |
| Das Abzeichen ??? | In manchen alten Spielständen fehlte es (`tests/test_bonus_repair.js`). |

Die Kommentare nennen keinen Namen. Das Kapitel behauptet deshalb nicht, wer was gemeldet hat, und erzählt nichts über
echte Personen. Alles andere vom Vorab-Lauf ist erfunden.

## Orte

```
Kapitel 1 ·· Umlaufaufzug (hält nie an)
              ├── Ebene 2  Lichthof ── runde Tür ── Lastenbühne ── DACH
              ├── Ebene 1  Fundbüro
              ├── Ebene 0  Prüfstrecke
              └── Keller   Verschlusswerkstatt ── Treppe (98 Stufen) ── DACH
```

Fünf begehbare Orte und dazu die Kabine selbst. In jedem Raum läuft der Aufzug sichtbar in der Wand weiter. Ein- und
Aussteigen sind Teil der Szene; beim ersten Mal gibt es zu jeder Strecke einen kurzen Film (überspringbar, mit
*Bewegung reduzieren* eine einfache Blende).

| | |
| --- | --- |
| ![Der Lichthof bei Mondlicht](images/k2/lichthof.png) | ![Das Dach am Morgen](images/k2/dach.png) |

## Ablauf

1. **Vorspann „Umlauf“.** Du steigst hinter der Regie in den Aufzug, der nicht anhält. Schnitt durch das Haus.
2. **Verschlusswerkstatt.** B-RADF1SH, die Ruheplatte (Rätsel 1). Erst wacht H1 auf, dann HATZZ. Der Hebel.
3. **Prüfstrecke** (Rätsel 2, Prüfsiegel) und **Fundbüro** (Rätsel 3, zwei Linsen), in beliebiger Reihenfolge.
4. **Lichthof.** Der schiefe Leuchter hängt vor der runden Tür (Rätsel 4). Hängt er gerade, lässt er sich hochziehen.
   Dann das Vier-Augen-Schloss (Rätsel 5).
5. **R-3MI steigt aus.** Danach wollen alle mit. Lastenbühne (Rätsel 6).
6. **Dach.** Die Leuchtschrift, die Dose, das Logbuch, der Sonnenaufgang, die Platte, das Fenster in Flügel C.

Freiwillig: **Der Abdruck** (an B-RADF1SHs Werkbank; bringt einen Schlüsselrohling) und die **Mängelliste**. In den Räumen
stimmen sieben Dinge nicht. Wer sie findet, macht genau das, was H1-HATZZ beim Vorab-Lauf gemacht haben. Außerdem lässt
sich auf der Prüfstrecke ein Regal verschieben, und der Pappknopf `[ MENÜ ]` funktioniert.

| Mangel | Ort |
| --- | --- |
| der 31. November | Werkstatt, Kalender |
| die fehlende Kammer 13 | Prüfstrecke, zwischen 12 und 14 |
| FUNDBÜOR | Fundbüro, Schild über dem Tresen |
| die Uhr mit dreizehn Stunden | Fundbüro |
| der Pfeil zum Dach, der nach unten zeigt (und als einziger stimmt: Treppe) | Lichthof |
| die Stufe, die es nicht gibt | Lichthof |
| das gemalte Fenster | Lichthof |

## Rätsel

Kein Rätsel aus Kapitel 2 kommt in einem anderen Teil der Reihe vor. Verglichen wurde mit KA-I, KA-II (alle zehn Kapitel),
KA-III Kapitel 0 und 1 und allen Nebenspielen.

| Nr. | Name | Idee | Nächster Verwandter in der Reihe, und was anders ist |
| --- | --- | --- | --- |
| 1 | Die Ruheplatte | Solitär mit Schrauben | keiner |
| 2 | Im Gleichschritt | Eine Steuerung bewegt zwei, der eine spiegelverkehrt | Raumspalt (KA-I) hatte zwei Kerne, aber ohne Spiegelung und ohne Wände, die nur einen aufhalten |
| 3 | Schließfächer | Zwei Fächer aufschließen, die Schlüssel darin öffnen den Rest | keiner |
| 4 | Der Leuchter | Hebelgesetz an einem Mobile mit bekannten Gewichten | Vierfach-Schloss (KA-II) hat unbekannte Gewichte geordnet, hier wird gerechnet und gehängt |
| 5 | Vier-Augen-Schloss | Stifte verschieden hoch, jedes Auge sieht nur, was nicht verdeckt ist | keiner |
| 6 | Lastenbühne | Übersetzrätsel mit den Eigenheiten der ganzen Besetzung | keiner |
| opt. | Der Abdruck | Welcher Schlüssel hat diesen Abdruck gemacht? | keiner |

Jedes Rätsel hat eine Übungsrunde, einen Satz Ziel, nummerierte Schritte, eine Anzeige, die sagt, was gerade nicht stimmt,
und drei Hilfestufen. Formen und Zahlen stehen immer neben den Farben. Eindeutigkeit und kürzeste Wege prüfen die
Unit-Tests durch vollständiges Durchzählen, unabhängig vom Spielcode (`tests/unit/k2.puzzles.test.ts`).

<img src="images/k2/phone-stifte.png" alt="Das Vier-Augen-Schloss auf dem Handy" width="300">

### Lösungen

**1 · Die Ruheplatte.** Spalten A–F, Reihen 1–4 von oben.

| Runde | Sprünge |
| --- | --- |
| Deckel (Übung) | B2→D2, D3→D1 |
| Schelle von H1 | E3→E1, F3→F1, F1→D1, D1→D3, D3→B3, B3→B1, C1→A1 |
| Schelle von HATZZ | B1→D1, D1→D3, C2→C4, F2→D2, A3→C3, A1→A3, D3→B3, A3→C3, C4→C2, C2→E2, E3→E1 |

**2 · Im Gleichschritt.** Die kürzesten Wege (H1 folgt den Pfeilen, HATZZ spiegelverkehrt):

| Bahn | Schritte |
| --- | --- |
| Übung (5) | → ↓ ← ↑ ← |
| Bahn 1 (12) | ↓ → ↓ ← ↑ ↓ ← ← ↓ → ↓ → |
| Bahn 2 (23) | ↑ → ← ↓ ← ↓ ↓ ↓ ← ← ← ↑ → ↑ ↑ → ↓ → ↑ ← ↑ ← ↑ |

**3 · Schließfächer.** Übungsschrank: Fach 2. Große Wand: Fach 8 und Fach 12. Es gibt jeweils nur diese eine Lösung.

**4 · Der Leuchter.** Übung: an Balken A rechts der Gummistiefel, an Balken B links die Glühbirne und rechts der Regenschirm.
Großer Leuchter (Gewicht × Abstand, links und rechts gleich):

| Balken | links | rechts |
| --- | --- | --- |
| A (3 : 4) | Balken B, zusammen 16 | Balken D, zusammen 12 |
| B (3 : 1 und 3) | Teekessel (5) | Balken C, zusammen 9 · außen der Regenschirm (2) |
| C (2 : 1) | Gießkanne (3) | Taucherhelm (6) |
| D (3 und 2 : 2) | außen der Gummistiefel (4) · innen die Glühbirne (1) | Bowlingkugel (7) |

**5 · Vier-Augen-Schloss.** Von oben links nach unten rechts, jede Runde eindeutig:

| Übung 3×3 | Schloss 1, 4×4 | Schloss 2, 5×5 |
| --- | --- | --- |
| 312 · 123 · 231 | 4231 · 1342 · 3124 · 2413 | 32514 · 14253 · 43125 · 51432 · 25341 |

**6 · Lastenbühne.** Probefahrt mit fünf Personen, 7 Fahrten: ↑ du + GUN1, ↓ du, ↑ du + V-TGM, ↓ du, ↑ du + HATZZ, ↓ V-TGM, ↑ V-TGM + H1.
Alle sieben, 15 Fahrten: ↑ du + GUN1, ↓ du, ↑ du + R-3MI, ↓ du, ↑ du + V-TGM, ↓ du, ↑ du + HATZZ, ↓ V-TGM + R-3MI,
↑ V-TGM + H1, ↓ V-TGM, ↑ V-TGM + Z0TTL-77, ↓ du + GUN1, ↑ du + R-3MI, ↓ du, ↑ du + GUN1. Das ist eine von mehreren kürzesten Lösungen.

**Der Abdruck.** Schlüssel 2, 5 und 6.


## Technik

* `src/game/rooms/k2/` Räume und Szenen, `src/game/k2/` Aufzug, Begleitung, Geschichte (`story.ts` hat alle Bedingungen),
  `src/ui/k2/` die Rätseltafeln, `src/game/puzzles/k2/` die reine Rätsellogik, `src/content/k2/` alle Gespräche.
* **Begleitung:** H1 und HATZZ fliegen dir in jedem Raum hinterher und schauen Dinge an. Für Szenen übernimmt `staged()`
  die beiden und gibt sie danach zurück.
* **Unterbrochene Szenen:** Jede große Szene setzt ihr Merkzeichen erst am Ende. Wer mittendrin neu lädt, bekommt sie noch
  einmal von vorn; ihr Rätsel bleibt gelöst. Das Logbuch merkt sich den Eintrag sofort.
* **Spielstand:** Format v2 mit einem Fach pro Kapitel. Kapitel 2 legt `k2` an (`src/state/k2.ts`); fehlt es, wird es ergänzt.

## Was wirklich getestet wurde

Automatisch, in einem Chromium ohne Bildschirm und mit Software-Grafik, gegen die fertig gebaute Seite. Inzwischen haben
auch Menschen das ganze Kapitel gespielt. Was dabei aufgefallen ist, steht ganz unten.

* **Rätsel** (`tests/unit/k2.puzzles.test.ts`): Jede Tafel ist lösbar. Wo es nur eine Lösung geben soll, gibt es genau eine.
  Die kürzesten Wege stimmen mit der Tabelle oben überein. Sackgassen werden erkannt.
* **Geschichte** (`tests/unit/story.test.ts`, `rooms.test.ts`): An allen 14 Stationen der Handlung ist jedes benutzbare Ding
  zu Fuß erreichbar, jede Figur hat etwas zu sagen und keine Szene ist nur ein Einzeiler.
* **Das ganze Kapitel, Siegel zuerst:** vom Kapitelmenü bis zum Abschluss, mit echten Klicks und echten Zügen auf jeder Tafel.
* **Das ganze Kapitel, Linsen zuerst:** Hebel in Ruhe gelassen, neu geladen mitten in einer Tafel, alle sieben Mängel, der
  Abdruck, das Regal, der Pappknopf, am Ende *Weiter umsehen* und noch einmal zurück zum Abschluss.
* **Mitten in den großen Szenen neu geladen:** wenn R-3MI aussteigt, wenn alle zur Bühne kommen, wenn oben schon alle warten,
  beim Eintrag ins Logbuch und zweimal beim Sonnenaufgang. Danach geht es jedes Mal richtig weiter, und niemand steht doppelt da.
* **Handy hoch und quer, nur mit Tippen:** jede Tafel von Anfang bis Ende. Dazu der Sonnenaufgang mit einem Finger genau
  auf der Bank, wo V-TGM, Z0TTL-77 und GUN1-BANDE sitzen.
* **Die Hüte** (`tests/unit/hut.test.ts`, `tests/e2e/hut.desktop.spec.ts`): gefunden mit allen im Raum und mit fertigem Spielstand
  vom Dach aus, ab- und aufgesetzt, die erste Fahrt mit Film bis zum Ende, die zweite ohne, und mit Hut nach Kapitel 3. Kein Hut
  ragt durch die Decke der Kabine, und keiner wird am Bildrand abgeschnitten.
* **Filme:** jede Bildunterschrift auf vier Bildschirmgrößen.
* **Angesehen** (Bildschirmfotos): alle Räume und Tafeln am Rechner, die meisten Szenen auf dem Handy, dazu der Hebel, der
  Aufzug und R-3MIs Ausstieg mit *Bewegung reduzieren*.

Dabei gefunden und behoben:

* Bei der Ankunft auf dem Dach war die Steuerung schon mitten in der Szene wieder frei, weil die Szene im Lichthof beim Aufräumen
  die Sperre des neuen Raums gelöst hat.
* Die Lastenbühne konnte nach einer Fahrt gesperrt bleiben, wenn der Browser in genau diesem Moment kein Bild gezeichnet hat.
* Brauchte das erste Bild eines Films lange, blieb *Überspringen* ausgewählt, und das nächste Enter hat den ganzen Film
  übersprungen. Das betraf auch den Vorspann von Kapitel 0.
* Die Knöpfe unter einem Abschluss ließen sich schon drücken, bevor man sie sehen konnte. Das betraf alle Kapitel.
* War der Browser beim Öffnen einer Tafel gerade beschäftigt, ging die erste Taste verloren. Und nach einem Klick auf
  *Hilfe holen* oder neben die Tafel kam höchstens noch eine Taste an. Jetzt gehört die Tastatur sofort dem Fenster, das
  oben liegt, und findet auch nach so einem Klick dorthin zurück. Das gilt für alle Fenster in allen Kapiteln.
* Bei Rückfragen war *Ja* vorausgewählt statt *Abbrechen*: Zweimal Enter auf *Neues Spiel*, und alle Kapitel haben von vorn
  begonnen. Jetzt ist *Abbrechen* ausgewählt, in der Kapitelliste das Kapitel, das als Nächstes dran ist. Außerdem schließt Esc
  die Einstellungen auch dann, wenn gerade ein Regler ausgewählt ist.

Beim Betatest auf dem Handy aufgefallen:

* „Geh zur Bank und warte mit den anderen auf die Sonne“: Auf der Bank sitzen drei Leute, und die verdecken sie vollständig.
  Wer die Bank antippen wollte, hat jedes Mal nur mit jemandem geredet. Jetzt bieten alle auf dem Dach nach dem Reden als
  Erstes *Mit auf die Sonne warten* an.
* Z0TTL-77 steht vor dem Wassertank, und zwei von drei Fingern auf Z0TTL-77 haben den Tank gemeint. Jetzt gilt in allen
  Kapiteln: Wen man unter dem Finger sieht, der ist auch gemeint. Nachgemessen für alle, die irgendwo herumstehen
  (`tests/e2e/finger.desktop.spec.ts`); vorher ging in Kapitel 3 und 4 gut jeder dritte Finger auf N3-CR0W und SDBH-R daneben.
* Der Sonnenaufgang wurde nur erzählt. Jetzt sieht man ihn: von der Bank aus, erst die Berge, dann den Wald, und am Ende
  kommt das Licht bei allen an (`src/film/shots/sonne.ts`).

Nicht getestet: echte Geräte, der Ton (er wurde nie gehört, nur ausgelöst), Vorlesehilfen, Handys schmaler als 360 Pixel. Und ob die
Rätsel beim ersten Mal genau richtig schwer sind, kann kein Test sagen.

### Zeiten

| Lauf | Zeit | Text |
| --- | --- | --- |
| Siegel zuerst, ohne Freiwilliges | 7,5–7,7 min | 533 Zeilen, rund 6.060 Wörter |
| Linsen zuerst, mit allem | 10,4 min | 722 Zeilen, rund 8.430 Wörter |

Die Tests kennen jede Lösung und klicken jede Zeile sofort weiter. 6.060 Wörter zu lesen dauert bei 150 bis 220 Wörtern in der Minute
ungefähr **28 bis 40 Minuten**. Das Knobeln kommt dazu und ist nicht gemessen.
