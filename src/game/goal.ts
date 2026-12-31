/**
 * The one line under the status bar that says what to do next. It names the job and the
 * place, never the solution, and is derived from the saved state like everything else.
 */

import type { GameState } from '../state/gameState';
import * as K0 from './k0/story';
import * as K4 from './k4/story';
import { benchDone, bothWings, eastDone, hintSent, liveDone, met, offered, reiheDone, shiftDone, westDone } from './k1/story';
import { awake, dawn, doorOpen, gathered, hasLenses, hasSeal, level, remiOut, signed, underway, upstairs } from './k2/story';
import { abend, anzahl, duoDone, enthuellt, fuenfOffen, gesendet, gruftDone, inside, kontrastDone, metCrow, mikroDone, passwortDone, springDone, verbenDone, vier, vierOffen, vorbei, zwei } from './k3/story';

/** Kapitel 4: two jobs at a time, and whoever stands in the right room reads the finer detail. */
function bitteWenden(s: GameState): string | null {
  const room = s.room;
  if (!K4.versteckt(s)) return null;
  if (!K4.namenDone(s)) return 'Häng im Foyer an jede Kulisse das Namensschild von dem, der dahinter steht.';
  if (!K4.getroffen(s)) {
    if (!K4.hintenOffen(s)) return null;
    return room === 'rueckgang' ? 'Sprich mit dem Prüfer.' : 'Geh durch die gemalte Tür in der Mitte. Sie ist gar nicht gemalt.';
  }
  if (!K4.beides(s)) {
    if (room === 'schilder' && !K4.schilderDone(s)) return 'Prüf bei Z0TTL-77 die Schilder, aber nur die nötigen.';
    if (K4.schilderDone(s)) return 'Es fehlen noch vier Griffe: Falte im Rückgang den Zollstock zusammen.';
    if (K4.stockDone(s)) return 'Es fehlt noch ein Schild. Z0TTL-77 ist im Schilderlager, gleich links im Rückgang.';
    return 'Kammer 04 braucht vier Griffe (Tisch im Rückgang) und ein Schild (Schilderlager links).';
  }
  if (!K4.zweiteHaelfte(s)) return room === 'rueckgang' ? null : 'Bring alles zu SDBH-R in den Rückgang.';
  if (!K4.gebaut(s)) {
    if (room === 'sektor' && !K4.leiterDone(s)) return 'Finde an der Pinnwand heraus, wo die Kamera auf den beiden Fotos stand.';
    if (room === 'buehne' && !K4.wandDone(s)) return 'Häng mit N3-CR0W die Bretter auf, bis man sie von vorn und von hinten lesen kann.';
    if (K4.leiterDone(s)) return 'N3-CR0W wartet auf der Bühne mit den Brettern für die Wand.';
    if (K4.wandDone(s)) return 'Die Leiter fehlt noch. Sie steht im Wartungssektor, hinten rechts im Rückgang.';
    return 'Es fehlen eine Leiter (Wartungssektor) und eine Wand (Bühne). Beides geht vom Rückgang ab.';
  }
  if (!K4.alleDa(s)) return room === 'buehne' ? null : 'Alle warten auf der Bühne auf dich.';
  if (!K4.plaetzeDone(s)) return room === 'buehne' ? 'Bring an der Lampe alle auf ihre Plätze. Der Boden ist noch nass.' : 'Auf der Bühne steht noch niemand auf seinem Platz. Der Boden ist nass.';
  if (!K4.geprobt(s)) return null;
  if (!K4.kreuzDone(s)) return room === 'buehne' ? 'Finde am Bühnenplan heraus, wo damals die Kamera stand. Er hängt am Turm.' : 'Auf der Bühne hängt der Bühnenplan: Wo stand damals die Kamera?';
  if (!K4.fotografiert(s)) return room === 'buehne' ? 'Stell dich auf das Kreidekreuz.' : 'Auf der Bühne wartet das Kreidekreuz auf dich.';
  if (!K4.leineDone(s)) return room === 'dunkelkammer' ? 'Häng die Abzüge auf: Auf jedem Foto ist das Foto davor zu sehen.' : 'Entwickle das Foto in der Dunkelkammer, ganz links hinten im Rückgang.';
  if (!K4.ringDone(s)) return null;
  if (!K4.geurteilt(s)) return room === 'foyer' ? 'Sprich mit SDBH-R.' : 'Im Foyer wartet SDBH-R mit dem Formular.';
  return K4.vorbei(s) ? 'Geschafft! Sieh dich um, solange du magst.' : null;
}

