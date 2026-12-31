/**
 * Chapter-0 state: defaults and validation of untrusted saved data. As in the other
 * chapters every board is checked against its own rules, so a hand-edited or half-written
 * save always ends up on a position that can really be reached.
 */

import { NETS, validOn } from '../game/puzzles/k0/kaffee';
import { BESCHWERDEN, validFold } from '../game/puzzles/k0/knick';
import { SHAFTS, validSeats, type Seat } from '../game/puzzles/k0/welle';
import type { K0Data, SaveData } from './types';

/** The three complaints that were meant. Everything else was praise. */
export const ECHTE = ['tasse', 'lampe', 'wels'] as const;
export type EchteId = (typeof ECHTE)[number];
/** Nobody has asked for these, but whoever passes by can put them right as well. */
export const NEBENBEI = ['kalender', 'radio', 'haken', 'pflanze'] as const;
export type NebenbeiId = (typeof NEBENBEI)[number];
export type SachId = EchteId | NebenbeiId;
export const nebenbeiFlag = (id: NebenbeiId): string => `k0.getan.${id}`;
/** What the player can sign in as. */
export const EINTRAEGE = 4;

export function defaultK0(): K0Data {
  return {
    kaffee: { round: 0, on: [], solved: false, help: 0 },
    knick: { round: 0, a: BESCHWERDEN[0].start[0], b: BESCHWERDEN[0].start[1], solved: false, help: 0 },
    welle: { round: 0, seats: SHAFTS[0].start.map((x) => ({ ...x })), solved: false, help: 0 },
    erledigt: [],
    eintrag: null,
  };
}

/** Kapitel 0 as it is left behind: the world Kapitel 1 starts in. */
export function doneK0(): K0Data {
  const k = defaultK0();
  for (const b of [k.kaffee, k.knick, k.welle]) b.solved = true;
  return k;
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const int = (v: unknown, max: number) => (Number.isInteger(v) ? Math.max(0, Math.min(max, v as number)) : 0);

export function validateK0(raw: unknown): K0Data {
  const k = defaultK0();
  if (!isObj(raw)) return k;
  const common = (into: { round: number; solved: boolean; help: number }, v: unknown, rounds: number): Record<string, unknown> => {
    if (!isObj(v)) return {};
    into.round = int(v.round, rounds - 1);
    into.solved = v.solved === true;
    into.help = int(v.help, 3);
    return v;
  };
  const ka = common(k.kaffee, raw.kaffee, NETS.length);
  if (validOn(NETS[k.kaffee.round], ka.on)) k.kaffee.on = ka.on.slice();
  const kn = common(k.knick, raw.knick, BESCHWERDEN.length);
  const note = BESCHWERDEN[k.knick.round];
  [k.knick.a, k.knick.b] = validFold(note, kn.a, kn.b) ? [kn.a as number, kn.b as number] : note.start;
  const we = common(k.welle, raw.welle, SHAFTS.length);
  const shaft = SHAFTS[k.welle.round];
  k.welle.seats = (validSeats(shaft, we.seats) ? (we.seats as Seat[]) : shaft.start).map((x) => ({ turn: x.turn, flip: x.flip }));
  if (Array.isArray(raw.erledigt)) k.erledigt = ECHTE.filter((id) => (raw.erledigt as unknown[]).includes(id));
  if (Number.isInteger(raw.eintrag) && (raw.eintrag as number) >= 0 && (raw.eintrag as number) < EINTRAEGE) k.eintrag = raw.eintrag as number;
  return k;
}

/**
 * ALPHA 0.6 had two more boards, a shelf and a box with padlocks, and seven real complaints
 * instead of three. Whatever was done back then stays done.
 */
export function ausAlpha06(raw: unknown, f: Record<string, boolean>): void {
  if (!isObj(raw)) return;
  if (isObj(raw.kiste) && raw.kiste.solved === true) f['k0.tausch'] = true;
  if (Array.isArray(raw.erledigt)) for (const id of NEBENBEI) if ((raw.erledigt as unknown[]).includes(id)) f[nebenbeiFlag(id)] = true;
}

/**
 * Boards, things carried and doors follow from each other. Saves from before the revision
 * only know the things and doors, so this works in both directions.
 */
export function normalizeChapter0(d: SaveData): void {
  const f = d.flags;
  const k = d.k0;
  const carry = (item: 'ausweis' | 'sicherung' | 'tasse' | 'spindschluessel' | 'kurbel', has: boolean): void => {
    d.inventory = d.inventory.filter((i) => i !== item);
    if (has) d.inventory.push(item);
  };
  const had = (item: 'sicherung' | 'kurbel') => d.inventory.includes(item);
  // Nobody signs here without having read the file first. A signature without it was given at the desk in Kapitel 1
  // while this chapter was being played again: it is not this slot's, and it would end the chapter by itself.
  if (d.chapter === 0 && !d.chapterComplete && k.eintrag !== null && !f['k0.akte']) k.eintrag = null;
  // From the far end of the chapter back to its beginning.
  if (f['signal.started'] || f['signal.done'] || f['k0.akte'] || k.eintrag !== null || k.welle.solved) f['crank.used'] = true;
  if (f['crank.used']) {
    k.welle.solved = true;
    f['crank.in'] = true;
    d.doors.schott02 = 'OPEN';
  }
  if (f['crank.in'] || had('kurbel')) f['crank.taken'] = true;
  if (f['crank.taken']) f['locker.open'] = true;
  if (f['locker.open']) f['k0.tausch'] = true;
  if (f['k0.tausch']) k.knick.solved = true;
  if (k.knick.solved) k.kaffee.solved = true;
  if (k.kaffee.solved) {
    f['fuse.inserted'] = true;
    d.doors.schleuse01 = 'OPEN';
  }
  if (f['fuse.inserted'] || had('sicherung')) f['fuse.taken'] = true;
  carry('ausweis', !!f['k0.laufzettel'] && !f['k0.tausch']);
  carry('sicherung', !!f['fuse.taken'] && !f['fuse.inserted']);
  carry('tasse', !!f['k0.tasse'] && !k.erledigt.includes('tasse'));
  carry('spindschluessel', !!f['k0.tausch'] && !f['locker.open']);
  carry('kurbel', !!f['crank.taken'] && !f['crank.in']);
  if (d.chapter === 0 && d.room !== 'wartungszelle' && d.doors.schleuse01 !== 'OPEN') {
    d.room = 'wartungszelle';
    d.player = { x: 142, y: 26, facing: 'SW' };
  }
}
