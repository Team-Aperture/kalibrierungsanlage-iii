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
| Entwicklung | `npm run dev`, dann `/?e2e=1` öffnen und in der Konsole `__ka3.debugK0('pausenraum', { flags: { 'intro.done': true, … }, k0: { … }, arrival: 'saved' })`. Beispiele stehen in `tests/e2e/k0helpers.ts`. |

## Worum es geht

Ist es jemandem aufgefallen, dass du weg warst?

Du kommst um 21 Uhr 40 durch die Luke, weil jemand auf HINWEIS gedrückt hat. An der Wand piept ein Bildschirm und möchte deinen
Testausweis sehen. „ZUTRITT NICHT MÖGLICH. SIE SIND BEREITS IM GEBÄUDE.“ Am Ende von KA-II bist du nämlich gegangen, hast dich aber nie
abgemeldet. Seit 151 Tagen giltst du als anwesend und nimmst an einem Test teil, in dem du nichts tust.

Woher das Signal kommt, weiß nur T-07 hinter dem Gitter, und Testpersonen erhalten keine Auskünfte. Also meldest du dich ab. Dafür
gibt es einen Laufzettel: sechs Stempel und eine Unterschrift, um zu bestätigen, dass du schon längst weg warst.

Unterwegs stellt sich heraus, dass der Kaffee jeden Morgen für dich gekocht wurde, dass die Lampe über der Leiter sich nicht abschalten
lässt und dass 105 von 112 Beschwerden über dich ein Lob sind. Es gab nur kein Formular dafür. Als du endlich unterschrieben hast, steht
der Zähler auf 0, und du möchtest dich bitte sofort wieder anmelden.

### Was sich durch das Kapitel zieht

| Faden | Anfang | Auflösung |
| --- | --- | --- |
| „Ich war doch zu Hause!“ | „ANLAGE VERLASSEN: JA. ABGEMELDET: NEIN. DAHER: ANWESEND.“ | Abgemeldet, 14 Sekunden weg, wieder angemeldet. „WILLKOMMEN ZURÜCK“ ist ein Textbaustein, der noch nie benötigt wurde. |
| Zwei Vorschriften | Vorschrift 12 will das Regal alphabetisch, Vorschrift 13 nach Größe. Beide sind genehmigt. | Es gibt genau eine Aufstellung, die beide erfüllt. Seitdem steht das Regal unter Denkmalschutz. |
| Bitte nicht knicken | Auf jedem Formular ist das NICHT dünn durchgestrichen. | Vorschrift 4: „Für Lob nehmen Sie bitte das Formular BESCHWERDE und knicken es an der richtigen Stelle.“ |
| Der Kaffee | „ZUM 151. MAL.“ – „Und wer hat die anderen 150 getrunken?“ – „NIEMAND.“ | Mit deiner Tasse aus Zelle 03 trinkst du den ersten. In Kapitel 1 hat auch R-3MI den Geruch bemerkt. |
| M-3 | Ein Messwerk, das zählt, wie viele Personen da sind. Auf eine halbe Person genau. | 1, dann 0, dann wieder 1. Nach dem Signal 2 und 2 ½. Hinter Schleuse 0-2 warten zwei Köpfe auf einem Körper. |
| SIE | Auf Spind, Stuhl, Tasse und Helm steht SIE. | Es ist jedes Mal die Anrede. Gemeint bist du. |
| Kamera 9 | Sie hängt an der Bushaltestelle, wegen der Fahrräder. | Der Film: Sie hat 151 Abende lang nachgesehen, ob jemand aussteigt. Im Oktober ist kein Fahrrad mehr im Bild. |
| Das Licht | Nur eine einzige Lampe brennt noch, die über der Leiter. | „Ich lasse das Licht für dich an“ steht auf Beschwerde 64. Als die Halle ausgeht, bleibt diese Lampe an. |
| Der Wels | Futterrohr W-1. Jemand dreht das Schild immer wieder auf HUNGER. | Das Rohr endet im Kühlteich, und unten gibt es auch einen Griff. |

Wer auf HINWEIS gedrückt hat, bleibt offen. Über die nächsten Kapitel wird nichts verraten.

### Regeln für dieses Kapitel

* **Es ist niemand da.** Keine Gäste, keine erfundenen Personen, auch nicht als Handschrift oder Stimme. Erst in Kapitel 1 öffnet jemand
  die Schleuse von der anderen Seite.
* **Die Anlage ist keine Figur.** Sie hängt nur Mitteilungen aus: Großbuchstaben, Anrede „Sie“, sachlich, korrekt und genau so gemeint,
  wie es dasteht. Sie sagt nie „ich“. Jedes Gerät meldet sich unter seinem Namen (REGAL R-2, M-3, KAFFEEMASCHINE).
