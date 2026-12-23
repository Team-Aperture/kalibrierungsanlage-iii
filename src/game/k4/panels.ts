/**
 * Opens the boards of Kapitel 4 and keeps the save in step with every change. Every function
 * resolves with true if the puzzle was solved while its board was open.
 */

import type { PixelPanel } from '../../ui/k1/panel';
import type { BoardOpts } from '../../ui/k2/draw';
import { girlandePanel } from '../../ui/k4/girlande';
import { leinePanel } from '../../ui/k4/leine';
import { schattenPanel } from '../../ui/k4/schatten';
import { standpunktPanel } from '../../ui/k4/standpunkt';
import { stichprobePanel } from '../../ui/k4/stichprobe';
import { versteckPanel } from '../../ui/k4/versteck';
import { zollstockPanel } from '../../ui/k4/zollstock';
import { zweiPanel } from '../../ui/k4/zwei';
import { SEKTOR_RUNDEN } from '../../state/k4';
import { helpTo, showPanel } from '../k1/panels';
import { BUEHNE, RAEUME } from '../puzzles/k4/standpunkt';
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

export function openStichprobe(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.stichprobe;
  return board(c, d, (base, solved) =>
    stichprobePanel({
      ...base,
      round: d.round,
      wahl: d.wahl,
      onChange: (round, wahl) => {
        d.round = round;
        d.wahl = wahl.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openZollstock(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.zollstock;
  return board(c, d, (base, solved) =>
    zollstockPanel({
      ...base,
      round: d.round,
      falten: d.falten,
      onChange: (round, f) => {
        d.round = round;
        d.falten = f.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

/** The practice and the Wartungssektor. */
export function openStandpunkt(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.standpunkt;
  return board(c, d, (base, solved) =>
    standpunktPanel({
      ...base,
      raeume: RAEUME.slice(0, SEKTOR_RUNDEN),
      round: d.round,
      schnuere: d.schnuere,
      ort: d.ort,
      onChange: (round, schnuere, ort) => {
        d.round = round;
        d.schnuere = schnuere.slice();
        d.ort = ort;
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

/** The same question once more, on the stage and with a mirror. */
export function openKreuz(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.kreuz;
  return board(c, d, (base, solved) =>
    standpunktPanel({
      ...base,
      raeume: [BUEHNE],
      kreuz: true,
      round: 0,
      schnuere: d.schnuere,
      ort: d.ort,
      onChange: (_, schnuere, ort) => {
        d.schnuere = schnuere.slice();
        d.ort = ort;
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openZwei(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.zwei;
  return board(c, d, (base, solved) =>
    zweiPanel({
      ...base,
      round: d.round,
      hang: d.hang,
      onChange: (round, h) => {
        d.round = round;
        d.hang = h.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openSchatten(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.schatten;
  return board(c, d, (base, solved) =>
    schattenPanel({
      ...base,
      round: d.round,
      griffe: d.griffe,
      onChange: (round, g) => {
        d.round = round;
        d.griffe = g.map((x) => ({ ...x }));
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openLeine(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.leine;
  return board(c, d, (base, solved) =>
    leinePanel({
      ...base,
      round: d.round,
      klammern: d.klammern,
      onChange: (round, k) => {
        d.round = round;
        d.klammern = k.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

/** Voluntary: the pennants over the flats. */
export function openGirlande(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.girlande;
  return board(c, d, (base, solved) =>
    girlandePanel({
      ...base,
      round: d.round,
      onChange: (round) => {
        d.round = round;
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}
