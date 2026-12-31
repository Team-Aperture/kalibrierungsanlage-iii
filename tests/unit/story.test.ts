import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { goalFor } from '../../src/game/goal';
import { nextScene, openTopics, type Stage, type Topic } from '../../src/game/k1/talk';
import * as T from '../../src/content/k1/talks';
import * as T2 from '../../src/content/k2/talks';
import { MANGEL_NAME, MANGEL_PLACE, MANGEL_TEXT } from '../../src/content/k2/maengel';
import { ENTRIES, pageFor, TRADE_LABEL, TRADE_NAME } from '../../src/content/k2/logbuch';
import { LOG_ENTRIES, MAENGEL, TRADES } from '../../src/state/k2';
import * as ANLAGE0 from '../../src/content/k0/anlage';
import * as WAND0 from '../../src/content/k0/beschwerden';
import * as STREIFEN0 from '../../src/content/k0/bestaetigung';
import * as KISTE0 from '../../src/content/k0/kiste';
import * as PULT0 from '../../src/content/k0/pult';
import * as ZETTEL0 from '../../src/content/k0/zettel';
import { KAMERA_9 } from '../../src/film/haltestelle';
import { stempel, STEMPEL } from '../../src/game/k0/story';
import { ECHTE, EINTRAEGE, NEBENBEI } from '../../src/state/k0';
import { atK0, K0_STEPS, k0Step } from './k0steps';
import { atK2, K2_STEPS } from './k2steps';
import * as T3 from '../../src/content/k3/talks';
import { EI_TEXT, eierLines } from '../../src/content/k3/eier';
import { EIER } from '../../src/state/k3';
import { atK3, atOldK3, K3_STEPS } from './k3steps';
import { showable, six } from '../../src/art/actors/klappen';
import * as T4 from '../../src/content/k4/talks';
import { ANTRAG_TITEL, antrag, FUER_WEN_TEXT, OFFEN } from '../../src/content/k4/antrag';
import { RUECK, RUECK_FERTIG } from '../../src/content/k4/rueckseiten';
import { LEUTE, phase } from '../../src/game/k4/posten';
import { FUER_WEN, RUECKSEITEN } from '../../src/state/k4';
import { atK4, K4_STEPS, k4Step } from './k4steps';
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
  return [T.hostStage(s), T.gunMagazin(s), T.gunPost(s), T.gunRegie(s), T.zottlDesk(s), T.zottlRegie(s), T.zottlMagazin(s), T.GUN_VORRAUM, T.GUN_HALL, T.ZOTTL_VORRAUM, T.ZOTTL_POST];
}
const TOPICS: Topic[] = [...T.REMI_TOPICS, ...T.VTGM_TOPICS, ...T.GUN_TOPICS, ...T.GUN_MAGAZIN_TOPICS, ...T.ZOTTL_TOPICS, ...T.ZOTTL_VORRAUM_TOPICS, ...T.ZOTTL_DESK_TOPICS];

function check(lines: Line[], where: string): void {
  expect(lines.length, where).toBeGreaterThan(0);
  for (const l of lines) {
    expect(l.text.length, `${where}: ${l.text}`).toBeLessThanOrEqual(190);
    if (l.who === 'vtgm') {
      expect(l.text, where).toMatch(/^“.*”$/);
      expect(l.sub, `${where}: German subtitle`).toBeTruthy();
    } else if (l.who === 'anlage') {
      // A display: capitals only, so no ß, and whatever it quotes is in single quotes.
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
    // Whoever found the weld alone and drew the cross with the chalk from the crate hears about it from Z0TTL-77.
    const allein = fresh(1);
    allein.setFlag('k1.chalk');
    allein.setFlag('k1.chalk.self');
    for (const st of stages(allein)) all.set(st.id, st);
    expect(all.has('zottl.mag.self')).toBe(true);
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
    // Also for whoever walks back to where it all began.
    for (const r of ['wartungszelle', 'pausenraum'] as RoomId[]) {
      s.data.room = r;
      expect(goalFor(s), r).toContain('Schleuse 0-2');
      s.setDoor('schleuse02', 'UNLOCKED');
      expect(goalFor(s), r).toBeNull();
      s.setDoor('schleuse02', 'OPEN');
    }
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
      ['signing off', 'Regal'],
      ['fuse', 'Verteiler'],
      ['fuse is in', 'Geräte'],
      ['power', 'Schleuse 0-1'],
      ['gallery', 'Pausenraum'],
      ['break room', 'Beschwerden'],
      ['praise', 'Kiste'],
      ['swap', 'Spind'],
      ['locker', 'Kurbel'],
      ['crank', 'Kasten'],
      ['crank is in', 'Scheiben'],
      ['gate', 'Akte'],
      ['file', 'Unterschreib'],
    ];
    for (const [step, word] of words) expect(goalFor(atK0(k0Step(step))), step).toContain(word);
    expect(goalFor(atK0(k0Step('signed in again'))), 'signed in again').toBeNull();
    // A finished chapter says so, like the others: the line used to go blank for good.
    expect(goalFor(atK0(k0Step('signal'))), 'signal').toBe('Geschafft! Sieh dich um, solange du magst.');
  });
});

