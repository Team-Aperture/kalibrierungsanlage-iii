import { describe, expect, it } from 'vitest';
import { actorFrames } from '../../src/art/actors';
import { CABIN_PAD, TIGHT, foldedPic, HAT_LENGTH, standingHat, standingLine, type HatOwner } from '../../src/art/actors/hut';
import { T } from '../../src/art/actors/pix';
import * as H from '../../src/content/k2/hut';
import * as T2 from '../../src/content/k2/talks';
import * as T3 from '../../src/content/k3/talks';
import { fahrtHut } from '../../src/film/umlauf';
import { hutAuf, hutGefunden, welsHut } from '../../src/game/k2/hut';
import { openTopics, type Topic } from '../../src/game/k1/talk';
import { GameState } from '../../src/state/gameState';
import { MAENGEL } from '../../src/state/k2';
import { defaultSave } from '../../src/state/save';
import type { RoomId } from '../../src/state/types';
import type { Line } from '../../src/ui/dialogue';
import { atK2, K2_STEPS } from './k2steps';

function chapter3(two: Record<string, boolean>, now: Record<string, boolean> = {}): GameState {
  const s = new GameState();
  s.reset(Object.assign(defaultSave(2), { flags: two }));
  s.useChapter(3, true);
  Object.assign(s.data.flags, now);
  return s;
}

