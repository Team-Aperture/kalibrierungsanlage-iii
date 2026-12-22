/**
 * What T-01 and the late shift do together in more than one room: reporting for duty, talking
 * at any of its screens, ticking off the complaints that were really meant, and the handover
 * at the desk, which can also still be done from Kapitel 1.
 */

import { antwort, antwortStreifen } from '../../content/k0/antwort';
import { erledigtLines, FOTO_1, FOTO_2, listeText, NACHHER, VORHER } from '../../content/k0/beschwerden';
import * as B from '../../content/k0/buch';
import { AN_DIE_ARBEIT, aufgaben, dienstantritt, ERST_MELDEN, NACH_151_TAGEN, T01_TOPICS, t01Stage } from '../../content/k0/t01';
import { ME } from '../../content/k1/lines';
import { NACH_IHNEN } from '../../film/haltestelle';
import { ECHTE, type EchteId } from '../../state/k0';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { ask, talk } from '../k1/talk';
import type { Verb } from '../rooms/types';
import type { ScriptCtx } from '../script';
import { alleErledigt, anzahlErledigt, buchGelesen, eingetragen, erledigt, geknickt, imDienst, vermerke } from './story';

// ---------------------------------------------------------------------------
// Looking at things
// ---------------------------------------------------------------------------

type Lines = Line[] | ((s: GameState) => Line[]);
const text = (l: Lines, s: GameState): Line[] => (typeof l === 'function' ? l(s) : l);

export const tell = (lines: Lines, primary = true): Verb => ({ id: 'look', label: 'Untersuchen', primary, run: (c) => c.say(...text(lines, c.state)) });

/** Notes are read once in full; after that a short look is enough. */
export const einmal = (flag: string, first: Lines, later: Lines): Verb => ({
  id: 'look',
  label: 'Untersuchen',
  primary: true,
  run: async (c) => {
    if (c.state.flag(flag)) return c.say(...text(later, c.state));
    await c.say(...text(first, c.state));
    c.setFlag(flag);
  },
});

/** One of the seven real complaints: what is wrong, what can be done, and how it looks afterwards. */
export function sache(id: EchteId, label: string, vorher?: (c: ScriptCtx) => Promise<void>): (ctx: ScriptCtx) => Verb[] {
  const seen = `k0.blick.${id}`;
  return (ctx) =>
    erledigt(ctx.state, id)
      ? [tell(NACHHER[id])]
      : [
          {
            id: 'use',
            label,
            primary: true,
            run: async (c) => {
              if (!c.state.flag(seen)) {
                c.setFlag(seen);
                await c.say(...VORHER[id]);
              }
              await vorher?.(c);
              await erledige(c, id);
            },
          },
          {
            id: 'look',
            label: 'Untersuchen',
            run: async (c) => {
              c.setFlag(seen);
              await c.say(...VORHER[id]);
            },
          },
        ];
}

// ---------------------------------------------------------------------------
// T-01
// ---------------------------------------------------------------------------

/** Nobody touches anything here without having reported for duty. True if T-01 had to say so. */
export async function erstMelden(c: ScriptCtx): Promise<boolean> {
  if (imDienst(c.state)) return false;
  c.sfx('beep', { volume: 0.6 });
  await c.say(...ERST_MELDEN);
  return true;
}

export async function dienstAntreten(c: ScriptCtx): Promise<void> {
  await c.say(...dienstantritt(c.state));
  c.setFlag('k0.dienst');
  // Whoever has asked everything still has to say that sentence.
  if (!(await ask(c, T01_TOPICS, AN_DIE_ARBEIT))) await c.say(ME(AN_DIE_ARBEIT));
  await c.say(...NACH_151_TAGEN);
}

export async function anT01(c: ScriptCtx): Promise<void> {
  c.sfx('beep', { volume: 0.5 });
  if (!imDienst(c.state)) await dienstAntreten(c);
  else await talk(c, t01Stage(c.state), T01_TOPICS);
}

export async function aufgabenLesen(c: ScriptCtx): Promise<void> {
  c.sfx('beep');
  await c.app.openReader('T-01 · KA-WART 4.1', aufgaben(c.state));
}

export async function listeLesen(c: ScriptCtx): Promise<void> {
  c.sfx('paper', { volume: 0.6 });
  await c.app.openReader(`LISTE · ${anzahlErledigt(c.state)} VON ${ECHTE.length} ERLEDIGT`, listeText(c.state), true);
}

// ---------------------------------------------------------------------------
// The seven that were meant
// ---------------------------------------------------------------------------

/** One of them is settled: say so, tick it off, and take a picture of whoever did all of them. */
export async function erledige(c: ScriptCtx, id: EchteId): Promise<void> {
  const s = c.state;
  if (erledigt(s, id)) return;
  const lines = erledigtLines[id](s);
  vermerke(s, id);
  c.persist();
  c.refresh();
  await c.say(...lines);
  if (geknickt(s)) {
    c.sfx('solved', { volume: 0.5 });
    c.toast(`Beschwerden erledigt: ${anzahlErledigt(s)} von ${ECHTE.length}`);
  }
  if (alleErledigt(s)) await foto(c);
}

async function foto(c: ScriptCtx): Promise<void> {
  await c.wait(500);
  c.face('S');
  await c.say(...FOTO_1);
  c.sfx('shutter');
  if (c.settings.flicker && !c.settings.reducedMotion) c.scene.cameras.main.flash(240, 236, 230, 214);
  await c.say(...FOTO_2);
}

// ---------------------------------------------------------------------------
// The handover
// ---------------------------------------------------------------------------

/** The last pages, the bus stop, and the empty line. Resolves with true once it has been filled in. */
export async function uebergabe(c: ScriptCtx): Promise<boolean> {
  const s = c.state;
  if (!buchGelesen(s)) {
    await c.say(...B.PULT_ZUERST);
    c.sfx('paper');
    await c.app.openReader(B.BUCH_TITEL, B.BUCH, true);
    await c.say(...B.KAMMER_7, ...B.VOR_DEM_FILM);
    await kamera9(c);
    c.setFlag('k0.buch');
    await c.say(...B.NACH_DEM_FILM);
  }
  const pick = await c.choose(
    B.EINTRAG_LABEL.map((label, i) => ({ id: `eintrag${i}`, label })),
    B.EINTRAG_FRAGE,
  );
  const n = Math.max(0, B.EINTRAG_LABEL.findIndex((_l, i) => pick === `eintrag${i}`));
  c.sfx('paper', { volume: 0.7 });
  s.k0.eintrag = n;
  s.dienst.eintrag = n;
  s.k0Changed('eintrag');
  c.persist();
  await c.say(...B.nachDemEintrag(s));
  if (s.flag('talk.ask.t01.allein')) c.setFlag('k0.t02');
  return eingetragen(s);
}

export async function kamera9(c: ScriptCtx): Promise<void> {
  await c.app.film('Kamera 9', NACH_IHNEN);
}

export async function buchLesen(c: ScriptCtx): Promise<void> {
  c.sfx('paper');
  await c.app.openReader(B.BUCH_TITEL, B.buchSpaeter(c.state), true);
}

/** Kapitel 1: both of them have written back. */
export async function antwortLesen(c: ScriptCtx): Promise<void> {
  if (!c.state.flag('k0.antwort')) {
    await c.say(...antwort(c.state));
    c.setFlag('k0.antwort');
    return;
  }
  c.sfx('paper', { volume: 0.7 });
  await c.app.openReader('FORMULAR 113', antwortStreifen(c.state), true);
}
