import { GameState } from '../../src/state/gameState';
import { defaultSave } from '../../src/state/save';
import type { RoomId } from '../../src/state/types';

type D = ReturnType<typeof defaultSave>;
const set = (d: D, ...flags: string[]): void => flags.forEach((f) => void (d.flags[f] = true));

/** Kapitel 3 step by step: every state the story passes through, in order. */
export const K3_STEPS: Array<{ name: string; room: RoomId; apply: (d: D) => void }> = [
  { name: 'arrived', room: 'fluegelc', apply: (d) => set(d, 'k3.intro') },
  { name: 'somebody opened', room: 'fluegelc', apply: (d) => set(d, 'k3.geklopft', 'k3.tuer') },
  { name: 'N3-CR0W', room: 'archiv', apply: (d) => set(d, 'k3.da') },
  { name: 'handheld', room: 'tasche', apply: (d) => ((d.k3.kontrast.solved = true), set(d, 'k3.tasche', 'k3.luft', 'k3.m1')) },
  { name: 'the first card', room: 'archiv', apply: (d) => set(d, 'k3.eins') },
  { name: 'crypt', room: 'gruft', apply: (d) => ((d.k3.gruft.solved = true), set(d, 'k3.gruft', 'k3.besuch', 'k3.m2')) },
  { name: 'visitors', room: 'archiv', apply: (d) => set(d, 'k3.zwei') },
  { name: 'arcade', room: 'spielhalle', apply: (d) => ((d.k3.spring.solved = true), set(d, 'k3.halle', 'k3.m3')) },
  { name: 'reading ahead', room: 'archiv', apply: (d) => set(d, 'k3.drei') },
  { name: 'stage', room: 'kulisse', apply: (d) => ((d.k3.verben.solved = true), set(d, 'k3.kulisse', 'k3.zottl', 'k3.m4')) },
  { name: 'the bulge', room: 'archiv', apply: (d) => set(d, 'k3.vier') },
  { name: 'micro', room: 'mikro', apply: (d) => ((d.k3.mikro.solved = true), set(d, 'k3.mikro', 'k3.m5')) },
  { name: 'the practice', room: 'archiv', apply: (d) => set(d, 'k3.fuenf') },
  { name: 'the cloth', room: 'archiv', apply: (d) => set(d, 'k3.tuch') },
  { name: 'the password', room: 'archiv', apply: (d) => ((d.k3.passwort.solved = true), set(d, 'k3.platz')) },
  { name: 'half way', room: 'archiv', apply: (d) => ((d.k3.zuzweit.round = 2), set(d, 'k3.mitte')) },
  { name: 'evening', room: 'archiv', apply: (d) => ((d.k3.zuzweit.solved = true), set(d, 'k3.abend', 'k3.danach', 'k3.post')) },
  { name: 'answered', room: 'archiv', apply: (d) => set(d, 'k3.gesendet') },
  { name: 'the end', room: 'archiv', apply: (d) => set(d, 'k3.schluss') },
];
/** The game at the moment right after one of these steps. */
export function atK3(last: number, mut: (d: D) => void = () => undefined): GameState {
  const d = defaultSave(3);
  for (const step of K3_STEPS.slice(0, last + 1)) step.apply(d);
  d.room = K3_STEPS[last].room;
  mut(d);
  const g = new GameState();
  g.reset(d);
  return g;
}
/** What a game played before the others came along does not know about. */
export const NEW_FLAGS = ['k3.besuch', 'k3.zottl', 'k3.luft', 'k3.post'];
/** The same moment in a game that was saved before the others came along. */
export const atOldK3 = (last: number, mut: (d: D) => void = () => undefined): GameState =>
  atK3(last, (d) => {
    for (const f of NEW_FLAGS) delete d.flags[f];
    mut(d);
  });
export const k3Step = (name: string): number => K3_STEPS.findIndex((s) => s.name === name);
