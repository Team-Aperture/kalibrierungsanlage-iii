import { expect, type Page } from '@playwright/test';
import { boot } from './helpers';
import { act, hit, waitReady } from './k1helpers';
import { savedAfterThree } from './k3helpers';
import { seedStorage } from './k2helpers';
import { defaultSave } from '../../src/state/save';
import type { K4Data, SaveFile } from '../../src/state/types';
import { WIMPEL } from '../../src/game/puzzles/k4/girlande';
import { bild, DAVOR, LEINEN, type Leine } from '../../src/game/puzzles/k4/leine';
import { probe, raender, randNr, RASTER, wahr } from '../../src/game/puzzles/k4/raster';
import { BUEHNE, orte, RAEUME, type Raum } from '../../src/game/puzzles/k4/standpunkt';
import { noetig, PRUEFUNGEN } from '../../src/game/puzzles/k4/stichprobe';
import { loesungen, REIHEN } from '../../src/game/puzzles/k4/versteck';
import { falten, STOECKE } from '../../src/game/puzzles/k4/zollstock';

/** Helpers for driving Kapitel 4. Every board is solved move by move from wherever it is. */

/** A save after four chapters, as the released game leaves it. */
export function savedAfterFour(): string {
  const file = JSON.parse(savedAfterThree()) as { current: number; slots: Record<string, unknown> };
  const d = defaultSave(3);
  for (const id of ['kontrast', 'gruft', 'spring', 'verben', 'mikro', 'passwort', 'zuzweit'] as const) d.k3[id].solved = true;
  for (const f of ['k3.intro', 'k3.geklopft', 'k3.tuer', 'k3.da', 'k3.tasche', 'k3.m1', 'k3.gruft', 'k3.m2', 'k3.zwei', 'k3.halle', 'k3.m3', 'k3.kulisse', 'k3.m4', 'k3.vier', 'k3.mikro', 'k3.m5', 'k3.fuenf', 'k3.tuch', 'k3.platz', 'k3.mitte', 'k3.abend', 'k3.danach', 'k3.gesendet']) d.flags[f] = true;
  d.room = 'archiv';
  const raw = d as unknown as Record<string, unknown>;
  delete raw.k4;
  file.slots[3] = { ...raw, chapterComplete: true, playTime: 5400 };
  file.current = 3;
  return JSON.stringify(file as unknown as SaveFile);
}

/** Starts Kapitel 4 the way a returning player does: chapter list → Kapitel 4. */
export async function startK4(page: Page, touch = false): Promise<void> {
  await seedStorage(page, savedAfterFour());
  await boot(page);
  const press = (sel: string) => (touch ? page.locator(sel).tap() : page.click(sel));
  await press('#btn-chapters');
  await press('#btn-chapter-4');
}

export async function k4(page: Page): Promise<K4Data> {
  return page.evaluate(() => JSON.parse(JSON.stringify(window.__ka3.state.data.k4)));
}

/** Seeds a position in Kapitel 4 that a save could really have. */
export async function seedK4(page: Page, room: string, flags: string[], k: Record<string, unknown>, arrival = 'saved'): Promise<void> {
  await boot(page);
  // Whoever has met the inspector carries the mirror and the old photo.
  const inventory = flags.includes('k4.treffen') ? ['spiegel', 'foto', 'plan'] : [];
  await page.evaluate(([r, f, d, a, inv]) => window.__ka3.debugK4(r, { flags: Object.fromEntries((f as string[]).map((x) => [x, true])), k4: d, arrival: a, inventory: inv }), [room, flags, k, arrival, inventory] as const);
  await waitReady(page);
}

export type BoardId = 'versteck' | 'stichprobe' | 'zollstock' | 'standpunkt' | 'kreuz' | 'zwei' | 'raster' | 'leine' | 'girlande';
export const panelOf = (id: BoardId): string => `#k1-${id}`;

/** Plays one board until it closes by itself; `step` returns false while a round is just changing. */
async function playBoard(page: Page, id: BoardId, step: (d: K4Data) => Promise<boolean>, limit = 240_000): Promise<void> {
  await expect(page.locator(panelOf(id))).toBeVisible();
  const end = Date.now() + limit;
  while (Date.now() < end) {
    const now = await page.evaluate((sel) => (document.querySelector(sel) ? (JSON.parse(JSON.stringify(window.__ka3.state.data.k4)) as K4Data) : null), panelOf(id));
    if (!now) return;
    if (!(await step(now))) await page.waitForTimeout(100);
  }
  throw new Error(`the board ${id} is still open`);
}

