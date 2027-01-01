# Kapitel 4 · BITTE WENDEN

Entwicklungsnotizen: Geschichte, Orte, Rätsel, Lösungen, Tests. **Voller Spoiler.** Wer nur spielen will, sollte hier nicht weiterlesen.

## So kommt man hin

| Ausgangspunkt | Weg |
| --- | --- |
| Kapitel 3 gerade abgeschlossen | Das Ende bietet **Weiter zu Kapitel 4** an. |
| Alter Spielstand mit abgeschlossenem Kapitel 3 | Hauptmenü → **Kapitel** → **Kapitel 4**. Der Spielstand bleibt, wie er ist, und bekommt nur ein neues Fach dazu. |
| Entwicklung | `npm run dev`, dann `/?e2e=1` öffnen und in der Konsole `__ka3.debugK4('foyer', { flags: { 'k4.intro': true, … }, k4: { … }, arrival: 'saved' })`. Beispiele stehen in `tests/e2e/k4.mobile.spec.ts`. |

## Worum es geht

Ist es noch schön, wenn man weiß, wie es gemacht ist?

Am Tag nach Kapitel 3 soll die Anlage zum ersten Mal für Besucher öffnen. Dafür haben alle die ganze Nacht ein Foyer gemalt:
Säulen, einen Kamin, einen Löwen, alles aus Sperrholz. Dann steht auf N3-CR0Ws Fernseher ein Telegramm: SERVUS KOMME. HEUTE.
PRÜFE. ALLES. Unterschrieben: SDBH-R.

Alle stellen sich nach vorn und halten die Luft an. Nur kommt der Externe Prüfer nicht von vorn. „Ich bin hinten herum gegangen.
Das mache ich immer.“ Also hat er schon alles gesehen, was sie dort vor ihm versteckt haben.

In seiner Tasche ist ein altes Foto von Kammer 04 aus KA-I, von hinten. Vorn steht die Kammer noch, gleich neben dem Foyer. Hinter
ihrer Wand ist seit dem Abschalten aber alles leer, und sie ist das Erste, was geöffnet werden soll. „Eine Kammer, hinter der nichts
ist, kann ich nicht genehmigen. Das wäre dann eine Wand.“ Also stellt ihr dahinter alles wieder so hin wie auf dem Foto. Mittags ist
das nur eine praktische Vorlage. Abends stimmt eine Kleinigkeit nach der anderen, die auf einem so alten Foto gar nicht stimmen dürfte.

Damit niemand raten muss, wo er ist und warum, sagt das Kapitel drei Dinge gleich am Anfang:

* **Was gestern war.** Der Vorspann beginnt mit der Nacht davor: die Antwort auf Kanal 0, das Schild UMBAU an der Eingangstür, der
  Umbau, der in dreizehn Stunden fertig wird, und der Antrag, den R-3MI um drei Uhr früh einwirft.
* **Was zu tun ist.** H1 zählt es einmal durch: aufmachen wollen, Stempel brauchen, Kammer 04 muss laufen, hinter ihrer Wand fehlen
  noch vier Sachen.
* **Wo alles liegt.** Z0TTL-77 gibt dir einen Lageplan mit. Er zeigt die Räume, die offenen Türen, wo du stehst, und daneben die
  Stückliste laut Foto mit einem Haken für alles, was schon da ist. Er liegt danach im Inventar (*Ansehen*).

Die Antwort auf die Frage oben steht am Ende auf seiner Anzeige, ein Wort nach dem anderen: *DANN. ERST. RECHT.*

### Was sich durch das Kapitel zieht

