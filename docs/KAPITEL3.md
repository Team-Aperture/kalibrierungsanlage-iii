# Kapitel 3 · NOCH EINE RUNDE

Entwicklungsnotizen: Geschichte, Orte, Rätsel, Lösungen, Tests. **Voller Spoiler.** Wer nur spielen will, sollte hier nicht weiterlesen.

## So kommt man hin

| Ausgangspunkt | Weg |
| --- | --- |
| Kapitel 2 gerade abgeschlossen | Das Ende bietet **Weiter zu Kapitel 3** an. |
| Alter Spielstand mit abgeschlossenem Kapitel 2 | Hauptmenü → **Kapitel** → **Kapitel 3**. Der Spielstand bleibt, wie er ist, und bekommt nur ein neues Fach dazu. |
| Entwicklung | `npm run dev`, dann `/?e2e=1` öffnen und in der Konsole `__ka3.debugK3('archiv', { flags: { 'k3.intro': true, … }, k3: { … }, arrival: 'saved' })`. Beispiele stehen in `tests/e2e/k3.mobile.spec.ts`. |

## Worum es geht

Darf ein Spiel zu Ende gehen?

Am Ende von Kapitel 2 blinkt in Flügel C ein Fenster, im Muster von Kanal 0. Nach dem Frühstück auf dem Dach gehen H1, HATZZ
und du hinüber. „Aber wir klopfen vorher an.“ Hinter der Tür liegt ein Archiv für Spiele, fünf Räume für fünf Generationen,
und darin wohnt N3-CR0W: Archivar und Totenbeschwörer, letzteres halbtags.

Seit dem Stromausfall hängen alle Spiele genau da, wo zuletzt jemand aufgehört hat. Man müsste sie nur zu Ende spielen. Das
tut N3-CR0W aber nicht. „Archivare spielen nicht. Archivare bewahren auf.“ Mitten in der Halle steht unter einem roten Tuch
der einzige Automat, der nicht hängt: ZU ZWEIT. Er hat ihn vor Jahren an der Stelle ausgemacht, hinter der er den Weg nicht
mehr kannte. Solange er nicht weiterspielt, ist es nicht vorbei. Nur unterbrochen.

Was er bis zum Abend herausfindet: *Vorbei ist nicht dasselbe wie weg.*

### Was sich durch das Kapitel zieht

| Faden | Anfang | Auflösung |
| --- | --- | --- |
| BITTE KLOPFEN | Das Schild hängt seit Jahren an einer Tür, die nie abgeschlossen war. Es hat nur nie jemand geklopft. | Am Ende bleibt es hängen. „Ich habe heute gelernt, dass ich das Geräusch mag.“ |
| Die andere Hälfte vom Tag | HATZZ fragt, was ein halbtags angestellter Totenbeschwörer sonst macht. N3-CR0W reicht die Antwort nach. | „Ich habe gerade frei. Und ich bräuchte jemanden für den linken Knüppel.“ |
| Die Tafel | Links, was er ändern kann: Blumen gießen, Staub. Rechts, was nicht. Ganz unten: HATZZ, unterstrichen. | Links kommt dazu: „Wer dabei neben mir sitzt.“ |
| Die Karteikarten | Auf 4.112 Karten gibt es das Feld „Zu Ende gespielt“. Angekreuzt ist es keinmal. Das erste Kreuz machst du. | Das sechste macht er selbst, und zwar so, wie du es am Vormittag gemacht hast. „Dann fehlen ja nur noch viertausendeinhundertsechs.“ – „Ja. Ist das nicht schön?“ |
| Staub | In der ganzen Halle gibt es keinen. Trotzdem staubt er jeden Morgen den Automaten ab. | „Ich glaube, da ist jetzt kein Staub mehr.“ |
| N3C | Fast alle Rekorde in der Spielhalle. „Eine sehr verbreitete Abkürzung.“ | Im Abspann steht: SPIELER 2: N3C. |
| Das Fragezeichen | Knuts Abenteuer endet mit „ENDE?“. In der Akte steht es unter „Mängel“. | H1: „Ein Fragezeichen heißt ja nur, dass noch jemand fragt.“ |
| Die Dose | Kapitel 2: H1-HATZZ haben auf dem Dach eine Dose für den Nächsten versteckt. | N3-CR0W hat auch so etwas: den Zwischenspeicher. Nur hat noch nie jemand etwas hineingelegt. |
| „Da brennt Licht“ | R-3MI und V-TGM finden euch, weil L-UX in Sektor 3 seit Jahren jeden Abend aufschreibt, dass in Flügel C Licht brennt. Gefragt hat ihn nie jemand. | N3-CR0W: „Dann war ich die ganzen Jahre gar nicht unbemerkt. Nur unkommentiert.“ Am Ende: „Sag ihm, das Licht bleibt an.“ – „Gut.“ |
| Die Rohrpost | Die Karteikarten kommen von AGN-H3R aus dem Archiv in Sektor 8, samt dem leeren Feld. Elf Jahre lang kam jedes Jahr ein Brief mit derselben Frage. N3-CR0W hat jede Antwort angefangen und keine abgeschickt. | Am Abend schickt er die sechste Karte los. Noch in derselben Nacht kommt sie zurück: „Fertig ist fertig. Fertig ist nicht weg.“ |
| Die Lüftung | Vom ersten Raum an redet sie dazwischen. „Es ist eine alte Lüftung.“ Sie hat zwei Stufen: laut und höflich. | Hinter dem letzten Rollo sitzen GUN1-BANDE. „Stufe eins und Stufe zwei.“ |
| Ein Wort Deutsch | Die Donnermaschine hört nur auf „Gruft“. V-TGM sagt es, auf Deutsch, zum ersten Mal überhaupt. “One word. I was saving it.” | Ganz zum Schluss: “Feierabend.” |
| Eine Tür ohne Schild | Z0TTL-77 kommt durch die Bühnentür, weil nichts dransteht, und streicht das Meer nach. | „Und sich ganz allein ein Schild gemalt. Ohne dass es ihm einer gesagt hat.“ Unter BITTE KLOPFEN steht am Ende: WIRKLICH. |
| Kanal 0 | N3-CR0W hat das Muster für einen Schummelcode gehalten. | „Ich habe mich kein einziges Mal gefragt, wer da drückt.“ Ihr klopft zurück. Auf dem Fernseher erscheint: SPIELER 3 … |