describe('the tall hats', () => {
  it('are worn once they have been found, until somebody asks to take them off', () => {
    const s = atK2(6);
    expect([hutGefunden(s), hutAuf(s), welsHut(s)]).toEqual([false, false, false]);
    s.setFlag('k2.hut');
    expect([hutGefunden(s), hutAuf(s), welsHut(s)]).toEqual([true, true, false]);
    s.setFlag('hut.ab');
    expect([hutGefunden(s), hutAuf(s)]).toEqual([true, false]);
    s.setFlag('hut.ab', false);
    s.setFlag('k2.hut.wels');
    expect([hutAuf(s), welsHut(s)]).toEqual([true, true]);
  });

  it('come along into Kapitel 3 the way Kapitel 2 was left', () => {
    expect(hutAuf(chapter3({}))).toBe(false);
    expect(hutAuf(chapter3({ 'k2.hut': true }))).toBe(true);
    expect(hutAuf(chapter3({ 'k2.hut': true, 'hut.ab': true }))).toBe(false);
    // … and from there on it is up to this chapter.
    expect(hutAuf(chapter3({ 'k2.hut': true, 'hut.ab': true }, { 'hut.auf': true }))).toBe(true);
    expect(hutAuf(chapter3({ 'k2.hut': true }, { 'hut.ab': true }))).toBe(false);
    expect(hutAuf(chapter3({}, { 'hut.auf': true })), 'nobody wears a hat that is still on the shelf').toBe(false);
    expect(welsHut(chapter3({ 'k2.hut.wels': true }))).toBe(true);
  });

  it('are too tall for the lift, and fit all the same', () => {
    for (const [name, cabin, dx] of [['lift', TIGHT.lift, 9], ['film', TIGHT.film, 13]] as const)
      for (const who of ['h1', 'hatzz'] as const) {
        expect(HAT_LENGTH[who]).toBeGreaterThan(cabin.ceiling);
        const a = actorFrames(who);
        for (const [anim, an] of Object.entries(a.anims)) {
          if (!/^(idle|talk)_s[ew]$/.test(anim)) continue;
          for (const f of an.frames) {
            const [hx, hy] = a.heads![f];
            const p = foldedPic(who, Math.round(hx + (who === 'h1' ? -dx : dx)), Math.round(hy), cabin);
            const box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
            p.p.forEach((c, i) => {
              if (c === T) return;
              const x = (i % p.w) - cabin.wall - CABIN_PAD;
              const y = Math.floor(i / p.w) - p.h;
              Object.assign(box, { x0: Math.min(box.x0, x), x1: Math.max(box.x1, x), y0: Math.min(box.y0, y), y1: Math.max(box.y1, y) });
            });
            const at = `${name} ${who} ${anim} ${JSON.stringify(box)}`;
            // A brim may stick out a little, nothing goes through the ceiling.
            expect(box.x0, at).toBeGreaterThanOrEqual(-cabin.wall - 5);
            expect(box.x1, at).toBeLessThanOrEqual(cabin.wall + 5);
            expect(box.y0, at).toBeGreaterThanOrEqual(-cabin.ceiling);
            // The end of HATZZ's hat reaches the head in the middle.
            if (who === 'hatzz') expect(Math.abs(box.y1 + cabin.hood), at).toBeLessThanOrEqual(9);
          }
        }
      }
  });

  it('and they fit from every seat the Umlaufaufzug gives the two', () => {
    // On a ride HATZZ stands two pixels nearer the middle than H1 (src/game/k2/lift.ts, crew), so that HATZZ is
    // not behind the pillar between the shafts; when the two fetch R-3MI they sit at 7 and then at 10
    // (src/game/rooms/k2/lichthof.ts, rescue).
    const cabin = TIGHT.lift;
    for (const [who, dx] of [['h1', -10], ['h1', -9], ['h1', -7], ['hatzz', 7], ['hatzz', 10]] as const) {
      const a = actorFrames(who);
      for (const [anim, an] of Object.entries(a.anims)) {
        if (!/^(idle|talk)_s[ew]$/.test(anim)) continue;
        for (const f of an.frames) {
          const [hx, hy] = a.heads![f];
          const p = foldedPic(who, Math.round(hx + dx), Math.round(hy), cabin);
          const box = { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9 };
          p.p.forEach((c, i) => {
            if (c === T) return;
            const x = (i % p.w) - cabin.wall - CABIN_PAD;
            const y = Math.floor(i / p.w) - p.h;
            Object.assign(box, { x0: Math.min(box.x0, x), x1: Math.max(box.x1, x), y0: Math.min(box.y0, y), y1: Math.max(box.y1, y) });
          });
          const at = `${who} at ${dx} ${anim} ${JSON.stringify(box)}`;
          expect(box.x0, at).toBeGreaterThanOrEqual(-cabin.wall - 5);
          expect(box.x1, at).toBeLessThanOrEqual(cabin.wall + 5);
          expect(box.y0, at).toBeGreaterThanOrEqual(-cabin.ceiling);
          if (who === 'hatzz') expect(Math.abs(box.y1 + cabin.hood), at).toBeLessThanOrEqual(9);
        }
      }
    }
  });

  it('are drawn whole, however they lean', () => {
    for (const who of ['h1', 'hatzz', 'wels'] as HatOwner[])
      for (const tilt of [-0.4, 0, 0.4])
        for (const sway of [-0.4, 0, 0.4])
          for (const fall of [-1, 1])
            for (const grow of [0, 0.3, 1]) {
              const p = standingHat(who, { tilt, sway, fall, grow });
              const edge = (x: number, y: number): number => p.p[y * p.w + x];
              for (let x = 0; x < p.w; x++) expect([edge(x, 0), edge(x, p.h - 1)], `${who} ${tilt} ${sway}`).toEqual([T, T]);
              for (let y = 0; y < p.h; y++) expect([edge(0, y), edge(p.w - 1, y)], `${who} ${tilt} ${sway}`).toEqual([T, T]);
            }
  });

  it('H1 is not proud enough of his: only that one bends at the top', () => {
    const upright = { tilt: 0, sway: 0, fall: 1, grow: 1 };
    const top = (who: HatOwner): number => standingLine(who, upright).at(-1)![1];
    const highest = (who: HatOwner): number => Math.min(...standingLine(who, upright).map((p) => p[1]));
    expect(top('h1')).toBeGreaterThan(highest('h1') + 4);
    expect(top('hatzz')).toBeCloseTo(highest('hatzz'), 0);
  });
});

