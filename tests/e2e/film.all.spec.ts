import { expect, test, type Page } from '@playwright/test';
import { boot, collectErrors } from './helpers';

/* The films: every caption fits, they move on by tap or key, and they can be skipped. */

/** Goes through the open film beat by beat; every caption has to stay on the screen. */
async function watchFilm(page: Page): Promise<string[]> {
  const touch = await page.evaluate(() => matchMedia('(pointer: coarse)').matches);
  await expect(page.locator('.film')).toBeVisible();
  // The page itself notes every caption the moment it comes up: on a busy machine it may be gone before a test has looked.
  const noted = await page.evaluateHandle(() => {
    const cap = document.querySelector('.film-cap')!;
    const captions: Array<{ text: string; x: number; y: number; width: number; height: number }> = [];
    const note = () => {
      const p = cap.querySelector('p');
      if (!p?.textContent) return;
      for (const a of p.getAnimations()) a.finish();
      const r = p.getBoundingClientRect();
      captions.push({ text: p.textContent, x: r.x, y: r.y, width: r.width, height: r.height });
    };
    note();
    new MutationObserver(note).observe(cap, { childList: true });
    return captions;
  });
  for (let i = 0; i < 240; i++) {
    const stage = await page.evaluate(() => {
      const s = document.querySelector('.film .film-stage')?.getBoundingClientRect();
      return s ? { x: s.x + s.width / 2, y: s.y + s.height / 2 } : null;
    });
    if (!stage) break;
    if (touch) await page.touchscreen.tap(stage.x, stage.y);
    else await page.keyboard.press('Enter');
    await page.waitForTimeout(140);
    // Between two shots the picture dissolves for a moment.
    if (i % 3 === 2) await page.waitForTimeout(560);
  }
  await expect(page.locator('.film')).toHaveCount(0);
  const vp = page.viewportSize()!;
  const seen = await noted.jsonValue();
  for (const cap of seen) {
    expect(cap.x, cap.text).toBeGreaterThanOrEqual(0);
    expect(cap.x + cap.width, cap.text).toBeLessThanOrEqual(vp.width + 1);
    expect(cap.y + cap.height, cap.text).toBeLessThanOrEqual(vp.height + 1);
    // Never more than the lower part of the picture.
    expect(cap.y, cap.text).toBeGreaterThanOrEqual(vp.height * 0.55);
  }
  return seen.map((cap) => cap.text);
}

test('opening film: every beat fits the screen and leads into the game', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  await page.click('#btn-new');
  const seen = await watchFilm(page);
  const all = seen.join(' ');
  for (const part of ['Zweimal warst du schon', 'das Radio an', 'HINWEIS', 'niemand', 'Grüßen Sie den Fisch', 'RIESENWELS', 'The door is not locked', 'die Leiter ist kalt', 'vermutlich die Sicherung']) expect(all).toContain(part);
  await page.waitForFunction(() => window.__ka3.mode === 'play' && window.__ka3.state.room === 'wartungszelle', null, { timeout: 20_000 });
  expect(errors).toEqual([]);
});

