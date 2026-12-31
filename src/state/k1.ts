/**
 * Chapter-1 state: defaults and validation of untrusted saved data. Every field is
 * checked against the real puzzle rules, so a hand-edited or half-written save can
 * never put a puzzle into an impossible position.
 */

import { validHandles } from '../game/puzzles/doppelblick';
import { parseState, SPERRGUT, isDocked } from '../game/puzzles/sperrgut';
import { proofComplete, validProgress } from '../game/puzzles/letzteReihe';
import { isFair, validBuild } from '../game/puzzles/versuch';
import { isGoal, replay, validHistory } from '../game/puzzles/wuerfel';
import type { K1Data, Reply } from './types';

export const NAMEPLATES = ['Doppelt gesehen', 'Sechs auf einen Streich', 'Nach dir', 'Amtlich unrund'] as const;

export function defaultK1(): K1Data {
  return {
    reply: null,
    order: [],
    doppel: { handles: [], rehearsed: false, solved: false, help: 0, pulls: 0 },
    sperr: { h: [SPERRGUT.start.h[0], SPERRGUT.start.h[1]], d: [SPERRGUT.start.d[0], SPERRGUT.start.d[1]], docked: false, help: 0, moves: 0 },
    reihe: { opening: null, trayL: null, trayR: null, solved: false, help: 0 },
    bench: { slots: [0, 0, 0, 0, 0, 0], fair: false, rehearsals: 0, plate: null, help: 0 },
    hint: { target: null, r: null, v: null, sent: false, help: 0 },
    live: { target: null, done: false },
    cube: { history: [], solved: false, help: 0 },
    photo: { taken: false, before: false },
  };
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const help = (v: unknown) => (Number.isInteger(v) ? Math.max(0, Math.min(3, v as number)) : 0);
const count = (v: unknown) => (Number.isInteger(v) ? Math.max(0, Math.min(100000, v as number)) : 0);
const bird = (v: unknown) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) < 6 ? (v as number) : null);

export function validateK1(raw: unknown): K1Data {
  const k = defaultK1();
  if (!isObj(raw)) return k;
  if (raw.reply === 'hiii' || raw.reply === 'tuer' || raw.reply === 'verschwiegen') k.reply = raw.reply as Reply;
  if (Array.isArray(raw.order)) k.order = [...new Set(raw.order.filter((w): w is 'west' | 'ost' => w === 'west' || w === 'ost'))];

  if (isObj(raw.doppel)) {
    const d = raw.doppel;
    if (validHandles(d.handles)) k.doppel.handles = (d.handles as number[]).slice();
    k.doppel.rehearsed = d.rehearsed === true;
    k.doppel.solved = d.solved === true;
    k.doppel.help = help(d.help);
    k.doppel.pulls = count(d.pulls);
  }
  if (isObj(raw.sperr)) {
    const s = raw.sperr;
    const st = parseState({ h: s.h, d: s.d });
    if (st) {
      k.sperr.h = [st.h[0], st.h[1]];
      k.sperr.d = [st.d[0], st.d[1]];
    }
    k.sperr.docked = s.docked === true;
    k.sperr.help = help(s.help);
    k.sperr.moves = count(s.moves);
  }
  if (isObj(raw.reihe)) {
    const r = raw.reihe;
    const pr = { opening: r.opening ?? null, trayL: r.trayL ?? null, trayR: r.trayR ?? null };
    if (validProgress(pr)) Object.assign(k.reihe, pr);
    k.reihe.solved = r.solved === true;
    k.reihe.help = help(r.help);
  }
  if (isObj(raw.bench)) {
    const b = raw.bench;
    if (validBuild(b.slots)) k.bench.slots = (b.slots as number[]).slice();
    k.bench.fair = b.fair === true;
    k.bench.rehearsals = count(b.rehearsals);
    k.bench.plate = typeof b.plate === 'string' && (NAMEPLATES as readonly string[]).includes(b.plate) ? b.plate : null;
    k.bench.help = help(b.help);
  }
  if (isObj(raw.hint)) {
    k.hint.target = bird(raw.hint.target);
    k.hint.r = bird(raw.hint.r);
    k.hint.v = bird(raw.hint.v);
    k.hint.sent = raw.hint.sent === true;
    k.hint.help = help(raw.hint.help);
  }
  if (isObj(raw.live)) {
    k.live.target = bird(raw.live.target);
    k.live.done = raw.live.done === true;
  }
  if (isObj(raw.cube)) {
    if (validHistory(raw.cube.history)) k.cube.history = (raw.cube.history as string[]).slice();
    k.cube.solved = raw.cube.solved === true;
    k.cube.help = help(raw.cube.help);
  }
  if (isObj(raw.photo)) {
    k.photo.taken = raw.photo.taken === true;
    k.photo.before = raw.photo.before === true;
  }
  return normalizeK1(k);
}

/**
 * Repairs combinations that cannot happen in play, so a save never strands the
 * chapter: solved flags always match the board, later steps imply earlier ones.
 */
export function normalizeK1(k: K1Data): K1Data {
  // The desk: docked exactly when it stands on the dock (no half-delivered desk).
  if (k.sperr.docked) {
    k.sperr.h = [SPERRGUT.dock.h[0], SPERRGUT.dock.h[1]];
    k.sperr.d = [SPERRGUT.dock.d[0], SPERRGUT.dock.d[1]];
  } else if (isDocked({ h: k.sperr.h, d: k.sperr.d })) k.sperr.docked = true;
  // The proof: a solved flag needs both trays proven. The other way round nothing is repaired: a finished proof
  // that was never booked (the page was reloaded while the last round still played itself) is booked by the
  // sorting table when it is used next, and only that plays the scene in which the birds are sent upstairs.
  if (k.reihe.solved && !proofComplete(k.reihe)) {
    k.reihe = { opening: 'L', trayL: 'R', trayR: 'L', solved: true, help: k.reihe.help };
  }
  // The bench: "fair" is a property of the build, never a stored claim.
  k.bench.fair = isFair(k.bench.slots as Array<0 | 1 | 2 | 3>);
  // The cube: solved follows the replayed history.
  k.cube.solved = k.cube.solved || isGoal(replay(k.cube.history as never));
  if (k.photo.taken) k.cube.solved = true;
  // Wing order lists only finished wings.
  k.order = k.order.filter((w) => (w === 'west' ? k.doppel.solved : k.sperr.docked));
  if (k.doppel.solved && !k.order.includes('west')) k.order.push('west');
  if (k.sperr.docked && !k.order.includes('ost')) k.order.push('ost');
  // The hint and the live test need a fair build; a live test needs the sent hint.
  if (!k.bench.fair) {
    k.hint = { target: null, r: null, v: null, sent: false, help: k.hint.help };
    k.live = { target: null, done: false };
  }
  if (!k.hint.sent) k.live = { target: null, done: false };
  return k;
}
