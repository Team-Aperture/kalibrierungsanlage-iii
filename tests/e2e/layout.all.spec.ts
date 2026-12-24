import { expect, test, type Page } from '@playwright/test';
import { boot, clickObject, clickWorld, collectErrors, info, newGame, waitDialogue, waitIdle } from './helpers';
import { play, waitReady } from './k1helpers';
import { seedK4 } from './k4helpers';
import { K4_STEPS } from '../unit/k4steps';
import { defaultSave } from '../../src/state/save';

async function noHorizontalScroll(page: Page): Promise<void> {
  const r = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth, sh: document.documentElement.scrollHeight, h: window.innerHeight }));
  expect(r.sw).toBeLessThanOrEqual(r.w);
  expect(r.sh).toBeLessThanOrEqual(r.h + 1);
}

async function crispCanvas(page: Page): Promise<void> {
  const r = await page.evaluate(() => {
    const c = document.querySelector('#game canvas') as HTMLCanvasElement;
    const b = c.getBoundingClientRect();
    return { cw: c.width, ch: c.height, bw: b.width, bh: b.height, dpr: window.devicePixelRatio };
  });
  // Every game pixel covers a whole number of device pixels.
  const sx = (r.bw * r.dpr) / r.cw;
  const sy = (r.bh * r.dpr) / r.ch;
  expect(Math.abs(sx - Math.round(sx))).toBeLessThan(0.02);
  expect(Math.abs(sy - Math.round(sy))).toBeLessThan(0.02);
  expect(Math.round(sx)).toBeGreaterThanOrEqual(1);
  expect(r.cw).toBeGreaterThanOrEqual(256);
  expect(r.ch).toBeGreaterThanOrEqual(200);
}

async function targetsAreLarge(page: Page, scope: string): Promise<void> {
  const small = await page.evaluate((sel) => {
    const out: string[] = [];
    for (const b of document.querySelectorAll<HTMLElement>(`${sel} button`)) {
      if (b.offsetParent === null || b.classList.contains('tile-btn')) continue;
      const r = b.getBoundingClientRect();
      if (r.width < 43.5 || r.height < 43.5) out.push(`${b.textContent?.trim()} ${r.width}x${r.height}`);
    }
    return out;
  }, scope);
  expect(small).toEqual([]);
}

test('layout, crisp scaling, touch-sized controls and first interaction', async ({ page }, testInfo) => {
  const errors = collectErrors(page);
  await boot(page);
  await noHorizontalScroll(page);
  await targetsAreLarge(page, '#main-menu');
  await newGame(page);
  await crispCanvas(page);
  await noHorizontalScroll(page);
  await targetsAreLarge(page, '#hud');
  const l = (await info(page)).layout;
  const portrait = testInfo.project.name === 'phone-portrait';
  expect(l.portrait).toBe(portrait);
  // Primary interaction works with the device's natural input.
  const touch = testInfo.project.name.startsWith('phone');
  await clickWorld(page, 70, 110, touch);
  await waitIdle(page);
  expect(Math.hypot((await info(page)).player!.x - 70, (await info(page)).player!.y - 110)).toBeLessThan(2.5);
  await clickObject(page, 'terminal', { touch });
  await waitDialogue(page);
  await noHorizontalScroll(page);
  expect((await play(page, { touch })).join(' ')).toContain('LAUFZETTEL ZUR ABMELDUNG');
  // Standing in front of it, the dock offers to read as well.
  await targetsAreLarge(page, '#dock');
  const read = page.locator('#dock').getByRole('button', { name: /Laufzettel ansehen/ });
  if (touch) await read.tap();
  else await read.click();
  await expect(page.locator('.terminal-view')).toBeVisible({ timeout: 20_000 });
  await noHorizontalScroll(page);
  await targetsAreLarge(page, '.terminal-view');
  // The window has its final size at once: its button stays under the finger while the text is typed.
  const at = await page.getByRole('button', { name: /Schließen/ }).boundingBox();
  await expect(page.locator('.terminal-view.done')).toBeVisible({ timeout: 30_000 });
  expect(await page.getByRole('button', { name: /Schließen/ }).boundingBox()).toEqual(at);
  if (touch) await page.getByRole('button', { name: /Schließen/ }).tap();
  else await page.keyboard.press('Escape');
  await expect(page.locator('.terminal-view')).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath('play.png') });
  expect(errors, errors.join('\n')).toEqual([]);
});

