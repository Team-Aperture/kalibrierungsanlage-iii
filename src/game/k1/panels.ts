/**
 * Opens the chapter-1 close-up panels as modals and keeps the save in step with every
 * change, so a reload mid-puzzle returns to exactly the same board.
 */

import type { PixelPanel } from '../../ui/k1/panel';
import { doppelblickPanel } from '../../ui/k1/doppelblick';
import { sperrgutPanel } from '../../ui/k1/sperrgut';
import { wuerfelPanel } from '../../ui/k1/wuerfel';
import { reihePanel } from '../../ui/k1/reihe';
import { werkbankPanel } from '../../ui/k1/werkbank';
import { hintcamPanel } from '../../ui/k1/hintcam';
import { isFair as isFairBuild, type Build, type Head } from '../puzzles/versuch';
import { photoModal } from '../../ui/k1/photo';
import { isGoal as isCubeGoal, replay, type MoveId } from '../puzzles/wuerfel';
import type { DeskState } from '../puzzles/sperrgut';
import type { GameApp as App } from '../app';
import type { ScriptCtx } from '../script';
import { k1 } from '../rooms/k1/common';

/** Shows a panel built by `make` and resolves once it is closed. */
export function showPanel(app: App, make: (close: () => void) => PixelPanel): Promise<void> {
  return new Promise((resolve) => {
    let panel: PixelPanel | null = null;
    const close = () => panel && app.ui.closeModal(panel.el);
    panel = make(close);
    const p = panel;
    const epoch = app.worldEpoch;
    p.onClose = () => {
      p.destroy();
      // Closed by leaving the world (main menu): the script that opened it stops here.
      if (epoch !== app.worldEpoch) return;
      app.scene?.refreshProps();
      resolve();
    };
    app.ui.openModal(p);
  });
}

/** Counts a help step once per new stage (the chapter statistic). */
export function helpTo(c: ScriptCtx, current: number, stage: number): number {
  if (stage > current) c.state.usedHelp();
  return Math.max(current, stage);
}

export async function openDoppelblick(c: ScriptCtx): Promise<boolean> {
  const app = c.app;
  const d = k1(c.state).doppel;
  let solved = false;
  await showPanel(app, (close) =>
    doppelblickPanel({
      handles: d.handles,
      rehearsed: d.rehearsed,
      help: d.help,
      pulls: d.pulls,
      evidence: { front: true, rear: c.state.flag('k1.chalk') },
      reducedMotion: app.settings.reducedMotion,
      flicker: app.settings.flicker,
      sfx: (n) => app.audio.sfx(n),
      onChange: (handles, rehearsed, pulls) => {
        d.handles = handles;
        d.rehearsed = rehearsed;
        d.pulls = pulls;
        app.persist(true);
      },
      onHelp: (stage) => {
        d.help = helpTo(c, d.help, stage);
        app.persist(true);
      },
      onSolved: () => {
        solved = true;
        d.solved = true;
        if (!k1(c.state).order.includes('west')) k1(c.state).order.push('west');
        app.persist();
        close();
      },
      onClose: close,
    }),
  );
  return solved;
}

export interface SperrWorld {
  /** The desk moved (after every move and undo). `turn` is true for a pivot. */
  moved: (s: DeskState, turn: boolean) => void;
  preview: (s: DeskState | null) => void;
}

export async function openSperrgut(c: ScriptCtx, world: SperrWorld): Promise<boolean> {
  const app = c.app;
  const sp = k1(c.state).sperr;
  let docked = false;
  await showPanel(app, (close) =>
    sperrgutPanel({
      state: { h: sp.h, d: sp.d },
      moves: sp.moves,
      help: sp.help,
      reducedMotion: app.settings.reducedMotion,
      sfx: (n) => app.audio.sfx(n),
      onMove: (s, m, moves) => {
        sp.h = [s.h[0], s.h[1]];
        sp.d = [s.d[0], s.d[1]];
        sp.moves = moves;
        app.persist(true);
        world.moved(s, m !== 'toH' && m !== 'toD');
      },
      onPreview: world.preview,
      onHelp: (stage) => {
        sp.help = helpTo(c, sp.help, stage);
        app.persist(true);
      },
      onDocked: () => {
        docked = true;
        sp.docked = true;
        if (!k1(c.state).order.includes('ost')) k1(c.state).order.push('ost');
        app.persist();
        close();
      },
      onClose: close,
    }),
  );
  return docked;
}

