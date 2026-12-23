/**
 * Opens the five boards of Kapitel 0 and keeps the save in step with every change. Every
 * function resolves with true if the puzzle was finished while its board was open.
 */

import type { PixelPanel } from '../../ui/k1/panel';
import type { BoardOpts } from '../../ui/k2/draw';
import { kaffeePanel } from '../../ui/k0/kaffee';
import { kistePanel } from '../../ui/k0/kiste';
import { knickPanel } from '../../ui/k0/knick';
import { regalPanel } from '../../ui/k0/regal';
import { wellePanel } from '../../ui/k0/welle';
import { helpTo, showPanel } from '../k1/panels';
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
        d.solved = true;
        c.state.k0Changed('board');
        app.persist();
        close();
      },
    ),
  );
  return solved;
}

export function openRegal(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k0.regal;
  return board(c, d, (base, solved) =>
    regalPanel({
      ...base,
      round: d.round,
      order: d.order,
      onChange: (round, order) => {
        d.round = round;
        d.order = order.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openKaffee(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k0.kaffee;
  return board(c, d, (base, solved) =>
    kaffeePanel({
      ...base,
      round: d.round,
      on: d.on,
      onChange: (round, on) => {
        d.round = round;
        d.on = on.slice();
        c.state.k0Changed('kaffee');
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openKnick(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k0.knick;
  return board(c, d, (base, solved) =>
    knickPanel({
      ...base,
      round: d.round,
      a: d.a,
      b: d.b,
      onChange: (round, a, b) => {
        d.round = round;
        d.a = a;
        d.b = b;
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openKiste(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k0.kiste;
  return board(c, d, (base, solved) =>
    kistePanel({
      ...base,
      round: d.round,
      acts: d.acts,
      onChange: (round, acts) => {
        d.round = round;
        d.acts = acts.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openWelle(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k0.welle;
  return board(c, d, (base, solved) =>
    wellePanel({
      ...base,
      round: d.round,
      seats: d.seats,
      onChange: (round, seats) => {
        d.round = round;
        d.seats = seats.map((x) => ({ ...x }));
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}
