# Kapitel 0 · NULLSIGNAL

Entwicklungsnotizen: Geschichte, Orte, Rätsel, Lösungen, Tests. **Voller Spoiler.** Wer nur spielen will, sollte hier nicht weiterlesen.

Das ist die zweite Fassung. Die erste bestand aus einem dunklen Raum, einem Rätsel mit Rohren und einem Gang. Geblieben sind der
Vorspann, die beiden Orte, das Signal am Ende und vor allem: Du bist hier allein.

## So kommt man hin

| Ausgangspunkt | Weg |
| --- | --- |
| Kein Spielstand | **Neues Spiel** beginnt mit dem Vorspann und Kapitel 0. |
| Kapitel 0 schon gespielt | Hauptmenü → **Kapitel** → **Kapitel 0** → **Von vorn**. Die anderen Kapitel bleiben, wie sie sind. |
| Mitten in der ersten Fassung gespeichert | **Fortsetzen** geht dort weiter, wo es in der neuen Fassung passt: Wer schon Strom hatte, steht im Gang vor dem offenen Pausenraum. |
| Entwicklung | `npm run dev`, dann `/?e2e=1` öffnen und in der Konsole `__ka3.debugK0('schichtraum', { flags: { 'intro.done': true, … }, k0: { … }, arrival: 'saved' })`. Beispiele stehen in `tests/e2e/k0helpers.ts`. |

## Worum es geht

Kann man sich gut kennen, ohne sich je zu sehen?

Du kommst um 21 Uhr 40 durch die Luke, weil jemand auf HINWEIS gedrückt hat. Unten piept ein Bildschirm. T-01 führt seit
151 Tagen allein das Dienstbuch, und um diese Zeit hat die Spätschicht Dienst. Also bist du die Spätschicht. „SIE SIND ZU SPÄT.“

Die Stelle ist seit elf Jahren unbesetzt. Trotzdem hat die Spätschicht 112 Beschwerden, einen Spind, eine Tasse und einen Stuhl.
Erfunden haben sie **Früh** und **Nacht**: zwei, die sich elf Jahre lang einen Pausenraum geteilt haben, ohne sich im Dienst je zu
begegnen, und die einfach nicht glauben wollten, dass die jeweils andere Schicht das Regal umräumt.

Dann knickst du einen Zettel, auf dem BITTE NICHT KNICKEN steht, und aus der Beschwerde wird ein Brief. T-01 räumt nämlich private
Nachrichten zwischen den Schichten weg. Beschwerden leitet T-01 weiter. Also haben sie sich beschwert.

Was T-01 bis 22 Uhr herausfindet: *Es gibt kein Formular für Freundlichkeit. Man kann aber eins anlegen.*

### Was sich durch das Kapitel zieht

| Faden | Anfang | Auflösung |
| --- | --- | --- |
| „Ich bin nicht die Spätschicht.“ | „DAS SAGEN ALLE.“ – „Wer sind denn alle?“ – „BISHER NIEMAND.“ | Am Ende trägst du dich selbst in das Übergabebuch ein. T-07 gibt Signale nur an die diensthabende Schicht aus. |
| Zwei Ordnungen | Früh will das Regal alphabetisch, Nacht nach Größe. Beides ist genehmigt. | Es gibt genau eine Aufstellung, mit der beide leben können. Man musste nur einmal beide Zettel lesen. |
| Bitte nicht knicken | Auf jedem Zettel ist das NICHT dünn durchgestrichen. | 105 von 112 Beschwerden sind Briefe. |
| Die Milch | T-01s dritte Aufgabe: Milch. Früh und Nacht haben sich darauf verlassen, dass die Spätschicht sie mitbringt. | In Kapitel 1 schreibt Früh zurück: „Ich bringe morgen früh Milch vorbei.“ |
| M-3 | Ein Messwerk, das immer 1 anzeigt. „Eins was?“ | Es zählt, wer da ist. Elf Jahre lang war immer genau eine Person da. Hinter Schleuse 0-2 warten zwei Köpfe auf einem Körper: zweieinhalb. |
| Nach Ihnen | Im Buch schwärmen beide von der freundlichen Person an der Bushaltestelle. | Der Film von Kamera 9: Es waren die beiden. Am letzten Tag erkennt Nacht die Mütze, die Nacht selbst gestrickt hat. |
| Der Koffer | Er steht fertig gepackt auf den Spinden. „Fürs Meer. Falls wir mal gleichzeitig frei haben.“ | In Kapitel 1 steht auf dem Papierstreifen: „Wir fahren ans Meer!“ – „Gleichzeitig.“ |
| Das Licht | Nur eine einzige Lampe brennt noch, die über der Leiter. | „Ich lasse das Licht für dich an“, steht auf Zettel 64. |
| Der Wels | Futterrohr W-1. Vier Portionen am Tag. | Eine davon war Nacht, eine war Früh, und der Rest „waren Sie“. Wer Beschwerde 73 erledigt, stellt das Schild auf SATT. |