/** Kapitel 0: every line also has to make sense for somebody who has wandered off meanwhile. */
function prologue(s: GameState): string | null {
  if (!s.flag('intro.done')) return null;
  if (s.data.chapterComplete) return 'Geschafft! Sieh dich um, solange du magst.';
  const { room } = s;
  if (!K0.hatLaufzettel(s) && room !== 'schleuse') return room === 'wartungszelle' ? 'An der Wand piept ein Bildschirm. Sieh nach, was er will.' : null;
  if (!K0.strom(s)) {
    if (!K0.hatSicherung(s)) return 'Stempel 1: Hol die Sicherung F3 aus dem Regal R-2.';
    return K0.sitztF3(s) ? 'Stempel 1: Bring am Verteiler V-2 alle Geräte zum Laufen.' : 'Stempel 1: Setz die Sicherung in den Verteiler V-2 an der Wand ein.';
  }
  if (room === 'wartungszelle') return 'Die Schleuse 0-1 ist offen. Geh hindurch.';
  if (K0.gitterAuf(s)) {
    if (K0.eingetragen(s)) return null;
    if (room === 'pausenraum') return 'Das Gitter im Gang ist offen. Dahinter steht das Pult für deine Unterschrift.';
    return K0.akteGelesen(s) ? 'Unterschreib deinen Laufzettel am Pult hinter dem Gitter.' : 'Geh durch das Gitter und lies am Pult deine Akte.';
  }
  const gang = room === 'schleuse';
  if (s.flag('crank.in')) return gang ? 'Stempel 3: Stell am Kasten neben dem Gitter die drei Scheiben ein.' : 'Stempel 3: Stell im Gang am Kasten neben dem Gitter die Scheiben ein.';
  if (s.flag('crank.taken')) return gang ? 'Stempel 3: Setz die Kurbel in den Kasten neben dem Gitter ein.' : 'Stempel 3: Die Kurbel gehört in den Kasten neben dem Gitter im Gang.';
  if (K0.spindAuf(s)) return 'Nimm die Kurbel aus deinem Spind.';
  if (K0.getauscht(s)) return gang ? 'Schließ deinen Spind auf. Es ist die Nummer 3.' : 'Geh in den Gang und schließ deinen Spind auf. Es ist die Nummer 3.';
  if (K0.geknickt(s)) return gang ? 'Im Pausenraum steht auf dem Tisch eine Kiste für dich.' : 'Tausch in der Kiste auf dem Tisch deinen Ausweis gegen den Schlüssel zu deinem Spind.';
  return gang ? 'Stempel 2 gibt es im Pausenraum. Die Tür gleich neben der Schleuse steht offen.' : 'Stempel 2: Lies die Beschwerden links an der Wand.';
}

