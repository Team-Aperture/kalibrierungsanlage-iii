import { appendFileSync } from 'node:fs';
import { expect, type Page } from '@playwright/test';
import { continueGame, info } from './helpers';
import { cellIndex, layouts, PROBES, trueLayout } from '../../src/game/puzzles/doppelblick';
import { trayStatus, type End } from '../../src/game/puzzles/letzteReihe';

/**
 * Helpers for driving the chapters with long story scenes (1 and later): the tests answer
 * dialogue and choices through one loop (`play`) and only step in where the player acts.
 */

/** A completed chapter-0 save exactly as the released prologue wrote it (format v1). */
export const LEGACY_DONE = JSON.stringify({
  v: 1,
  room: 'schleuse',
  player: { x: 210, y: 30, facing: 'E' },
  inventory: [],
  flags: { 'intro.done': true, 'fuse.taken': true, 'fuse.inserted': true, 'crank.taken': true, 'crank.used': true, 'locker.open': true, 'signal.received': true },
  doors: { schleuse01: 'OPEN', schott02: 'OPEN', schleuse02: 'LOCKED' },
  puzzles: { energiepfad: { rot: [0, 0, 0, 0, 0, 0, 0, 0, 0], solved: true, hints: 1, moves: 17 } },
  seen: ['t01', 'locker'],
  playTime: 1312.5,
  chapterComplete: true,
  savedAt: 1765000000000,
});

interface Snap {
  dlg: boolean;
  choices: string[];
  locked: boolean;
  busy: boolean;
  walking: boolean;
  film: boolean;
  /** A photo from the satchel in Kapitel 4, or two next to each other. */
  foto: string | null;
  panel: string | null;
  modal: string | null;
  room: string;
  transitioning: boolean;
}

function snap(page: Page): Promise<Snap> {
  return page.evaluate(() => {
    const a = window.__ka3;
    const s = a.scene;
    const choices = [...document.querySelectorAll<HTMLButtonElement>('.dialogue .choices button')].map((b) => b.dataset.choice ?? '');
    const panel = document.querySelector('.puzzle.k1')?.closest('.overlay')?.id ?? null;
    const modal = document.querySelector('#k1-photo, #ending, .terminal-view') ? (document.querySelector('#k1-photo') ? 'photo' : document.querySelector('#ending') ? 'ending' : 'reader') : null;
    return {
      dlg: a.ui.dialogue.open,
      choices: a.ui.dialogue.choosing ? choices : [],
      locked: !!s?.inputLocked,
      busy: !!s?.busy,
      walking: !!s?.player?.following || !!s?.leaving,
      film: !!document.querySelector('.film'),
      foto: document.querySelector('#k4-foto, #k4-paar')?.id ?? null,
      panel,
      modal,
      room: a.state.room,
      transitioning: !!a.transitioning,
    };
  });
}

export interface PlayOpts {
  /** Preferred choice ids, in order; otherwise the first offered choice is taken. */
  choose?: string[];
  /** Stop as soon as this is true (checked between steps). */
  until?: () => Promise<boolean>;
  /** Stop when a puzzle panel opens. */
  panel?: boolean;
  timeout?: number;
  touch?: boolean;
  /** Films are skipped unless a test wants to see them to the end. */
  watch?: boolean;
}

/**
 * Answers dialogue and choices until the game is idle again (no dialogue, no cutscene,
 * no script running) – or until `until`/`panel` says stop. Returns every line seen.
 */
export async function play(page: Page, o: PlayOpts = {}): Promise<string[]> {
  const seen = await answer(page, o);
  // KA3_SAID=<file> records every line a run shows (used for the reading-time figures in docs/KAPITEL1.md).
  if (process.env.KA3_SAID && seen.length) appendFileSync(process.env.KA3_SAID, seen.join('\n') + '\n');
  return seen;
}

/**
 * Characters that stand where nobody can stand: outside the room, inside furniture, or on
 * another floor level but within this room's walls (that is what "hangs in the air" means).
 */
