/**
 * What happens in more than one room of Kapitel 0: reporting at a screen, the arm that gives the
 * stamps, settling the complaints that were really meant, and the signature at the desk, which
 * can also still be done from Kapitel 1.
 */

import { anlageStage, anmeldung, ANLAGE_TOPICS, BUERO_ZEIT, ERST_MELDEN, laufzettel, LOS_GEHTS, STEMPELARM_BLEIBT, STEMPELN } from '../../content/k0/anlage';
import { FOTO_1, FOTO_2, getanLines, listeText, NACHHER, VORHER } from '../../content/k0/beschwerden';
import { bestaetigung, streifenText } from '../../content/k0/bestaetigung';
import * as P from '../../content/k0/pult';
import { ME } from '../../content/k1/lines';
import { KAMERA_9 } from '../../film/haltestelle';
import { ECHTE, type SachId } from '../../state/k0';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { stempelBild } from '../../ui/k0/stempel';
import { ask, talk } from '../k1/talk';
import type { Verb } from '../rooms/types';
import type { ScriptCtx } from '../script';
import { akteGelesen, anzahlErledigt, eingetragen, fotoDa, geknickt, getan, getauscht, hatLaufzettel, inAkte, nebenbei, STEMPEL, stempel, vermerke, type StempelId } from './story';

// ---------------------------------------------------------------------------
// Looking at things
// ---------------------------------------------------------------------------

type Lines = Line[] | ((s: GameState) => Line[]);
const text = (l: Lines, s: GameState): Line[] => (typeof l === 'function' ? l(s) : l);

export const tell = (lines: Lines, primary = true): Verb => ({ id: 'look', label: 'Untersuchen', primary, run: (c) => c.say(...text(lines, c.state)) });

/** Signs are read once in full; after that a short look is enough. */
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

