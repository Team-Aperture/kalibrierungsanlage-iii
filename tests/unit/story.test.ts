import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { goalFor } from '../../src/game/goal';
import { nextScene, openTopics, type Stage, type Topic } from '../../src/game/k1/talk';
import * as T from '../../src/content/k1/talks';
import * as T2 from '../../src/content/k2/talks';
import { MANGEL_NAME, MANGEL_PLACE, MANGEL_TEXT } from '../../src/content/k2/maengel';
import { ENTRIES, pageFor, TRADE_LABEL, TRADE_NAME } from '../../src/content/k2/logbuch';
import { LOG_ENTRIES, MAENGEL, TRADES } from '../../src/state/k2';
import * as ANTWORT0 from '../../src/content/k0/antwort';
import * as ZETTELWAND from '../../src/content/k0/beschwerden';
import * as BUCH0 from '../../src/content/k0/buch';
import * as KISTE0 from '../../src/content/k0/kiste';
import * as T01 from '../../src/content/k0/t01';
import * as ZETTEL0 from '../../src/content/k0/zettel';
import { NACH_IHNEN } from '../../src/film/haltestelle';
import { ECHTE, EINTRAEGE } from '../../src/state/k0';
import { atK0, K0_STEPS, k0Step } from './k0steps';
import { atK2, K2_STEPS } from './k2steps';
import * as T3 from '../../src/content/k3/talks';
import { EI_TEXT, eierLines } from '../../src/content/k3/eier';
import { EIER } from '../../src/state/k3';
import { atK3, atOldK3, K3_STEPS } from './k3steps';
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
    } else if (l.who === 't01') {
      // A screen: capitals only, so no ß, and whatever it quotes is in single quotes.
      expect(l.text, where).not.toMatch(/[„“ßa-zäöü]/);
    } else if (l.who) expect(l.text, where).toMatch(/^„.*“$/);
    else expect(l.text, `${where}: a sentence`).toMatch(/[.!?…:“–]$/);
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
    // Not a word about an open door before it is open.
    expect(goalFor(s)).toBeNull();
    s.setDoor('schleuse02', 'UNLOCKED');
    expect(goalFor(s)).toBeNull();
    s.setDoor('schleuse02', 'OPEN');
    expect(goalFor(s)).toContain('Schleuse 0-2 ist offen');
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
    expect(goalFor(fresh(0))).toBeNull();
    const words: Array<[string, string]> = [
      ['awake', 'piept ein Bildschirm'],
      ['on duty', 'Regal'],
      ['tidy shelf', 'Sicherung'],
      ['fuse', 'Verteiler'],
      ['fuse is in', 'Geräte'],
      ['power', 'Schleuse 0-1'],
      ['gallery', 'Gitter'],
      ['break room', 'Beschwerden'],
      ['letters', 'Kiste'],
      ['box', 'Spind'],
      ['locker', 'Kurbel'],
      ['crank', 'Kasten'],
      ['crank is in', 'Scheiben'],
      ['gate', 'Übergabebuch'],
      ['handover book', 'Trag dich'],
    ];
    for (const [step, word] of words) expect(goalFor(atK0(k0Step(step))), step).toContain(word);
    for (const step of ['signed', 'signal']) expect(goalFor(atK0(k0Step(step))), step).toBeNull();
  });
});