export async function misplacedActors(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const s = window.__ka3.scene;
    if (!s?.room) return [];
    const b = s.room.bounds;
    const solids = s.room.solids(window.__ka3.state) as Array<{ x0: number; y0: number; x1: number; y1: number }>;
    // Standing on a crate or a podium is fine (Z0TTL-77 paints from one).
    const on = (a: { x: number; y: number }) => solids.some((r) => a.x > r.x0 && a.x < r.x1 && a.y > r.y0 && a.y < r.y1);
    // H1 and HATZZ hover: only something tall is in their way.
    const props = s.room.props as Array<{ embedded?: boolean; texture: string | null | ((st: unknown) => string | null); box: { x0: number; y0: number; z0: number; x1: number; y1: number; z1: number } }>;
    // What is only there later in the story (or not any more) is in nobody's way.
    const gone = (p: (typeof props)[number]) => typeof p.texture === 'function' && p.texture(window.__ka3.state) === null;
    const tall = props.filter((p) => !p.embedded && p.box && p.box.z1 > 16 && p.box.z0 < 30 && !gone(p)).map((p) => p.box);
    const hovers = (id: string) => id === 'h1' || id === 'hatzz';
    const out: string[] = [];
    for (const [id, { actor: a }] of s.actors as Map<string, { actor: { x: number; y: number; z: number; walking: boolean; visible: boolean } }>) {
      if (!a.visible || a.walking) continue;
      const at = `${s.room.id}: ${id} at ${a.x.toFixed(0)}/${a.y.toFixed(0)}/${a.z}`;
      const inside = a.x > b.x0 && a.x < b.x1 && a.y > b.y0 && a.y < b.y1;
      if (a.z !== 0) {
        if (inside && !(a.z > 0 && on(a))) out.push(`${at} hangs in the air`);
      } else if (a.x < b.x0 - 12 || a.x > b.x1 + 12 || a.y < b.y0 - 12 || a.y > b.y1 + 12) out.push(`${at} is outside the room`);
      else if ((hovers(id) ? tall : solids).some((r) => a.x > r.x0 + 1 && a.x < r.x1 - 1 && a.y > r.y0 + 1 && a.y < r.y1 - 1)) out.push(`${at} stands inside something`);
    }
    return out;
  });
}