function nachDir(s: GameState): string | null {
  const room = s.room;
  if (!met(s)) {
    const open = s.door('schleuse02') === 'OPEN';
    if (room === 'schleuse') return open ? 'Die Schleuse 0-2 ist offen. Geh hindurch.' : null;
    // Whoever strolls back to the rooms of Kapitel 0 first still learns where it goes on.
    if (room === 'wartungszelle' || room === 'pausenraum') return open ? 'Die Schleuse 0-2 am Ende des Gangs ist offen.' : null;
    return room === 'vorraum' ? 'Geh durch das große Tor in die Halle.' : null;
  }
  if (!offered(s)) return null;
  if (!bothWings(s)) {
    if (!westDone(s) && room === 'magazin') return 'Löse den Rollladen: Setz im Okular die vier Griffe.';
    if (!westDone(s) && room === 'ruecksteg') return s.flag('k1.chalk') ? 'Zurück ins Schrägmagazin: Setz im Okular die vier Griffe.' : 'Sieh dir das Regal von hinten an.';
    if (!eastDone(s) && room === 'rangierboden') return 'Bring das Pult auf den Lift. Die Steuerung ist links.';
    if (westDone(s)) return 'Hol das Pult: im Osten, durch das große Tor rechts in der Halle.';
    if (eastDone(s)) return 'Öffne das Kabinenfenster: im Westen, durch die Tür zum Schrägmagazin.';
    return 'Links im Schrägmagazin das Fenster öffnen, rechts am Rangierboden das Pult holen.';
  }
  if (!reiheDone(s)) return room === 'hauspost' ? 'Teil die sechs Vögel am Sortiertisch gerecht auf.' : 'Geh in die Hauspost: in der Halle die rechte Tür hinten.';
  if (shiftDone(s)) return 'Geschafft! Sieh dich um, solange du magst.';
  if (liveDone(s)) {
    if (!s.flag('k1.quiet')) return room === 'regie' ? 'Geh hinunter in die Halle. R-3MI und V-TGM warten auf dich.' : 'R-3MI und V-TGM warten in der Halle auf dich.';
    return room === 'regie' ? 'Schließ am Pult die Schicht ab.' : 'Geh zurück in die Regie und schließ am Pult die Schicht ab.';
  }
  if (room !== 'regie') return 'Geh hinauf in die Regie. Die Treppe ist in der Hauspost.';
  if (!benchDone(s)) return 'Bau am Pult einen fairen Test für R-3MI und V-TGM.';
  if (!s.flag('k1.rehearsal')) return 'Starte am Pult die Probe.';
  if (!hintSent(s)) return 'Gib den beiden am Pult einen Hinweis.';
  return 'Starte am Pult den echten Test.';
}

/** Which floor to ride to; in the room itself the job there. */
function imUmlauf(s: GameState): string | null {
  const room = s.room;
  if (!awake(s)) {
    if (!s.flag('k2.intro')) return null;
    return s.k2.platte.round < 2 ? 'Löse an der Ruheplatte die Schrauben.' : 'HATZZ klemmt noch fest. Dreh an der Ruheplatte weiter.';
  }
  if (!underway(s)) return 'HATZZ hat an der Wand einen Hebel entdeckt. Sieh ihn dir an.';
  if (!hasSeal(s) || !hasLenses(s)) {
    if (room === 'vorablauf' && !hasSeal(s)) return 'Dreh mit H1 und HATZZ eine Runde auf der Prüfstrecke.';
    if (room === 'fundbuero' && !hasLenses(s)) return 'Finde heraus, in welchen Schließfächern die Linsen liegen.';
    if (hasSeal(s)) return 'Hol die Linsen. Das Fundbüro ist auf Ebene 1.';
    if (hasLenses(s)) return 'Hol das Prüfsiegel. Die Prüfstrecke ist auf Ebene 0.';
    return 'Hol das Siegel von der Prüfstrecke (Ebene 0) und die Linsen aus dem Fundbüro (Ebene 1).';
  }
  if (!upstairs(s)) {
    if (room !== 'lichthof') return 'Fahr mit dem Umlaufaufzug ganz nach oben, in den Lichthof.';
    if (!level(s)) return 'Häng den Leuchter gerade. Er schwebt genau vor der runden Tür.';
    if (!doorOpen(s)) return 'Öffne die runde Tür.';
    if (!remiOut(s)) return 'Stell dich mit H1 und HATZZ an den Aufzug. Da ist noch jemand.';
    if (!gathered(s)) return 'Geh durch die runde Tür zur Lastenbühne.';
    return 'Bring alle mit der Lastenbühne aufs Dach.';
  }
  if (s.flag('k2.schluss')) return room === 'dach' ? 'Geschafft! Sieh dich um, solange du magst.' : 'Geschafft! Sieh dich um, solange du magst. Aufs Dach geht es wieder über den Lichthof.';
  if (room !== 'dach') return room === 'lichthof' ? 'Fahr mit der Lastenbühne wieder aufs Dach.' : 'Fahr in den Lichthof und von dort aufs Dach.';
  if (!s.flag('k2.da')) return null;
  if (!s.flag('k2.dose')) return signed(s) ? 'Leg die Dose wieder zurück.' : 'Such die Dose. HATZZ sagt dir, ob es wärmer wird.';
  if (!dawn(s)) return 'Geh zur Bank und warte mit den anderen auf die Sonne.';
  return null;
}