* **Kein Bösewicht und kein Computer, der böse wird.** Das Haus ist gründlich, wörtlich und hat dich vermisst. Es hat dafür nur kein Feld.
* Der Spaß entsteht daraus, dass alles stimmt. Nichts wird erklärt, was man erraten müsste: Jede Mitteilung ist für sich verständlich.

## Orte

```
Luke ── WARTUNGSZELLE 03 ──(Schott 0-1)── GANG B-0 ──(Gitter)── Pult · T-07 ──(Schleuse 0-2)── Kapitel 1
                                              │
                                         PAUSENRAUM
```

| | |
| --- | --- |
| ![Zelle 03 im Notlicht](images/wartungszelle-dark.png) | ![Zelle 03 mit Strom](images/wartungszelle-lit.png) |
| ![Der Gang mit dem Gitter](images/schleuse.png) | ![Der Pausenraum](images/k0/pausenraum.png) |

## Ablauf

| | Stempel | Was passiert |
| --- | --- | --- |
| | | **Vorspann.** Das Küchenradio ohne Stecker, der letzte Bus, der Wels, die Luke. Etwa zweieinhalb Minuten, überspringbar. |
| | | **Zelle 03.** Der Bildschirm erklärt dich für anwesend und druckt den Laufzettel. |
| 1 | LAGER | **Das Regal R-2.** Die Sicherung F3 wird nur aus einem ordentlichen Regal ausgegeben. |
| 2 | STROM | **Der Verteiler V-2.** Sechs Geräte, zu wenig Strom für alle auf einmal. Danach riecht es nach Kaffee, und M-3 zählt: 1. |
| 3 | BESCHWERDEN | **Pausenraum.** Die Wand mit den 112 Beschwerden, der Knick, und ein Lob, das du selbst vergibst (drei zur Auswahl). |
| 4 | RÜCKGABE | **Die Kiste auf dem Tisch.** Testausweis gegen Spindschlüssel, und keiner von beiden will anfangen. |
| 5 | SPIND | **Spind 3.** Wimpelkette, ein Stück Konfetti, dein Abgangszeugnis, die Kurbel mit der grünen Scheibe. Dieser Stempel landet auf deiner Hand. |
| 6 | AUSGANG | **Das Gitter.** Zwei Motoren haben sich aufeinander verlassen. Der dritte Antrieb heißt SIE. |
| | Unterschrift | **Das Pult.** Die Akte, der Film von Kamera 9, abgemeldet, wieder angemeldet (vier Antworten zur Auswahl). Dann geht das Signal ein. |

In Kapitel 1 liegt am Pult neben T-07 ein Papierstreifen: die Bestätigung deiner Anmeldung. Was darauf steht, hängt davon ab, als was du
dich angemeldet und wen du gelobt hast. Und ganz unten steht noch ein PS.

| | |
| --- | --- |
| ![Der Stempelarm trifft die Hand](images/k0/stempel.png) | ![Kamera 9 an der Bushaltestelle](images/k0/kamera9.png) |

### Freiwillig: die sieben, die ernst gemeint waren

Sieben Beschwerden waren wirklich welche. Man kann sie in jeder Reihenfolge erledigen, auch schon bevor man von ihnen weiß. Die Liste
hängt am Klemmbrett im Pausenraum und lässt sich auch am Bildschirm daneben aufrufen.

| Nr. | Beschwerde | Wo |
| --- | --- | --- |
| 7 | Die Kaffeemaschine kocht jeden Morgen Kaffee für dich, und du hast noch keinen getrunken. | Tasse in Zelle 03 von der Werkbank nehmen, dann zur Kaffeemaschine |
| 19 | Die Lampe sagt jeden Abend in Morsezeichen Hallo. | Pausenraum, Lampe über dem Tisch |
| 31 | Der Abreißkalender hat seit 151 Tagen Freitag. | Pausenraum, Rückwand |
| 44 | Das Radio kann sich nicht zwischen zwei Sendern entscheiden. | Pausenraum, Küchenzeile |
| 58 | Der 14er-Schlüssel fällt bei jeder falschen Antwort vom Haken. | Gang, Werkzeugwand hinter dem Gitter |
| 73 | Jemand dreht das Schild am Futterrohr immer wieder auf HUNGER. | Pausenraum, Futterrohr W-1 |
| 90 | Die Pflanze ist schon wieder gewachsen, und abgestaubt hat sie auch niemand. | Pausenraum, neben dem Tisch |