async function answer(page: Page, o: PlayOpts): Promise<string[]> {
  const seen: string[] = [];
  const end = Date.now() + (o.timeout ?? 90_000);
  let quiet = 0;
  while (Date.now() < end) {
    if (o.until && (await o.until())) return seen;
    const s = await snap(page);
    if (o.panel && s.panel) return seen;
    if (s.film) {
      // The button goes away together with the film.
      if (!o.watch) await (o.touch ? page.locator('.film-skip').tap({ timeout: 2000 }) : page.locator('.film-skip').click({ timeout: 2000 })).catch(() => undefined);
      await page.waitForTimeout(150);
      quiet = 0;
      continue;
    }
    if (s.choices.length) {
      const pick = o.choose?.find((c) => s.choices.includes(c)) ?? s.choices[0];
      seen.push(`[${pick}]`);
      await page.waitForTimeout(300);
      const btn = page.locator(`.dialogue .choices button[data-choice="${pick}"]`);
      if (o.touch) await btn.tap();
      else await btn.click();
      await page.waitForTimeout(150);
      quiet = 0;
      continue;
    }
    if (s.dlg) {
      const t = await page.evaluate(() => window.__ka3.ui.dialogue.text as string);
      if (seen[seen.length - 1] !== t) {
        seen.push(t);
        const wrong = await misplacedActors(page);
        if (process.env.KA3_CAST) wrong.forEach((w) => appendFileSync(process.env.KA3_CAST!, `${w} | ${t.slice(0, 60)}\n`));
        else expect(wrong, `everyone stands on the floor during: ${t.slice(0, 80)}`).toEqual([]);
      }
      if (o.touch) await page.locator('.dialogue').tap();
      else await page.keyboard.press('Enter');
      await page.waitForTimeout(120);
      quiet = 0;
      continue;
    }
    if (s.foto) {
      // Every photo is turned over once before it goes back; then there is a button to go on.
      const box = page.locator(`#${s.foto}`);
      const press = async (name: RegExp) => {
        const b = box.getByRole('button', { name });
        await (o.touch ? b.tap() : b.click());
      };
      const sides = await box.locator('canvas').evaluateAll((all) => all.map((c) => c.getAttribute('aria-label') ?? ''));
      seen.push(`<${s.foto}> ${sides.join(' | ')}`);
      if (!(await box.getByRole('button', { name: /Weiter/ }).isVisible())) await press(/Umdrehen/);
      await expect(box.getByRole('button', { name: /Weiter/ })).toBeVisible();
      await press(/Weiter/);
      await expect(box).toHaveCount(0);
      quiet = 0;
      continue;
    }
    if (s.modal === 'reader' || s.modal === 'photo') {
      // Read it like a player would, then close it. A tap on a page writes the rest of it at once.
      await page.evaluate(() => document.querySelector('.terminal-view')?.dispatchEvent(new Event('pointerup')));
      await page.waitForTimeout(150);
      const t = await page.evaluate(() => (document.querySelector('#k1-photo, .terminal-view') as HTMLElement | null)?.innerText ?? '');
      seen.push(`<${s.modal}> ${t.replace(/\s+/g, ' ').trim()}`);
      await page.waitForTimeout(400);
      if (o.touch) await page.getByRole('button', { name: /Schließen/ }).last().tap();
      else await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      quiet = 0;
      continue;
    }
    if (s.panel === 'k1-plan') {
      // The Lageplan is held up in the middle of a scene: look at it, check that the list is there, put it away.
      const box = page.locator('#k1-plan');
      await expect(box.locator('canvas')).toBeVisible();
      const liste = await box.locator('.book').innerText();
      seen.push(`<plan> ${liste.replace(/\s+/g, ' ').trim()}`);
      await page.waitForTimeout(300);
      if (o.touch) await box.getByRole('button', { name: /Schließen/ }).tap();
      else await page.keyboard.press('Escape');
      await expect(box).toHaveCount(0);
      quiet = 0;
      continue;
    }
    if (s.panel || s.modal) {
      if (o.panel || o.until) {
        await page.waitForTimeout(150);
        continue;
      }
      return seen;
    }
    if (!s.locked && !s.busy && !s.walking && !s.transitioning) {
      quiet++;
      if (quiet >= 3 && !o.until) return seen;
    } else quiet = 0;
    await page.waitForTimeout(150);
  }
  throw new Error(`play() timed out. Last lines:\n${seen.slice(-6).join('\n')}`);
}

/**
 * Uses an object (or actor) by id like a player: a real click on it when it is on
 * screen (right click = look), otherwise the same action through the scene.
 */
export async function use(page: Page, id: string, verb?: string, o: PlayOpts = {}): Promise<string[]> {
  await waitReady(page);
  const exists = await page.evaluate((i) => !!window.__ka3.scene?.propEntries?.has(i), id);
  expect(exists, `object ${id} exists in ${(await info(page)).room}`).toBe(true);
  let clicked = false;
  if (!verb || verb === 'look') {
    const p = await page.evaluate((i) => window.__ka3.debugClickPoint(i), id);
    const vp = page.viewportSize()!;
    if (p && p.x > 20 && p.x < vp.width - 20 && p.y > 70 && p.y < vp.height - 90) {
      if (o.touch && !verb) await page.touchscreen.tap(p.x, p.y);
      else await page.mouse.click(p.x, p.y, verb === 'look' ? { button: 'right' } : undefined);
      await page.waitForTimeout(300);
      clicked = await page.evaluate(() => {
        const a = window.__ka3;
        const s = a.scene;
        return !!(s?.player?.following || s?.busy || s?.inputLocked || s?.leaving || a.ui.dialogue.open || document.querySelector('.puzzle.k1, #k1-photo'));
      });
    }
  }
  if (!clicked) {
    await page.evaluate(([i, v]) => void window.__ka3.scene.interact(i, v ?? undefined), [id, verb ?? null] as const);
    await page.waitForTimeout(200);
  }
  return play(page, o);
}