/** Is there something to press right now? Asks once: a board that has just closed is simply gone. */
const ready = (page: Page, selector: string): Promise<boolean> =>
  page.evaluate((s) => {
    const el = document.querySelector<HTMLButtonElement>(s);
    return !!el && !el.disabled;
  }, selector);
const spot = (id: string) => `.puzzle.k1 .tile-btn[data-hit="${id}"]`;
const button = (id: string) => `#k1-act-${id}`;

/** Asks the game until something has changed since `was`, or the board has closed. */
async function moved<K extends keyof K4Data>(page: Page, id: K, was: K4Data[K], message: string): Promise<void> {
  await expect.poll(async () => JSON.stringify((await k4(page))[id]) !== JSON.stringify(was), { message, timeout: 15_000 }).toBe(true);
}

export async function solveVersteck(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'versteck', async ({ versteck: d }) => {
    const want = loesungen(REIHEN[d.round], 1)[0];
    const i = want.findIndex((w, k) => d.plaetze[k] !== w);
    if (d.solved || i < 0 || !(await ready(page, spot(`w.${want[i]}`)))) return false;
    await hit(page, `w.${want[i]}`, touch);
    await hit(page, `k.${i}`, touch);
    await moved(page, 'versteck', d, `${want[i]} behind flat ${i + 1}`);
    return true;
  });
}

export async function solveStichprobe(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'stichprobe', async ({ stichprobe: d }) => {
    // The next check is already in the save while the solved one is still being shown.
    if (await ready(page, button('weiter'))) {
      await act(page, 'weiter', touch);
      return true;
    }
    if (d.solved || !(await ready(page, spot('s.0')))) return false;
    const want = noetig(PRUEFUNGEN[d.round]);
    const i = [...want.filter((x) => !d.wahl.includes(x)), ...d.wahl.filter((x) => !want.includes(x))][0];
    if (i === undefined) {
      await act(page, 'pruefen', touch);
      await expect(page.locator(button('weiter'))).toBeVisible();
      return true;
    }
    await hit(page, `s.${i}`, touch);
    await moved(page, 'stichprobe', d, `sign ${i + 1}`);
    return true;
  });
}

export async function solveZollstock(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'zollstock', async ({ zollstock: d }) => {
    const want = falten(STOECKE[d.round])[0];
    const i = want.findIndex((v, k) => d.falten[k] !== v);
    if (d.solved || i < 0 || !(await ready(page, button(`g${i}`)))) return false;
    await act(page, `g${i}`, touch);
    await moved(page, 'zollstock', d, `joint ${i + 1}`);
    return true;
  });
}

/** The plan: one string for every pair on the sketch, then the tripod where they cross. */
async function solvePlan(page: Page, id: 'standpunkt' | 'kreuz', raum: (round: number) => Raum, touch: boolean): Promise<void> {
  await playBoard(page, id, async ({ [id]: d }) => {
    const round = 'round' in d ? (d.round as number) : 0;
    const r = raum(round);
    if (d.solved || !(await ready(page, spot(`t.${r.dinge[0].x}.${r.dinge[0].y}`)))) return false;
    const fehlt = r.deckung.find((q) => !d.schnuere.some((s) => ((s.a === q.vorn && s.b === q.hinten) || (s.b === q.vorn && s.a === q.hinten)) && !!s.spiegel === !!q.spiegel));
    if (fehlt) {
      const at = (what: string) => r.dinge.find((x) => x.id === what)!;
      const [a, b] = [at(fehlt.vorn), at(fehlt.hinten)];
      await hit(page, `t.${a.x}.${a.y}`, touch);
      if (fehlt.spiegel) await hit(page, 'spiegel', touch);
      await hit(page, `t.${b.x}.${b.y}`, touch);
      await moved(page, id, d, `string from ${fehlt.vorn} to ${fehlt.hinten}`);
      return true;
    }
    const [p] = orte(r);
    if (d.ort?.x !== p.x || d.ort.y !== p.y) {
      await hit(page, `t.${p.x}.${p.y}`, touch);
      await moved(page, id, d, 'tripod');
      return true;
    }
    await act(page, 'pruefen', touch);
    await moved(page, id, d, 'the right place');
    return true;
  });
}
export const solveStandpunkt = (page: Page, touch = false): Promise<void> => solvePlan(page, 'standpunkt', (i) => RAEUME[i], touch);
export const solveKreuz = (page: Page, touch = false): Promise<void> => solvePlan(page, 'kreuz', () => BUEHNE, touch);