Wer alle sieben erledigt hat, hängt danach im Rahmen: PERSONAL DES MONATS, November. Unscharf, mit halb geschlossenen Augen.

## Rätsel

Kein Rätsel aus Kapitel 0 kommt in einem anderen Teil der Reihe vor. Verglichen wurde mit KA-I, KA-II (alle zehn Kapitel),
KA-III Kapitel 1 bis 3 und allen Nebenspielen. Das alte Rätsel mit den Rohren war mit einem aus KA-II verwandt und ist weg.

| Nr. | Name | Idee | Nächster Verwandter in der Reihe, und was anders ist |
| --- | --- | --- | --- |
| 1 | Zwei Vorschriften, ein Regal | Zwei Ordnungen gleichzeitig, und zwei Dosen, die nie wieder nebeneinander stehen dürfen | Schließfächer (Kapitel 2) verteilt Sachen nach Aussagen, hier zählt nur die Nachbarschaft |
| 2 | Erst mal Kaffee | Alles braucht beim Anlaufen viel und danach wenig. Die Reihenfolge finden. | Schaltgalerie (KA-II) hatte ein Budget für den Druck, aber keinen Anlauf |
| 3 | Bitte nicht knicken | Zwei Falze lassen in jeder Zeile denselben Streifen verschwinden. Der Rest ergibt einen neuen Text. | keiner |
| 4 | Zug um Zug | Tauschen, wenn keiner dem anderen traut: zwei Schlösser, eine Kiste, und was offen herumliegt, geht ins Fundbüro | Die Gruft (Kapitel 3) hat auch eine feste Reihenfolge, aber keine zwei Seiten, die abwechselnd ziehen |
| 5 | Nie zwei, nie keiner | Drei Nockenscheiben so auf eine Welle setzen, dass bei jedem Klick genau eine hebt | Im Gleichschritt (Kapitel 2) lässt beide gleichzeitig laufen, hier darf es genau das nicht |

Jedes Rätsel hat eine Übungsrunde, einen Satz Ziel, nummerierte Schritte, eine Anzeige, die sagt, was gerade nicht stimmt, und drei
Hilfestufen. Nichts läuft auf Zeit, und nichts geht kaputt. Die Unit-Tests zählen jedes Rätsel vollständig durch, mit eigenen, vom
Spielcode unabhängigen Regeln (`tests/unit/k0puzzles.test.ts`).

| | |
| --- | --- |
| ![Zwei Vorschriften, ein Regal](images/k0/regal.png) | ![Bitte nicht knicken](images/k0/knick.png) |
| ![Zug um Zug](images/k0/kiste.png) | ![Nie zwei, nie keiner](images/k0/welle.png) |

<img src="images/k0/phone-kaffee.png" alt="Erst mal Kaffee auf dem Handy" width="300">

### Lösungen

**1 · Zwei Vorschriften, ein Regal.** Beide Regale haben genau eine Lösung.

| Regal | Von oben nach unten |
| --- | --- |
| Kleinteile (Übung) | HAKEN, SCHRAUBEN / DÜBEL, NÄGEL |
| Alles andere | ENTKALKER, F3, TEE / UNBEKANNT, X, ZEUG / BINDFADEN, KEKSE (LEER), WELSFUTTER |

**2 · Erst mal Kaffee.** Auch hier geht jeweils nur eine Reihenfolge.

| Netz | Einschalten |
| --- | --- |
| Übung (8) | Pausengong, Heizlüfter, Handlampe |
| Die ganze Anlage (12) | Kaffeemaschine, Kolbenwerk, Beleuchtung, Messwerk M-3, Schott 0-1, Radio |

**3 · Bitte nicht knicken.** Geknickt wird hinter der genannten Spalte. Der Streifen zwischen den Falzen verschwindet.

| Beschwerde | Falze | Was übrig bleibt |
| --- | --- | --- |
| Nr. 1 (Übung) | 19 und 21 | DIE TESTPERSON IST FREUNDLICH / PÜNKTLICH / ORDENTLICH / UND AUSSTEHLICH |
| Nr. 64 | 4 und 23 | ICH LASSE / DAS LICHT / FÜR DICH AN |
| Nr. 112 | 4 und 25 | DER SCHLÜSSEL / DER LIEGT / IN DER KISTE |

**4 · Zug um Zug.** Man legt sein Schloss *offen* auf den Tisch. Zuschnappen lassen kann es jeder, aufschließen nur, wem es gehört.
Die Übung geht auf mehrere Arten, eine davon steht hier. Für die Rückgabe gibt es nur diesen einen Plan.

