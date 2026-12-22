import { expect, test, type Page } from '@playwright/test';
import { boot, collectErrors } from './helpers';
import { act, afterPanel, expectHostsOnHallFloor, hit, k1, solveDoppelblick, solveReihe, use, waitReady } from './k1helpers';
import { helpfulMove, type DeskState } from '../../src/game/puzzles/sperrgut';
import { decoys, fairArrangements, type Head } from '../../src/game/puzzles/versuch';
import { START, solve } from '../../src/game/puzzles/wuerfel';

/*
 * Touch-only checks of every chapter-1 puzzle on phone viewports (Playwright device
 * emulation, portrait and landscape). Each starts from a seeded story state (developer
 * shortcut); everything after that is taps.
 */

const MET = { 'k1.reunion': true, 'k1.offer': true, 'k1.title': true, 'k1.vorraum.seen': true };

async function seed(page: Page, room: string, flags: Record<string, boolean> = {}, k: Record<string, unknown> = {}): Promise<void> {
  await page.evaluate(([r, f, kk]) => window.__ka3.debugK1(r, { flags: f, k1: kk }), [room, { ...MET, ...flags }, k] as const);
  await waitReady(page);
  await page.waitForTimeout(600);
}

/**
 * Touch targets of the open panel: board spots never overlap; each is at least 44 CSS px,
 * or – when the board is too small for that – the focus-and-confirm pad is offered.
 * Every button is at least 44 px and inside the viewport; the page never scrolls sideways.
 */
