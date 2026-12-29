/**
 * Opens the boards of Kapitel 3 and keeps the save in step with every change. Every function
 * resolves with true if the game was finished while its board was open.
 */

import type { PixelPanel } from '../../ui/k1/panel';
import type { BoardOpts } from '../../ui/k2/draw';
import { dunkelPanel, type DunkelOpts } from '../../ui/k3/dunkel';
import { gruftPanel } from '../../ui/k3/gruft';
import { kontrastPanel } from '../../ui/k3/kontrast';
import { mikroPanel } from '../../ui/k3/mikro';
import { passwortPanel } from '../../ui/k3/passwort';
import { springPanel } from '../../ui/k3/spring';
import { verbenPanel } from '../../ui/k3/verben';
import { zuzweitPanel } from '../../ui/k3/zuzweit';
import { helpTo, showPanel } from '../k1/panels';
import type { Move } from '../puzzles/k3/verben';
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

export function openKontrast(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k3.kontrast;
  return board(c, d, (base, solved) =>
    kontrastPanel({
      ...base,
      round: d.round,
      acts: d.acts,
      onChange: (round, acts) => {
        d.round = round;
        d.acts = acts.slice();
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openGruft(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k3.gruft;
  return board(c, d, (base, solved) =>
    gruftPanel({
      ...base,
      round: d.round,
      fights: d.fights,
      onChange: (round, fights) => {
        d.round = round;
        d.fights = fights.map((f) => [f[0], f[1]]);
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openSpring(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k3.spring;
  return board(c, d, (base, solved) =>
    springPanel({
      ...base,
      round: d.round,
      setup: d.setup,
      runs: d.runs,
      onChange: (round, setup, runs) => {
        d.round = round;
        d.setup = setup.slice();
        d.runs = runs;
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openVerben(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k3.verben;
  return board(c, d, (base, solved) =>
    verbenPanel({
      ...base,
      round: d.round,
      moves: d.moves as Move[],
      onChange: (round, moves) => {
        d.round = round;
        d.moves = moves.slice();
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openMikro(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k3.mikro;
  return board(c, d, (base, solved) =>
    mikroPanel({
      ...base,
      round: d.round,
      game: d.game,
      wrong: d.wrong,
      onChange: (round, game, wrong) => {
        d.round = round;
        d.game = game;
        d.wrong = wrong;
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

export function openPasswort(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k3.passwort;
  return board(c, d, (base, solved) =>
    passwortPanel({
      ...base,
      round: d.round,
      entry: d.entry,
      tries: d.tries,
      onChange: (round, entry, tries) => {
        d.round = round;
        d.entry = entry.slice();
        d.tries = tries;
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}

/** Screens 1 and 2 belong to the first sitting, the others to the second. */
export const HALF = 2;
export async function openZuzweit(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k3.zuzweit;
  const first = d.round < HALF;
  c.app.audio.music('zuzweit');
  const done = await board(c, d, (base, solved) =>
    zuzweitPanel({
      ...base,
      round: d.round,
      until: first ? HALF : 5,
      gos: d.gos,
      onChange: (round, gos) => {
        d.round = round;
        d.gos = gos.slice();
        c.app.persist(true);
      },
      onSolved: () => {
        if (first) d.help = 0;
        else d.solved = true;
        solved();
      },
    }),
  );
  c.app.audio.music('archiv');
  return done;
}

export function openDunkel(c: ScriptCtx, comment: DunkelOpts['comment']): Promise<boolean> {
  const d = c.state.k3.dunkel;
  const b: Board = { help: 0, solved: d.solved };
  return board(c, b, (base, solved) =>
    dunkelPanel({
      ...base,
      // How often it has caught this player, over all sittings.
      visits: d.visits,
      flicker: c.app.settings.flicker,
      comment,
      onChange: (visits) => {
        d.visits = Math.max(d.visits, visits);
        c.app.persist(true);
      },
      onSolved: () => {
        d.solved = true;
        solved();
      },
    }),
  );
}