describe('what there is to read and hear in Kapitel 0', () => {
  const isLine = (v: unknown): v is Line => typeof v === 'object' && v !== null && 'text' in v && !('lines' in v) && !('nr' in v);
  /** Every array of lines in a module, also those a function makes out of a state. */
  function* scenes(name: string, mod: Record<string, unknown>, states: GameState[]): Generator<[string, Line[]]> {
    function* walk(where: string, v: unknown): Generator<[string, Line[]]> {
      if (Array.isArray(v)) {
        if (v.length && v.every(isLine)) yield [where, v];
        else for (const [i, x] of v.entries()) yield* walk(`${where}[${i}]`, x);
      } else if (isLine(v)) yield [where, [v]];
      else if (typeof v === 'object' && v !== null && !(v instanceof GameState)) for (const [k, x] of Object.entries(v)) yield* walk(`${where}.${k}`, x);
      else if (typeof v === 'function' && v.length === 1) for (const s of states) yield* walk(where, v(v === ZETTELWAND.schonErledigt ? s.k0.erledigt.length : s));
    }
    for (const [k, v] of Object.entries(mod)) yield* walk(`${name}.${k}`, v);
  }
  const states = (): GameState[] => K0_STEPS.flatMap((_, i) => [atK0(i), atK0(i, (d) => ((d.k0.erledigt = ['tasse', 'wels', 'lampe']), (d.k0.eintrag = i % EINTRAEGE), void (d.flags['talk.ask.t01.allein'] = true)))]);

  it('every line fits its box and its voice', () => {
    let n = 0;
    const mods = { ANTWORT0, ZETTELWAND, BUCH0, KISTE0, T01, ZETTEL0 };
    for (const [name, mod] of Object.entries(mods))
      for (const [where, lines] of scenes(name, mod, states())) {
        check(lines, where);
        n += lines.length;
      }
    expect(n).toBeGreaterThan(400);
  });

  it('T-01 has a real scene and a repeat at every step, and never just one line', () => {
    const seen = new Set<string>();
    for (let i = k0Step('on duty'); i < K0_STEPS.length; i++) seen.add(T01.t01Stage(atK0(i)).id);
    const one = fresh(1);
    seen.add(T01.t01Stage(one).id);
    one.dienst.eintrag = 0;
    seen.add(T01.t01Stage(one).id);
    // Nobody walks past a stage that has been written.
    expect([...seen].sort()).toEqual(T01.T01_STAGES.map((s) => s.id).sort());
    for (const st of T01.T01_STAGES) {
      for (const scene of st.scenes) expect(scene.length, st.id).toBeGreaterThanOrEqual(3);
      expect(st.repeats.length, st.id).toBeGreaterThan(0);
    }
  });

  it('there is always something to ask, and every question can be asked at some point', () => {
    const asked = new Set<string>();
    for (let i = k0Step('on duty'); i < K0_STEPS.length; i++) {
      const s = atK0(i);
      const open = openTopics(s, T01.T01_TOPICS);
      expect(open.length, K0_STEPS[i].name).toBeGreaterThanOrEqual(3);
      // They have to fit on a phone next to the way out.
      expect(open.length, K0_STEPS[i].name).toBeLessThanOrEqual(5);
      for (const t of open) asked.add(t.id);
    }
    expect([...asked].sort()).toEqual(T01.T01_TOPICS.map((t) => t.id).sort());
    expect(new Set(T01.T01_TOPICS.map((t) => t.id)).size).toBe(T01.T01_TOPICS.length);
    for (const t of [...T01.T01_TOPICS, ...ZETTELWAND.TROST]) {
      expect(t.label, t.id).toMatch(/^„.*“$/);
      expect((t.lines as Line[]).length, t.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('all seven real complaints are on the list, with where to go until they are settled', () => {
    const s = atK0(k0Step('letters'), (d) => void (d.k0.erledigt = ['wels']));
    const text = ZETTELWAND.listeText(s).join('\n');
    for (const id of ECHTE) {
      const e = ZETTELWAND.ECHTE_TEXT[id];
      expect(text, id).toContain(`NR. ${e.nr}`);
      expect(text.includes(e.wo), id).toBe(id !== 'wels');
      expect(ZETTELWAND.VORHER[id].length + ZETTELWAND.NACHHER[id].length, id).toBeGreaterThanOrEqual(2);
      expect(ZETTELWAND.erledigtLines[id](s).length, id).toBeGreaterThanOrEqual(3);
    }
    expect(text).toContain('NR. 73 · ERLEDIGT');
  });

  it('every line in the handover book gets its own answer', () => {
    expect(BUCH0.EINTRAG_LABEL).toHaveLength(EINTRAEGE);
    expect(ANTWORT0.ANTWORTEN.ANTWORT).toHaveLength(EINTRAEGE);
    const seen = new Set<string>();
    for (let n = 0; n < EINTRAEGE; n++) {
      const s = atK0(k0Step('signal'), (d) => void (d.k0.eintrag = n));
      expect(BUCH0.EINTRAG_LABEL[n]).toMatch(/^„.*“$/);
      seen.add(ANTWORT0.antwort(s).map((l) => l.text).join());
      expect(BUCH0.buchSpaeter(s).join()).toContain(BUCH0.EINTRAG_LABEL[n].replace(/[„“]/g, ''));
      expect(ANTWORT0.antwortStreifen(s).length).toBeGreaterThan(8);
    }
    expect(seen.size).toBe(EINTRAEGE);
  });

  it('nobody in Kapitel 0 is a he or a she, and nobody says who was at the button', () => {
    const texts: string[] = [];
    for (const f of readdirSync('src/content/k0')) texts.push(readFileSync(`src/content/k0/${f}`, 'utf8'));
    for (const shot of NACH_IHNEN) for (const b of shot.beats) if (b.text) texts.push(b.text);
    const all = texts.join('\n');
    // Früh and Nacht are a person each, and nothing more is known about them.
    expect(all.match(/\b(Früh|Nacht)(,)? (der|die) (hat|ist|war)\b|\b(Kollegin|Herr|Frau) /g) ?? []).toEqual([]);
    expect(all).not.toMatch(/HATZZ|H1\b|N3-CR0W|R-3MI|V-TGM|B-RADF1SH/);
  });
});

describe('conversations in Kapitel 2', () => {
  const people = (s: GameState): Stage[] => [T2.keyTalk(s, 'h1').stage, T2.keyTalk(s, 'hatzz').stage, T2.bradStage(s), T2.zottlStage(s), T2.gunStage(s), T2.vtgmStage(s), T2.remiStage(s)];
  const topicsOf = (s: GameState): Topic[] => [...T2.keyTalk(s, 'h1').topics, ...T2.keyTalk(s, 'hatzz').topics, ...T2.WAKE_TOPICS, ...T2.BRAD_TOPICS, ...T2.ZOTTL_FUND_TOPICS, ...T2.GUN_FUND_TOPICS, ...T2.VTGM_TOPICS, ...T2.REMI_TOPICS];

  it('everybody has something to say at every point of the story, and never just one line', () => {
    const all = new Map<string, Stage>();
    for (let i = 0; i < K2_STEPS.length; i++) for (const st of people(atK2(i))) all.set(st.id, st);
    // Seven people, and most of them have several stages.
    expect(all.size).toBeGreaterThan(20);
    const short: string[] = [];
    for (const st of all.values()) {
      expect(st.scenes.length, st.id).toBeGreaterThan(0);
      expect(st.repeats.length, st.id).toBeGreaterThan(0);
      for (const scene of st.scenes) {
        check(scene, st.id);
        if (scene.length < 3) short.push(`${st.id}: ${scene[0].text}`);
      }
      for (const r of st.repeats) check(r, st.id);
    }
    expect(short).toEqual([]);
  });

  it('questions have unique ids and full answers at every point of the story', () => {
    const seen = new Map<string, string>();
    for (let i = 0; i < K2_STEPS.length; i++) {
      const s = atK2(i);
      const topics = topicsOf(s);
      expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
      for (const t of topics) {
        expect(t.label, t.id).toMatch(/^„.*“$/);
        seen.set(t.id, t.label);
        if (t.when && !t.when(s)) continue;
        const lines = typeof t.lines === 'function' ? t.lines(s) : t.lines;
        check(lines, t.id);
        expect(lines.length, t.id).toBeGreaterThanOrEqual(3);
      }
    }
    expect(seen.size).toBeGreaterThan(20);
  });

  it('every oddity has a name, a place, a look and an opinion', () => {
    for (const id of MAENGEL) {
      expect(MANGEL_NAME[id], id).toBeTruthy();
      expect(MANGEL_PLACE[id], id).toBeTruthy();
      expect(MANGEL_TEXT[id].look.length, id).toBeGreaterThan(40);
      check(MANGEL_TEXT[id].keys, id);
    }
  });

  it('the logbook knows every sentence and every trade', () => {
    expect(ENTRIES).toHaveLength(LOG_ENTRIES);
    for (const t of TRADES) {
      expect(TRADE_LABEL[t], t).toBeTruthy();
      expect(TRADE_NAME[t], t).toBeTruthy();
      ENTRIES.forEach((e, entry) => expect(pageFor({ entry, trade: t }).join(' ')).toContain(e.replace(/[„“]/g, '').slice(0, 20)));
    }
  });
});

describe('conversations in Kapitel 3', () => {
  const ROOMS3: RoomId[] = ['fluegelc', 'archiv', 'tasche', 'gruft', 'spielhalle', 'kulisse', 'mikro'];
  /** Every state of the story, with every room and one egg found, in new games and in old ones. */
  function* everywhere(): Generator<GameState> {
    for (const at of [atK3, atOldK3])
      for (let i = 0; i < K3_STEPS.length; i++)
        for (const room of ROOMS3)
          for (const dark of [false, true]) {
            const s = at(i, (d) => ((d.k3.eier = ['flur']), void (d.k3.dunkel.solved = dark)));
            s.data.room = room;
            yield s;
          }
  }

  it('everybody has something to say in every room and at every point, and never just one line', () => {
    const all = new Map<string, Stage>();
    for (const s of everywhere()) for (const st of [T3.crowStage(s), T3.keyTalk3(s, 'h1').stage, T3.keyTalk3(s, 'hatzz').stage, T3.remiStage3(s), T3.vtgmStage3(s), T3.gunStage3(s), T3.zottlStage3(s)]) all.set(st.id, st);
    expect(all.size).toBeGreaterThan(54);
    const short: string[] = [];
    for (const st of all.values()) {
      expect(st.scenes.length, st.id).toBeGreaterThan(0);
      expect(st.repeats.length, st.id).toBeGreaterThan(0);
      for (const scene of st.scenes) {
        check(scene, st.id);
        if (scene.length < 3) short.push(`${st.id}: ${scene[0].text}`);
      }
      for (const r of st.repeats) check(r, st.id);
    }
    expect(short).toEqual([]);
  });

  it('questions have unique ids and full answers', () => {
    const seen = new Set<string>();
    for (const s of everywhere()) {
      const topics = [...T3.crowTopics(s), ...T3.keyTalk3(s, 'h1').topics, ...T3.keyTalk3(s, 'hatzz').topics, ...T3.PAUSE_TOPICS, ...T3.remiTopics3(s), ...T3.vtgmTopics3(s), ...T3.gunTopics3(s), ...T3.zottlTopics3(s)];
      expect(new Set(topics.map((t) => t.id)).size).toBe(topics.length);
      for (const t of topics) {
        expect(t.label, t.id).toMatch(/^„.*“$/);
        if (t.when && !t.when(s)) continue;
        seen.add(t.id);
        const lines = typeof t.lines === 'function' ? t.lines(s) : t.lines;
        check(lines, t.id);
        expect(lines.length, t.id).toBeGreaterThanOrEqual(3);
      }
    }
    expect(seen.size).toBeGreaterThan(24);
  });

  it('nobody from the main building only drops by for a line or two', () => {
    const text = ['src/game/k3', 'src/game/rooms/k3', 'src/content/k3', 'src/film'].flatMap((dir) => (readdirSync(dir, { recursive: true }) as string[]).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(`${dir}/${f}`, 'utf8'))).join('\n');
    const lines = (voice: string): number => text.match(new RegExp(`\\b(?:${voice})\\((?:'„|\`„|'“)`, 'g'))?.length ?? 0;
    expect(lines('RM')).toBeGreaterThan(120);
    expect(lines('VT')).toBeGreaterThan(90);
    expect(lines('L|R|BEIDE')).toBeGreaterThan(100);
    expect(lines('ZO')).toBeGreaterThan(60);
  });

  it('every egg can be looked at and talked about', () => {
    for (const id of EIER) {
      expect(EI_TEXT[id].look.length, id).toBeGreaterThan(40);
      check(EI_TEXT[id].talk, id);
    }
    for (let n = 1; n <= EIER.length; n++) check(eierLines(n), `eggs ${n}`);
  });
});

describe('who has how many eyes', () => {
  // B-RADF1SH, H1, HATZZ, R-3MI and V-TGM each have exactly one. The player has two.
  it('nobody with a single eye ever talks about a left and a right one', () => {
    const files = (readdirSync('src', { recursive: true }) as string[]).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(100);
    for (const f of files) {
      const text = readFileSync(`src/${f}`, 'utf8');
      const wrong = text.match(/\b(BF|BRAD|H1|HZ|RM|VT)\('[^']*\b(meine (beiden )?Augen|ich hab(e)? zwei\b|linke[ns]? Auge|rechte[ns]? Auge)[^']*'/gi) ?? [];
      expect(wrong, f).toEqual([]);
      expect(text.match(/(ans|mit dem|das) (linken?|rechten?) Auge\b/gi) ?? [], f).toEqual([]);
    }
  });
});