export async function solveZwei(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'zwei', async ({ zwei: d }) => {
    const i = d.hang.findIndex((v, k) => v !== k);
    if (d.solved || i < 0 || !(await ready(page, spot(`v.${i}`)))) return false;
    // Once from the front, once from behind: it is the same board.
    await hit(page, `v.${i}`, touch);
    await hit(page, `h.${d.hang.indexOf(i)}`, touch);
    await moved(page, 'zwei', d, `board ${i}`);
    return true;
  });
}

/** Two beams first, as anybody would, then one stroke after the other until the plan is what is in the wall. */
export async function solveRaster(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'raster', async ({ raster: d }) => {
    const g = RASTER[d.round];
    if (d.solved || !(await ready(page, spot('e.0')))) return false;
    if (d.proben.length < 2) {
      // A place nothing is known about yet: neither sent from there nor the way out of an earlier beam.
      const all = raender(g);
      const known = new Set(d.proben.flatMap((n) => { const e = probe(g, all[n]); return e.art === 'raus' ? [n, randNr(g, e.rand)] : [n]; }));
      const n = all.findIndex((_, i) => !known.has(i));
      await hit(page, `e.${n}`, touch);
      await moved(page, 'raster', d, `beam from place ${n}`);
      return true;
    }
    const want = wahr(g);
    const i = [...want].findIndex((x, q) => d.plan[q] !== x);
    if (i < 0) return false;
    await hit(page, `z.${Math.floor(i / g.w)}.${i % g.w}`, touch);
    await moved(page, 'raster', d, `cell ${Math.floor(i / g.w)}/${i % g.w}`);
    return true;
  });
}

/** The only order in which every print shows its neighbour; the same picture hangs at both ends. */
export function lineOf(l: Leine): string[] {
  for (const first of l.abzuege) {
    const out = [first.id];
    while (out.length < l.abzuege.length) {
      const next = l.abzuege.find((a) => !out.includes(a.id) && DAVOR[a.bild] === bild(l, out[out.length - 1]));
      if (!next) break;
      out.push(next.id);
    }
    if (out.length === l.abzuege.length) return out;
  }
  throw new Error('no order');
}
export async function solveLeine(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'leine', async ({ leine: d }) => {
    if (d.solved) return false;
    const l = LEINEN[d.round];
    const want = lineOf(l);
    const i = want.findIndex((id, k) => d.klammern[k] !== id);
    if (i >= 0) {
      // A tap on a peg with a photo only shows that photo. What is in the way, or hangs elsewhere, is taken down first.
      const weg = d.klammern[i] !== null ? i : d.klammern.indexOf(want[i]);
      const at = weg >= 0 ? `p.${weg}` : `t.${want[i]}`;
      if (!(await ready(page, spot(at)))) return false;
      await hit(page, at, touch);
      if (weg >= 0) await act(page, 'ab', touch);
      else await hit(page, `p.${i}`, touch);
      await moved(page, 'leine', d, weg >= 0 ? `peg ${weg + 1} is free` : `${want[i]} on peg ${i + 1}`);
      return true;
    }
    if (await ready(page, button('pruefen'))) await act(page, 'pruefen', touch);
    if (!(await ready(page, button('knoten')))) return false;
    await act(page, 'knoten', touch);
    await expect(page.locator(panelOf('leine'))).toHaveCount(0, { timeout: 20_000 });
    return true;
  });
}

export async function solveGirlande(page: Page, touch = false): Promise<void> {
  await playBoard(page, 'girlande', async ({ girlande: d }) => {
    const w = WIMPEL[d.round];
    if (d.solved || !(await ready(page, spot('s.0')))) return false;
    const used: number[] = [];
    for (const c of w.wort) {
      const i = [...w.vorrat].findIndex((x, k) => x === c && !used.includes(k));
      used.push(i);
      await hit(page, `s.${i}`, touch);
    }
    await moved(page, 'girlande', d, w.wort);
    return true;
  });
}
