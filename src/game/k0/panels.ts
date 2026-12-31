/**
 * Opens the three boards of Kapitel 0 and keeps the save in step with every change. Every
 * function resolves with true if the puzzle was finished while its board was open.
 */

import type { PixelPanel } from '../../ui/k1/panel';
import type { BoardOpts } from '../../ui/k2/draw';
import { kaffeePanel } from '../../ui/k0/kaffee';
import { knickPanel } from '../../ui/k0/knick';
import { wellePanel } from '../../ui/k0/welle';
import { helpTo, showPanel } from '../k1/panels';
import type { ScriptCtx } from '../script';
import { szeneOffen, type StempelId } from './story';

interface Board {
  help: number;
  solved: boolean;
}

/** `stempel` is the stamp the board earns: its scene is owed from the moment the board is solved (see `szeneOffen`). */
async function board(c: ScriptCtx, d: Board, stempel: StempelId, make: (base: BoardOpts, solved: () => void) => PixelPanel): Promise<boolean> {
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
        c.state.setFlag(szeneOffen(stempel));
        c.state.k0Changed('board');
        app.persist();
        close();
      },
    ),
  );
  return solved;
}

export function openKaffee(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k0.kaffee;
  return board(c, d, 'strom', (base, solved) =>
    kaffeePanel({
      ...base,
      flicker: c.app.settings.flicker,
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
  return board(c, d, 'beschwerden', (base, solved) =>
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

export function openWelle(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k0.welle;
  return board(c, d, 'ausgang', (base, solved) =>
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
