import { GameState } from '../../src/state/gameState';
import { defaultSave } from '../../src/state/save';
import type { RoomId } from '../../src/state/types';

type D = ReturnType<typeof defaultSave>;
const set = (d: D, ...flags: string[]): void => flags.forEach((f) => void (d.flags[f] = true));

/** Kapitel 0 step by step: every state the story passes through, in order. */
export const K0_STEPS: Array<{ name: string; room: RoomId; apply: (d: D) => void }> = [
  { name: 'awake', room: 'wartungszelle', apply: (d) => set(d, 'intro.done') },
  { name: 'signing off', room: 'wartungszelle', apply: (d) => set(d, 'k0.laufzettel') },
  { name: 'tidy shelf', room: 'wartungszelle', apply: (d) => ((d.k0.regal.solved = true), set(d, 'k0.regal')) },
  { name: 'fuse', room: 'wartungszelle', apply: (d) => set(d, 'fuse.taken') },
  { name: 'fuse is in', room: 'wartungszelle', apply: (d) => set(d, 'fuse.inserted') },
  { name: 'power', room: 'wartungszelle', apply: (d) => ((d.k0.kaffee.solved = true), void (d.doors.schleuse01 = 'OPEN')) },
  { name: 'gallery', room: 'schleuse', apply: (d) => set(d, 'schleuse.seen', 'k0.linse') },
  { name: 'break room', room: 'pausenraum', apply: (d) => set(d, 'k0.raum') },
  { name: 'praise', room: 'pausenraum', apply: (d) => ((d.k0.knick.solved = true), set(d, 'k0.wand')) },
  { name: 'box', room: 'pausenraum', apply: (d) => ((d.k0.kiste.solved = true), set(d, 'k0.kiste')) },
  { name: 'locker', room: 'schleuse', apply: (d) => set(d, 'k0.spind', 'locker.open') },
  { name: 'crank', room: 'schleuse', apply: (d) => set(d, 'crank.taken') },
  { name: 'crank is in', room: 'schleuse', apply: (d) => set(d, 'crank.in') },
  { name: 'gate', room: 'schleuse', apply: (d) => ((d.k0.welle.solved = true), set(d, 'crank.used'), void (d.doors.schott02 = 'OPEN')) },
  { name: 'file', room: 'schleuse', apply: (d) => set(d, 'k0.akte') },
  { name: 'signed in again', room: 'schleuse', apply: (d) => void (d.k0.eintrag = 1) },
  { name: 'signal', room: 'schleuse', apply: (d) => (set(d, 'signal.started', 'signal.done'), void (d.chapterComplete = true)) },
];
export const k0Step = (name: string): number => K0_STEPS.findIndex((s) => s.name === name);

/** The game at the moment right after one of these steps. */
export function atK0(last: number, mut: (d: D) => void = () => undefined): GameState {
  const d = defaultSave(0);
  for (const step of K0_STEPS.slice(0, last + 1)) step.apply(d);
  d.room = K0_STEPS[last].room;
  mut(d);
  const g = new GameState();
  g.reset(d);
  return g;
}