export async function openCube(c: ScriptCtx): Promise<boolean> {
  const app = c.app;
  const cube = k1(c.state).cube;
  let shot = false;
  await showPanel(app, (close) =>
    wuerfelPanel({
      history: cube.history as MoveId[],
      help: cube.help,
      reducedMotion: app.settings.reducedMotion,
      flicker: app.settings.flicker,
      sfx: (n) => app.audio.sfx(n),
      onChange: (history) => {
        cube.history = history;
        cube.solved = isCubeGoal(replay(history));
        app.persist(true);
      },
      onHelp: (stage) => {
        cube.help = helpTo(c, cube.help, stage);
        app.persist(true);
      },
      onShutter: () => {
        shot = true;
        cube.solved = true;
        app.persist();
        close();
      },
      onClose: close,
    }),
  );
  return shot;
}

/** Shows the Lacknische photograph (redrawn from data). */
export function showPhoto(c: ScriptCtx, caption: string): Promise<void> {
  const app = c.app;
  return new Promise((resolve) => {
    const m = photoModal(caption, () => app.ui.closeModal(m.el));
    const epoch = app.worldEpoch;
    m.onClose = () => {
      if (epoch === app.worldEpoch) resolve();
    };
    app.ui.openModal(m);
  });
}

export async function openReihe(c: ScriptCtx): Promise<boolean> {
  const app = c.app;
  const r = k1(c.state).reihe;
  let solved = false;
  await showPanel(app, (close) =>
    reihePanel({
      progress: { opening: r.opening, trayL: r.trayL, trayR: r.trayR },
      help: r.help,
      reducedMotion: app.settings.reducedMotion,
      sfx: (n) => app.audio.sfx(n),
      onChange: (p) => {
        r.opening = p.opening;
        r.trayL = p.trayL;
        r.trayR = p.trayR;
        app.persist(true);
      },
      onHelp: (stage) => {
        r.help = helpTo(c, r.help, stage);
        app.persist(true);
      },
      onSolved: () => {
        solved = true;
        r.solved = true;
        app.persist();
        close();
      },
      onClose: close,
    }),
  );
  return solved;
}

/** Opens the workbench. Resolves with the fair build, or null if closed before. */
export async function openBench(c: ScriptCtx): Promise<Head[] | null> {
  const app = c.app;
  const bench = k1(c.state).bench;
  let result: Head[] | null = null;
  await showPanel(app, (close) =>
    werkbankPanel({
      slots: bench.slots as Build,
      rehearsals: bench.rehearsals,
      help: bench.help,
      reducedMotion: app.settings.reducedMotion,
      sfx: (n) => app.audio.sfx(n),
      onChange: (slots, rehearsals) => {
        bench.slots = slots;
        bench.rehearsals = rehearsals;
        bench.fair = isFairBuild(slots);
        app.persist(true);
      },
      onHelp: (stage) => {
        bench.help = helpTo(c, bench.help, stage);
        app.persist(true);
      },
      onFair: (slots) => {
        result = slots;
        bench.slots = slots;
        bench.fair = true;
        app.persist();
        close();
      },
      onClose: close,
    }),
  );
  return result;
}

/** Opens the document camera. Resolves with the two decoys once the hint is sent. */
export async function openHintCam(c: ScriptCtx): Promise<{ r: number; v: number } | null> {
  const app = c.app;
  const k = k1(c.state);
  let result: { r: number; v: number } | null = null;
  await showPanel(app, (close) =>
    hintcamPanel({
      build: k.bench.slots as Head[],
      target: k.hint.target!,
      r: k.hint.r,
      v: k.hint.v,
      help: k.hint.help,
      reducedMotion: app.settings.reducedMotion,
      sfx: (n) => app.audio.sfx(n),
      onChange: (r, v) => {
        k.hint.r = r;
        k.hint.v = v;
        app.persist(true);
      },
      onHelp: (stage) => {
        k.hint.help = helpTo(c, k.hint.help, stage);
        app.persist(true);
      },
      onSend: (r, v) => {
        result = { r, v };
        k.hint.r = r;
        k.hint.v = v;
        k.hint.sent = true;
        app.persist();
        close();
      },
      onClose: close,
    }),
  );
  return result;
}