test('opening film: can be skipped, and watched again from the chapter list', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  await page.click('#btn-new');
  await page.click('.film-skip');
  await expect(page.locator('.film')).toHaveCount(0);
  await page.waitForFunction(() => window.__ka3.mode === 'play', null, { timeout: 20_000 });
  await page.evaluate(() => {
    const s = window.__ka3.state;
    s.data.chapterComplete = true;
    window.__ka3.persistNow();
    window.__ka3.showMainMenu();
  });
  await page.click('#btn-chapters');
  await page.click('#btn-film');
  await expect(page.locator('.film-cap p')).toContainText('Zweimal');
  await page.keyboard.press('Escape');
  await expect(page.locator('.film')).toHaveCount(0);
  await expect(page.locator('#chapters')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a key meant for the line before never skips a film, however slowly it opens', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  await page.evaluate(() => {
    // Every frame comes late, as on a machine that is still busy painting the first picture.
    const frame = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => window.setTimeout(() => frame(cb), 120);
    window.__ka3.debugFilm('morgen', 0, false);
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' }));
  });
  const focused = () => page.evaluate(() => document.activeElement?.classList.contains('film') ?? false);
  expect(await focused()).toBe(true);
  const first = await page.locator('.film-cap p').textContent();
  await page.waitForTimeout(700);
  expect(await focused()).toBe(true);
  await page.keyboard.press('Enter');
  await expect(page.locator('.film-cap p')).not.toHaveText(first!);
  await expect(page.locator('.film')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.film')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a tap from before a caption came up never skips it, however late it is handed on', async ({ page }) => {
  const errors = collectErrors(page);
  await boot(page);
  await page.evaluate(() => {
    // The last caption of the first picture.
    window.__ka3.debugFilm('b4-halt', 4, false);
    const cap = document.querySelector('.film-cap')!;
    let early: Event[] = [];
    new MutationObserver(() => {
      if (!cap.childElementCount) {
        // The picture dissolves, and somebody taps. A phone that is still painting the next one hands that on late.
        early = [new MouseEvent('click', { bubbles: true }), new KeyboardEvent('keydown', { code: 'Enter', key: 'Enter' })];
        return;
      }
      const [tap, key] = early.splice(0);
      if (tap) document.querySelector('.film-stage')!.dispatchEvent(tap);
      if (key) window.dispatchEvent(key);
    }).observe(cap, { childList: true });
  });
  const caption = page.locator('.film-cap p');
  await page.waitForTimeout(600);
  await page.keyboard.press('Enter');
  await expect(caption).toContainText('Vorn hat die Anlage seit heute früh einen roten Teppich');
  await page.waitForTimeout(600);
  await expect(caption).toContainText('Vorn hat die Anlage seit heute früh einen roten Teppich');
  // From here on it means this one.
  await page.keyboard.press('Enter');
  await expect(caption).toContainText('Er nimmt lieber den kleinen Weg');
  await page.keyboard.press('Escape');
  await expect(page.locator('.film')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the film of Kapitel 0: every beat fits the screen', async ({ page }) => {
  test.setTimeout(120_000);
  const errors = collectErrors(page);
  await boot(page);
  await page.evaluate(() => window.__ka3.debugFilm('k9-juni', 0, false));
  const text = (await watchFilm(page)).join(' ');
  for (const part of ['LETZTER BUS', 'an Kamera 9 vorbei', 'AUSGESTIEGEN: 0.', 'nur wegen der Fahrräder', 'Nur noch die Bustür', 'Und dann steigst du aus', 'vierzehnmal abgeschickt']) expect(text).toContain(part);
  await page.waitForFunction(() => window.__ka3.mode === 'menu', null, { timeout: 20_000 });
  expect(errors).toEqual([]);
});

test('the films of Kapitel 2: every beat fits the screen', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = collectErrors(page);
  await boot(page);
  const all: string[] = [];
  for (const first of ['aufzug', 'fahrt-unten', 'fahrt-offen--1-1', 'fahrt-offen-2-1', 'fahrt-oben', 'morgen']) {
    await page.evaluate((id) => window.__ka3.debugFilm(id, 0, false), first);
    all.push(...(await watchFilm(page)));
    await page.waitForFunction(() => window.__ka3.mode === 'menu', null, { timeout: 20_000 });
  }
  const text = all.join(' ');
  for (const part of ['EBENE −1', 'Hallo, Wels!', 'Das ist so gewollt', 'Er macht sogar den Motor aus']) expect(text).toContain(part);
  expect(errors).toEqual([]);
});

test('the films of Kapitel 4: every beat fits the screen', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = collectErrors(page);
  await boot(page);
  const all: string[] = [];
  for (const first of ['b4-nacht', 'premiere', 'rundherum', 'm4-monde']) {
    await page.evaluate((id) => window.__ka3.debugFilm(id, 0, false), first);
    all.push(...(await watchFilm(page)));
    await page.waitForFunction(() => window.__ka3.mode === 'menu', null, { timeout: 20_000 });
  }
  const text = all.join(' ');
  for (const part of ['ABSENDER: SPIELER 3', 'UMBAU. BITTE HINTEN HERUM', 'elf Jahre lang bearbeitet', 'FAHRRÄDER: 2. SCHILDER: 1.', 'Auf der Fußmatte steht TSCHÜSS', 'Er sieht zurück', 'Vorn läuft ein Teststrahl um vier Ecken', 'Der schwarze Kern reagiert', 'Jedenfalls allein. Das dachtest du.', 'mit dem du angefangen hast', 'Hinter dem anderen ist niemand', 'HEUTE'])
    expect(text).toContain(part);
  expect(errors).toEqual([]);
});

test('the films of Kapitel 3: every beat fits the screen', async ({ page }) => {
  test.setTimeout(180_000);
  const errors = collectErrors(page);
  await boot(page);
  const all: string[] = [];
  for (const first of ['brotzeit', 'abspann', 'lichter']) {
    await page.evaluate((id) => window.__ka3.debugFilm(id, 0, false), first);
    all.push(...(await watchFilm(page)));
    await page.waitForFunction(() => window.__ka3.mode === 'menu', null, { timeout: 20_000 });
  }
  const text = all.join(' ');
  for (const part of ['Zum Frühstück gibt es Zwieback', 'erst wird geklopft', 'DANKE, DASS IHR ZU ZWEIT GEKOMMEN SEID', 'Man wechselt sich ab']) expect(text).toContain(part);
  expect(errors).toEqual([]);
});
