import { describe, expect, it } from 'vitest';
import { goalFor } from '../../src/game/goal';
import { nextScene, openTopics, type Stage, type Topic } from '../../src/game/k1/talk';
import * as T from '../../src/content/k1/talks';
import { defaultSave } from '../../src/state/save';
import { GameState } from '../../src/state/gameState';
import type { RoomId } from '../../src/state/types';
import type { Line } from '../../src/ui/dialogue';

type Step = (s: GameState) => void;
const FLOW: Array<[string, RoomId, Step]> = [
  ['met', 'musterhalle', (s) => (s.setFlag('k1.reunion'), s.setFlag('k1.offer'))],
  ['west', 'magazin', (s) => void (s.data.k1.doppel.solved = true)],
  ['east', 'rangierboden', (s) => void (s.data.k1.sperr.docked = true)],
  ['row', 'hauspost', (s) => void (s.data.k1.reihe.solved = true)],
  ['bench', 'regie', (s) => void (s.data.k1.bench.plate = 'Nach dir')],
  ['rehearsal', 'regie', (s) => s.setFlag('k1.rehearsal')],
  ['hint', 'regie', (s) => void (s.data.k1.hint.sent = true)],
  ['live', 'regie', (s) => void (s.data.k1.live.done = true)],
  ['quiet', 'musterhalle', (s) => s.setFlag('k1.quiet')],
  ['shift', 'regie', (s) => s.setFlag('k1.shift')],
];

function fresh(chapter: 0 | 1): GameState {
  const s = new GameState();
  s.reset(defaultSave(chapter));
  return s;
}

function stages(s: GameState): Stage[] {
  return [T.hostStage(s), T.gunMagazin(s), T.gunPost(s), T.gunRegie(s), T.zottlDesk(s), T.zottlRegie(s), T.zottlMagazin(), T.GUN_VORRAUM, T.GUN_HALL, T.ZOTTL_VORRAUM, T.ZOTTL_POST];
}
const TOPICS: Topic[] = [...T.REMI_TOPICS, ...T.VTGM_TOPICS, ...T.GUN_TOPICS, ...T.GUN_MAGAZIN_TOPICS, ...T.ZOTTL_TOPICS, ...T.ZOTTL_VORRAUM_TOPICS, ...T.ZOTTL_DESK_TOPICS];

function check(lines: Line[], where: string): void {
  expect(lines.length, where).toBeGreaterThan(0);
  for (const l of lines) {
    expect(l.text.length, `${where}: ${l.text}`).toBeLessThanOrEqual(190);
    if (l.who === 'vtgm') {
      expect(l.text, where).toMatch(/^“.*”$/);
      expect(l.sub, `${where}: German subtitle`).toBeTruthy();
    } else if (l.who) expect(l.text, where).toMatch(/^„.*“$/);
  }
}

describe('conversations', () => {
  it('has a real scene and a repeat for everyone at every stage of the chapter', () => {
    const s = fresh(1);
    const all = new Map<string, Stage>();
    for (const st of stages(s)) all.set(st.id, st);
    for (const [, , step] of FLOW) {
      step(s);
      for (const st of stages(s)) all.set(st.id, st);
    }
    for (const st of all.values()) {
      for (const scene of st.scenes) {
        check(scene, st.id);
        expect(scene.length, `${st.id} is more than a one-liner`).toBeGreaterThanOrEqual(3);
      }
      expect(st.scenes.length).toBeGreaterThan(0);
      expect(st.repeats.length).toBeGreaterThan(0);
      for (const r of st.repeats) check(r, st.id);
    }
  });

  it('plays every scene once, then runs out', () => {
    const s = fresh(1);
    const st = T.GUN_HALL;
    st.scenes.forEach((_, n) => {
      expect(nextScene(s, st)).toBe(n);
      s.setFlag(`talk.${st.id}.${n}`);
    });
    expect(nextScene(s, st)).toBeNull();
  });

  it('questions have unique ids, full answers, and disappear once asked', () => {
    const s = fresh(1);
    expect(new Set(TOPICS.map((t) => t.id)).size).toBe(TOPICS.length);
    for (const t of TOPICS) {
      const lines = typeof t.lines === 'function' ? t.lines(s) : t.lines;
      check(lines, t.id);
      expect(lines.length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.label).toMatch(/^„.*“$/);
    }
    const before = openTopics(s, T.REMI_TOPICS).length;
    s.setFlag('talk.ask.keys');
    expect(openTopics(s, T.REMI_TOPICS).length).toBe(before - 1);
  });
});

describe('the goal line', () => {
  it('always names a next step in chapter 1, from the first door to the end of the shift', () => {
    const s = fresh(1);
    s.setFlag('k1.intro');
    s.data.room = 'schleuse';
    expect(goalFor(s)).toContain('Schleuse 0-2');
    const seen = new Set<string>();
    for (const [name, room, step] of FLOW) {
      step(s);
      for (const r of ['musterhalle', 'vorraum', 'magazin', 'ruecksteg', 'rangierboden', 'lacknische', 'hauspost', 'regie', room] as RoomId[]) {
        s.data.room = r;
        const g = goalFor(s);
        expect(g, `${name} in ${r}`).toBeTruthy();
        expect(g!.length).toBeLessThanOrEqual(95);
        seen.add(g!);
      }
    }
    expect(seen.size).toBeGreaterThan(12);
  });

  it('follows the prologue and falls silent for its finale', () => {
    const s = fresh(0);
    expect(goalFor(s)).toBeNull();
    s.setFlag('intro.done');
    expect(goalFor(s)).toContain('kein Strom');
    s.setFlag('fuse.taken');
    expect(goalFor(s)).toContain('Sicherung');
    s.data.room = 'schleuse';
    expect(goalFor(s)).toContain('Gitter');
    s.setFlag('signal.started');
    expect(goalFor(s)).toBeNull();
  });
});
