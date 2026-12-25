import { expect, test, type Page } from '@playwright/test';
import { boot, collectErrors, finger } from './helpers';
import { act, afterPanel, checkPanel, expectHostsOnHallFloor, flag, hit, k1, play, solveDoppelblick, solveReihe, use, waitReady } from './k1helpers';
import { helpfulMove, type DeskState } from '../../src/game/puzzles/sperrgut';
import { cellIndex, trueLayout } from '../../src/game/puzzles/doppelblick';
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

  test('a grip put on and taken off again leaves nothing behind', async ({ page }) => {
    test.setTimeout(120_000);
    const errors = collectErrors(page);
    await seed(page, 'magazin', { 'k1.mag.seen': true, 'k1.shoe': true }, { doppel: { handles: [], rehearsed: true, pulls: 0, solved: false } });
    await use(page, 'eyepiece', undefined, { touch: true, panel: true });
    const board = () => page.locator('#k1-doppelblick canvas').first().evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const before = await board();
    const crossing = `c${cellIndex(trueLayout()[0])}`;
    await tapHit(page, crossing);
    expect((await k1(page)).doppel.handles).toHaveLength(1);
    expect(await board()).not.toBe(before);
    // Phones keep "hovering" over the last spot they were tapped on: no beam may stay lit there.
    await tapHit(page, crossing);
    expect((await k1(page)).doppel.handles).toHaveLength(0);
    await expect.poll(board).toBe(before);
    expect(errors).toEqual([]);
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

  test('behind the shelf: a finger on the welded rail means the rail, and the shelf itself leads to it', async ({ page }) => {
    test.setTimeout(180_000);
    const errors = collectErrors(page);
    for (const id of ['guide', 'rack']) {
      await seed(page, 'ruecksteg');
      await expect(page.locator('.hud-goal')).toContainText('Regal von hinten');
      const at = await page.evaluate((i) => window.__ka3.scene.room.props.find((p: { id: string }) => p.id === i).interact.hotspot as { x: number; y: number; z: number }, id);
      const q = await finger(page, at);
      expect(q.id).toBe(id);
      await page.touchscreen.tap(q.x, q.y);
      const said = await play(page, { touch: true, choose: ['mark'], until: () => flag(page, 'k1.chalk') });
      await waitReady(page);
      expect(await flag(page, 'k1.chalk'), said.join(' ')).toBe(true);
    }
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
