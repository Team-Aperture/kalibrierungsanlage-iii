// Captures the pictures of Kapitel 0 for README and docs/KAPITEL0.md
// from a running preview server: npm run build && npm run preview, then node scripts/docs-shots.mjs [name …]
import { mkdirSync } from 'node:fs';
import { devices } from '@playwright/test';
import { launch, newGame } from './start.mjs';

const BASE = process.env.URL || 'http://localhost:4173/kalibrierungsanlage-iii/?e2e=1';
const OUT = process.env.OUT || 'docs/images';
const ONLY = process.argv.slice(2);
mkdirSync(`${OUT}/k0`, { recursive: true });

const flags = (...ids) => Object.fromEntries(ids.map((id) => [id, true]));
const done = { solved: true };
const START = flags('intro.done', 'k0.laufzettel', 'k0.regal');
const POWER = { ...START, ...flags('fuse.taken', 'fuse.inserted') };
const OUT_THERE = { ...POWER, ...flags('schleuse.seen', 'k0.linse', 'k0.raum') };
const SHAFT = { ...OUT_THERE, ...flags('k0.wand', 'k0.kiste', 'k0.spind', 'locker.open', 'crank.taken', 'crank.in') };
const lit = { regal: done, kaffee: done };

const WIDE = { viewport: { width: 1280, height: 720 } };
const PHONE = devices['Pixel 7'];

/** name → where to look and what to do there before the picture is taken. */
const SHOTS = {
  'wartungszelle-dark': { ctx: WIDE, start: true, keys: ['KeyW', 500] },
  'wartungszelle-lit': { ctx: WIDE, room: ['wartungszelle', { arrival: 'saved', flags: POWER, k0: lit }], walk: [36, 96] },
  schleuse: { ctx: WIDE, room: ['schleuse', { arrival: 'saved', flags: OUT_THERE, k0: lit }], walk: [150, 22] },
  'k0/pausenraum': { ctx: WIDE, room: ['pausenraum', { arrival: 'start', flags: OUT_THERE, k0: lit }], walk: [40, 62] },
  'k0/regal': { ctx: WIDE, room: ['wartungszelle', { arrival: 'saved', flags: START, k0: { regal: { round: 1 } } }], use: 'shelf' },
  'k0/knick': { ctx: WIDE, room: ['pausenraum', { arrival: 'start', flags: { ...OUT_THERE, 'k0.wand': true }, k0: { ...lit, knick: { round: 1 } } }], use: 'wand' },
  'k0/kiste': { ctx: WIDE, room: ['pausenraum', { arrival: 'start', flags: { ...OUT_THERE, ...flags('k0.wand', 'k0.kiste') }, k0: { ...lit, knick: done, kiste: { round: 1, acts: ['ausweis'] } } }], use: 'kiste' },
  'k0/welle': { ctx: WIDE, room: ['schleuse', { arrival: 'fromZelle', flags: SHAFT, k0: { ...lit, knick: done, kiste: done, welle: { round: 1 } } }], use: 'gateBox' },
  'k0/stempel': { ctx: WIDE, room: ['schleuse', { arrival: 'fromPausenraum', flags: { ...OUT_THERE, ...flags('k0.wand', 'k0.kiste', 'k0.spind') }, k0: { ...lit, knick: done, kiste: done } }], item: 'spindschluessel', use: 'locker', stamp: true },
  'k0/phone-kaffee': { ctx: PHONE, room: ['wartungszelle', { arrival: 'saved', flags: POWER, k0: { regal: done, kaffee: { round: 1, on: [4, 2] } } }], use: 'panel' },
  'k0/kamera9': { ctx: WIDE, film: ['k9-juni', 2] },
  'film-teich': { ctx: WIDE, film: ['teich', 1] },
  'phone-portrait': { ctx: PHONE, start: true, use: 'terminal', talk: 2 },
};

const browser = await launch();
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
    if (shot.start) await newGame(page);
    else {
      await page.evaluate(([room, o]) => window.__ka3.debugK0(room, o), shot.room);
      await page.waitForFunction(() => window.__ka3.mode === 'play' && !window.__ka3.transitioning && window.__ka3.scene?.ready && !window.__ka3.scene.inputLocked, null, { timeout: 60_000 });
    }
    if (shot.keys) {
      await page.keyboard.down(shot.keys[0]);
      await page.waitForTimeout(shot.keys[1]);
      await page.keyboard.up(shot.keys[0]);
    }
    if (shot.item) await page.evaluate((id) => window.__ka3.state.give(id), shot.item);
    if (shot.walk) await page.evaluate(([x, y]) => window.__ka3.scene.walkTo(x, y), shot.walk);
    await page.waitForTimeout(2500);
    if (shot.use) {
      await page.evaluate((id) => void window.__ka3.scene.interact(id), shot.use);
      if (shot.talk) {
        await page.waitForFunction(() => window.__ka3.ui.dialogue.open, null, { timeout: 20_000 });
        for (let i = 0; i < shot.talk * 2; i++) {
          await page.waitForTimeout(400);
          await page.keyboard.press('Enter');
        }
        await page.waitForTimeout(2500);
      } else if (shot.stamp) {
        // Whatever is said or handed over before the arm comes out is skipped.
        for (let i = 0; i < 200 && !(await page.locator('.stempel-bild').count()); i++) {
          if (await page.locator('.terminal-view').count()) await page.keyboard.press('Escape');
          else if (await page.evaluate(() => window.__ka3.ui.dialogue.open)) await page.keyboard.press('Enter');
          await page.waitForTimeout(200);
        }
        await page.waitForTimeout(2600);
      } else {
        // Whatever is said on the way to the board is skipped.
        for (let i = 0; i < 80 && !(await page.locator('.puzzle.k1').count()); i++) {
          if (await page.evaluate(() => window.__ka3.ui.dialogue.open)) await page.keyboard.press('Enter');
          await page.waitForTimeout(150);
        }
        await page.waitForTimeout(1200);
      }
    }
  }
  await page.evaluate(() => document.querySelector('.hint-line')?.classList.remove('show'));
  await page.screenshot({ path: `${OUT}/${name}.png` });
  console.log(name);
  await context.close();
}
await browser.close();