| Faden | Anfang | Auflösung |
| --- | --- | --- |
| Das alte Foto | Es war schon in der Tasche, als er sie bekommen hat. R-3MI, V-TGM und er selbst sind darauf, und keiner von ihnen erinnert sich daran. | „Das neue IST das alte. Es ist nur noch nicht alt.“ |
| MORGEN | Auf den Rand jedes Fotos schreibt er die Tageszeit. Auf dem ältesten steht MORGEN, und das Licht hat nie dazu gepasst. | „Es ist keine Uhrzeit. Es ist ein Datum.“ |
| Der gelbe Ärmel | Unten rechts auf dem alten Foto ist etwas Gelbes, verwackelt. | Es ist dein Ärmel. Das Foto hast du gemacht. |
| Er sieht zurück | V-TGMs einziger Übersetzungsfehler aus KA-I steht auf der Vorderseite des alten Fotos. Gemeint war: Er kommt zurück. | “Do not fix.” Und bei der Probe schaut R-3MI durch das Loch im Startfeld, um zu zielen: Der Satz war nie ein Fehler. |
| Der nasse Boden | R-3MI hat heute Nacht nicht nur die Kammer gestrichen, sondern auch den Bühnenboden. Zweimal. | Wer losgeht, rutscht, bis ihn etwas aufhält, wie der Würfel in Kammer 03. Dort gab es Wände. Hier bremst man aneinander: Am Ende steht jeder auf seinem Platz, und keiner ist allein dorthin gekommen. |
| Der Haken in Feld zwei | R-3MIs Antrag war schon angekreuzt, als er ihn aus der Schublade geholt hat: KAMMER 04. | „Der Haken war schon da.“ Bleibt so. |
| Feld neun | FÜR WEN? Viermal ausradiert, das Papier ist ganz dünn. | Du schreibst es hin. Drei Antworten, und jede ist richtig. |
| Hinten | Mittags versteckt dort jeder, was ihm peinlich ist. | Am Abend holen sie es selbst nach vorn: Alle Kulissen sind umgedreht. |
| b. w. | Steht auf seinem Rücken. Er weiß nichts davon. | „Und wer prüft DICH?“ R-3MI klebt ihm den letzten Aufkleber auf den Rücken. |
| Sechs Klappen | Die Anzeige sagt, was er wirklich denkt. Sie hat nur sechs Stellen, und Lob ist meistens länger. | Am Ende sind alle sechs weiß. „Ich finde gerade nur Wörter mit mehr als sechs Buchstaben.“ |
| S-D-B-H-R | Jeder hat eine eigene Idee, wofür das steht. | „Fast.“ |
| Vorn hereinkommen | Der Radweg führt von hinten in die Anlage. | Abends klingelt er vorn, putzt sich die Schuhe ab und fragt, ob schon geöffnet ist. „Man wird begrüßt. Das wusste ich nicht.“ |
| Sie | Er siezt jeden. | Der letzte Satz, bevor er losfährt: „Das habt ihr schön gemacht.“ |
| Zwei Erinnerungen | Du weißt, dass du in Kammer 04 gestanden hast. Vor dir siehst du sie trotzdem flach, wie auf einem Bildschirm, vor dem du zu Hause gesessen hast. „Von vorn sieht hier alles aus wie ein Bildschirm.“ | Bleibt offen. Du beschließt, später darüber nachzudenken. |
| SPIELER 3 | Hat sich gestern Nacht am Fernseher gemeldet und seitdem nichts gesagt. | Bleibt dran. Das Licht im Foyer auch. “Nobody comes at midnight.” – “Leave it on.” |

| | |
| --- | --- |
| ![Das alte Foto aus der Tasche, von vorn: Kammer 04, wie jeder sie kennt](images/k4/foto.png) | ![Der Film Rundherum: Aus den Punkten eines Fotos wird das nächste](images/k4/rundherum.png) |

Dass das alte und das neue Foto dasselbe sind, sagen die Figuren ganz deutlich. Warum das so ist, bleibt offen. „Ich prüfe nur, ob
es stimmt. Warum es stimmt, ist eine andere Abteilung.“

### Was jeder versteckt

| Wer | Hinten versteckt | Was der Prüfer daran findet |
| --- | --- | --- |
| Z0TTL-77 | alle Schilder, die danebengegangen sind | „Vorn steht, was Sie sagen wollten. Hinten steht, was Sie gelernt haben.“ |
| H1 und HATZZ | eine Tür ohne Wand, die sie nicht fertig bekommen haben | „Sie haben sie versteckt, weil sie noch nicht fertig war. Das ist etwas ganz anderes.“ |
| R-3MI | vierzehn rote Ordner: MEINE FEHLER | Er liest nur die eine Seite, die er lesen darf. Dann bekommt jeder Ordner einen Aufkleber. Der dritte bekommt zwei. |
| N3-CR0W | die Rückseiten seiner vierundzwanzig Bretter | Richtig zusammengesetzt sind sie eine Einladung, die er nie abgeschickt hat. Der Aufkleber kommt ganz klein in die Ecke. |
| GUN1-BANDE | Geschenke, für alle | „Ein Haufen, auf dem ‚Nichts‘ steht, und darin ist etwas für alle. Das habe ich so noch nie notiert.“ |
| V-TGM | ein Schulheft: DEUTSCH, SEHR GEHEIM | “Do not fix.” |

### Regeln für die Figuren

* **SDBH-R** (rundes weißes Schild als Kopf, sechs Klappen, Radl): der letzte Gast der Reihe, mit seinem Einverständnis. „Er“.
  Höflich, genau, trocken. Lacht nie jemanden aus und beanstandet nichts, was sich reparieren lässt. Sein höchstes Lob ist „recht präzise“.
  Er siezt alle. Was die Klappen zeigen, ist ehrlicher als das, was er sagt, und hat höchstens sechs Buchstaben (das prüft ein Test).
* Wofür SDBH-R steht, wird nicht verraten. Das Kapitel erfindet nichts über die Person dahinter. Seinen Titel hatte er schon in KA-II,
  allerdings nur im Quelltext: „EXTERNER PRÜFER · UNBEANSTANDET“.