Wer auf HINWEIS gedrückt hat, bleibt offen. Über die nächsten Kapitel wird nichts verraten.

### Regeln für die Figuren

* **T-01** redet nur in Großbuchstaben, siezt, ist streng, genau und dabei sehr einsam. Kein Bösewicht und kein Computer, der böse
  wird: T-01 hat elf Jahre lang Briefe zugestellt und unter „Ärger“ abgelegt, weil es kein anderes Fach gab.
* **Früh** schreibt gelb, in Druckschrift, und sagt gern „genau genommen“. **Nacht** schreibt blau, schnell und mit Ausrufezeichen.
  Beide sind erfunden, ähneln niemandem aus der Reihe und kommen nur als Handschrift vor. Im Film sieht man sie von weitem und ohne
  Gesicht. Im Text steht nie „er“ oder „sie“. Es geht ihnen gut.
* Die **Testperson** bleibt in den Räumen allein. Niemand kommt dazu, bis sich am Ende die Schleuse von der anderen Seite öffnet.

## Orte

```
Luke ── WARTUNGSZELLE 03 ──(Schott 0-1)── GANG B-0 ──(Gitter)── Pult · T-07 ──(Schleuse 0-2)── Kapitel 1
                                              │
                                         SCHICHTRAUM
```

| | |
| --- | --- |
| ![Zelle 03 im Notlicht](images/wartungszelle-dark.png) | ![Zelle 03 mit Strom](images/wartungszelle-lit.png) |
| ![Der Gang mit dem Gitter](images/schleuse.png) | ![Der Schichtraum](images/k0/schichtraum.png) |

## Ablauf

1. **Vorspann.** Das Küchenradio ohne Stecker, der letzte Bus, der Wels, die Luke. Etwa zweieinhalb Minuten, überspringbar.
2. **Zelle 03.** T-01 nimmt dich in Dienst und hat drei Aufgaben: Strom, Gitter, Milch.
3. **Das Regal.** Die Sicherung F3 steckt fest, solange das Regal unordentlich ist.
4. **Der Verteiler.** Sechs Geräte, zu wenig Strom für alle auf einmal. Danach riecht es nach Kaffee.
5. **Gang B-0.** Das Gitter ist zu, die Kurbel liegt in deinem Spind, der Schlüssel zum Spind steht „in den Beschwerden“.
6. **Schichtraum.** Die Wand mit den 112 Zetteln, der Knick, das Gespräch mit T-01, die Kiste auf dem Tisch.
7. **Spind 3.** Eine Wimpelkette, ein Brief, die grüne Scheibe.
8. **Die Welle.** Zum ersten Mal sind alle drei Schichten da, und das Gitter klemmt nicht.
9. **Die Übergabe.** Das Buch, der Film „Nach Ihnen“, dein Eintrag (vier zur Auswahl). Um 22 Uhr geht das Signal ein.

In Kapitel 1 kommt eine Antwort auf den Eintrag an: ein Papierstreifen am Pult neben T-07. Welche, hängt vom Eintrag ab. Außerdem
wissen R-3MI und V-TGM schon, wer jetzt die Spätschicht ist.

<img src="images/k0/haltestelle.png" alt="Kamera 9: Früh und Nacht an der Bustür" width="640">

### Freiwillig: die sieben, die ernst gemeint waren

Sieben Beschwerden waren wirklich welche. Man kann sie in jeder Reihenfolge erledigen, auch schon bevor man von ihnen weiß. Die Liste
hängt am Klemmbrett im Schichtraum.

| Nr. | Beschwerde | Wo |
| --- | --- | --- |
| 7 | Die Tasse der Spätschicht ist voller Stifte. | Tasse in Zelle 03 von der Werkbank nehmen, dann an die Kaffeemaschine |
| 19 | Die Lampe morst EISTEE. | Schichtraum, Lampe über dem Tisch |
| 31 | Niemand reißt den Kalender ab. | Schichtraum, Rückwand |
| 44 | Jemand verstellt das Radio. Jemand verstellt es zurück. | Schichtraum, Küchenzeile |
| 58 | Der 14er-Schlüssel fällt ständig vom Haken. | Gang, Werkzeugwand hinter dem Gitter |
| 73 | Der Wels wird viermal am Tag gefüttert. | Schichtraum, Futterrohr W-1 |
| 90 | Die Pflanze ist schon wieder gewachsen. Sie ist aus Plastik. | Schichtraum, vorn rechts |