/** Something that can be put right: what is wrong with it, what can be done, and how it looks afterwards. */
export function sache(id: SachId, label: string, vorher?: (c: ScriptCtx) => Promise<void>): (ctx: ScriptCtx) => Verb[] {
  const seen = `k0.blick.${id}`;
  return (ctx) =>
    getan(ctx.state, id)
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
// The screens
// ---------------------------------------------------------------------------

/** Nobody touches anything here without having reported. True if the facility had to say so. */
export async function erstMelden(c: ScriptCtx): Promise<boolean> {
  if (hatLaufzettel(c.state)) return false;
  c.sfx('beep', { volume: 0.6 });
  await c.say(...ERST_MELDEN);
  return true;
}

/** Already there, and therefore not to be let in: the form with three empty boxes. */
export async function anmelden(c: ScriptCtx): Promise<void> {
  const s = c.state;
  await c.say(...anmeldung(s));
  c.setFlag('k0.laufzettel');
  // Whoever has long since got the key has also handed in the badge.
  if (!getauscht(s)) c.give('ausweis');
  // Whoever has asked everything still has to say that sentence.
  if (!(await ask(c, ANLAGE_TOPICS, LOS_GEHTS))) await c.say(ME(LOS_GEHTS));
  await c.say(...BUERO_ZEIT);
}

export async function amBildschirm(c: ScriptCtx): Promise<void> {
  c.sfx('beep', { volume: 0.5 });
  if (!hatLaufzettel(c.state)) await anmelden(c);
  else await talk(c, anlageStage(c.state), ANLAGE_TOPICS);
}

export async function laufzettelLesen(c: ScriptCtx): Promise<void> {
  c.sfx('beep');
  await c.app.openReader('LAUFZETTEL', laufzettel(c.state));
}

export async function listeLesen(c: ScriptCtx): Promise<void> {
  c.sfx('paper', { volume: 0.6 });
  await c.app.openReader(`BESCHWERDEN · ${anzahlErledigt(c.state)} VON ${ECHTE.length} ERLEDIGT`, listeText(c.state), true);
}

// ---------------------------------------------------------------------------
// Three stamps
// ---------------------------------------------------------------------------

/** The little arm folds out of the wall. Nothing moves on before it has hit something. */
export async function stempeln(c: ScriptCtx, id: StempelId): Promise<void> {
  const { ui } = c.app;
  const lines = STEMPELN[id];
  const bild = stempelBild({ id, schon: stempel(c.state), reducedMotion: c.settings.reducedMotion, stage: ui.stage, onHit: () => c.sfx('thud', { volume: 0.7, rate: 1.5 }) });
  ui.showPicture(bild.el, bild.stop);
  c.sfx('whir', { volume: 0.3, rate: 1.7 });
  const weg = STEMPELARM_BLEIBT[id];
  await Promise.all([c.say(...lines.slice(0, weg)), c.hold(bild.hit)]);
  bild.away();
  await c.say(...lines.slice(weg));
  ui.dropPicture();
  c.refresh();
  c.toast(`Stempel ${STEMPEL.indexOf(id) + 1} von ${STEMPEL.length}`);
}

// ---------------------------------------------------------------------------
// Putting things right
// ---------------------------------------------------------------------------

/** Say so, tick it off if there was a complaint, and take a picture of whoever has settled all of them. */
export async function erledige(c: ScriptCtx, id: SachId): Promise<void> {
  const s = c.state;
  if (getan(s, id)) return;
  const lines = getanLines[id](s);
  vermerke(s, id);
  c.persist();
  c.refresh();
  await c.say(...lines);
  if (nebenbei(id) || !geknickt(s)) return;
  c.sfx('solved', { volume: 0.5 });
  c.toast(`Beschwerden erledigt: ${anzahlErledigt(s)} von ${ECHTE.length}`);
  if (fotoDa(s)) await foto(c);
}

export async function foto(c: ScriptCtx): Promise<void> {
  await c.wait(500);
  c.face('S');
  await c.say(...FOTO_1);
  c.sfx('shutter');
  if (c.settings.flicker && !c.settings.reducedMotion) c.scene.cameras.main.flash(240, 236, 230, 214);
  await c.say(...FOTO_2);
}

// ---------------------------------------------------------------------------
// The signature
// ---------------------------------------------------------------------------

/**
 * The file, camera 9, and then: signed off, nobody there, signed in again as something else.
 * `zaehler` sets the display of M-3. Resolves with true once the player is back.
 */
export async function unterschreiben(c: ScriptCtx, zaehler: (n: 0 | 1) => void): Promise<boolean> {
  const s = c.state;
  if (!akteGelesen(s)) {
    await c.say(...P.PULT_ZUERST);
    c.sfx('paper');
    await c.app.openReader(P.AKTE_TITEL, P.AKTE, true);
    await c.say(...P.VOR_DEM_FILM);
    await kamera9(c);
    c.setFlag('k0.akte');
    await c.say(...P.NACH_DEM_FILM);
  }
  // In Kapitel 1 somebody else is there as well, so M-3 has other things to count.
  const hier = (l: Line[]) => (s.chapter === 0 ? l : l.filter((x) => x.speaker !== 'M-3'));
  c.sfx('paper', { volume: 0.7 });
  await c.say(...P.ABMELDEN);
  zaehler(0);
  c.sfx('relay', { volume: 0.5 });
  await c.say(...hier(P.NULL_DA));
  const pick = await c.choose(
    P.EINTRAG_LABEL.map((label, i) => ({ id: `eintrag${i}`, label })),
    P.EINTRAG_FRAGE,
  );
  const n = Math.max(0, P.EINTRAG_LABEL.findIndex((_l, i) => pick === `eintrag${i}`));
  c.sfx('paper', { volume: 0.7 });
  await c.say(...P.eingetragenAls(n));
  // Only now is it done: whoever leaves in between has simply not signed yet.
  s.k0.eintrag = n;
  // From Kapitel 1 it also goes into Kapitel 0's own slot, unless that one is being played again just now.
  if (inAkte(s)) s.akte.eintrag = n;
  s.k0Changed('eintrag');
  c.persist();
  zaehler(1);
  c.sfx('relay', { volume: 0.5, rate: 1.2 });
  await c.say(...hier(P.WIEDER_DA));
  c.refresh();
  return eingetragen(s);
}

export async function kamera9(c: ScriptCtx): Promise<void> {
  await c.app.film('Kamera 9', KAMERA_9);
}

export async function akteLesen(c: ScriptCtx): Promise<void> {
  c.sfx('paper');
  await c.app.openReader(P.AKTE_TITEL, P.akteSpaeter(c.state), true);
}

/** Kapitel 1: the facility has confirmed it in writing. */
export async function bestaetigungLesen(c: ScriptCtx): Promise<void> {
  if (!c.state.flag('k0.bestaetigung')) {
    await c.say(...bestaetigung(c.state));
    c.setFlag('k0.bestaetigung');
    return;
  }
  c.sfx('paper', { volume: 0.7 });
  await c.app.openReader('BESTÄTIGUNG', streifenText(c.state), true);
}
