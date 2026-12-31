import { expect, type Page } from '@playwright/test';
import { clickWorld, info } from './helpers';
import { afterPanel, flag, go, play, use } from './k1helpers';
import { k4, solveKreuz, solveLeine, solveBremsweg, solveStandpunkt, solveStichprobe, solveVersteck, solveZollstock, solveZwei } from './k4helpers';
import { LONG, type Said } from './k3route';

export { LONG, type Said };
const BOARD = { ...LONG, panel: true };

/** Noon: everybody hides, everybody is found, and somebody has been standing at the back all the time. */
export async function hiding(page: Page, said: Said, more: () => Promise<void> = async () => undefined): Promise<void> {
  said.push(...(await play(page, LONG)));
  expect((await info(page)).room).toBe('foyer');
  expect(await flag(page, 'k4.intro')).toBe(true);
  await more();
  said.push(...(await use(page, 'blende.0', undefined, BOARD)));
  await solveVersteck(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k4.hinten')).toBe(true);
  said.push(...(await go(page, 'rueckgang', 'rueckgang', LONG)));
  expect(await flag(page, 'k4.treffen')).toBe(true);
  expect((await info(page)).inventory).toEqual(['spiegel', 'foto', 'plan']);
}

/** The signs that went wrong, and one that is painted while everybody watches. */
export async function signs(page: Page, said: Said): Promise<void> {
  said.push(...(await go(page, 'schilder', 'schilder', BOARD)));
  await solveStichprobe(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k4.schild')).toBe(true);
}

/** Four yellow handles for a ruler that has to fit into its case. */
export async function handles(page: Page, said: Said): Promise<void> {
  said.push(...(await use(page, 'tisch', undefined, BOARD)));
  await solveZollstock(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k4.griffe')).toBe(true);
}

/** The sector from KA-II, and the place where the camera stood. */
export async function sector(page: Page, said: Said): Promise<void> {
  said.push(...(await go(page, 'sektor', 'sektor', BOARD)));
  await solveStandpunkt(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k4.leiter')).toBe(true);
}

/** Sixteen boards that have to be right from both sides. */
export async function wall(page: Page, said: Said): Promise<void> {
  said.push(...(await go(page, 'buehne', 'buehne', BOARD)));
  await solveZwei(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k4.wand')).toBe(true);
}

/** The shadow, the rehearsal, the cross, and the picture; `walk`: onto the cross by a click on the floor. */
export async function evening(page: Page, said: Said, o: { lamp: string; plan: string; walk?: boolean; between?: () => Promise<void> }): Promise<void> {
  expect(await flag(page, 'k4.alle')).toBe(true);
  said.push(...(await use(page, o.lamp, 'use', BOARD)));
  await solveBremsweg(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k4.probe')).toBe(true);
  await o.between?.();
  said.push(...(await use(page, o.plan, 'use', BOARD)));
  await solveKreuz(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k4.kreuz')).toBe(true);
  if (o.walk) {
    const at = await page.evaluate(() => {
      const { x0, y0, x1, y1 } = window.__ka3.scene.room.zones.find((z: { id: string }) => z.id === 'kreuz').rect;
      return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
    });
    await clickWorld(page, at.x, at.y);
    said.push(...(await play(page, { ...LONG, until: () => flag(page, 'k4.foto') })), ...(await play(page, LONG)));
  } else said.push(...(await use(page, 'kreuz', undefined, LONG)));
  expect(await flag(page, 'k4.foto')).toBe(true);
}

/** Red light: seven prints on one line, and the line has no beginning. */
export async function darkroom(page: Page, said: Said): Promise<void> {
  said.push(...(await go(page, 'rueckgang', 'rueckgang', LONG)));
  said.push(...(await go(page, 'dunkelkammer', 'dunkelkammer', BOARD)));
  expect(await flag(page, 'k4.dunkel')).toBe(true);
  await solveLeine(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k4.ring')).toBe(true);
}

/** The verdict, field nine, the farewell, and midnight. */
export async function verdict(page: Page, said: Said, answer: 'spieler3' | 'naechste' | 'uns'): Promise<void> {
  said.push(...(await go(page, 'rueckgang', 'rueckgang', LONG)));
  said.push(...(await go(page, 'foyer', 'foyer', { ...LONG, choose: [answer], until: async () => (await page.locator('#ending').count()) > 0 })));
  expect((await k4(page)).fuerWen).toBe(answer);
  for (const f of ['k4.urteil', 'k4.schluss']) expect(await flag(page, f)).toBe(true);
  // The old photo and the mirror stay with the player.
  expect((await info(page)).inventory).toEqual(['spiegel', 'foto', 'plan']);
  await expect(page.locator('#ending')).toContainText('KAPITEL 4 ABGESCHLOSSEN');
}