describe('what there is to read and hear in Kapitel 0', () => {
  const isLine = (v: unknown): v is Line => typeof v === 'object' && v !== null && 'text' in v && !('lines' in v) && !('nr' in v);
  /** The two functions that want a number instead of a state. */
  const byNumber = new Map<unknown, number[]>([
    [WAND0.schonErledigt, [0, 1, 2, 3]],
    [PULT0.eingetragenAls, [0, 1, 2, 3]],
  ]);
  /** Every array of lines in a module, also those a function makes out of a state. */
  function* scenes(name: string, mod: Record<string, unknown>, states: GameState[]): Generator<[string, Line[]]> {
    function* walk(where: string, v: unknown): Generator<[string, Line[]]> {
      if (Array.isArray(v)) {
        if (v.length && v.every(isLine)) yield [where, v];
        else for (const [i, x] of v.entries()) yield* walk(`${where}[${i}]`, x);
      } else if (isLine(v)) yield [where, [v]];
      else if (typeof v === 'object' && v !== null && !(v instanceof GameState)) for (const [k, x] of Object.entries(v)) yield* walk(`${where}.${k}`, x);
      else if (typeof v === 'function' && v.length === 1) for (const x of byNumber.get(v) ?? states) yield* walk(where, v(x));
    }
    for (const [k, v] of Object.entries(mod)) yield* walk(`${name}.${k}`, v);
  }
  const MODS = { ANLAGE0, WAND0, STREIFEN0, KISTE0, PULT0, ZETTEL0 };
  const states = (): GameState[] =>
    K0_STEPS.flatMap((_, i) => [atK0(i), atK0(i, (d) => ((d.k0.erledigt = ['tasse', 'wels', 'lampe']), (d.k0.eintrag = i % EINTRAEGE), void (d.flags[`k0.lob.${WAND0.LOB[i % WAND0.LOB.length].id}`] = true)))]);

  it('every line fits its box and its voice', () => {
    let n = 0;
    for (const [name, mod] of Object.entries(MODS))
      for (const [where, lines] of scenes(name, mod, states())) {
        check(lines, where);
        n += lines.length;
      }
    expect(n).toBeGreaterThan(400);
  });

  it('nobody is there but the player and the building', () => {
    const who = new Set<string>();
    // (The strip of paper at the desk is a scene of Kapitel 1, where two heads look on.)
    for (const [name, mod] of Object.entries(MODS)) if (mod !== STREIFEN0) for (const [, lines] of scenes(name, mod, states())) for (const l of lines) who.add(l.who ?? '–');
    expect([...who].sort()).toEqual(['anlage', 'player', 'zettel', '–'].sort());
    const texts = readdirSync('src/content/k0').map((f) => readFileSync(`src/content/k0/${f}`, 'utf8'));
    for (const shot of KAMERA_9)
      for (const b of shot.beats) {
        if (b.who) expect(b.who, shot.id).toBe('KAMERA 9');
        if (b.text) texts.push(b.text);
      }
    const all = texts.join('\n');
    // No guests: they come later. And nobody who was made up.
    expect(all).not.toMatch(/HATZZ|H1\b|N3-CR0W|R-3MI|V-TGM|B-RADF1SH|GUN1|Z0TTL/);
    expect(all.match(/\b(Herr|Frau|Kollege|Kollegin|Hausmeister|Hausmeisterin|Schichtleiter)\b.*/g) ?? []).toEqual([]);
  });

  it('the screens have a real scene and a repeat at every step, and never just one line', () => {
    const seen = new Set<string>();
    for (let i = k0Step('signing off'); i < K0_STEPS.length; i++) seen.add(ANLAGE0.anlageStage(atK0(i)).id);
    const one = fresh(1);
    seen.add(ANLAGE0.anlageStage(one).id);
    one.akte.eintrag = 0;
    seen.add(ANLAGE0.anlageStage(one).id);
    // Nobody walks past a stage that has been written.
    expect([...seen].sort()).toEqual(ANLAGE0.ANLAGE_STAGES.map((s) => s.id).sort());
    for (const st of ANLAGE0.ANLAGE_STAGES) {
      for (const scene of st.scenes) expect(scene.length, st.id).toBeGreaterThanOrEqual(3);
      expect(st.repeats.length, st.id).toBeGreaterThan(0);
    }
  });

  it('every question can be asked at some point, and there are never too many at once', () => {
    const asked = new Set<string>();
    for (let i = k0Step('signing off'); i < K0_STEPS.length; i++) {
      const open = openTopics(atK0(i), ANLAGE0.ANLAGE_TOPICS);
      // Until the signature there is always something to ask, and it fits on a phone next to the way out.
      if (i < k0Step('signed in again')) expect(open.length, K0_STEPS[i].name).toBeGreaterThanOrEqual(3);
      expect(open.length, K0_STEPS[i].name).toBeLessThanOrEqual(5);
      for (const t of open) asked.add(t.id);
    }
    expect([...asked].sort()).toEqual(ANLAGE0.ANLAGE_TOPICS.map((t) => t.id).sort());
    expect(new Set(ANLAGE0.ANLAGE_TOPICS.map((t) => t.id)).size).toBe(ANLAGE0.ANLAGE_TOPICS.length);
    for (const t of ANLAGE0.ANLAGE_TOPICS) {
      expect(t.label, t.id).toMatch(/^„.*“$/);
      expect((t.lines as Line[]).length, t.id).toBeGreaterThanOrEqual(4);
    }
  });

  it('the form fills up stamp by stamp, always in the same order', () => {
    const steps = ['power', 'praise', 'gate'];
    expect(stempel(atK0(k0Step('signing off')))).toEqual([]);
    steps.forEach((name, n) => {
      const s = atK0(k0Step(name));
      expect(stempel(s), name).toEqual(STEMPEL.slice(0, n + 1));
      const rows = ANLAGE0.laufzettel(s);
      expect(rows.filter((r) => /GESTEMPELT$|SIEHE HANDRÜCKEN$/.test(r)), name).toHaveLength(n + 1);
      // Exactly one line stands out: the next one.
      expect(rows.filter((r) => r.startsWith('!')), name).toHaveLength(1);
      expect(Math.max(...rows.map((r) => r.length - 1)), name).toBeLessThanOrEqual(54);
      expect(ANLAGE0.STEMPELN[STEMPEL[n]].length, name).toBeGreaterThanOrEqual(2);
    });
    expect(ANLAGE0.laufzettel(atK0(k0Step('signed in again'))).join()).toContain('GELEISTET');
  });

  it('whatever the player praises is remembered by name', () => {
    expect(WAND0.LOB.length).toBeGreaterThanOrEqual(3);
    for (const l of WAND0.LOB) {
      expect(l.label, l.id).toMatch(/^„.*“$/);
      expect(l.lines.length, l.id).toBeGreaterThanOrEqual(3);
      const s = atK0(k0Step('signal'), (d) => void (d.flags[`k0.lob.${l.id}`] = true));
      s.useChapter(1, true);
      expect(STREIFEN0.bestaetigung(s).map((x) => x.text).join('\n'), l.id).toContain(l.an);
      expect(STREIFEN0.streifenText(s).join('\n'), l.id).toContain(l.an);
    }
  });

  it('all three real complaints are on the list, with where to go until they are settled', () => {
    const s = atK0(k0Step('praise'), (d) => void (d.k0.erledigt = ['wels']));
    const text = WAND0.listeText(s).join('\n');
    for (const id of ECHTE) {
      const e = WAND0.ECHTE_TEXT[id];
      expect(text, id).toContain(`NR. ${e.nr}`);
      expect(text.includes(e.wo), id).toBe(id !== 'wels');
    }
    expect(text).toMatch(/NR\. 73 · .* · ERLEDIGT/);
    expect(text.match(/ERLEDIGT/g)).toHaveLength(1);
    // 109 times praise and three complaints are 112 sheets on the wall.
    expect(ECHTE.length + 109).toBe(112);
  });

  it('whatever can be put right has a before, a scene and an after', () => {
    const s = atK0(k0Step('praise'));
    for (const id of [...ECHTE, ...NEBENBEI]) {
      expect(WAND0.VORHER[id].length, id).toBeGreaterThanOrEqual(1);
      expect(WAND0.NACHHER[id].length, id).toBeGreaterThanOrEqual(1);
      expect(WAND0.getanLines[id](s).length, id).toBeGreaterThanOrEqual(3);
      // Only what somebody has complained about is ticked off.
      expect(WAND0.getanLines[id](s).some((l) => /NR\. \d+: ERLEDIGT/.test(l.text)), id).toBe((ECHTE as readonly string[]).includes(id));
    }
  });

  it('every way to sign in again gets its own answer', () => {
    expect(PULT0.EINTRAG_LABEL).toHaveLength(EINTRAEGE);
    expect(PULT0.EINTRAG_ALS).toHaveLength(EINTRAEGE);
    expect(PULT0.PULT_TEXTE.ANTWORT).toHaveLength(EINTRAEGE);
    expect(STREIFEN0.BESTAETIGUNGEN.ALS).toHaveLength(EINTRAEGE);
    const seen = new Set<string>();
    for (let n = 0; n < EINTRAEGE; n++) {
      const s = atK0(k0Step('signal'), (d) => void (d.k0.eintrag = n));
      expect(PULT0.EINTRAG_LABEL[n]).toMatch(/^„.*“$/);
      expect(PULT0.eingetragenAls(n).length).toBeGreaterThanOrEqual(2);
      expect(PULT0.akteSpaeter(s).join()).toContain(`Ich bin hier als: ${PULT0.EINTRAG_LABEL[n].slice(1, -2)}`);
      seen.add(STREIFEN0.bestaetigung(s).map((l) => l.text).join());
      expect(STREIFEN0.streifenText(s).join()).toContain(PULT0.EINTRAG_ALS[n]);
    }
    expect(seen.size).toBe(EINTRAEGE);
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

describe('conversations in Kapitel 4', () => {
  const ALLE = [...LEUTE, 'pruefer'] as const;
  const everywhere = K4_STEPS.map((step, i) => ({ step, s: atK4(i) }));
  /** The scripts of the chapter as they are written, one string literal after the other. */
  const files = ['src/game/k4', 'src/game/rooms/k4', 'src/content/k4'].flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => [f, readFileSync(`${dir}/${f}`, 'utf8')] as const));
  const calls = (voice: string): Array<{ f: string; text: string; rest: string }> =>
    files.flatMap(([f, src]) => [...src.matchAll(new RegExp(`\\b(?:${voice})\\((['\`])((?:\\\\.|(?!\\1).)*)\\1([^\\n]*)`, 'g'))].map((m) => ({ f, text: m[2], rest: m[3] })));

  it('everybody has a real scene and a repeat at every point of the day, and never just one line', () => {
    const all = new Map<string, Stage>();
    const visible = new Set(['schild', 'leiter', 'buehne', 'rot', 'foyer']);
    for (const { step, s } of everywhere)
      for (const wer of ALLE) {
        const st = T4.stage4(s, wer);
        // Whoever is still hiding behind a flat only whispers.
        if (visible.has(phase(s))) expect(st.scenes.length, `${step.name}: ${wer}`).toBeGreaterThan(0);
        all.set(st.id, st);
      }
    expect(all.size).toBeGreaterThan(40);
    for (const st of all.values()) {
      expect(st.repeats.length, st.id).toBeGreaterThan(0);
      for (const scene of st.scenes) {
        check(scene, st.id);
        expect(scene.length, `${st.id}: ${scene[0].text}`).toBeGreaterThanOrEqual(3);
      }
      for (const r of st.repeats) check(r, st.id);
    }
  });

  it('questions have unique ids and full answers', () => {
    const seen = new Map<string, Topic>();
    for (const { s } of everywhere)
      for (const wer of ALLE) {
        const topics = T4.topics4(s, wer);
        expect(new Set(topics.map((t) => t.id)).size, wer).toBe(topics.length);
        for (const t of openTopics(s, topics)) {
          expect(seen.get(t.id) ?? t, `${t.id} belongs to one person`).toBe(t);
          seen.set(t.id, t);
          expect(t.label, t.id).toMatch(/^„.*“$/);
          const lines = typeof t.lines === 'function' ? t.lines(s) : t.lines;
          check(lines, t.id);
          expect(lines.length, t.id).toBeGreaterThanOrEqual(3);
        }
      }
    expect(seen.size).toBeGreaterThan(20);
  });

  it('every line of the scripts fits its box', () => {
    const long = calls('CR|H1|HZ|H2|RM|VT|L|R|BEIDE|ZO|ME|N|PR').filter((c) => c.text.length > 190);
    expect(long.map((c) => `${c.f}: ${c.text}`)).toEqual([]);
    const spoken = calls('CR|H1|HZ|H2|RM|L|R|BEIDE|ZO|ME|PR').filter((c) => !/^„.*“$/.test(c.text));
    expect(spoken.map((c) => `${c.f}: ${c.text}`)).toEqual([]);
    const english = calls('VT').filter((c) => !/^“.*”$/.test(c.text) || !/^,\s*'/.test(c.rest));
    expect(english.map((c) => `${c.f}: ${c.text}`)).toEqual([]);
  });

  it('whatever the six flaps of SDBH-R are to show has six places at most, and only letters they have', () => {
    const words = [...calls('PR').flatMap((c) => c.rest.match(/^,\s*'([^']*)'/)?.[1] ?? []), ...files.flatMap(([, src]) => [...src.matchAll(/zeigt\('([^']*)'/g)].map((m) => m[1]))];
    expect(words.length).toBeGreaterThan(200);
    expect(words.filter((w) => w.length > 6 || !showable(w))).toEqual([]);
    for (const w of words) expect(six(w), w).toHaveLength(6);
  });

  it('SDBH-R is polite to everybody, and says „ihr“ exactly once: at the very end', () => {
    const familiar = calls('PR').filter((c) => /\b(du|dir|dich|dein\w*|euch|euer|eure\w*|ihr)\b/.test(c.text.replace(/‚[^‘]*‘/g, '')));
    expect(familiar.map((c) => c.text)).toEqual(['„Das habt ihr schön gemacht.“']);
  });

  it('what the letters stand for is guessed often, and never answered', () => {
    const answers = calls('PR').filter((c) => c.text === '„Fast.“');
    expect(answers.length).toBeGreaterThanOrEqual(8);
  });

  it('every back has something on it, and the ninth is the last', () => {
    for (const id of RUECKSEITEN) check(RUECK[id], id);
    check(RUECK_FERTIG, 'all nine');
  });

  it('the form has an answer in field nine for whomever it is meant', () => {
    expect(ANTRAG_TITEL.length).toBeLessThanOrEqual(54);
    for (const w of [null, ...FUER_WEN]) for (const row of antrag(w)) expect(row.replace(/^[!x~+]/, '').length, row).toBeLessThanOrEqual(54);
    for (const w of FUER_WEN) {
      expect(FUER_WEN_TEXT[w], w).toMatch(/^Für .*\.$/);
      expect(OFFEN[w], w).toMatch(/^OFFEN\./);
      expect(antrag(w).join('\n')).toContain(FUER_WEN_TEXT[w].replace(/^Für /, ''));
    }
  });

  it('the bag still holds the mirror, the old photo and the Lageplan when the day is over', () => {
    expect(atK4(k4Step('found')).data.inventory).toEqual([]);
    for (const name of ['the inspector', 'the ring', 'the verdict', 'the end']) expect(atK4(k4Step(name)).data.inventory, name).toEqual(['spiegel', 'foto', 'plan']);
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

describe('every spoken line in the whole game', () => {
  /** All scripts of all chapters as they are written: scenes, rooms, talks. */
  const dirs = ['src/game/rooms', 'src/game/rooms/k0', 'src/game/rooms/k1', 'src/game/rooms/k2', 'src/game/rooms/k3', 'src/game/rooms/k4', 'src/game/k0', 'src/game/k1', 'src/game/k2', 'src/game/k3', 'src/game/k4', 'src/content/k0', 'src/content/k1', 'src/content/k2', 'src/content/k3', 'src/content/k4'];
  const files = dirs.flatMap((dir) => readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => [`${dir}/${f}`, readFileSync(`${dir}/${f}`, 'utf8')] as const));

  it('fits its box: at most 190 characters, also where a scene is written straight into a room', () => {
    const voices = 'CR|H1|HZ|H2|RM|VT|L|R|BEIDE|ZO|ME|N|PR|BR|SYS';
    const long = files.flatMap(([f, src]) => [...src.matchAll(new RegExp(`\\b(?:${voices})\\((['\`])((?:\\\\.|(?!\\1).)*)\\1`, 'g'))].filter((m) => !m[2].includes('${') && m[2].length > 190).map((m) => `${f} (${m[2].length}): ${m[2]}`));
    expect(long).toEqual([]);
  });
});