* **GUN1-BANDE** (links), **HATZZ** und **Z0TTL-77** duzen ihn von Anfang an, **R-3MI** erst, als er es vor Freude vergisst. Alle anderen bleiben beim „Sie“.
* **V-TGM** sagt in diesem Kapitel einen einzigen Satz auf Deutsch, und zwar ins Mikrofon.
* Sonst gelten die Regeln aus [Kapitel 2](KAPITEL2.md#regeln-für-die-figuren) und [Kapitel 3](KAPITEL3.md#regeln-für-die-figuren).

### Wer wann dabei ist

Alle sind den ganzen Tag da, und jeder hat eine Szene, in der es um das geht, was er versteckt. Dazwischen kann man mit jedem reden:
je nach Stand der Geschichte über etwas anderes, und meistens mit Fragen zum Aussuchen.

| Zeilen | Hauptweg | freiwillig |
| --- | --- | --- |
| SDBH-R | 197 | 53 |
| R-3MI | 109 | 49 |
| du | 108 | 126 |
| H1 | 70 | 42 |
| HATZZ | 54 | 38 |
| GUN1-BANDE (beide) | 61 | 62 |
| N3-CR0W | 51 | 33 |
| Z0TTL-77 | 50 | 38 |
| V-TGM | 40 | 37 |

## Orte

```
Haltestelle ·· FOYER ──── gemalte Tür ──── RÜCKGANG ─┬─ Schilderlager      ┐ von Anfang an
                 │                                   │                      ┘
                 │                                   ├─ Wartungssektor     ┐ nach der Hälfte
                 └── KAMMER 04 ══ Loch ══ BÜHNE ─────┤                      ┘
                     (vorn)                (hinten)  └─ Dunkelkammer         nach dem Foto
```

Foyer und Rückgang sind dieselbe Wand von zwei Seiten, Kammer 04 und die Bühne auch. Wer von einem ins andere geht, dreht das ganze
Bild um wie eine Karte: Was links war, ist danach rechts, und die Schrift auf der Wand läuft rückwärts.

| | |
| --- | --- |
| ![Das Foyer am Mittag](images/k4/foyer.png) | ![Der Rückgang, dieselbe Wand von hinten](images/k4/rueckgang.png) |
| ![Kammer 04 von vorn](images/k4/kammer.png) | ![Die Bühne dahinter, bei der Probe](images/k4/buehne.png) |
| ![Das Schilderlager von Z0TTL-77](images/k4/schilder.png) | ![Der Wartungssektor aus KA-II, vorn sein Textkasten](images/k4/sektor.png) |
| ![Die Dunkelkammer](images/k4/dunkelkammer.png) | ![Das Foyer am Abend, umgedreht](images/k4/foyer-abend.png) |

**Kammer 04** ist die Kammer aus KA-I, von vorn: so groß, dass man über die Seite laufen kann. Überschrift, Knöpfe, Textkasten
und Hinweis stehen als Kulissen im Raum, der Mauszeiger hängt an vier Fäden, und auf der Rückwand sind Zeilen vom Quelltext
aufgemalt. Hinter dem Loch sitzt, wer den Strahl macht. Dass ein Raum von vorn aussieht wie ein Bildschirm, erklärt im Spiel niemand:
„Die Vorderseite ist eine Höflichkeit. Wir erklären sie grundsätzlich nicht.“

**Was daran aus KA-I stimmt.** Kammer 04 zeigt hier nur, was die Seite damals gezeigt hat: das Raster mit sechs mal fünf Feldern,
den Start links in der Mitte, die drei Ausgänge rechts, Wände, die Spiegel als „/“ und „\“, den Strahl, der die Felder auf seinem Weg
eins nach dem anderen rot färbt, und im letzten Sektor den schwarzen Empfänger mit dem Schildchen „Core“. Dazu die Knöpfe „Strahl
senden“ und „Hinweis anfordern“, die Sektoren von Anfang bis Dämpfung, das Stabilitätsprotokoll und die Sätze der Seite, Wort für
Wort: „Bitte sehen Sie nicht direkt in den Teststrahl. Er sieht zurück.“, die beleidigte Wand, die Strahlschleife, der ungültige
Ausgang, „Der schwarze Kern reagiert. Die Anlage klingt plötzlich sehr beeindruckt.“ und zum Schluss „Strahlroute stabil.“ Bilder gab
es auf der Seite keine, also gibt es hier auch keine. Wie der Kern reagiert, hat KA-I nie gezeigt, und im Spiel fragt auch jemand
danach: „Es steht da. Das hat immer gereicht.“ Der Strahl folgt denselben Regeln wie damals. Die vier Spiegel auf dem alten Foto
sitzen und stehen so, wie die alte Seite sie beim Öffnen der Kammer gezeigt hat. Wände und Empfänger sind neu gesetzt. Lösungen
aus KA-I kommen nirgends vor: Mit dieser Stellung kommt man auf der alten Seite durch keinen Sektor (nachgerechnet). Ein Rätsel
mit Strahlen und Spiegeln gibt es in Kapitel 4 nicht: Kammer 04 ist hier Kulisse.

Hinter der Wand ist das Raster ein Bettlaken mit dreißig Feldern, die Lampe dahinter lässt es vorn leuchten, die Spiegel drehen
sich an vier Kurbeln, und der Strahl ist R-3MIs Taschenlampe mit einem roten Bonbonpapier davor. Sie leuchtet durch ein Loch im
Tuch, und dieses Loch ist von vorn das Startfeld: Auf der Seite sah es aus wie jedes andere Feld.


**Der Lageplan** von Z0TTL-77 (Inventar, *Ansehen*) zeigt dieselben Räume als Kästen: oben hinten, unten vorn, dazwischen die
Kulissen. Grüne Linien sind offene Türen, graue mit rotem Riegel sind noch zu, und der Raum, in dem man steht, ist gelb umrandet.
Darunter steht die Stückliste laut Foto. Ein Test geht den ganzen Tag durch und vergleicht den Plan mit den Türen der Räume.

**Der Wartungssektor** stammt aus KA-II und steht noch da, wo er stand.

## Ablauf

1. **Vorspann.** Die Nacht davor an der Eingangstür (was gestern war, und warum umgebaut wurde), dann die Haltestelle, das Radl,
   die Fußmatte.
2. **Foyer, zwölf Uhr.** Alles frisch gemalt. Das Telegramm. Alle verschwinden hinter den Kulissen, und dann klingelt es: hinten.
   *Rätsel 1.*
3. **Rückgang.** SDBH-R, die Fotos aus der Tasche, der Antrag. H1 zählt durch, was zu tun ist. Du bekommst das alte Foto, den
   Spiegel am Stab und den Lageplan.
4. **Schilderlager und Zollstock** in beliebiger Reihenfolge. Das nasse Schild tropft genau da, wo es auf dem Foto tropft.
   *Rätsel 2 und 3.*
5. **Wartungssektor und Bühne** in beliebiger Reihenfolge. R-3MIs Ordner, N3-CR0Ws Bretter. *Rätsel 4 und 5.*
6. **Alle auf die Bühne.** Die Geschenke, das Heft, der frisch gestrichene Boden, die Probe. *Rätsel 6.*
7. **Das Kreidekreuz.** Wo stand damals die Kamera? Und wer stand dahinter? *Rätsel 4, letzte Runde.*
8. **Premiere.** Du drückst ab.
9. **Dunkelkammer.** Rotes Licht. Ein Bild kommt langsam zum Vorschein, und ihr kennt es schon. Die Fotos bilden einen Ring. *Rätsel 7.*
10. **Foyer, kurz vor Mitternacht.** Alles umgedreht. Feld neun, der Rückspiegel, das Gruppenfoto, MORGEN.

Freiwillig:

* **Neun Rückseiten.** Wer den Spiegel hat, findet an neun Dingen das Verb *Dahinterschauen*.
* **Eine Dose**, kaum größer als ein Fingerhut, mit einem Logstreifen. Man kommt nur von hinten dran.
* **Die Girlande** (Rätsel 8): Z0TTL-77 möchte eine, die man auch von hinten lesen kann.
* **Das alte Foto** lässt sich jederzeit aus der Tasche holen und umdrehen.
* **Eine elfte Rückseite** gibt es nur im Quelltext der Seite. Dort steht ein Brief von SDBH-R, der sich erst mit den richtigen zwei
  Wörtern öffnet. Der Text ist wirklich verschlüsselt (AES-GCM, der Schlüssel entsteht aus den Wörtern), und die Lösung steht absichtlich
  nirgends, auch nicht hier und nicht in den Tests. Man findet sie, wenn man vorn und hinten gründlich hinsieht.

| Rückseite | Wo |
| --- | --- |
| Säule | Foyer, die Säule ganz links |
| Topfpalme | Foyer |
| Plakat | Foyer, BALD OFFEN |
| Hinweisschild | Schilderlager, KEIN SCHILD |
| Textkasten | Wartungssektor (dort steckt auch die Dose) |
| Mauszeiger | Kammer 04 |
| Knopf STRAHL SENDEN | Kammer 04 |
| Spiegel | Bühne |
| Uhr | Dunkelkammer |

## Rätsel

Sieben der acht Rätsel kommen in keinem anderen Teil der Reihe vor. Verglichen wurde mit KA-I, KA-II (alle zehn Kapitel),
KA-III Kapitel 0 bis 3 und allen Nebenspielen. Rätsel 6 ist mit Absicht ein Klassiker: der rutschende Würfel aus Kammer 03
von KA-I, mit denselben Regeln und einer neuen Wendung. Im Finale der Reihe dürfen die alten Rätsel wiederkommen, solange
sie etwas Neues verlangen.

| Nr. | Name | Idee | Nächster Verwandter in der Reihe, und was anders ist |
| --- | --- | --- | --- |
| 1 | Versteckspiel | Alle sagen die Wahrheit, aber wer dich ansieht, meint mit „links“ dein Rechts | Die lügenden Tafeln (KA-I): Dort lügt jemand, hier niemand |
| 2 | Stichprobe | Nur die Schilder umdrehen, die eine Regel überhaupt brechen könnten | keiner |
| 3 | Zollstock | Glieder strecken oder klappen, bis er ins Etui passt | Bitte nicht knicken (Kapitel 0) faltet Papier. Hier zählt nur, wie breit es wird |
| 4 | Standpunkt | Aus einem Bild den Punkt finden, von dem aus es aufgenommen wurde. In der letzten Runde geht es nur über einen Spiegel | Doppelblick (Kapitel 1) bewegt die Augen, bis das Bild stimmt. Hier ist das Bild fest und der Ort gesucht |
| 5 | Zwei Seiten | Eine Wand aus Brettern soll vorn das eine und hinten das andere sagen | keiner |
| 6 | Bremsweg | Der Bühnenboden ist frisch gestrichen. Wer angeschoben wird, rutscht, bis eine Wand, ein Möbel oder jemand anderes im Weg ist. Vier sollen gleichzeitig auf ihren Plätzen stehen, und fast jeder Platz ist nur zu erreichen, wenn dort vorher jemand als Bremse steht | Trägheitsprüfung (KA-I, Kammer 03): gleiche Rutschregel, gleiche Regel für die Plätze („nur, wenn der Würfel darauf zum Stillstand kommt“). Dort rutscht ein Würfel allein über vier Platten in einer versteckten Reihenfolge. Hier rutschen vier, keine Reihenfolge ist versteckt, und sie müssen einander aufhalten |
| 7 | Die Leine | Auf jedem Foto hängt winzig das Foto davor. Eine Reihe finden, die am Ende ein Ring ist | keiner |
| 8 | Die Girlande (freiwillig) | Wörter, die auch von hinten ein Wort sind | keiner |

Jedes Rätsel hat eine Übungsrunde, einen Satz Ziel, nummerierte Schritte, eine Anzeige, die sagt, was gerade nicht stimmt, und drei
Hilfestufen. Nichts läuft auf Zeit. Dass es genau eine Lösung gibt, prüfen die Unit-Tests durch vollständiges Durchzählen mit eigenen,
vom Spielcode unabhängigen Regeln (`tests/unit/k4.puzzles.test.ts`).

Was jedes Brett zeigt, damit niemand im Kopf umrechnen oder raten muss:

| Rätsel | Auf dem Brett |
| --- | --- |
| Versteckspiel | Unter jedem Gesicht zeigt ein gelber Pfeil, wohin „links“ für diese Person geht. Jeder geflüsterte Satz nennt seinen Hinweis vollständig; der Witz kommt danach und hat nie mit links oder rechts zu tun. Die beiden Pinguine heißen hier nie beim Namen. |
| Stichprobe | Unter jedem Schild steht ausgeschrieben, welche Seite man sieht und was darauf ist (VON VORN: ROT, VON HINTEN: EIN GRUND). Die Regeln heißen „Jedes ROTE Schild hat …“ und „Nur GRÜNE Schilder dürfen …“. |
| Zollstock | Was aus dem Etui ragt, ist rot. Der vierte Schritt nennt den Gedanken: beim längsten Glied anfangen. |
| Zwei Seiten | Unter den Tafeln steht, was hinten stehen soll. Wer eine Tafel wählt, sieht grün umrandet alle, die vorn dasselbe zeigen. Ein grüner Fuß markiert jeden Buchstaben, der hinten schon stimmt. Nur die mittlere Runde behält ihren Satz für sich. |
| Bremsweg | Jede Figur trägt unten rechts dasselbe Zeichen wie ihr Platz. Steht jemand auf einem fremden Platz, liegt dessen Rahmen und Zeichen sichtbar obenauf. Pfeile, in deren Richtung die gewählte Figur gar nicht rutschen kann, sind dunkel. Verrennen kann man sich nicht: Von jeder erreichbaren Stellung aus geht es noch (nachgezählt), und „Zug zurück“ nimmt beliebig viele Züge zurück. |

<p>
<img src="images/k4/phone-zwei.png" alt="Zwei Seiten auf dem Handy: Vorn steht STRAHLUMLEITUNG, hinten noch Unsinn" width="300">
<img src="images/k4/phone-bremsweg.png" alt="Bremsweg auf dem Handy: die Bühne von oben nach drei Zügen, N3-CR0W ist ausgewählt, rechts die vier Pfeile" width="300">
</p>

| | |
| --- | --- |
| ![Zollstock: Was aus dem Etui ragt, ist rot](images/k4/zollstock.png) | ![Die Leine: Auf jedem Foto hängt winzig das Foto davor](images/k4/leine.png) |

### Lösungen

**1 · Versteckspiel.** Von dir aus gesehen, von links nach rechts.

| Runde | Hinter den Kulissen |
| --- | --- |
| Die Übung von heute früh | HATZZ, R-3MI, GUN1-BANDE |
| Wer steckt wo? | V-TGM, H1, GUN1-BANDE, N3-CR0W, R-3MI, HATZZ, Z0TTL-77 |

Wer mit der Nase an der Kulisse lehnt, schaut zu dir: Sein Links ist dein Rechts. Wer mit dem Rücken daran lehnt, schaut in dieselbe
Richtung wie du, und links ist auch bei dir links.

**2 · Stichprobe.** Umdrehen muss man genau diese (gezählt von links oben):

| Runde | Regel | Schilder |
| --- | --- | --- |
| 1 | Jedes rote hat hinten einen Grund. | 2 (BITTE NICHT) und 3 (liegt mit der leeren Rückseite oben) |
| 2 | Nur gelbe haben hinten einen Namen. | 3 (VORSICHT, SCHILD), 4 (FÜR V-TGM) und 6 (WINKEN ERLAUBT) |
| 3 | Beides: Jedes rote hat einen Grund, und nur grüne sind hinten leer. | 2 (RADWEG ENDET), 4 (FÜR ALLE), 5 (STILLES ÖRTLICH) und 6 (leer) |

**3 · Zollstock.** `o` heißt ausgestreckt, `Z` zugeklappt, Gelenk 1 zuerst.

| Runde | Glieder | Etui | Gelenke |
| --- | --- | --- | --- |
| Ersatz für den Ersatz (Übung) | 5 4 6 3 8 | 9 | o Z o Z |
| Der Ersatz | 5 3 6 4 9 3 5 4 | 10 | o Z o Z Z o Z |
| Der richtige | 10 3 13 8 5 6 8 4 10 7 | 14 | o Z Z o Z o Z o Z |

Beim letzten gibt es 512 Möglichkeiten, und genau eine passt.

**4 · Standpunkt.** Reihen zählen von der Wand aus, Felder von links.

| Plan | Feld | Woran man es sieht |
| --- | --- | --- |
| Übung | Reihe 5, Feld 6 | Kiste vor Lampe, Eimer vor Leiter |
| Wartungssektor | Reihe 9, Feld 7 | Fass vor Leiter, Pult vor Schild |
| Bühne | Reihe 8, Feld 8 | Eine Schnur geht geradeaus, die andere über den Spiegel. Zwei gerade treffen sich hier nirgends. |

**5 · Zwei Seiten.** Vorn darf sich nichts ändern, also dürfen nur Bretter mit demselben Buchstaben die Plätze tauschen.

| Wand | Hinten | Tauschen |
| --- | --- | --- |
| MITTE (Übung) | HALLO | die beiden T |
| STRAHL SENDEN | DU FEHLST MIR | die beiden S, die beiden E, die beiden N |
| KAMMER 04 / STRAHLUMLEITUNG | NOCH EINE / RUNDE MIT DIR ? | die beiden M · A und R von oben mit A und R von unten · unten die beiden T, die beiden L und die beiden U |

**6 · Bremsweg.** Pfeile so, wie das Brett sie zeigt. Es sind die kürzesten Wege; längere gehen auch.

| Boden | Züge | Kürzester Weg |
| --- | --- | --- |
| Übung: die Lampe allein | 3 | Lampe ↑ → ↓. Unter ihrem Platz steht der Eimer, an dem bremst sie. |
| Übung: zu zweit | 5 | Lampe ←, R-3MI ↑ →, Lampe ↑ →. R-3MI steht dann rechts neben ihrem Platz, und sie bremst an ihm. |
| Alle auf ihre Plätze | 9 | R-3MI →, GUN1-BANDE ↑, N3-CR0W ↓, R-3MI ↓, V-TGM ←, N3-CR0W ← ↑ →, V-TGM ↓ |

Im letzten Boden hängt alles aneinander: R-3MI bremst zuerst an V-TGM, dann auf seinem Platz an N3-CR0W. N3-CR0W kommt nur
auf seinen Platz, weil R-3MI schon daneben steht, und V-TGM rutscht erst zum Schluss an allen vorbei in die Ecke. Auf dem
großen Boden gibt es 292.609 erreichbare Stellungen. Von jeder einzelnen aus kommt man noch ans Ziel.

Die Sätze auf dem Brett, die in Anführungszeichen stehen, sind Wort für Wort aus Kammer 03: die Begrüßung, die vier
Antworten auf das Berühren des Würfels, „kurze Reise mit klarer Grenze“ und der erste Hinweis. Die Reihenfolge der Platten
von damals kommt nicht vor, und der Boden ist ein anderer.

**7 · Die Leine.** Das winzige Foto auf jedem Bild ist sein linker Nachbar.

| Leine | Von links nach rechts |
| --- | --- |
| Übung | Wartungssektor, Haltestelle, Regie |
| Sieben Fotos | Kammer 04, Wartungssektor, Haltestelle, Regie, Fundbüro, Halle, Kammer 04 |

Welcher der beiden Abzüge von Kammer 04 vorn hängt, ist egal. Danach die beiden Enden zusammenknoten.

**8 · Die Girlande.** TOR/ROT, REGAL/LAGER, NEBEL/LEBEN, GRAS/SARG, LIES/SEIL, STETS/STETS.

## Technik

* `src/game/rooms/k4/` die sieben Räume, `src/game/k4/` Szenen (`szenen1.ts` bis `szenen3.ts`), Bedingungen (`story.ts`), wer wann wo steht
  (`posten.ts`) und Abschluss, `src/ui/k4/` die Rätseltafeln und das Fotofenster, `src/game/puzzles/k4/` die reine Rätsellogik,
  `src/content/k4/` Gespräche, Antrag und Rückseiten, `src/art/fotos/` die Fotos.
* **Umgedrehte Räume:** Ein Raum kann mit `wenden` auf seine Rückseite zeigen. Der Übergang klappt dann das ganze Bild um, statt es
  auszublenden. Mit *Bewegung reduzieren* bleibt es beim Ausblenden.
* **Rotlicht:** Die Dunkelkammer benutzt `mono` aus Kapitel 3 mit einer Reihe von Rottönen, von Schwarz bis fast Weiß. Wer im falschen
  Moment die Tür aufmacht, sieht den Raum kurz als Negativ.
* **Drei Tageszeiten:** Das Foyer hat mittags, abends und nachts eine andere Glastür (`bgs`: ein eigener Hintergrund je Lichtstimmung).
  Der Rückgang benutzt dasselbe für das Urteil: Ab da zeigt sein zweiter Hintergrund die bemalten Seiten der Kulissen.
* **Fotos im Foto:** Jedes Foto wird aus Punkten gemalt, 192 × 128. Das winzige Bild darauf ist aus dem echten Bild davor
  berechnet, nicht nachgemalt. Deshalb kann man die Leine wirklich lösen, indem man vergleicht.
* **Klappen:** `src/art/actors/klappen.ts` ist eine Fallblattanzeige mit sechs Stellen. Die Wörter kommen aus den Gesprächen (`PR(text, WORT)`).
* **Szenen, die man unterbricht:** Eine Szene braucht manchmal schon mittendrin den Raum, wie er danach aussieht. Dafür gibt es
  `state.preview(flag)`: Das Merkzeichen gilt für das Bild, wird aber nicht gespeichert. Erst `setFlag` am Ende macht es dauerhaft. Wer
  mittendrin schließt, hört die ganze Szene noch einmal.
* **Handy:** Tafeln mit vielen kleinen Stellen (`exact`) nutzen die ganze Breite, und jede Stelle wächst bis zur Mitte der Lücke daneben.
  Der Plan aus *Standpunkt* hat eine zweite Anordnung für quer gehaltene Handys (`quer`): die beiden Bilder links übereinander, der Plan
  daneben. Dadurch sind seine Felder dort ein Drittel größer.
* **Der Brief:** `src/ui/brief.ts` öffnet, `src/content/brief.ts` enthält nur den verschlossenen Text, `scripts/brief.mjs` macht einen neuen.
* **Spielstand:** Format v2, Kapitel 4 legt `k4` an (`src/state/k4.ts`). Merkzeichen, Tasche und erlaubte Räume folgen aus den gelösten Tafeln;
  eine Stellung, die es nicht geben kann, fängt von vorn an.

## Was wirklich getestet wurde

Automatisch, in einem Chromium ohne Bildschirm und mit Software-Grafik, gegen die fertig gebaute Seite. Kapitel 4 ist außerdem im
Beta-Test gespielt worden. Was daraufhin geändert wurde (der neue Anfang vom Vorspann, die Szene im Rückgang, der Lageplan und die
Tafeln von Versteckspiel, Stichprobe und Zwei Seiten), **hat danach noch kein Mensch gespielt.**

* **Rätsel** (`tests/unit/k4.puzzles.test.ts`): Jede Tafel ist lösbar. Wo es nur eine Lösung geben soll, gibt es genau eine: bei den
  Namensschildern, am Zollstock, auf beiden Plänen, auf der Rückseite der Bretter und an der Leine. Beim Bremsweg ist
  jede Stellung nachgezählt, die man erreichen kann: Keine ist eine Sackgasse, und kürzer als angegeben geht es nie. Auf keinem Bild stehen zufällig noch zwei andere Dinge hintereinander, die in die Irre führen.
* **Geschichte** (`tests/unit/story.test.ts`, `rooms.test.ts`): An allen 22 Stationen der Handlung ist jedes benutzbare Ding und jeder
  Ausgang zu Fuß erreichbar, jede Figur hat etwas zu sagen, und keine Szene ist nur ein Einzeiler.
* **Spielstände** (`tests/unit/save.test.ts`): Ein Spielstand aus der veröffentlichten Version mit vier Kapiteln bekommt das neue Fach.
  Unmögliche Stellungen fangen von vorn an. Rätsel 6 ist schon zweimal ein anderes Brett gewesen: Wer eines davon gelöst hatte, hat auch das neue gelöst.
* **Das ganze Kapitel, von Mittag bis Mitternacht:** vom Kapitelmenü bis zum Abschluss, mit echten Klicks und echten Zügen auf jeder
  Tafel.
* **Das ganze Kapitel andersherum, mit allem Freiwilligen:** Zollstock vor Schildern, Wand vor Leiter, die Girlande, alle neun
  Rückseiten, die Dose im Textkasten erst liegen gelassen und dann geöffnet, alles angesehen, was herumsteht, am Ende *Weiter umsehen*
  und noch einmal zurück zum Abschluss.
* **Mittendrin neu geladen:** in jeder Szene vom Mittag bis zum Abschied und in jeder Tafel nach dem letzten Zug. Danach geht es jedes Mal
  richtig weiter, nichts fehlt und niemand steht doppelt da.
* **Direkt weiter, ohne Neuladen** (`tests/e2e/weiter.desktop.spec.ts`): vom echten Ende von Kapitel 3 in Kapitel 4.
* **Handy hoch und quer, nur mit Tippen:** jede Tafel von Anfang bis Ende, dazu der Anfang, der Abend und der
  Abschied. Beim Plan wird das Handy mitten im Rätsel gedreht.
* **Filme und Fotos:** jede Bildunterschrift und jedes Foto auf allen Bildschirmgrößen.
* **Zufällige Eingaben** (ein Wegwerftest, nicht im Repository): an 13 Stationen vom Mittag bis nach dem Abschluss je 22 zufällige
  Handgriffe. Irgendetwas ansehen oder benutzen, Dinge aus der Tasche irgendwo hinhalten, durch irgendeine Tür gehen, auf den Tafeln wild
  herumtippen, 18-mal mittendrin neu laden. Kein Absturz und keine Sackgasse.
* **Angesehen** (Bildschirmfotos): alle Räume, Tafeln, Szenen und Filme am Rechner und auf dem Handy, hoch und quer, auch mit
  *Bewegung reduzieren* und mit den Zylindern aus Kapitel 2.

Dabei gefunden und behoben:

* Wer das Spiel mitten in einer Szene geschlossen hat, hätte an acht Stellen den Rest verpasst, weil sie schon von Anfang an als erzählt
  galt. Jetzt gilt eine Szene erst, wenn sie zu Ende ist.
* An zwei Türen kam man nie ganz bis zur Schwelle. Die Figur lief gegen die Wand, und das Spiel wartete ewig. Seitdem prüft ein Test jeden
  Ausgang in jedem Kapitel.
* Nach dem Urteil war das alte Foto aus der Tasche verschwunden, obwohl SDBH-R sagt, dass du es behalten sollst.
* SDBH-R hat im Sektor allen die ganze Zeit den Rücken zugedreht. Das passt zu ihm, aber man konnte sein Gesicht nicht lesen.
* Auf dem Handy waren viele Tippflächen zu klein. Hochkant füllen die Tafeln jetzt die ganze Breite, und die Flächen reichen bis zur Mitte
  der Lücke. Quer hat der Plan eine eigene Anordnung, und auch auf schmalen Handys bleibt der Text neben der Tafel.
* Der Eimer aus KA-II stand im Wartungssektor haargenau hinter dem Schild. Man konnte ihn weder sehen noch antippen, und seinen Witz
  hat nie jemand gelesen. Jetzt steht er links daneben.
* Kleinigkeiten: „N3-CR0W“ passte auf der ersten Tafel nicht auf sein Namensschild, SDBH-Rs Name stand auf einem weißen Balken quer über
  den ganzen Textkasten, und auf dem Handy brachen die Zeilen des Briefs um.

Nicht getestet: echte Geräte, der Ton (er wurde nie gehört, nur ausgelöst), Vorlesehilfen, Handys schmaler als 360 Pixel. Und ob die
Rätsel beim ersten Mal genau richtig schwer sind und die Witze sitzen, kann kein Test sagen.

### Zeiten

| Lauf | Zeit | Text |
| --- | --- | --- |
| Der Reihe nach, ohne Freiwilliges | 10,3 min | 977 Zeilen, rund 10.700 Wörter |
| Andersherum, mit allem | 19,2 min | 1.405 Zeilen, rund 15.700 Wörter |

Die Filme (rund 550 Wörter) werden dabei übersprungen. Zum Vergleich: Kapitel 2 hat auf demselben Weg gemessen 533 Zeilen und rund
6.060 Wörter, Kapitel 3 hat 810 Zeilen und rund 8.200 Wörter. Die Tests kennen jede Lösung und klicken jede Zeile sofort weiter. 10.700
Wörter zu lesen dauert bei 150 bis 220 Wörtern in der Minute ungefähr **49 bis 71 Minuten**. Das Knobeln kommt dazu und ist nicht
gemessen.