describe('what is said about the hats', () => {
  const check = (lines: Line[], where: string): void => {
    for (const l of lines) {
      expect(l.text.length, `${where}: ${l.text}`).toBeLessThanOrEqual(190);
      if (l.who === 'vtgm') {
        expect(l.text, where).toMatch(/^“.*”$/);
        expect(l.sub, where).toBeTruthy();
      } else if (l.who) expect(l.text, where).toMatch(/^„.*“$/);
    }
  };

  it('is complete, with everybody there and with nobody there', () => {
    for (const here of [true, false]) {
      const scene = [...H.FUND.entdeckt(here), ...H.FUND.flach, ...H.FUND.hoch, ...H.FUND.vorsicht, ...H.FUND.schief, ...H.FUND.dritter(here)];
      check(scene, 'scene');
      expect(scene.length).toBeGreaterThan(30);
      // Whoever has gone up to the roof does not speak in the empty office.
      if (!here) expect(scene.filter((l) => l.who && !['h1', 'hatzz', 'player'].includes(l.who)).map((l) => l.text)).toEqual([]);
    }
    check(H.FUND.wortspiel, 'pun');
    for (const lines of [...H.AB, ...H.AUF]) check(lines, 'on and off');
  });

  it('comes up in conversation only while they are worn', () => {
    const all: Topic[] = [H.HUT_H1, H.HUT_HATZZ, H.HUT_REMI, H.HUT_VTGM, H.HUT_WORT, H.HUT_ZOTTL, H.HUT_GUN, H.HUT_BRAD];
    const s = atK2(9);
    const lists = (): string[] => [T2.keyTalk(s, 'h1').topics, T2.keyTalk(s, 'hatzz').topics, T2.BRAD_TOPICS, T2.ZOTTL_TOPICS, T2.GUN_TOPICS, T2.VTGM_TOPICS, T2.REMI_TOPICS].flatMap((t) => openTopics(s, t).map((x) => x.id));
    expect(lists().filter((id) => all.some((t) => t.id === id))).toEqual([]);
    s.setFlag('k2.hut');
    expect(new Set(lists().filter((id) => all.some((t) => t.id === id)))).toEqual(new Set(all.map((t) => t.id)));
    for (const t of all) check(t.lines as Line[], t.id);
    s.setFlag('hut.ab');
    expect(lists().filter((id) => all.some((t) => t.id === id))).toEqual([]);
    const three = chapter3({ 'k2.hut': true });
    const ids = [T3.keyTalk3(three, 'h1').topics, T3.keyTalk3(three, 'hatzz').topics, T3.crowTopics(three)].flatMap((t) => openTopics(three, t).map((x) => x.id));
    for (const t of [H.HUT_H1_ARCHIV, H.HUT_HATZZ_ARCHIV, H.HUT_CROW]) {
      check(t.lines as Line[], t.id);
      expect(ids).toContain(t.id);
    }
  });

  it('those who have finished the chapter are told where to look', () => {
    const end = atK2(K2_STEPS.length - 1);
    const has = (): boolean => openTopics(end, T2.keyTalk(end, 'hatzz').topics).some((t) => t.id === H.HUT_VERGESSEN.id);
    expect(has()).toBe(true);
    end.setFlag('k2.hut');
    expect(has()).toBe(false);
  });

  it('and the way there is told from the floor they are asked on', () => {
    const said = (room: RoomId): string => {
      const s = atK2(K2_STEPS.length - 1);
      s.data.room = room;
      const lines = (H.HUT_VERGESSEN.lines as (g: GameState) => Line[])(s);
      check(lines, room);
      expect(lines.length, room).toBeGreaterThanOrEqual(3);
      return lines.map((l) => l.text).join(' ');
    };
    // Only from the roof the office is „unten“, and only there the platform is the way to it.
    expect(said('dach')).toContain('Unten im Fundbüro');
    expect(said('dach')).toContain('Lastenbühne');
    for (const room of ['lichthof', 'vorablauf', 'werkstatt'] as RoomId[]) {
      expect(said(room), room).toContain('Im Fundbüro');
      expect(said(room), room).not.toMatch(/Unten|runter|Lastenbühne/);
    }
    expect(said('fundbuero')).toContain('Da oben im Regal');
    expect(said('fundbuero')).not.toMatch(/Fundbüro|runter|Aufzug/);
  });

  it('the third hat goes to the pond at night, and stays downstairs by day', () => {
    expect(fahrtHut(true).map((s) => s.id)).toEqual(['fahrt-hut', 'bullauge', 'teich-hut']);
    expect(fahrtHut(false).map((s) => s.id)).toEqual(['fahrt-hut', 'bullauge']);
    for (const shot of fahrtHut(true)) for (const b of shot.beats) expect((b.text ?? '').length).toBeLessThanOrEqual(190);
  });
});

