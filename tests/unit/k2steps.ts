import { GameState } from '../../src/state/gameState';
import { defaultSave } from '../../src/state/save';
import type { RoomId } from '../../src/state/types';

/** Kapitel 2 step by step: every state the story passes through, in order. */
export const K2_STEPS: Array<{ name: string; room: RoomId; apply: (d: ReturnType<typeof defaultSave>) => void }> = [
  { name: 'arrived', room: 'werkstatt', apply: (d) => void (d.flags['k2.intro'] = true) },
  { name: 'H1 is awake', room: 'werkstatt', apply: (d) => ((d.k2.platte.round = 2), void (d.flags['k2.h1wach'] = true)) },
  { name: 'both are awake', room: 'werkstatt', apply: (d) => ((d.k2.platte.solved = true), void (d.flags['k2.hatzzwach'] = true)) },
  { name: 'the lever is pulled', room: 'werkstatt', apply: (d) => ((d.k2.hebel = 'ja'), (d.flags['k2.hebel'] = true), void (d.flags['k2.lever'] = true)) },
  { name: 'seal', room: 'vorablauf', apply: (d) => ((d.k2.gleich.solved = true), (d.flags['k2.vl'] = true), void (d.flags['k2.siegel'] = true)) },
  { name: 'lenses', room: 'fundbuero', apply: (d) => ((d.k2.fach.solved = true), (d.flags['k2.fb'] = true), void (d.flags['k2.linsen'] = true)) },
  { name: 'chandelier', room: 'lichthof', apply: (d) => ((d.k2.leuchter.solved = true), (d.flags['k2.lh'] = true), void (d.flags['k2.leuchter'] = true)) },
  { name: 'round door', room: 'lichthof', apply: (d) => ((d.k2.schloss.solved = true), (d.flags['k2.linsen.drin'] = true), void (d.flags['k2.tuer'] = true)) },
  { name: 'R-3MI is out', room: 'lichthof', apply: (d) => void (d.flags['k2.remi'] = true) },
  { name: 'everybody is there', room: 'lichthof', apply: (d) => void (d.flags['k2.alle'] = true) },
  { name: 'upstairs', room: 'dach', apply: (d) => ((d.k2.buehne.solved = true), void (d.flags['k2.da'] = true)) },
  { name: 'the tin', room: 'dach', apply: (d) => ((d.k2.log = { entry: 1, trade: 'schraube' }), (d.flags['k2.dose.auf'] = true), void (d.flags['k2.dose'] = true)) },
  { name: 'sunrise', room: 'dach', apply: (d) => void (d.flags['k2.morgen'] = true) },
  { name: 'the end', room: 'dach', apply: (d) => void (d.flags['k2.schluss'] = true) },
];
/** The game at the moment right after one of these steps. */
export function atK2(last: number): GameState {
  const d = defaultSave(2);
  for (const step of K2_STEPS.slice(0, last + 1)) step.apply(d);
  d.room = K2_STEPS[last].room;
  const g = new GameState();
  g.reset(d);
  return g;
}
