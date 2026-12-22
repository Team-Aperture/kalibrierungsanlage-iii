/**
 * Opens the boards of Kapitel 2 and keeps the save in step with every change, so a reload
 * in the middle of a puzzle returns to exactly the same position. Every function resolves
 * with true if the puzzle was solved while its board was open.
 */

import type { PixelPanel } from '../../ui/k1/panel';
import type { BoardOpts } from '../../ui/k2/draw';
import { abdruckPanel } from '../../ui/k2/abdruck';
import { buehnePanel } from '../../ui/k2/buehne';
import { faecherPanel } from '../../ui/k2/faecher';
import { gleichschrittPanel } from '../../ui/k2/gleichschritt';
import { leuchterPanel } from '../../ui/k2/leuchter';
import { schraubenPanel } from '../../ui/k2/schrauben';
import { stiftePanel } from '../../ui/k2/stifte';
import { helpTo, showPanel } from '../k1/panels';
import type { Dir } from '../puzzles/k2/gleichschritt';
import type { Trip } from '../puzzles/k2/buehne';
import type { ScriptCtx } from '../script';

interface Board {
  help: number;
  solved: boolean;
}

async function board(c: ScriptCtx, d: Board, make: (base: BoardOpts, solved: () => void) => PixelPanel): Promise<boolean> {
  const { app } = c;
  let solved = false;
  await showPanel(app, (close) =>
    make(
      {
        help: d.help,
        reducedMotion: app.settings.reducedMotion,
        sfx: (n, opts) => app.audio.sfx(n, opts),
        onHelp: (stage) => {
          d.help = stage ? helpTo(c, d.help, stage) : 0;
          app.persist(true);
        },
        onClose: close,
      },
      () => {
        solved = true;
        app.persist();
        close();
      },
    ),
  );
  return solved;
}

/** Rätsel 1. The first sitting frees H1, the second one HATZZ. */
export function openPlatte(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k2.platte;
  const first = d.round < 2;
  return board(c, d, (base, solved) =>
    schraubenPanel({
      ...base,
      rounds: first ? [0, 1] : [2],
      round: d.round,
      jumps: d.jumps,
      onChange: (round, jumps) => {
        d.round = round;
        d.jumps = jumps;
        c.app.persist(true);
      },
      onSolved: () => {
        if (first) {
          d.round = 2;
          d.jumps = [];
          // The next clamp has its own three hints.
          d.help = 0;
        } else {
          // HATZZ wakes up in a scene of its own; until then nobody follows the player.
          c.state.setFlag('k2.asleep');
          d.solved = true;
        }
        solved();
      },
    }),
  );
}

export function openGleich(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k2.gleich;
  return board(c, d, (base, solved) =>
    gleichschrittPanel({
      ...base,
      round: d.round,
      steps: d.steps as Dir[],
      onChange: (round, steps) => {
        d.round = round;
        d.steps = steps;
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openFach(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k2.fach;
  return board(c, d, (base, solved) =>
    faecherPanel({
      ...base,
      round: d.round,
      picks: d.picks,
      onChange: (round, picks) => {
        d.round = round;
        d.picks = picks;
        c.app.persist(true);
      },
      onTry: () => {
        d.tries++;
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openLeuchter(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k2.leuchter;
  return board(c, d, (base, solved) =>
    leuchterPanel({
      ...base,
      round: d.round,
      hang: d.hang,
      onChange: (round, hang) => {
        d.round = round;
        d.hang = hang;
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openSchloss(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k2.schloss;
  return board(c, d, (base, solved) =>
    stiftePanel({
      ...base,
      round: d.round,
      pins: d.pins,
      notes: d.notes,
      onChange: (round, pins, notes) => {
        d.round = round;
        d.pins = pins;
        d.notes = notes;
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openBuehne(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k2.buehne;
  return board(c, d, (base, solved) =>
    buehnePanel({
      ...base,
      round: d.round,
      trips: d.trips as Trip[],
      onChange: (round, trips) => {
        d.round = round;
        d.trips = trips.map((t) => [...t]);
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openAbdruck(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k2.abdruck;
  return board(c, d, (base, solved) =>
    abdruckPanel({
      ...base,
      round: d.round,
      onChange: (round) => {
        d.round = round;
        c.app.persist(true);
      },
      onWrong: () => {
        d.wrong++;
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}
