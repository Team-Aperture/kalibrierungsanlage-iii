import { expect, type Page } from '@playwright/test';
import { info } from './helpers';
import { afterPanel, flag, go, play, use } from './k1helpers';
import { solveGruft, solveKontrast, solveMikro, solvePasswort, solveSpring, solveVerben, solveZuzweit, type BoardId } from './k3helpers';

/** Everything the game says in one run. */
export type Said = string[];
export const LONG = { timeout: 240_000 };

/** The corridor, the knock, and the way into the archive. */
export async function arrive(page: Page, said: Said, how: 'drei' | 'muster' | 'hatzz'): Promise<void> {
  said.push(...(await play(page, LONG)));
  expect((await info(page)).room).toBe('fluegelc');
  expect(await flag(page, 'k3.intro')).toBe(true);
  said.push(...(await use(page, 'tuer', undefined, { choose: [how], ...LONG })));
  expect(await flag(page, 'k3.tuer')).toBe(true);
  said.push(...(await go(page, 'archiv', 'archiv', { choose: ['tuch'], ...LONG })));
  expect(await flag(page, 'k3.da')).toBe(true);
}

/** One of the five games: into the room, the scene, the board, the scene after it, and back. */
export async function game(page: Page, said: Said, o: { room: string; id: BoardId; solve: (p: Page) => Promise<void>; flag: string; back?: boolean }): Promise<void> {
  said.push(...(await go(page, o.room, o.room, LONG)));
  said.push(...(await use(page, 'spiel', undefined, { panel: true })));
  await expect(page.locator(`#k1-${o.id}`)).toBeVisible();
  await o.solve(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, o.flag)).toBe(true);
  expect((await info(page)).inventory).toContain('marken');
  if (o.back ?? true) said.push(...(await go(page, 'archiv', 'archiv', LONG)));
}
export const TASCHE = { room: 'tasche', id: 'kontrast', solve: solveKontrast, flag: 'k3.m1' } as const;
export const GRUFT = { room: 'gruft', id: 'gruft', solve: solveGruft, flag: 'k3.m2' } as const;
export const HALLE = { room: 'spielhalle', id: 'spring', solve: solveSpring, flag: 'k3.m3' } as const;
export const KULISSE = { room: 'kulisse', id: 'verben', solve: solveVerben, flag: 'k3.m4' } as const;
export const MIKRO = { room: 'mikro', id: 'mikro', solve: solveMikro, flag: 'k3.m5' } as const;

/** The cloth, the password, both sittings, the evening and the answer. */
export async function evening(page: Page, said: Said, o: { half: string; send: string }): Promise<void> {
  said.push(...(await use(page, 'zuzweit', undefined, LONG)));
  expect(await flag(page, 'k3.tuch')).toBe(true);
  expect((await info(page)).inventory).toEqual([]);
  said.push(...(await use(page, 'zuzweit', undefined, { panel: true })));
  await solvePasswort(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k3.platz')).toBe(true);
  said.push(...(await use(page, 'zuzweit', undefined, { panel: true })));
  await solveZuzweit(page);
  await expect(page.locator('.puzzle.k1')).toHaveCount(0);
  said.push(...(await play(page, { choose: [o.half], panel: true, ...LONG })));
  expect(await flag(page, 'k3.mitte')).toBe(true);
  await solveZuzweit(page);
  said.push(...(await afterPanel(page, LONG)));
  expect(await flag(page, 'k3.abend')).toBe(true);
  expect(await flag(page, 'k3.danach')).toBe(true);
  said.push(...(await use(page, 'fernseher', undefined, { choose: [o.send], until: async () => (await page.locator('#ending').count()) > 0, ...LONG })));
  await expect(page.locator('#ending')).toContainText('KAPITEL 3 ABGESCHLOSSEN');
}
