// Captures the Kapitel 2 pictures (and one of the opening film) for README and docs
// from a running preview server: npm run build && npm run preview, then node scripts/docs-shots-k2.mjs
import { mkdirSync } from 'node:fs';
import { chromium, devices } from '@playwright/test';

const BASE = process.env.URL || 'http://localhost:4173/kalibrierungsanlage-iii/?e2e=1';
const OUT = process.env.OUT || 'docs/images/k2';
const ONLY = process.argv.slice(2);
mkdirSync(OUT, { recursive: true });

const flags = (...ids) => Object.fromEntries(ids.map((id) => [id, true]));
const AWAKE = flags('k2.intro', 'k2.h1wach', 'k2.hatzzwach', 'k2.hebel', 'k2.lever');
const HALL = { ...AWAKE, ...flags('k2.vl', 'k2.siegel', 'k2.fb', 'k2.linsen', 'k2.lh') };
const DOOR = { ...HALL, ...flags('k2.leuchter', 'k2.linsen.drin', 'k2.tuer') };
const TOP = { ...DOOR, ...flags('k2.remi', 'k2.alle', 'k2.da', 'k2.dose.auf', 'k2.dose', 'k2.morgen', 'k2.schluss') };
const solved = (round) => ({ solved: true, round });
const BOARDS = { platte: solved(2), hebel: 'ja' };
const BOTH = { ...BOARDS, gleich: solved(2), fach: solved(1) };
const LIT = { ...BOTH, leuchter: solved(1) };
const ALL = { ...LIT, schloss: solved(2), buehne: { ...solved(2), trips: [] }, log: { entry: 1, trade: 'schraube' } };

const WIDE = { viewport: { width: 1280, height: 720 } };
const PHONE = devices['Pixel 7'];

/** name → where to look and what to do there before the picture is taken. */
const SHOTS = {
  werkstatt: { ctx: WIDE, room: ['werkstatt', { arrival: 'start', flags: AWAKE, k2: BOARDS }] },
  umlauf: { ctx: WIDE, film: ['fahrt-unten', 6] },
  gleichschritt: { ctx: WIDE, room: ['vorablauf', { arrival: 'saved', flags: { ...AWAKE, 'k2.vl': true }, k2: { ...BOARDS, gleich: { solved: false, round: 1 } } }], use: 'desk' },
  fundbuero: { ctx: WIDE, room: ['fundbuero', { arrival: 'fromLift', flags: { ...AWAKE, ...flags('k2.vl', 'k2.siegel', 'k2.fb') }, k2: { ...BOARDS, gleich: solved(2) } }] },
  leuchter: { ctx: WIDE, room: ['lichthof', { arrival: 'saved', flags: HALL, k2: { ...BOTH, leuchter: { solved: false, round: 1, hang: [4, 0, -1, 2, 5, -1, 1] } } }], use: 'chandelier' },
  lichthof: { ctx: WIDE, room: ['lichthof', { arrival: 'saved', flags: HALL, k2: BOTH }] },
  dach: { ctx: WIDE, room: ['dach', { arrival: 'saved', flags: TOP, k2: ALL }] },
  'phone-stifte': { ctx: PHONE, room: ['lichthof', { arrival: 'saved', flags: { ...HALL, ...flags('k2.leuchter', 'k2.linsen.drin') }, k2: { ...LIT, schloss: { solved: false, round: 1, pins: [4, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0] } } }], use: 'leaf' },
  'film-teich': { ctx: WIDE, film: ['teich', 1], file: '../film-teich.png' },
};

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
for (const [name, shot] of Object.entries(SHOTS)) {
  if (ONLY.length && !ONLY.includes(name)) continue;
  const context = await browser.newContext(shot.ctx);
  const page = await context.newPage();
  // Keep the full CRT look for documentation screenshots.
  await page.addInitScript(() => localStorage.setItem('ka3.settings.v1', JSON.stringify({ v: 1, crt: 0.6, flicker: true, reducedMotion: false, volume: 0.7, muted: true, joystick: false, textSpeed: 55, lite: false, perfChecked: true })));
  await page.goto(BASE);
  await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90_000 });
  if (shot.film) {
    await page.evaluate(([id, beat]) => window.__ka3.debugFilm(id, beat), shot.film);
    await page.waitForTimeout(3500);
  } else {
    await page.evaluate(([room, o]) => window.__ka3.debugK2(room, o), shot.room);
    await page.waitForFunction(() => window.__ka3.mode === 'play' && !window.__ka3.transitioning && window.__ka3.scene?.ready && !window.__ka3.scene.inputLocked, null, { timeout: 60_000 });
    await page.waitForTimeout(2500);
    if (shot.use) {
      await page.evaluate((id) => void window.__ka3.scene.interact(id), shot.use);
      // Whatever is said on the way to the board is skipped.
      for (let i = 0; i < 80 && !(await page.locator('.puzzle.k1').count()); i++) {
        if (await page.evaluate(() => window.__ka3.ui.dialogue.open)) await page.keyboard.press('Enter');
        await page.waitForTimeout(150);
      }
      await page.waitForTimeout(1200);
    }
  }
  await page.evaluate(() => document.querySelector('.hint-line')?.classList.remove('show'));
  await page.screenshot({ path: `${OUT}/${shot.file ?? `${name}.png`}` });
  console.log(name);
  await context.close();
}
await browser.close();