| Vorgang | Zug für Zug |
| --- | --- |
| Übung: nur der Ausweis | Du: nichts tun, Zug beenden. Anlage: ihr Schloss offen hinlegen. Du: Ausweis hinein, das Schloss der Anlage zuschnappen lassen. Anlage: aufschließen, Ausweis nehmen. |
| Rückgabe: Ausweis gegen Schlüssel | Du: dein Schloss offen hinlegen. Anlage: ihr Schloss offen hinlegen, Schlüssel hinein, dein Schloss zuschnappen lassen. Du: aufschließen, Schlüssel nehmen, Ausweis hinein, das Schloss der Anlage zuschnappen lassen. Anlage: aufschließen, Ausweis nehmen. |

**5 · Nie zwei, nie keiner.**

| Welle | Einstellung |
| --- | --- |
| Übung (8 Klicks) | Blau dreimal ◀ |
| Gitter (16 Klicks) | Blau umdrehen und sechsmal ◀, Grün umdrehen und dreimal ◀. Gelb hebt bei 1, 3, 6, 10, 12 und 15, Blau bei 2, 4, 7, 9, 14 und 16, Grün bei 5, 8, 11 und 13. |

## Technik

* Zustand: `src/state/k0.ts`. Er wird beim Laden gegen die Regeln der Rätsel geprüft, auch ein von Hand veränderter Spielstand landet
  also immer auf einem Stand, den es wirklich geben kann. Alte Spielstände übersetzt `src/state/save.ts`.
* Orte: `src/game/rooms/{wartungszelle,schleuse}.ts`, `src/game/rooms/k0/pausenraum.ts`. Bedingungen: `src/game/k0/story.ts`.
  Szenen: `src/game/k0/szenen.ts`. Texte: `src/content/k0/`. Bretter und Stempelarm: `src/ui/k0/`. Film: `src/film/haltestelle.ts`.
* Schleuse 0-2 und der Gang gehören auch zu Kapitel 1. Dort stehen Pult, Akte und Pausenraum so da, wie du sie verlassen hast.
* Wer Kapitel 1 mit einem alten Spielstand begonnen hat, kann die Unterschrift dort jederzeit nachholen. Sie ist nie nötig.
* Alles, was man benutzen kann, lässt sich auch ansehen (Rechtsklick, langes Drücken). Das prüft `tests/unit/rooms.test.ts` für alle Kapitel.

## Umfang

Der Hauptweg zeigt etwa 240 Texte mit rund 2.500 Wörtern, mit allen sieben Beschwerden sind es etwa 310 Texte und 3.250 Wörter. Das
sind ungefähr 10 bis 15 Minuten Lesezeit, dazu kommen fünf Rätsel, der Vorspann und alles, was man sich sonst noch ansieht.
Gemessen hat das noch niemand an einem Menschen, sondern nur am automatischen Durchlauf.

## Tests

| Was | Wo |
| --- | --- |
| Jedes Rätsel hat genau eine Lösung (nur die Übung von „Zug um Zug“ geht auf mehrere Arten), nichts sperrt einen ein, kaputte Spielstände werden erkannt | `tests/unit/k0puzzles.test.ts` |
| Schritt für Schritt: Jeder Gegenstand ist erreichbar, jede Tür zur richtigen Zeit offen, „Als Nächstes“ stimmt | `tests/unit/rooms.test.ts` |
| Texte: Länge, Anführungszeichen, Mitteilungen nur in Großbuchstaben, und niemand spricht außer dem Haus und dir | `tests/unit/story.test.ts` |
| Alte Spielstände der ersten Fassung | `tests/unit/save.test.ts`, `tests/e2e/chapter.desktop.spec.ts` |
| Alle sechs Stempel mit Maus und Tastatur, mit allen sieben Beschwerden, und weiter in Kapitel 1 | `tests/e2e/chapter.desktop.spec.ts` |
| Alle sechs Stempel nur mit dem Finger, hochkant und quer, jedes Brett auf dem Handy | `tests/e2e/chapter.mobile.spec.ts` |
| Der Film auf jeder Bildschirmgröße | `tests/e2e/film.all.spec.ts` |
| Bildschirme und Papiere: Das Fenster hat sofort seine volle Größe, „Schließen“ rutscht nicht weg, während getippt wird | `tests/e2e/layout.all.spec.ts` |
| Wer mit der Leertaste durch ein Gespräch geht, schließt kein Papier, bevor es zu lesen war | `tests/e2e/keys.desktop.spec.ts` |

Gehört hat die Töne noch niemand, und kein Mensch hat das Kapitel bisher von Anfang bis Ende gespielt.