async function checkPanel(page: Page): Promise<{ pad: boolean }> {
  const r = await page.evaluate(() => {
    const vw = window.innerWidth;
    const bad: string[] = [];
    const name = (el: Element) => el.getAttribute('aria-label') ?? el.textContent ?? '';
    const pad = !!document.querySelector('.puzzle.k1 .cursor-pad') && getComputedStyle(document.querySelector('.puzzle.k1 .cursor-pad')!).display !== 'none';
    const tiles = [...document.querySelectorAll<HTMLElement>('.puzzle.k1 .tile-btn')].map((el) => ({ el, b: el.getBoundingClientRect() })).filter((t) => t.b.width > 0);
    for (let i = 0; i < tiles.length; i++) {
      const a = tiles[i].b;
      if (!pad && (a.width < 43.5 || a.height < 43.5)) bad.push(`small ${name(tiles[i].el)} ${a.width.toFixed(0)}×${a.height.toFixed(0)}`);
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

/** Average R+G+B of what is on screen between two heights (CSS px), away from the edges. */
async function brightness(page: Page, top: number, bottom: number): Promise<number> {
  const png = (await page.screenshot({ scale: 'css' })).toString('base64');
  return page.evaluate(
    async ([data, y0, y1]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${data}`;
      await img.decode();
      const cv = document.createElement('canvas');
      cv.width = img.width;
      cv.height = img.height;
      const g = cv.getContext('2d')!;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(60, y0, img.width - 120, y1 - y0).data;
      let sum = 0;
      for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
      return sum / (d.length / 4);
    },
    [png, Math.round(top), Math.round(bottom)] as const,
  );
}

/** Scrolls a panel control into view (the side column can scroll on small phones), then taps it. */
async function tapAct(page: Page, id: string): Promise<void> {
  await page.locator(`#k1-act-${id}`).scrollIntoViewIfNeeded();
  await act(page, id, true);
}

async function tapHit(page: Page, id: string): Promise<void> {
  await page.locator(`.puzzle.k1 .tile-btn[data-hit="${id}"]`).scrollIntoViewIfNeeded();
  await hit(page, id, true);
}

test.describe('Kapitel 1 on a phone, touch only', () => {
  test.beforeEach(async ({ page }) => {
    await boot(page);
  });

  test('Doppelblick and Sperrgut', async ({ page }) => {
    test.setTimeout(240_000);
    const errors = collectErrors(page);
    await seed(page, 'magazin', { 'k1.mag.seen': true, 'k1.shoe': true });
    await use(page, 'eyepiece', undefined, { touch: true, panel: true });
    const { pad } = await checkPanel(page);
    if (pad) {
      // The pad moves a highlight over the board; "Wählen" presses the highlighted spot.
      await page.getByRole('button', { name: 'Auswahl nach rechts' }).tap();
      await expect(page.getByRole('button', { name: 'Wählen' })).toBeVisible();
      expect((await k1(page)).doppel.rehearsed).toBe(false);
    }
    await solveDoppelblick(page, true);
    await afterPanel(page, { touch: true });
    expect((await k1(page)).doppel.solved).toBe(true);

    await seed(page, 'rangierboden', { 'k1.rb.seen': true, 'k1.zottl.east': true, 'k1.mag.seen': true }, { doppel: { solved: true } });
    await use(page, 'console', undefined, { touch: true, panel: true });
    await expect(page.locator('#k1-sperrgut')).toBeVisible();
    await checkPanel(page);
    // The docked strip leaves the room visible above it.
    const strip = await page.locator('#k1-sperrgut .puzzle').boundingBox();
    const vh = page.viewportSize()!.height;
    expect(strip!.y).toBeGreaterThan(vh * 0.2);
    // … and the browser really draws it there (an opaque scrolling panel once left it black).
    if (vh > page.viewportSize()!.width) expect(await brightness(page, 110, strip!.y - 10)).toBeGreaterThan(40);
    for (let n = 0; n < 40; n++) {
      const st = (await k1(page)).sperr as DeskState;
      const m = helpfulMove({ h: st.h, d: st.d });
      if (!m) break;
      await tapHit(page, `k.${m}`);
      if ((await page.locator('.puzzle.k1').count()) === 0) break;
    }
    await afterPanel(page, { touch: true });
    expect((await k1(page)).sperr.docked).toBe(true);
    expect(errors).toEqual([]);
  });

  test('Die letzte Reihe, the bench and the hint camera', async ({ page }) => {
    test.setTimeout(240_000);
    const errors = collectErrors(page);
    const wings = { doppel: { solved: true }, sperr: { docked: true, h: [7, 5], d: [5, 5] }, order: ['west', 'ost'] };
    await seed(page, 'hauspost', { 'k1.call.post': true, 'k1.post.seen': true, 'k1.shutter.seen': true }, wings);
    await use(page, 'table', undefined, { touch: true, panel: true });
    await checkPanel(page);
    await solveReihe(page, true);
    await afterPanel(page, { touch: true });
    expect((await k1(page)).reihe.solved).toBe(true);

    await seed(page, 'regie', { 'k1.call.post': true, 'k1.post.seen': true, 'k1.shutter.seen': true, 'k1.rg.seen': true, 'k1.sample': true }, { ...wings, reihe: { solved: true, opening: 'L', trayL: 'R', trayR: 'L' } });
    await use(page, 'desk', undefined, { touch: true, panel: true });
    await expect(page.locator('#k1-werkbank')).toBeVisible();
    await checkPanel(page);
    const b = fairArrangements()[0];
    for (let i = 0; i < 6; i++) {
      await tapHit(page, `tray.${b[i]}`);
      await tapHit(page, `slot.${i}`);
    }
    await tapAct(page, 'rehearse');
    await afterPanel(page, { touch: true, choose: ['Doppelt gesehen'] });
    expect((await k1(page)).bench.plate).toBe('Doppelt gesehen');
    await expectHostsOnHallFloor(page);

    await use(page, 'desk', undefined, { touch: true, panel: true });
    await expect(page.locator('#k1-hintcam')).toBeVisible();
    await checkPanel(page);
    const kk = await k1(page);
    const d = decoys(kk.bench.slots as Head[], kk.hint.target)!;
    await tapHit(page, 'stand.r');
    await tapHit(page, `bird.${d.r}`);
    await tapHit(page, 'stand.v');
    await tapHit(page, `bird.${d.v}`);
    await tapAct(page, 'send');
    await afterPanel(page, { touch: true });
    expect((await k1(page)).hint.sent).toBe(true);
    expect(errors).toEqual([]);
  });

  test('photo stand', async ({ page }) => {
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    await seed(page, 'lacknische', { 'k1.ln.seen': true });
    await use(page, 'stand', undefined, { touch: true, panel: true });
    await expect(page.locator('#k1-wuerfel')).toBeVisible();
    await checkPanel(page);
    for (const m of solve(START)) await tapHit(page, `m.${m}`);
    await tapAct(page, 'shutter');
    await afterPanel(page, { touch: true });
    expect((await k1(page)).photo.taken).toBe(true);
    expect(errors).toEqual([]);
  });
});