Wer alle sieben erledigt hat, hängt danach im elften Rahmen: SPÄTSCHICHT DES JAHRES.

## Rätsel

Kein Rätsel aus Kapitel 0 kommt in einem anderen Teil der Reihe vor. Verglichen wurde mit KA-I, KA-II (alle zehn Kapitel),
KA-III Kapitel 1 bis 3 und allen Nebenspielen. Das alte Rätsel mit den Rohren war mit einem aus KA-II verwandt und ist weg.

| Nr. | Name | Idee | Nächster Verwandter in der Reihe, und was anders ist |
| --- | --- | --- | --- |
| 1 | Das Regal | Zwei Ordnungen gleichzeitig, und zwei Dosen, die nie wieder nebeneinander stehen dürfen | Schließfächer (Kapitel 2) verteilt Sachen nach Aussagen, hier zählt nur die Nachbarschaft |
| 2 | Erst mal Kaffee | Alles braucht beim Anlaufen viel und danach wenig. Die Reihenfolge finden. | Schaltgalerie (KA-II) hatte ein Budget für den Druck, aber keinen Anlauf |
| 3 | Der Knick | Zwei Falze lassen in jeder Zeile denselben Streifen verschwinden. Der Rest ergibt einen neuen Text. | keiner |
| 4 | Zwei Schlösser, eine Kiste | Geschenke austauschen, ohne sich je zu begegnen, und alles Unverschlossene wird weggeräumt | Die Gruft (Kapitel 3) hat auch eine feste Reihenfolge, aber keine zwei Personen |
| 5 | Nie zwei, nie keiner | Drei Nockenscheiben so auf eine Welle setzen, dass bei jedem Klick genau eine hebt | Im Gleichschritt (Kapitel 2) lässt beide gleichzeitig laufen, hier darf es genau das nicht |

Jedes Rätsel hat eine Übungsrunde, einen Satz Ziel, nummerierte Schritte, eine Anzeige, die sagt, was gerade nicht stimmt, und drei
Hilfestufen. Nichts läuft auf Zeit, und nichts geht kaputt. Die Unit-Tests zählen jedes Rätsel vollständig durch, mit eigenen, vom
Spielcode unabhängigen Regeln (`tests/unit/k0puzzles.test.ts`).

| | |
| --- | --- |
| ![Das Regal](images/k0/regal.png) | ![Der Knick](images/k0/knick.png) |
| ![Zwei Schlösser, eine Kiste](images/k0/kiste.png) | ![Nie zwei, nie keiner](images/k0/welle.png) |

<img src="images/k0/phone-kaffee.png" alt="Erst mal Kaffee auf dem Handy" width="300">

### Lösungen

**1 · Das Regal.** Beide Regale haben genau eine Lösung.

| Regal | Von oben nach unten |
| --- | --- |
| Kleinteile (Übung) | HAKEN, SCHRAUBEN / DÜBEL, NÄGEL |
| Alles andere | ENTKALKER, F3, TEE / UNBEKANNT, X, ZEUG / BINDFADEN, KEKSE (LEER), WELSFUTTER |

**2 · Erst mal Kaffee.** Auch hier geht jeweils nur eine Reihenfolge.

| Netz | Einschalten |
| --- | --- |
| Übung (8) | Pausengong, Heizlüfter, Handlampe |
| Die ganze Anlage (12) | Kaffeemaschine, Kolbenwerk, Beleuchtung, Messwerk M-3, Schott 0-1, Radio |

**3 · Der Knick.** Gezählt wird ab der ersten Spalte. Der Streifen zwischen den Falzen verschwindet.

| Beschwerde | Falze | Was übrig bleibt |
| --- | --- | --- |
| Nr. 1 (Übung) | 20 und 22 | DIE SPÄTSCHICHT IST FREUNDLICH / PÜNKTLICH / ORDENTLICH / UND AUSSTEHLICH |
| Nr. 64 | 4 und 23 | ICH LASSE / DAS LICHT / FÜR DICH AN |
| Nr. 112 | 4 und 25 | DER SCHLÜSSEL / DER LIEGT / IN DER KISTE |

