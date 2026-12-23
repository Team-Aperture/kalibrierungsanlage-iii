/**
 * Conversations in chapter 1. Everyone has something new to say more than once: each
 * story stage holds a few short scenes that play in order, one per visit, and then a
 * handful of small repeats. On top of that the player can ask questions; an answered
 * question disappears from the list. What was heard is kept in ordinary save flags.
 */

import type { Line } from '../../ui/dialogue';
import type { GameState } from '../../state/gameState';
import type { ScriptCtx } from '../script';

export interface Stage {
  /** Save key, unique per speaker and story stage. */
  id: string;
  /** Small scenes, played in order, one per visit. */
  scenes: Line[][];
  /** Once all scenes were heard: these take turns. */
  repeats: Line[][];
}

export interface Topic {
  id: string;
  /** What the player says. */
  label: string;
  when?: (s: GameState) => boolean;
  /** Can be asked again and again (the answer changes with the state). */
  again?: boolean;
  lines: Line[] | ((s: GameState) => Line[]);
}

const heard = (id: string) => `talk.${id}`;
const turn = new Map<string, number>();

/** The next scene of a stage that the player has not heard yet (or null). */
export function nextScene(s: GameState, stage: Stage): number | null {
  const i = stage.scenes.findIndex((_, n) => !s.flag(heard(`${stage.id}.${n}`)));
  return i < 0 ? null : i;
}

export function openTopics(s: GameState, topics: Topic[]): Topic[] {
  return topics.filter((t) => (t.again || !s.flag(heard(`ask.${t.id}`))) && (!t.when || t.when(s)));
}

export async function talk(c: ScriptCtx, stage: Stage, topics: Topic[] = []): Promise<void> {
  const s = c.state;
  const n = nextScene(s, stage);
  if (n !== null) {
    await c.say(...stage.scenes[n]);
    c.setFlag(heard(`${stage.id}.${n}`));
  } else if (!openTopics(s, topics).some((t) => !t.again) || !turn.has(stage.id)) {
    const k = turn.get(stage.id) ?? 0;
    turn.set(stage.id, k + 1);
    if (stage.repeats.length) await c.say(...stage.repeats[k % stage.repeats.length]);
  }
  await ask(c, topics);
}

/**
 * Offers questions until the player wants to go on (also in the middle of a scene).
 * Resolves with true if the player said `bye`, false if there was nothing left to ask.
 */
export async function ask(c: ScriptCtx, topics: Topic[], bye = '„Bis später.“'): Promise<boolean> {
  const s = c.state;
  for (;;) {
    // New questions come first; the ones that can be repeated fill up the rest.
    const all = openTopics(s, topics);
    const open = [...all.filter((t) => !t.again), ...all.filter((t) => t.again)].slice(0, 3);
    if (!open.length) return false;
    const pick = await c.choose([...open.map((t) => ({ id: t.id, label: t.label })), { id: 'bye', label: bye }]);
    const t = open.find((x) => x.id === pick);
    if (!t) return true;
    await c.say(...(typeof t.lines === 'function' ? t.lines(s) : t.lines));
    if (t.again) return false;
    c.setFlag(heard(`ask.${t.id}`));
  }
}