/** Goes through a door (by exit id) and waits until the next room is ready. */
export async function go(page: Page, exit: string, room: string, o: PlayOpts = {}): Promise<string[]> {
  await waitReady(page);
  const door = await page.evaluate((e) => window.__ka3.scene.propEntries.has(`door.${e}`), exit);
  if (door) await use(page, `door.${exit}`, undefined, { ...o, until: async () => (await snap(page)).room === room });
  else await page.evaluate((e) => void window.__ka3.scene.exitVia(e), exit);
  const seen = await play(page, { ...o, until: async () => (await snap(page)).room === room && (await isReady(page)) });
  // Whatever the new room plays on entry.
  await page.waitForTimeout(400);
  return seen.concat(await play(page, o));
}

async function isReady(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const a = window.__ka3;
    return a.mode === 'play' && !!a.scene && !a.transitioning && !a.scene.leaving && a.scene.room?.id === a.state.room;
  });
}

export async function waitReady(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const a = window.__ka3;
    return a.mode === 'play' && !!a.scene && !a.transitioning && !a.scene.leaving && a.scene.room?.id === a.state.room;
  }, null, { timeout: 30_000 });
}

/** For `until`: the line that is on screen right now contains `part`. */
export const lineIs = (page: Page, part: string) => async (): Promise<boolean> => ((await page.evaluate(() => window.__ka3.ui.dialogue.text as string)) ?? '').includes(part);

/** A page reload and "Fortsetzen", as after closing the browser in the middle of something. */
export async function reloadAndContinue(page: Page): Promise<void> {
  await page.reload();
  await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90_000 });
  await continueGame(page);
  await waitReady(page);
}

/** Long enough for a slow machine, short enough to say which button was missing. */
const PRESS = { timeout: 30_000 };

/** Clicks a hit area of the open puzzle panel. */
export async function hit(page: Page, id: string, touch = false): Promise<void> {
  const el = page.locator(`.puzzle.k1 .tile-btn[data-hit="${id}"]`);
  if (touch) await el.tap(PRESS);
  else await el.click(PRESS);
  await page.waitForTimeout(80);
}

/** Clicks an action button of the open puzzle panel. */
export async function act(page: Page, id: string, touch = false): Promise<void> {
  const el = page.locator(`#k1-act-${id}`);
  await expect(el).toBeEnabled();
  if (touch) await el.tap(PRESS);
  else await el.click(PRESS);
  await page.waitForTimeout(80);
}

/** Doppelblick: both rehearsals, then the four real handles and the pull. */
export async function solveDoppelblick(page: Page, touch = false): Promise<void> {
  for (const probe of PROBES) {
    for (const c of layouts(probe, { front: true })[0]) await hit(page, `c${cellIndex(c)}`, touch);
    await act(page, 'next', touch);
  }
  expect((await k1(page)).doppel.rehearsed).toBe(true);
  for (const c of trueLayout()) await hit(page, `c${cellIndex(c)}`, touch);
  await act(page, 'pull', touch);
}

export const goodOpening = (): End => (['L', 'R'] as End[]).find((e) => trayStatus(e, 'L', null) !== 'lost' && trayStatus(e, 'R', null) !== 'lost')!;

/** Die letzte Reihe: the good first bird, then both rounds against both replies. */
export async function solveReihe(page: Page, touch = false): Promise<void> {
  const good = goodOpening();
  await hit(page, `rail.${good}`, touch);
  for (const r of ['L', 'R'] as End[]) {
    if (r === 'R') await act(page, 'next', touch);
    await hit(page, `tray.${r}.${(['L', 'R'] as End[]).find((e) => trayStatus(good, r, e) === 'proven')!}`, touch);
  }
}

export async function k1(page: Page): Promise<Record<string, any>> {
  return page.evaluate(() => JSON.parse(JSON.stringify(window.__ka3.state.data.k1)));
}