**4 · Zwei Schlösser, eine Kiste.** Man legt sein Schloss *offen* auf den Tisch. Zuschnappen lassen kann es jede Person.

| Vorgang | Schicht für Schicht |
| --- | --- |
| 40-A (Übung) | Früh: Feierabend. Nacht: eigenes Schloss offen hinlegen. Früh: Schokolade hinein, das Schloss von Nacht zuschnappen lassen. Nacht: aufschließen, Schokolade nehmen. |
| 40-B | Früh: eigenes Schloss offen hinlegen. Nacht: eigenes Schloss offen hinlegen, Mütze hinein, das Schloss von Früh zuschnappen lassen. Früh: aufschließen, Mütze nehmen, Schokolade hinein, das Schloss von Nacht zuschnappen lassen. Nacht: aufschließen, Schokolade nehmen. |

**5 · Nie zwei, nie keiner.**

| Welle | Einstellung |
| --- | --- |
| Übung (8 Klicks) | Nacht dreimal ◀ |
| G-1 (16 Klicks) | Nacht umdrehen und sechsmal ◀, Spät umdrehen und dreimal ◀. Früh hebt bei 1, 3, 6, 10, 12 und 15, Nacht bei 2, 4, 7, 9, 14 und 16, Spät bei 5, 8, 11 und 13. |

## Technik

* Zustand: `src/state/k0.ts`. Er wird beim Laden gegen die Regeln der Rätsel geprüft, auch ein von Hand veränderter Spielstand landet
  also immer auf einem Stand, den es wirklich geben kann. Alte Spielstände übersetzt `src/state/save.ts`.
* Orte: `src/game/rooms/{wartungszelle,schleuse}.ts`, `src/game/rooms/k0/schichtraum.ts`. Bedingungen: `src/game/k0/story.ts`.
  Szenen: `src/game/k0/szenen.ts`. Texte: `src/content/k0/`. Bretter: `src/ui/k0/`. Film: `src/film/haltestelle.ts`.
* Schleuse 0-2 und der Gang gehören auch zu Kapitel 1. Dort stehen Pult, Buch und Pausenraum so da, wie du sie verlassen hast.
* Alles, was man benutzen kann, lässt sich auch ansehen (Rechtsklick, langes Drücken). Das prüft `tests/unit/rooms.test.ts` für alle Kapitel.

## Umfang

Der Hauptweg zeigt etwa 220 Texte mit rund 2.150 Wörtern, mit allen sieben Beschwerden sind es etwa 320 Texte und 3.150 Wörter. Das
sind ungefähr 10 bis 15 Minuten Lesezeit, dazu kommen fünf Rätsel, der Vorspann und alles, was man sich sonst noch ansieht.
Gemessen hat das noch niemand an einem Menschen, sondern nur am automatischen Durchlauf.

## Tests

| Was | Wo |
| --- | --- |
| Jedes Rätsel hat genau eine Lösung, nichts sperrt einen ein, kaputte Spielstände werden erkannt | `tests/unit/k0puzzles.test.ts` |
| Schritt für Schritt: Jeder Gegenstand ist erreichbar, jede Tür zur richtigen Zeit offen, „Als Nächstes“ stimmt | `tests/unit/rooms.test.ts` |
| Texte: Länge, Anführungszeichen, T-01 nur in Großbuchstaben, keine Fürwörter für Früh und Nacht | `tests/unit/story.test.ts` |
| Alte Spielstände der ersten Fassung | `tests/unit/save.test.ts`, `tests/e2e/chapter.desktop.spec.ts` |
| Die ganze Spätschicht mit Maus und Tastatur, mit allen sieben Beschwerden, und weiter in Kapitel 1 | `tests/e2e/chapter.desktop.spec.ts` |
| Die ganze Spätschicht nur mit dem Finger, hochkant und quer, jedes Brett auf dem Handy | `tests/e2e/chapter.mobile.spec.ts` |
| Der Film auf jeder Bildschirmgröße | `tests/e2e/film.all.spec.ts` |
| Terminals und Papiere: Das Fenster hat sofort seine volle Größe, „Schließen“ rutscht nicht weg, während getippt wird | `tests/e2e/layout.all.spec.ts` |
| Wer mit der Leertaste durch ein Gespräch geht, schließt kein Papier, bevor es zu lesen war | `tests/e2e/keys.desktop.spec.ts` |

Gehört hat die Töne noch niemand, und kein Mensch hat das Kapitel bisher von Anfang bis Ende gespielt.