Wer da antwortet, bleibt offen, und über die nächsten Kapitel wird nichts verraten.

### Regeln für die Figuren

* **N3-CR0W** (Krähe in dunkler Kutte, Stab mit zwei Antennen): ruhig, trocken, genau. „Er“. Sagt einen Satz erst, wenn er fertig
  gedacht ist. Witzig, weil er es ernst meint. Er wird nie ausgelacht und muss sich für nichts rechtfertigen.
* Sein Buch heißt **„Gelassenheit für jeden Tag“** und ist erfunden. Alle Sätze daraus sind für dieses Spiel geschrieben und nicht zitiert.
* **R-3MI** macht sich Sorgen, hat sein Brot wiedergefunden und liebt die Tafel, weil es eine Liste ist. **V-TGM** schaut nach dem alten
  Automaten und sagt in diesem Kapitel zwei Wörter auf Deutsch.
* **GUN1-BANDE** wohnt fast in Raum 5, sagt Onkel und ist vorher schon in jeder Lüftung zu hören. **Z0TTL-77** malt weiter, wo andere
  aufgehört haben.
* Sonst gelten die Regeln aus [Kapitel 2](KAPITEL2.md#regeln-für-die-figuren).

### Wer wann dabei ist

In der ersten Fassung redeten fast nur N3-CR0W, H1 und HATZZ. Jetzt haben alle aus dem Hauptgebäude eigene Szenen.

| | Kommt dazu | Eigene Szenen | Am Abend |
| --- | --- | --- | --- |
| R-3MI | in der Gruft, mitten im Donner | Gruft, die Karten, das Brot, die Tafel, das Vorblättern, die Generalprobe | Tafel, Fernseher, Rohrpost |
| V-TGM | in der Gruft, mit R-3MI am Arm | Gruft, Spielhalle, DUNKELPROTOKOLL | dreht das Kabel um |
| GUN1-BANDE | ab Raum 1 als Lüftung, ab Raum 5 in echt | Raum 5, die Generalprobe, das Tuch | tragen die Post |
| Z0TTL-77 | in der Kulisse, durch die Bühnentür | Kulisse, die Tassen, das Tuch | malt das Schild |

Alle vier sitzen auch beim Frühstück im Vorspann, und zwischen den Szenen kann man mit jedem in der Halle reden: je nach Stand der
Geschichte andere Gespräche und Fragen zum Aussuchen.

| Zeilen im ganzen Kapitel | vorher | jetzt |
| --- | --- | --- |
| R-3MI | 64 | 139 |
| V-TGM | 44 | 95 |
| GUN1-BANDE | 56 | 105 |
| Z0TTL-77 | 11 | 61 |
| zum Vergleich: H1 / HATZZ | 188 / 167 | 195 / 170 |
| zum Vergleich: N3-CR0W | 377 | 426 |

Auf dem Hauptweg allein sprechen die vier jetzt 163 Zeilen, H1 und HATZZ zusammen 151. Vorher war das Verhältnis 67 zu 127.
`tests/unit/story.test.ts` passt darauf auf, dass keiner von ihnen wieder zum Zaungast wird.

![Am Abend sitzen alle vor dem alten Fernseher, und N3-CR0W sitzt mit auf dem Boden](images/k3/abend.png)

**Grüße aus KA-II.** Diese Gäste kommen nicht selbst vor, aber man hört von ihnen: **L-UX** (ruft am Ende sogar von sich aus an), **AGN-H3R**
(die Karten und die Rohrpost), **F-RØ5CHI** (die Topfpflanze im Flur ist ein Ableger von der Gerhilde), **FAX-N** (ein Spiel aus vierzig
Türen, neununddreißig davon gemalt), **T-FLON14** („Eine Station nach der anderen.“) und **ASP-1024**. Wer R-3MI fragt, hört außerdem, wie
die Sätze weitergingen, die das System in KA-II mittendrin abgeschnitten hat. B-RADF1SH kommt in diesem Kapitel nicht vor.

### Fünf Generationen, fünf erfundene Spiele

Die Räume feiern Gattungen, keine bestimmten Spiele. Namen, Figuren, Bilder und Töne sind alle eigene.

| Raum | Generation | Das Spiel |
| --- | --- | --- |
| 1 Hosentasche | Taschengerät mit vier Grüntönen | „Der Grüne Wald“: Ein Wanderer will nach Hause. |
| 2 Gruft | Rollenspiel mit sehr viel Drama | Die Heldenrolle ist im ersten Raum gestolpert. Du spielst die Totenbeschwörung und hilfst allen wieder auf. |
| 3 Spielhalle | Hüpfspiel am Automaten | SPRINGINSFELD läuft immer nur geradeaus. |
| 4 Kulisse | Klick-Abenteuer mit neun Verben | „Knut in der Flaute“, ein Stück in drei Akten. |
| 5 Mikro | lauter Vier-Sekunden-Spiele | Zwanzig Stück, mit Hausregeln, die sich in jeder Runde ansammeln. |
| Halle | Automat für zwei | ZU ZWEIT. Fünf Bilder. |
| Raum 3, hinten links | nie veröffentlicht | **DUNKELPROTOKOLL.** Von R-3MI und V-TGM für den Pausenraum gebaut, aus Versehen gruselig geworden. Freiwillig. |

## Orte

```
Kapitel 2 ·· Dach ·· Wiese ·· Flügel C ── ARCHIVHALLE ─┬─ 1 Hosentasche   ┐ von Anfang an
                                                       ├─ 2 Gruft         ┘
                                                       ├─ 3 Spielhalle    ┐ nach zwei Spielen
                                                       ├─ 4 Kulisse       ┘
                                                       └─ 5 Mikro           nach vier Spielen
```

| | |
| --- | --- |
| ![Die Archivhalle](images/k3/archiv.png) | ![Die Gruft](images/k3/gruft.png) |
| ![Die Spielhalle](images/k3/spielhalle.png) | ![Die Hosentasche in vier Grüntönen](images/k3/tasche.png) |

## Ablauf

1. **Vorspann.** Frühstück auf dem Dach mit allen, durch die nasse Wiese, die Außentür.
2. **Flügel C.** Tücher, Staub und eine gegossene Pflanze. Du suchst aus, wie geklopft wird.
3. **Archivhalle.** N3-CR0W, der Fernseher ohne Stecker, fünf Bögen, das Tuch.
4. **Raum 1 und Raum 2** in beliebiger Reihenfolge. In der Gruft kommen R-3MI und V-TGM dazu. Dazwischen: die Karteikarten. Danach: L-UX,
   das Brot und die Tafel.
5. **Raum 3 und Raum 4** in beliebiger Reihenfolge. In der Kulisse kommt Z0TTL-77 dazu. Dazwischen: R-3MI hat vorgeblättert. Danach
   steckt HATZZ unter dem Tuch.
6. **Raum 5.** Danach übt jemand vor dem Tuch, und alle tun so, als hätten sie es nicht gesehen.
7. **Das Tuch.** Das Passwort im alten Heft, zwei Bilder, die Tür, hinter der er nie war, drei Bilder, der Abspann.
8. **Abend.** Die Tafel, die letzte Karte geht mit der Rohrpost weg, Kanal 0, SPIELER 3 …, und eine Antwort.

Freiwillig: **DUNKELPROTOKOLL**, **sieben bemalte Eier** (eins in jedem Raum; N3-CR0W versteckt sie im Frühling und sucht sie dann
selbst), der **Zwischenspeicher** und alles, was herumsteht.

| Ei | Versteck |
| --- | --- |
| Flur | zwischen den Blättern der Topfpflanze |
| Archivhalle | hinter den Kassetten im Regal |
| Hosentasche | auf Knopf A |
| Gruft | in der Schatztruhe |
| Spielhalle | im Greifautomaten, durch die Klappe |
| Kulisse | unter der Ruderbank |
| Mikro | im Riesenschuh |

Gefunden ist ein Ei, sobald man sein Versteck untersucht. Wer es sieht, kann es auch direkt antippen.

Wer in Kapitel 2 den Abdruck gelöst hat, hat noch den **Rohling** in der Tasche. Er passt an die Kette vom DUNKELPROTOKOLL, nachdem
H1 und HATZZ kurz hingesehen haben. Ohne Rohling hat N3-CR0W den Schlüssel als Lesezeichen im Buch.

### DUNKELPROTOKOLL, und wie gruselig es ist

Vor dem Automaten wird gefragt, ob man möchte, und es wird dazugesagt, was einen erwartet. Nein ist eine völlig richtige Antwort,
und es fehlt danach nichts von der Geschichte.

Es ist dunkel, es regnet, und ein rotes Auge sucht dich. Es kommt dir nach, halb so schnell wie du, und es will nur eine
Unterschrift auf einem Formular mit drei Blättern. Wen es erwischt, bevor die drei Blätter beisammen sind, den heftet es ab: Für
einen Moment ist nur noch das Auge im Bild, es gibt ein lautes Geräusch, dann kommt die Karteikarte „VORGANG ABGELEHNT“, und man
fängt an der Tür mit leeren Händen noch einmal an. Das ist der einzige Schreck im ganzen Spiel.

Damit das fair bleibt, weiß man immer, woran man ist: **ABSTAND** zählt die Schritte bis zum Auge, bei jedem vierten Schritt zeigt
ein Blitz es auf der Karte, und die dritte Hilfe nennt den nächsten Schritt eines sicheren Wegs (den gibt es von der Tür aus
immer: 32 Schritte). Wer blind zum nächsten Blatt läuft, wird in der zweiten Sackgasse erwischt. V-TGM und R-3MI sehen zu und
sagen nach jedem Mal etwas anderes. Mit *Bewegung reduzieren* wackelt nichts und die Karte kommt sofort, ohne
*Bildschirmflackern* blitzt nichts, und das Geräusch gehorcht dem Tonschalter.

## Rätsel

Kein Rätsel aus Kapitel 3 kommt in einem anderen Teil der Reihe vor. Verglichen wurde mit KA-I, KA-II (alle zehn Kapitel),
KA-III Kapitel 0 bis 2 und allen Nebenspielen.

| Nr. | Name | Idee | Nächster Verwandter in der Reihe, und was anders ist |
| --- | --- | --- | --- |
| 1 | Der Grüne Wald | Was man bei diesem Kontrast nicht sieht, gibt es nicht. Drehen kostet Batterie. | keiner |
| 2 | Die Gruft | Besiegte Monster laufen mit. Jedes erschreckt ein anderes. Eine Reihenfolge finden, für die die Herzen reichen. | Pflanzenfolge (KA-II) war auch eine Reihenfolge, aber eine feste, die man abliest |
| 3 | Springinsfeld | Er läuft von allein. Man stellt nur die Welt um ihn herum auf. | Strahlumleitung (KA-I) hatte Spiegel, aber nichts, das fällt und springt |
| 4 | Neun Verben | Ein Klick-Abenteuer, in dem jedes Verb nur einmal hält | keiner |
| 5 | Mikrochaos | Befehle, deren Bedeutung sich durch immer mehr Hausregeln ändert | keiner |
| 6 | Das Passwort | Aus alten Spielständen herausfinden, wie die Buchstaben zustande kommen | Black Box (KA-II) hatte eine Regel und Ja/Nein, hier hat jeder Buchstabe eine eigene |
| 7 | Zu zweit | Er geht genau deinen Weg, nur drei Schritte später | Im Gleichschritt (Kapitel 2) bewegt beide gleichzeitig |
| opt. | DUNKELPROTOKOLL | Drei Blätter im Dunkeln einsammeln und sich bis dahin nicht erwischen lassen. Der Abstand steht als Zahl da | keiner |

Jedes Rätsel hat eine Übungsrunde, einen Satz Ziel, nummerierte Schritte, eine Anzeige, die sagt, was gerade nicht stimmt, und drei
Hilfestufen. Nichts läuft auf Zeit, auch nicht die Mikrospiele. Eindeutigkeit und kürzeste Wege prüfen die Unit-Tests durch
vollständiges Durchzählen mit eigenen, vom Spielcode unabhängigen Regeln (`tests/unit/k3.puzzles.test.ts`).

<img src="images/k3/phone-verben.png" alt="Knuts Abenteuer auf dem Handy" width="300">

### Lösungen

**1 · Der Grüne Wald.** Nichts auf dem Bildschirm ist versteckt: Wo etwas steht, das man beim eingestellten Kontrast nicht
sieht, sind vier blasse Ecken mit zwei Punkten (ab „normal“ da) oder drei Punkten (erst bei „stark“ da). So lässt sich jede
Drehung am Rad planen, bevor die Batterie dafür bezahlt.

`+` und `−` drehen am Kontrastrad, der Rest sind Schritte. Kürzeste Wege nach Batterie:

| Bild | Schritte |
| --- | --- |
| Die Wiese (Übung) | → → + → → ↑ ← ← ↑ ↑ − − → → |
| Der Wald | ← ← + ↓ ↓ ↑ ↑ → → − − → → ↓ → ↓ ↓ ← ← ← ↓ + ← ← → ↑ → → → − → ↓ + + ↓ ← ← |
| Die Insel | ↓ + → ↓ ↑ ← ↑ − − ↑ ← + + ← ↓ ↓ ↓ − − ↓ ↓ ↑ ↑ ↑ ↑ + + ↑ ↑ → → − − → → → + → ↓ |

**2 · Die Gruft.** Spalte/Reihe auf dem Spielplan. Danach läuft immer das zuletzt besiegte Monster mit, außer wo es anders dasteht.
In den ersten beiden Stockwerken reichen die Herzen für genau eine Reihenfolge der Räume, im dritten für sieben.

| Stockwerk | Reihenfolge |
| --- | --- |
| Vorraum (Übung) | Spinne 2/2, Fledermaus 2/1, Gespenst 1/2, Schleim 3/2 |
| Gewölbe | Gespenst 2/3, Spinne 3/3 *(Gespenst behalten)*, Schleim 3/2 *(Gespenst behalten)*, Schleim 3/1, Rüstung 2/2, Spinne 4/3, Fledermaus 1/3 |
| Ganz unten | Spinne 2/3, Rüstung 2/2, Spinne 2/1 *(Rüstung behalten)*, Spinne 3/1, Fledermaus 3/3, Gespenst 1/2, Schleim 1/3, Fledermaus 1/1 *(Schleim behalten)*, Rüstung 4/1, Spinne 3/2 |

**3 · Springinsfeld.** Spalte/Zeile im Bild. Es gibt jeweils nur diese eine Aufstellung, auch wenn man Teile übrig lässt.

Er läuft die ganze Zeit, denn stehen bleiben kann er nicht. Sobald ein Teil eingebaut oder herausgenommen wird, fängt er von
vorn an, und eine gepunktete Spur zeigt sofort seinen ganzen Weg: weiß der Anlauf, gelb das Stück, das sich nur noch wiederholt
(mit einem runden Pfeil, wo der Kreis sich schließt), grün, wenn er ankommt. Einen START-Knopf gibt es nicht mehr, und niemand
muss ein Teil auf Verdacht einbauen und abwarten.

| Welt | Aufstellung |
| --- | --- |
| Übung | Umkehrschild 1/4, Trampolin 8/4 |
| Welt 1 | Umkehrschild 5/1, Trampoline 8/5 und 4/6 |
| Welt 2 | Umkehrschilder 6/1 und 5/5, Brett 9/2, Trampoline 3/4 und 4/5 |

**4 · Neun Verben.** Welche Dinge man tun muss, ist eindeutig. Die Reihenfolge ist es nur da, wo eins das andere voraussetzt.

Niemand muss ein Verb ausgeben, um etwas herauszufinden. Unter dem Bild liegt das **Lösungsheft** des Spiels: Für jeden Akt
steht dort jeder Schritt, den Knut erledigen muss, und jedes Verb, das dafür taugen würde. Das Heft ist von vor dem
Stromausfall und weiß nicht, dass jedes Verb nur noch einmal hält. Wer es mit dem Bleistift liest, findet genau eine Verteilung
(Schritte mit nur einem Verb zuerst, dann der Reihe nach streichen). Außerdem wird kein Verb aus Versehen verbraucht: Der erste
Tipp sagt nur, dass es klappen würde, was es kostet und ob es im Heft steht, erst der zweite tut es. Was nicht im Heft steht
(die Schublade, das Tau, Brot für den Fährmann), führt immer in eine Sackgasse, und das sagt das Spiel vorher.

| Akt | Lösung |
| --- | --- |
| Knuts Flur | Ziehe Fußmatte · Nimm Schlüssel · Benutze Schlüssel mit Haustür |
| Der Hafen | Öffne Fischkiste · Nimm Laterne · Drücke Laterne · Ziehe Glocke · Gib dem Fährmann die Laterne · Rede mit dem Fährmann |
| Zur Flaute | Schau Gemälde an · Gib dem Papagei den Zwieback · Rede mit dem Wirt · Schließe Fenster · Öffne Schrank · Drücke Fass · Nimm Schlüssel am Haken · Benutze Schlüssel mit Falltür · Ziehe Falltür |

**5 · Mikrochaos.** Spalte/Zeile auf dem Bildschirm.

Jede Hausregel sagt genau, was sie ändert, und alles andere bleibt, wie es war. „Andersherum“ dreht nur Seite und Größe um
(links heißt rechts, oben heißt unten, ohne Seite zählt das Größte). Was man holen soll, bleibt gleich, und Rotes und
Schlafende bleiben verboten. Die Regeln stehen unter den Spielen, eine pro Zeile und als ganzer Satz.

| Runde | Antworten |
| --- | --- |
| Aufwärmen | Fisch 2/3, Zwieback 3/3, Knopf 4/2, Vogel 3/1 |
| Runde 1 | Würfel 2/1, Fisch 5/3, Vogel 3/3, Knopf 4/3, Schlüssel 4/3, Zwieback 2/2, Fisch 3/2 |
| Runde 2 | Knopf 5/3, Knopf 3/1, Fisch 5/2, Schlüssel 3/1, Vogel 2/3, Zwieback 4/1, Würfel 5/2, Fisch 2/2, Knopf 5/2 |

**6 · Das Passwort.** Übung **FDM**, die Seite im Heft **GDFK**, der Teefleck **BDBTR**.

Beim Teefleck: Der 1. Buchstabe ist der Raum, der 2. sind die Herzen minus Raum, der 3. die Federn plus 3, der 4. zweimal die Herzen
plus die Federn, der 5. alles zusammen (immer im Buchstabenkreis des Spiels gezählt).

**7 · Zu zweit.** Kürzeste Wege. `·` heißt warten.

| Bild | Schritte |
| --- | --- |
| 1 (11) | ↑ ↑ ← ← ↓ ↑ ↓ ← ← ← ↑ |
| 2 (25) | · ↓ → → → → → ← ← ↑ ↓ ← ← ← · ← ← ↑ ↑ ↑ ↑ → → → → |
| 3 (14) | ↑ ↑ → ↓ ↑ ↓ ↓ ↓ ↑ → → ↓ ← ← |
| 4 (24) | → ↑ ↑ → → ↓ → ↓ ↓ ↓ ← ← ← ← ← ↑ ↑ ← ↑ ← ↓ ↓ ↑ → |
| 5 (32) | ↓ ← ← ↓ ← ← ← ↑ ← ↑ ↑ → → → ↑ → → → → ↓ ↑ ↓ → ↓ ↓ ↓ ↓ ← ← ↑ → → |

Bild 2 fängt eingesperrt an: Alle vier Richtungen sind zu, und nur WARTEN geht. Das ist Absicht, und er sagt es dort auch gleich.
Wer sich in eine Stellung spielt, aus der es nicht mehr weitergeht, bekommt das gesagt und kann bis zum letzten guten Schritt zurück.
Ein eigener, vom Spielcode unabhängiger Löser bestätigt alle fünf Bilder und jede dieser Meldungen.

**DUNKELPROTOKOLL.** Erst alle drei Blätter holen und dabei Abstand halten: Wer ohne vollständiges Formular erwischt wird, wird
abgeheftet und fängt an der Tür neu an. Mit allen drei Blättern stehen bleiben und warten: Dann will es wirklich nur eine
Unterschrift. Ein sicherer Weg von der Tür aus hat 32 Schritte; die dritte Hilfestufe nennt immer den nächsten.

## Technik

* `src/game/rooms/k3/` die sieben Räume, `src/game/k3/` Szenen (`szenen.ts`, `zwischen.ts`), Bedingungen (`story.ts`) und Abschluss,
  `src/ui/k3/` die Rätseltafeln, `src/game/puzzles/k3/` die reine Rätsellogik, `src/content/k3/` alle Gespräche.
* **Vier Grüntöne:** Eine Beleuchtung kann `mono` setzen. Dann werden Raum und Figuren in genau diesen Farben gezeichnet; `monoFolk`
  gibt den Figuren mehr Kontrast als dem Raum, damit man sie auch dann sieht, wenn das Kontrastrad auf „schwach“ steht.
* **H1 und HATZZ** weichen jetzt Lampen und Automaten aus, statt darin zu schweben. Das gilt auch für Kapitel 2.
* **Ältere Spielstände:** Wer Kapitel 3 schon angefangen hatte, bevor die anderen eigene Szenen bekamen, spielt einfach weiter. Die
  Merkzeichen `k3.besuch`, `k3.zottl`, `k3.luft` und `k3.post` fehlen dann, und jede Szene hat dafür eine Fassung: R-3MI und V-TGM kommen
  zum Beispiel durch die Haustür, wenn die Gruft schon gelöst ist.
* **Spielstand:** Format v2, Kapitel 3 legt `k3` an (`src/state/k3.ts`). Jede Tafel wird beim Laden mit ihren eigenen Regeln nachgespielt;
  eine Stellung, die es nicht geben kann, fängt von vorn an. Marken, Räume und Merkzeichen folgen aus den gelösten Tafeln.

## Was wirklich getestet wurde

Automatisch, in einem Chromium ohne Bildschirm und mit Software-Grafik, gegen die fertig gebaute Seite. Kapitel 3 ist außerdem im
Beta-Test auf einem Handy durchgespielt worden. Was daraufhin geändert wurde (die Musik in den Räumen 1, 3 und 5, die Namen an den
Automaten, DUNKELPROTOKOLL, Springinsfeld, die neun Verben, das Mikrochaos, Zu zweit und der Grüne Wald), **hat danach noch kein
Mensch gespielt, und die neue Musik hat noch niemand gehört.**

* **Rätsel** (`tests/unit/k3.puzzles.test.ts`): Jede Tafel ist lösbar. Wo es nur eine Lösung geben soll, gibt es genau eine: jede
  Aufstellung bei Springinsfeld, jeder Satz Taten bei den neun Verben, jede Antwort im Mikrochaos und jeder Buchstabe im Passwort.
  In der Gruft führt nur ein winziger Teil aller Reihenfolgen ans Ziel, und die ersten Bilder von ZU ZWEIT schafft man wirklich nicht
  allein. Die kürzesten Wege stimmen mit den Tabellen oben überein.
* **Geschichte** (`tests/unit/story.test.ts`, `rooms.test.ts`): An allen 19 Stationen der Handlung ist jedes benutzbare Ding
  zu Fuß erreichbar, jede Figur hat etwas zu sagen und keine Szene ist nur ein Einzeiler.
* **Spielstände** (`tests/unit/save.test.ts`): Ein Spielstand aus der veröffentlichten Version mit drei Kapiteln bekommt das neue Fach.
  Unmögliche Stellungen fangen von vorn an.
* **Angefangene Spielstände aus der ersten Fassung**, ohne die neuen Merkzeichen: R-3MI und V-TGM kommen durch die Haustür, Z0TTL-77
  kommt in die Kulisse, und am Abend fehlt niemand. Die Gespräche sind an jeder Station auch ohne die Merkzeichen geprüft.
* **Das ganze Kapitel, Räume der Reihe nach:** vom Kapitelmenü bis zum Abschluss, mit echten Klicks und echten Zügen auf jeder Tafel.
* **Das ganze Kapitel andersherum, mit allem Freiwilligen:** alle sieben Eier, der Zwischenspeicher, DUNKELPROTOKOLL erst abgelehnt und
  dann doch gespielt, alles angesehen, was herumsteht, am Ende *Weiter umsehen* und noch einmal zurück zum Abschluss.
* **Mittendrin neu geladen:** beim Kennenlernen, beim Besuch, mit HATZZ unter dem Tuch, in den Tafeln, beim Enthüllen, nach dem Passwort,
  beim letzten Bild und nachdem jemand geantwortet hat. Danach geht es jedes Mal richtig weiter, und niemand fehlt oder steht doppelt da.
* **Direkt weiter, ohne Neuladen** (`tests/e2e/weiter.desktop.spec.ts`): vom echten Ende von Kapitel 1 in Kapitel 2, vom echten Ende von
  Kapitel 2 in Kapitel 3, und Kapitel 3 noch einmal von vorn.
* **Handy hoch und quer, nur mit Tippen:** jede Tafel von Anfang bis Ende, dazu der ganze Abend.
* **Filme:** jede Bildunterschrift auf allen Bildschirmgrößen.
* **Zufällige Eingaben:** zwölf Stationen lang wildes Klicken, Tippen und Drücken, je rund eine Minute. Nichts ist abgestürzt oder
  hängen geblieben.
* **Angesehen** (Bildschirmfotos): alle Räume, Tafeln und Filme am Rechner, die Tafeln auch auf dem Handy.

Dabei gefunden und behoben:

* Wer in einer Szene dazukam, ließ sich danach erst ansprechen, wenn man den Raum einmal verlassen hatte. Direkt nach dem Kennenlernen
  konnte man deshalb nicht mit N3-CR0W reden.
* V-TGM verschwand mitten im Gespräch, sobald sich das letzte Rollo öffnete, und nach dem Ende von DUNKELPROTOKOLL. Jetzt gehen Gäste
  erst nach der Szene, und zwar zu Fuß.
* H1 und HATZZ konnten in der Stehlampe zur Ruhe kommen. Das galt auch für hohe Möbel in Kapitel 2.
* Im blassen Taschengerät-Raum waren die Figuren kaum noch zu sehen.
* Der Fährmann in Knuts Abenteuer schwebte über seinem Boot.
* R-3MI las in einem Buch, das N3-CR0W zur gleichen Zeit in der Hand hatte. Jetzt gibt es ein Zweitexemplar.
* Als am Abend jemand antwortet, stand N3-CR0W genau hinter dem Lampenschirm, und du standest vor dem Bildschirm.
* In drei Räumen hat N3-CR0W beim Reden allen den Rücken zugedreht, auch dir vor dem Bildschirm.
* Blieb jemand mitten in deinem Weg stehen, endete der Weg dort, und du hast in der Szene abseits gestanden. Jetzt gehst du um ihn herum,
  und das gilt in allen Kapiteln. Danach wurde jeder Weg nachgemessen, den die Szenen von Kapitel 3 vorgeben.
* R-3MI stand in der Halle hinter der schwarzen Kiste, Z0TTL-77 hinter dem Regal und GUN1-BANDE hinter dem Torpfosten.

Nicht getestet: echte Geräte, der Ton (er wurde nie gehört, nur ausgelöst), Vorlesehilfen, Handys schmaler als 360 Pixel. Und ob die
Rätsel beim ersten Mal genau richtig schwer sind und die Witze sitzen, kann kein Test sagen.

### Zeiten

| Lauf | Zeit | Text |
| --- | --- | --- |
| Der Reihe nach, ohne Freiwilliges | 8,7 min | 810 Zeilen, rund 8.200 Wörter |
| Andersherum, mit allem | 14,0 min | 1.197 Zeilen, rund 12.200 Wörter |

Die Filme (rund 370 Wörter) werden dabei übersprungen und zählen nicht mit. Zum Vergleich: Kapitel 2 hat auf demselben Weg gemessen
533 Zeilen und rund 6.060 Wörter, und die erste Fassung von Kapitel 3 hatte 643 Zeilen und rund 6.740 Wörter. Die Tests kennen jede
Lösung und klicken jede Zeile sofort weiter. 8.200 Wörter zu lesen dauert bei 150 bis 220 Wörtern in der Minute ungefähr **37 bis 55
Minuten**. Das Knobeln kommt dazu und ist nicht gemessen.