/** Kapitel 3: which game hangs, and where it stands. */
function nochEineRunde(s: GameState): string | null {
  const room = s.room;
  if (!inside(s)) return s.flag('k3.intro') ? 'Klopf an die Tür am Ende des Flurs.' : null;
  if (!metCrow(s)) return room === 'archiv' ? null : 'Geh durch die Tür ins Archiv.';
  if (!zwei(s)) {
    if (room === 'tasche' && !kontrastDone(s)) return 'Bring das Taschenspiel auf dem Sockel zu Ende.';
    if (room === 'gruft' && !gruftDone(s)) return 'Bring das Spiel am Steintisch zu Ende.';
    if (kontrastDone(s)) return 'Das zweite Spiel hängt nebenan: Raum 2, die Gruft.';
    if (gruftDone(s)) return 'Das erste Spiel hängt nebenan: Raum 1, die Hosentasche.';
    return 'Zwei Spiele hängen: in Raum 1 (Hosentasche) und in Raum 2 (Gruft).';
  }
  if (!vierOffen(s)) return 'Zeig N3-CR0W in der Archivhalle die Spielmarken.';
  if (!vier(s)) {
    if (room === 'spielhalle' && !springDone(s)) return 'Bring den Automaten SPRINGINSFELD zum Laufen.';
    if (room === 'kulisse' && !verbenDone(s)) return 'Bring das Abenteuer am Regiepult zu Ende.';
    if (springDone(s)) return 'Das vierte Spiel hängt in Raum 4, in der Kulisse.';
    if (verbenDone(s)) return 'Das dritte Spiel hängt in Raum 3, in der Spielhalle.';
    return 'Weiter geht es in Raum 3 (Spielhalle) und Raum 4 (Kulisse).';
  }
  if (!fuenfOffen(s)) return 'Zeig N3-CR0W in der Archivhalle die Spielmarken.';
  if (!mikroDone(s)) return room === 'mikro' ? 'Bring das Mikrochaos hinter dich.' : 'Das letzte Spiel hängt in Raum 5.';
  if (!enthuellt(s)) return `Du hast alle ${anzahl(s)} Spielmarken. In der Archivhalle steht noch ein Automat unter einem Tuch.`;
  if (!passwortDone(s)) return 'Der Automat für zwei will ein Passwort. Finde es mit dem alten Heft heraus.';
  if (!duoDone(s)) return 'Spiel mit N3-CR0W am Automaten ZU ZWEIT.';
  if (!abend(s)) return null;
  if (!gesendet(s)) return 'Das Fenster blinkt wieder. Geh zum alten Fernseher.';
  return vorbei(s) ? 'Geschafft! Sieh dich um, solange du magst.' : null;
}

export function goalFor(s: GameState): string | null {
  return s.chapter === 0 ? prologue(s) : s.chapter === 1 ? nachDir(s) : s.chapter === 2 ? imUmlauf(s) : s.chapter === 3 ? nochEineRunde(s) : bitteWenden(s);
}
