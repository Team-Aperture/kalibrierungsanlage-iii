/**
 * The one line under the status bar that says what to do next. It names the job and the
 * place, never the solution, and is derived from the saved state like everything else.
 */

import type { GameState } from '../state/gameState';
import { benchDone, bothWings, eastDone, hintSent, liveDone, met, offered, reiheDone, shiftDone, westDone } from './k1/story';

function prologue(s: GameState): string | null {
  if (!s.flag('intro.done') || s.data.chapterComplete) return null;
  if (s.room === 'wartungszelle') {
    if (s.puzzle.solved) return 'Die Tür ist offen. Geh hindurch.';
    if (s.flag('fuse.inserted')) return 'Leite den Strom im Verteiler bis zum Schott.';
    if (s.flag('fuse.taken')) return 'Setz die Sicherung in den Verteiler an der Wand ein.';
    if (s.flag('panel.needsFuse') || s.flag('terminal.read')) return 'Dem Verteiler fehlt eine Sicherung. Such eine.';
    return 'Sieh dich um und finde heraus, warum hier kein Strom ist.';
  }
  if (s.flag('signal.started')) return null;
  if (s.flag('crank.used')) return 'Der Gang ist frei. Geh weiter.';
  if (s.flag('crank.taken')) return 'Öffne das Gitter mit der Kurbel.';
  return 'Ein Gitter versperrt den Gang. Such etwas, womit es aufgeht.';
}

function nachDir(s: GameState): string | null {
  const room = s.room;
  if (!met(s)) {
    if (room === 'schleuse') return s.flag('k1.intro') ? 'Die Schleuse 0-2 ist offen. Geh hindurch.' : null;
    return room === 'vorraum' ? 'Geh durch das große Tor in die Halle.' : null;
  }
  if (!offered(s)) return null;
  if (!bothWings(s)) {
    if (!westDone(s) && room === 'magazin') return 'Löse den Rollladen: Setz im Okular die vier Griffe.';
    if (!westDone(s) && room === 'ruecksteg') return 'Sieh dir das Regal von hinten an.';
    if (!eastDone(s) && room === 'rangierboden') return 'Bring das Pult auf den Lift. Die Steuerung ist links.';
    if (westDone(s)) return 'Hol das Pult: im Osten, durch das große Tor rechts in der Halle.';
    if (eastDone(s)) return 'Öffne das Kabinenfenster: im Westen, durch die Tür zum Schrägmagazin.';
    return 'Links im Schrägmagazin das Fenster öffnen, rechts am Rangierboden das Pult holen.';
  }
  if (!reiheDone(s)) return room === 'hauspost' ? 'Teil die sechs Vögel am Sortiertisch gerecht auf.' : 'Geh in die Hauspost: in der Halle die rechte Tür hinten.';
  if (shiftDone(s)) return 'Geschafft! Sieh dich um, so lange du magst.';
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

export function goalFor(s: GameState): string | null {
  return s.chapter === 0 ? prologue(s) : nachDir(s);
}
