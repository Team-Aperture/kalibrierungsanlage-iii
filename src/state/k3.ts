/**
 * Chapter-3 state: defaults and validation of untrusted saved data. As in the chapters
 * before, every board is replayed through its own rules, so a hand-edited or half-written
 * save always ends up on a position that can really be reached.
 */

import { CRYPTS, validFights, type Fight } from '../game/puzzles/k3/gruft';
import { SCREENS, validActs, type Act } from '../game/puzzles/k3/kontrast';
import { ROUNDS as MIKRO } from '../game/puzzles/k3/mikro';
import { PAGES, validEntry } from '../game/puzzles/k3/passwort';
import { empty, LEVELS, validSetup, type Setup } from '../game/puzzles/k3/spring';
import { SCENES, validMoves, type Move } from '../game/puzzles/k3/verben';
import { STAGES, validGos, type Go } from '../game/puzzles/k3/zuzweit';
import type { K3Data } from './types';

/** Painted eggs, one in every room. N3-CR0W hides them each year and then finds them himself. */
export const EIER = ['flur', 'archiv', 'tasche', 'gruft', 'spielhalle', 'kulisse', 'mikro'] as const;
export type EiId = (typeof EIER)[number];
/** What can be left in the Zwischenspeicher. */
export const GABEN = ['tipp', 'zeichnung', 'zwieback'] as const;
export type Gabe = (typeof GABEN)[number];

export function defaultK3(): K3Data {
  return {
    kontrast: { round: 0, acts: [], solved: false, help: 0 },
    gruft: { round: 0, fights: [], solved: false, help: 0 },
    spring: { round: 0, setup: empty(LEVELS[0]), solved: false, help: 0, runs: 0 },
    verben: { round: 0, moves: [], solved: false, help: 0 },
    mikro: { round: 0, game: 0, solved: false, help: 0, wrong: 0 },
    passwort: { round: 0, entry: PAGES[0].rules.map(() => null), solved: false, help: 0, tries: 0 },
    zuzweit: { round: 0, gos: [], solved: false, help: 0 },
    dunkel: { solved: false, visits: 0 },
    eier: [],
    gabe: null,
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const int = (v: unknown, max: number) => (Number.isInteger(v) ? Math.max(0, Math.min(max, v as number)) : 0);

export function validateK3(raw: unknown): K3Data {
  const k = defaultK3();
  if (!isObj(raw)) return k;
  const common = (into: { round: number; solved: boolean; help: number }, v: unknown, rounds: number): Record<string, unknown> => {
    if (!isObj(v)) return {};
    into.round = int(v.round, rounds - 1);
    into.solved = v.solved === true;
    into.help = int(v.help, 3);
    return v;
  };
  const ko = common(k.kontrast, raw.kontrast, SCREENS.length);
  if (validActs(SCREENS[k.kontrast.round], ko.acts)) k.kontrast.acts = (ko.acts as Act[]).slice();
  const gr = common(k.gruft, raw.gruft, CRYPTS.length);
  if (validFights(CRYPTS[k.gruft.round], gr.fights)) k.gruft.fights = (gr.fights as Fight[]).map((f) => [f[0], f[1]]);
  const sp = common(k.spring, raw.spring, LEVELS.length);
  const l = LEVELS[k.spring.round];
  k.spring.setup = validSetup(l, sp.setup) ? (sp.setup as Setup).slice() : empty(l);
  k.spring.runs = int(sp.runs, 100000);
  const ve = common(k.verben, raw.verben, SCENES.length);
  if (validMoves(SCENES[k.verben.round], ve.moves)) k.verben.moves = (ve.moves as Move[]).map((m) => [...m] as Move);
  const mi = common(k.mikro, raw.mikro, MIKRO.length);
  k.mikro.game = int(mi.game, MIKRO[k.mikro.round].games.length - 1);
  k.mikro.wrong = int(mi.wrong, 100000);
  const pa = common(k.passwort, raw.passwort, PAGES.length);
  const p = PAGES[k.passwort.round];
  k.passwort.entry = validEntry(p, pa.entry) ? (pa.entry as Array<number | null>).slice() : p.rules.map(() => null);
  k.passwort.tries = int(pa.tries, 100000);
  const zu = common(k.zuzweit, raw.zuzweit, STAGES.length);
  if (validGos(STAGES[k.zuzweit.round], zu.gos)) k.zuzweit.gos = (zu.gos as Go[]).slice();
  if (isObj(raw.dunkel)) k.dunkel = { solved: raw.dunkel.solved === true, visits: int(raw.dunkel.visits, 100000) };
  if (Array.isArray(raw.eier)) k.eier = EIER.filter((id) => (raw.eier as unknown[]).includes(id));
  if (GABEN.includes(raw.gabe as Gabe)) k.gabe = raw.gabe as Gabe;
  return normalizeK3(k);
}

/** The generations open in pairs, and the cabinet for two only takes five tokens. */
export function normalizeK3(k: K3Data): K3Data {
  if (k.zuzweit.solved) k.passwort.solved = true;
  if (k.passwort.solved) k.mikro.solved = true;
  if (k.mikro.solved) {
    k.spring.solved = true;
    k.verben.solved = true;
  }
  if (k.spring.solved || k.verben.solved) {
    k.kontrast.solved = true;
    k.gruft.solved = true;
  }
  return k;
}

/** Tokens won so far. */
export const marken = (k: K3Data): number => [k.kontrast, k.gruft, k.spring, k.verben, k.mikro].filter((p) => p.solved).length;
