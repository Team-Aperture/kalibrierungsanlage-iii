/**
 * Chapter-2 state: defaults and validation of untrusted saved data. Boards are replayed
 * through the puzzle rules, so a hand-edited or half-written save always ends up on a
 * position that can really be reached.
 */

import { ROUNDS, validTrips, type Trip } from '../game/puzzles/k2/buehne';
import { WALLS } from '../game/puzzles/k2/faecher';
import { COURSES, validHistory } from '../game/puzzles/k2/gleichschritt';
import { emptyHanging, MOBILES, validHanging } from '../game/puzzles/k2/leuchter';
import { PLATES, replay } from '../game/puzzles/k2/schrauben';
import { emptyPins, LOCKS, validNotes, validPins } from '../game/puzzles/k2/stifte';
import { PRINTS } from '../game/puzzles/k2/abdruck';
import type { K2Data, Trade } from './types';

export const TRADES: Trade[] = ['fahrschein', 'schraube', 'tannenzapfen'];
/** The things in the building that are not quite right; H1-HATZZ would have reported them. */
export const MAENGEL = ['kalender', 'schild', 'uhr', 'pfeil', 'stufe', 'nummer', 'fenster'] as const;
export type MangelId = (typeof MAENGEL)[number];
/** Number of sentences offered for the logbook. */
export const LOG_ENTRIES = 4;

export function defaultK2(): K2Data {
  return {
    platte: { round: 0, jumps: [], solved: false, help: 0 },
    gleich: { round: 0, steps: [], solved: false, help: 0 },
    fach: { round: 0, picks: [], solved: false, help: 0, tries: 0 },
    leuchter: { round: 0, hang: emptyHanging(MOBILES[0]), solved: false, help: 0 },
    schloss: { round: 0, pins: emptyPins(LOCKS[0]), notes: emptyPins(LOCKS[0]), solved: false, help: 0 },
    buehne: { round: 0, trips: [], solved: false, help: 0 },
    abdruck: { round: 0, solved: false, wrong: 0, help: 0 },
    maengel: [],
    hebel: null,
    log: { entry: null, trade: null },
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const int = (v: unknown, max: number) => (Number.isInteger(v) ? Math.max(0, Math.min(max, v as number)) : 0);

export function validateK2(raw: unknown): K2Data {
  const k = defaultK2();
  if (!isObj(raw)) return k;
  /** Reads what every puzzle has in common; `rounds` is how many boards it has. */
  const common = (into: { round: number; solved: boolean; help: number }, v: unknown, rounds: number): Record<string, unknown> => {
    if (!isObj(v)) return {};
    into.round = int(v.round, rounds - 1);
    into.solved = v.solved === true;
    into.help = int(v.help, 3);
    return v;
  };

  const pl = common(k.platte, raw.platte, PLATES.length);
  if (Array.isArray(pl.jumps) && pl.jumps.every((j) => Array.isArray(j) && j.length === 2 && j.every((n) => Number.isInteger(n)))) {
    const jumps = pl.jumps as Array<[number, number]>;
    if (replay(PLATES[k.platte.round], jumps) !== null) k.platte.jumps = jumps.map((j) => [j[0], j[1]]);
  }
  const gl = common(k.gleich, raw.gleich, COURSES.length);
  if (validHistory(gl.steps)) k.gleich.steps = gl.steps.slice();
  const fa = common(k.fach, raw.fach, WALLS.length);
  if (Array.isArray(fa.picks)) {
    const w = WALLS[k.fach.round];
    k.fach.picks = [...new Set(fa.picks.filter((n): n is number => w.lockers.some((l) => l.no === n)))].slice(0, w.picks);
  }
  k.fach.tries = int(fa.tries, 100000);
  const le = common(k.leuchter, raw.leuchter, MOBILES.length);
  const m = MOBILES[k.leuchter.round];
  k.leuchter.hang = validHanging(m, le.hang) ? le.hang.slice() : emptyHanging(m);
  const sc = common(k.schloss, raw.schloss, LOCKS.length);
  const l = LOCKS[k.schloss.round];
  k.schloss.pins = validPins(l, sc.pins) ? sc.pins.slice() : emptyPins(l);
  k.schloss.notes = validNotes(l, sc.notes) ? sc.notes.slice() : emptyPins(l);
  const bu = common(k.buehne, raw.buehne, ROUNDS.length);
  if (validTrips(ROUNDS[k.buehne.round], bu.trips)) k.buehne.trips = (bu.trips as Trip[]).map((t) => t.slice());
  const ab = common(k.abdruck, raw.abdruck, PRINTS.length);
  k.abdruck.wrong = int(ab.wrong, 100000);

  if (Array.isArray(raw.maengel)) k.maengel = MAENGEL.filter((id) => (raw.maengel as unknown[]).includes(id));
  if (raw.hebel === 'ja' || raw.hebel === 'nein') k.hebel = raw.hebel;
  if (isObj(raw.log)) {
    const e = raw.log.entry;
    k.log.entry = Number.isInteger(e) && (e as number) >= 0 && (e as number) < LOG_ENTRIES ? (e as number) : null;
    k.log.trade = TRADES.includes(raw.log.trade as Trade) ? (raw.log.trade as Trade) : null;
  }
  return normalizeK2(k);
}

/**
 * The puzzles open the way for one another (the screws free the two keys, the walk and the
 * lockers supply what the big door needs, the chandelier has to get out of its way), so a
 * later one can never be solved without the earlier ones.
 */
export function normalizeK2(k: K2Data): K2Data {
  if (k.buehne.solved) k.schloss.solved = true;
  if (k.schloss.solved) {
    k.leuchter.solved = true;
    k.gleich.solved = true;
    k.fach.solved = true;
  }
  if (k.leuchter.solved || k.gleich.solved || k.fach.solved) k.platte.solved = true;
  if (k.log.trade && k.log.entry === null) k.log.entry = 0;
  return k;
}
