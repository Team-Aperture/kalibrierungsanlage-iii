/**
 * Opens the boards of Kapitel 4 and keeps the save in step with every change. Every function
 * resolves with true if the puzzle was solved while its board was open.
 */

import type { PixelPanel } from '../../ui/k1/panel';
import type { BoardOpts } from '../../ui/k2/draw';
import { versteckPanel } from '../../ui/k4/versteck';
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
        d.solved = true;
        solved = true;
        app.persist();
        close();
      },
    ),
  );
  return solved;
}

export function openVersteck(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.versteck;
  return board(c, d, (base, solved) =>
    versteckPanel({
      ...base,
      round: d.round,
      plaetze: d.plaetze,
      onChange: (round, p) => {
        d.round = round;
        d.plaetze = p.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

/** Voluntary: the pennants over the flats. */
export async function openGirlande(_c: ScriptCtx): Promise<boolean> {
  return false;
}
