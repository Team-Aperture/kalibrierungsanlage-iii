// Screenshots of the branding milestone from a running preview server (npm run preview):
// boot splash, title screen (desktop + phone), in-world uses (zoomed crops).
// usage: node scripts/brand-shots.mjs [outDir]
import { devices } from '@playwright/test';
import { launch } from './start.mjs';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';

const BASE = process.env.URL || 'http://localhost:4173/kalibrierungsanlage-iii/?e2e=1';
const OUT = process.argv[2] || 'docs/images';
mkdirSync(OUT, { recursive: true });
const browser = await launch();
const SETTINGS = { v: 1, crt: 0.6, flicker: true, reducedMotion: false, volume: 0.7, muted: true, joystick: false, textSpeed: 55, lite: false, perfChecked: true };

async function open(ctxOpts, waitMenu = true) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  await page.addInitScript((s) => localStorage.setItem('ka3.settings.v1', JSON.stringify(s)), SETTINGS);
  await page.goto(BASE);
  if (waitMenu) await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90000 });
  return page;
}

/** Crops a region (CSS px) of a screenshot and enlarges it with nearest-neighbour. */
function crop(src, dst, x, y, w, h, scale) {
  execFileSync('python3', ['-I', '-c', `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).crop((int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[3]) + int(sys.argv[5]), int(sys.argv[4]) + int(sys.argv[6])))
s = float(sys.argv[7])
im.resize((int(im.width * s), int(im.height * s)), Image.NEAREST).save(sys.argv[2])
`, src, dst, String(Math.round(x)), String(Math.round(y)), String(Math.round(w)), String(Math.round(h)), String(scale)]);
}

const state = (room, x, y, facing, extra = {}) => `(() => {
  const a = window.__ka3;
  const d = JSON.parse(JSON.stringify(a.state.data));
  d.flags = { 'intro.done': true, 'k0.laufzettel': true, 'k0.regal': true, 'fuse.taken': true, 'fuse.inserted': true, 'schleuse.seen': true, 'k0.linse': true, ...${JSON.stringify(extra)} };
  d.inventory = [];
  d.k0.regal.solved = d.k0.kaffee.solved = true;
  d.doors.schleuse01 = 'OPEN';
  d.room = '${room}';
  d.player = { x: ${x}, y: ${y}, facing: '${facing}' };
  a.ui.closeAll();
  a.state.reset(d);
  a.enterPlay({ roomId: '${room}', arrival: 'saved' });
})()`;

/** The title screen at rest: everything has come up, the status is not mid-blink, no button is marked. */
async function titleShot(page, file) {
  await page.waitForTimeout(3600);
  await page.addStyleTag({ content: '.sys-status { animation: none !important; }' });
  await page.evaluate(() => document.activeElement?.blur());
  await page.screenshot({ path: `${OUT}/${file}` });
}

// 1. Boot splash (first visit in a session) and the title screen.
{
  const page = await open({ viewport: { width: 1280, height: 720 } }, false);
  await page.waitForFunction(() => document.querySelectorAll('#loader .boot-line.visible').length >= 7, null, { timeout: 90000 });
  await page.screenshot({ path: `${OUT}/boot.png` });
  await page.waitForFunction(() => window.__ka3?.mode === 'menu', null, { timeout: 90000 });
  await titleShot(page, 'title.png');
  await page.context().close();
}
// 2. Title screen on a phone (portrait).
{
  const page = await open({ ...devices['Pixel 7'] });
  await titleShot(page, 'title-phone.png');
  await page.context().close();
}
// 3. In-world: the wall screen in the first room showing the emblem (powered room).
{
  const page = await open({ viewport: { width: 1280, height: 720 } });
  await page.evaluate(state('wartungszelle', 70, 40, 'N'));
  await page.waitForFunction(() => window.__ka3.scene && !window.__ka3.scene.attract, null, { timeout: 20000 });
  // Wait for the emblem phase of its cycle (9 s, emblem from 5.6 s), plus its boot.
  await page.waitForFunction(() => {
    const t = window.__ka3.scene.time.now % 9000;
    return t > 6500 && t < 8000;
  }, null, { timeout: 20000, polling: 50 });
  await page.screenshot({ path: `${OUT}/_screen.png` });
  // Centre of the screen's face (see TERMINAL_SCREEN).
  const p = await page.evaluate(() => window.__ka3.debugScreenPoint(41.5, 13, 29.5));
  crop(`${OUT}/_screen.png`, `${OUT}/inworld-screen.png`, p.x - 120, p.y - 68, 240, 135, 4);
  rmSync(`${OUT}/_screen.png`);
  await page.keyboard.press('Escape').catch(() => {});
  await page.context().close();
}
// 4. In-world: the painted emblem on the hall wall.
{
  const page = await open({ viewport: { width: 1280, height: 720 } });
  await page.evaluate(state('schleuse', 22, 22, 'W', { 'schleuse.seen': true }));
  await page.waitForFunction(() => window.__ka3.scene && !window.__ka3.scene.attract, null, { timeout: 20000 });
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `${OUT}/inworld-hall.png` });
  const p = await page.evaluate(() => window.__ka3.debugHotspot('wandbild'));
  crop(`${OUT}/inworld-hall.png`, `${OUT}/inworld-hall-zoom.png`, p.x - 150, p.y - 30, 300, 220, 2);
  await page.context().close();
}
await browser.close();
console.log('done');