export async function flag(page: Page, f: string): Promise<boolean> {
  return page.evaluate((x) => !!window.__ka3.state.flag(x), f);
}

/** After the solving move: the panel closes by itself, then the scene plays out. */
export async function afterPanel(page: Page, o: PlayOpts = {}): Promise<string[]> {
  await expect(page.locator('.puzzle.k1')).toHaveCount(0, { timeout: 20_000 });
  await page.waitForTimeout(200);
  return play(page, { timeout: 120_000, ...o });
}

/**
 * The hosts seen below the Regie's glass stand on the hall floor (z −56, in front of the wall
 * at y = 60): they once walked on the booth's own grid there and hung in the air afterwards.
 */
export async function expectHostsOnHallFloor(page: Page): Promise<void> {
  const where = () =>
    page.evaluate(() =>
      ['r3mi', 'vtgm'].map((id) => {
        const a = window.__ka3.scene.actor(id);
        return a ? { id, x: Math.round(a.x), y: Math.round(a.y), z: a.z, walking: a.walking } : { id, gone: true };
      }),
    );
  await expect.poll(async () => (await where()).every((a) => !a.gone && !a.walking)).toBe(true);
  expect(await where()).toEqual([
    { id: 'r3mi', x: 196, y: 106, z: -56, walking: false },
    { id: 'vtgm', x: 226, y: 112, z: -56, walking: false },
  ]);
}

/**
 * Touch targets of the open panel: board spots never overlap; each is at least 44 CSS px,
 * or – when the board is too small for that – the focus-and-confirm pad is offered.
 * Every button is at least 44 px and inside the viewport; the page never scrolls sideways.
 */
export async function checkPanel(page: Page): Promise<{ pad: boolean }> {
  const r = await page.evaluate(() => {
    const vw = window.innerWidth;
    const bad: string[] = [];
    const name = (el: Element) => el.getAttribute('aria-label') ?? el.textContent ?? '';
    const pad = !!document.querySelector('.puzzle.k1 .cursor-pad') && getComputedStyle(document.querySelector('.puzzle.k1 .cursor-pad')!).display !== 'none';
    const tiles = [...document.querySelectorAll<HTMLElement>('.puzzle.k1 .tile-btn')].map((el) => ({ el, b: el.getBoundingClientRect() })).filter((t) => t.b.width > 0);
    // Letters and floor tiles side by side can't be 44 px wide each: there it is the 24 px of WCAG 2.5.8, and a wrong tap costs nothing.
    const dicht = !!document.querySelector('.puzzle.k1.dicht');
    const min = dicht ? 23.5 : 43.5;
    for (let i = 0; i < tiles.length; i++) {
      const a = tiles[i].b;
      // A joint of the ruler may be small: the button with its number under the board does the same.
      const button = dicht && document.querySelector(`#k1-act-${CSS.escape((tiles[i].el.dataset.hit ?? '').replace('.', ''))}`);
      if (!pad && !button && (a.width < min || a.height < min)) bad.push(`small ${name(tiles[i].el)} ${a.width.toFixed(0)}×${a.height.toFixed(0)}`);
      if (a.left < -1 || a.right > vw + 1) bad.push(`outside ${name(tiles[i].el)}`);
      for (let j = i + 1; j < tiles.length; j++) {
        const b = tiles[j].b;
        if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(`overlap ${name(tiles[i].el)} / ${name(tiles[j].el)}`);
      }
    }
    for (const el of document.querySelectorAll<HTMLElement>('.puzzle.k1 .button-row button, .puzzle.k1 .cursor-pad button')) {
      const b = el.getBoundingClientRect();
      if (b.width === 0) continue;
      if (b.width < 43.5 || b.height < 43.5) bad.push(`small button ${name(el)}`);
      if (b.left < -1 || b.right > vw + 1) bad.push(`outside ${name(el)}`);
    }
    return { bad, overflow: document.scrollingElement!.scrollWidth > vw + 1, pad };
  });
  expect(r.bad).toEqual([]);
  expect(r.overflow).toBe(false);
  return { pad: r.pad };
}
