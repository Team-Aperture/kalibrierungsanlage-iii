import { GameState } from '../../src/state/gameState';
import { defaultSave, normalize } from '../../src/state/save';
import type { RoomId } from '../../src/state/types';

type D = ReturnType<typeof defaultSave>;
const set = (d: D, ...flags: string[]): void => flags.forEach((f) => void (d.flags[f] = true));

/** Kapitel 4 step by step: every state the story passes through, in order. */
export const K4_STEPS: Array<{ name: string; room: RoomId; apply: (d: D) => void }> = [
  { name: 'everybody hides', room: 'foyer', apply: (d) => set(d, 'k4.intro') },
  { name: 'found', room: 'foyer', apply: (d) => ((d.k4.versteck.solved = true), set(d, 'k4.hinten')) },
  { name: 'the inspector', room: 'rueckgang', apply: (d) => (set(d, 'k4.treffen'), d.inventory.push('spiegel', 'foto', 'plan')) },
  { name: 'signs', room: 'schilder', apply: (d) => ((d.k4.stichprobe.solved = true), set(d, 'k4.schilder')) },
  { name: 'the wet sign', room: 'schilder', apply: (d) => set(d, 'k4.schild') },
  { name: 'the ruler', room: 'rueckgang', apply: (d) => ((d.k4.zollstock.solved = true), set(d, 'k4.tuer')) },
  { name: 'the handles', room: 'rueckgang', apply: (d) => set(d, 'k4.griffe') },
  { name: 'half way', room: 'rueckgang', apply: (d) => set(d, 'k4.zwei') },
  { name: 'the sector', room: 'sektor', apply: (d) => ((d.k4.standpunkt.solved = true), set(d, 'k4.sektor')) },
  { name: 'the ladder', room: 'sektor', apply: (d) => set(d, 'k4.leiter') },
  { name: 'the boards', room: 'buehne', apply: (d) => ((d.k4.zwei.solved = true), set(d, 'k4.buehne')) },
  { name: 'the wall', room: 'buehne', apply: (d) => set(d, 'k4.wand') },
  { name: 'everybody is there', room: 'buehne', apply: (d) => set(d, 'k4.kammer', 'k4.alle') },
  { name: 'the places', room: 'buehne', apply: (d) => void (d.k4.bremsweg.solved = true) },
  { name: 'the rehearsal', room: 'buehne', apply: (d) => set(d, 'k4.probe') },
  { name: 'the cross', room: 'buehne', apply: (d) => void (d.k4.kreuz.solved = true) },
  { name: 'who was it', room: 'buehne', apply: (d) => set(d, 'k4.kreuz') },
  { name: 'the picture', room: 'buehne', apply: (d) => set(d, 'k4.foto') },
  { name: 'red light', room: 'dunkelkammer', apply: (d) => ((d.k4.leine.solved = true), set(d, 'k4.dunkel')) },
  { name: 'the ring', room: 'dunkelkammer', apply: (d) => set(d, 'k4.ring') },
  { name: 'the verdict', room: 'foyer', apply: (d) => ((d.k4.fuerWen = 'uns'), set(d, 'k4.kleber', 'k4.urteil')) },
  { name: 'the end', room: 'foyer', apply: (d) => set(d, 'k4.schluss') },
];

/** The game at the moment right after one of these steps. */
export function atK4(last: number, mut: (d: D) => void = () => undefined): GameState {
  const d = defaultSave(4);
  for (const step of K4_STEPS.slice(0, last + 1)) step.apply(d);
  d.room = K4_STEPS[last].room;
  mut(d);
  const g = new GameState();
  g.reset(normalize(d));
  return g;
}
export const k4Step = (name: string): number => K4_STEPS.findIndex((s) => s.name === name);