test('the photos of Kapitel 4: both sides of one, and two next to each other', async ({ page }, testInfo) => {
  test.setTimeout(240_000);
  const errors = collectErrors(page);
  const touch = testInfo.project.name.startsWith('phone');
  const press = async (scope: string, name: RegExp) => {
    const b = page.locator(scope).getByRole('button', { name });
    await (touch ? b.tap() : b.click());
  };
  /** Every picture is completely on the screen, and its dots are whole dots of the screen. */
  const fits = async (scope: string, pictures: number): Promise<void> => {
    const r = await page.evaluate((sel) => {
      const all = [...document.querySelectorAll<HTMLCanvasElement>(`${sel} canvas`)].map((c) => ({ c, b: c.getBoundingClientRect() })).filter(({ c, b }) => b.width > 0 && getComputedStyle(c.parentElement!).visibility !== 'hidden');
      return { shown: all.map(({ c, b }) => ({ dot: (b.width * window.devicePixelRatio) / c.width, x: b.left, y: b.top, r: b.right, b: b.bottom })), vw: window.innerWidth, vh: window.innerHeight };
    }, scope);
    expect(r.shown.length).toBeGreaterThanOrEqual(pictures);
    for (const p of r.shown) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.r).toBeLessThanOrEqual(r.vw + 1);
      expect(p.b).toBeLessThanOrEqual(r.vh + 1);
      expect(Math.abs(p.dot - Math.round(p.dot))).toBeLessThan(0.03);
    }
    await noHorizontalScroll(page);
    await targetsAreLarge(page, scope);
  };
  const d = defaultSave(4);
  for (const s of K4_STEPS.slice(0, K4_STEPS.findIndex((x) => x.name === 'the picture') + 1)) s.apply(d);
  await seedK4(page, 'rueckgang', Object.keys(d.flags), d.k4 as unknown as Record<string, unknown>);
  // Out of the bag, turned over, and back again.
  await press('#hud', /Inventar/);
  await (touch ? page.locator('#inventory').getByRole('option', { name: 'Das alte Foto' }).tap() : page.locator('#inventory').getByRole('option', { name: 'Das alte Foto' }).click());
  await targetsAreLarge(page, '#inventory');
  await press('#inventory', /Ansehen/);
  await fits('#k4-foto', 1);
  await press('#k4-foto', /Umdrehen/);
  await expect(page.locator('#k4-foto .foto4.gedreht')).toBeVisible();
  // It turns like a card. Measured on the way round, it would be too narrow.
  await page.waitForFunction(() => document.querySelector('#k4-foto .foto4')!.getAnimations().length === 0);
  await fits('#k4-foto', 1);
  await press('#k4-foto', /Einstecken/);
  await expect(page.locator('#k4-foto')).toHaveCount(0);
  await press('#inventory', /Schließen/);
  await waitReady(page);
  // And in the darkroom the old one lies next to the new one.
  await seedK4(page, 'dunkelkammer', Object.keys(d.flags), d.k4 as unknown as Record<string, unknown>, 'fromRueckgang');
  await play(page, { touch, timeout: 180_000, until: async () => (await page.locator('#k4-paar').count()) > 0 });
  await fits('#k4-paar', 2);
  await page.screenshot({ path: testInfo.outputPath('paar.png') });
  await press('#k4-paar', /Weiter/);
  await expect(page.locator('#k4-paar')).toHaveCount(0);
  expect(errors, errors.join('\n')).toEqual([]);
});