// Not about hats, but about the same two: which of their conversations plays in which room.
describe('what is said depends on where the three are', () => {
  const step = (name: string): number => K2_STEPS.findIndex((x) => x.name === name);
  const at = (name: string, room: RoomId): GameState => {
    const s = atK2(step(name));
    s.data.room = room;
    return s;
  };
  const ids = (s: GameState): string[] => [T2.keyTalk(s, 'h1').stage.id, T2.keyTalk(s, 'hatzz').stage.id];
  const spoken = (s: GameState): string =>
    (['h1', 'hatzz'] as const)
      .flatMap((who) => [...T2.keyTalk(s, who).stage.scenes, ...T2.keyTalk(s, who).stage.repeats])
      .flat()
      .map((l) => `${l.who}: ${l.text}`)
      .join('\n');

  it('the platform is talked about at the platform, the roof on the roof', () => {
    expect(ids(at('everybody is there', 'lichthof'))).toEqual(['h1.buehne', 'hz.buehne']);
    expect(ids(at('upstairs', 'dach'))).toEqual(['h1.dach', 'hz.dach']);
    // The lift still runs after both, and the roof has a hatch: everywhere else nobody speaks of „hier oben“,
    // and GUN1-BANDE, who are waiting upstairs, do not answer.
    for (const [name, rooms] of [['everybody is there', ['werkstatt', 'vorablauf', 'fundbuero']], ['upstairs', ['werkstatt', 'vorablauf', 'fundbuero', 'lichthof']], ['the tin', ['werkstatt', 'lichthof']]] as Array<[string, RoomId[]]>)
      for (const room of rooms) {
        const s = at(name, room);
        expect(ids(s), `${name} in ${room}`).toEqual(['h1.zurueck', 'hz.zurueck']);
        expect(spoken(s), `${name} in ${room}`).not.toMatch(/gun:|[Hh]ier oben|Himmel|Dose/);
      }
    // After the sunrise there is one conversation for every floor.
    expect(ids(at('the end', 'werkstatt'))).toEqual(['h1.morgen', 'hz.morgen']);
  });

  it('the plate is only talked about while it hangs in the workshop', () => {
    expect(ids(at('the lever is pulled', 'werkstatt'))[0]).toBe('h1.werkstatt');
    expect(ids(at('round door', 'werkstatt'))[0]).toBe('h1.unterwegs');
  });

  it('while HATZZ still hangs on the plate, H1 has a scene in which HATZZ only sleeps', () => {
    const st = T2.H1_HALB;
    expect(st.scenes.length).toBeGreaterThan(0);
    expect(st.repeats.length).toBeGreaterThan(0);
    for (const lines of [...st.scenes, ...st.repeats]) expect(lines.filter((l) => l.who === 'hatzz')).toEqual([]);
    for (const scene of st.scenes) expect(scene.length).toBeGreaterThanOrEqual(3);
    // It has its own save key: what the two say later as companions is still unheard then.
    expect(st.id).not.toBe(T2.keyTalk(at('the lever is pulled', 'werkstatt'), 'h1').stage.id);
  });

  it('B-RADF1SH knows whether one of them is off the plate, or both', () => {
    const stages = ['arrived', 'H1 is awake', 'both are awake', 'the lever is pulled'].map((name) => T2.bradStage(at(name, 'werkstatt')).id);
    expect(stages).toEqual(['bf.vorher', 'bf.halb', 'bf.frei', 'bf.unterwegs']);
    const free = T2.bradStage(at('both are awake', 'werkstatt'));
    expect([...free.scenes, ...free.repeats].flat().map((l) => l.text).join(' ')).not.toMatch(/Schnarchen|noch drin/);
  });

  it('H1 reads the list of oddities out in one line, whatever is on it', () => {
    const topic = T2.keyTalk(atK2(5), 'h1').topics.find((t) => t.id === 'h1.maengel')!;
    for (let mask = 1; mask < (1 << MAENGEL.length) - 1; mask++) {
      const s = atK2(5);
      s.data.k2.maengel = MAENGEL.filter((_m, i) => mask & (1 << i));
      expect(topic.when!(s)).toBe(true);
      const [found, left] = (topic.lines as (g: GameState) => Line[])(s);
      expect(found.text.length, found.text).toBeLessThanOrEqual(190);
      // „a, b und c“ only reads right if no name brings a comma of its own.
      expect(found.text.split(',').length - 1, found.text).toBe(Math.max(0, s.k2.maengel.length - 2));
      expect(left.text, left.text).toMatch(/zeigt auf:? (den|die|das) /);
      expect(left.text).not.toMatch(/sagt: (den|die|das)/);
    }
  });
});
