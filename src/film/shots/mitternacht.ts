/**
 * The end of a long day: two moons, a house in which one light after the other goes out, a small
 * television that waits for midnight, and a chamber that is ready for somebody who is not there.
 */

import { nurKopf } from '../../art/actors/pruefer';
import { cv, kopf } from '../../art/fotos/hilfe';
import * as K from '../../art/fotos/kammer';
import { C, RAMP } from '../../art/palette';
import { drawActor } from '../cast';
import type { Draw, Size } from '../film';
import { bayer, fbm, hash2, layer, quantize } from '../raster';
import { clamp01, fill, fir, grass, hills, lerp, moon, sky, wall, type G } from '../scenery';

const WARM = [C.BR2, C.BR4, C.OCHRE, C.AMBER, C.PEACH, C.WHITE];

// ---------------------------------------------------------------- 1 · the house, from outside

interface Fenster { x: number; y: number }
const FW = 20;
const FH = 24;

function plan(s: Size) {
  const { W, H, portrait } = s;
  const gy = portrait ? Math.round(H * 0.77) : s.safe - 13;
  const x0 = Math.round(W * (portrait ? 0.2 : 0.27));
  const x1 = Math.round(W * (portrait ? 0.7 : 0.72));
  const reihen = portrait ? 3 : gy > 160 ? 2 : 1;
  const top = gy - 54 - reihen * 40;
  const spalten = Math.max(3, Math.floor((x1 - x0 - 14) / 36));
  const abstand = Math.floor((x1 - x0 - 10) / spalten);
  const fenster: Fenster[] = [];
  for (let r = 0; r < reihen; r++) for (let i = 0; i < spalten; i++) fenster.push({ x: x0 + 12 + i * abstand, y: top + 13 + r * 40 });
  // Kammer 04 is in the top right corner. It gets a small plate, so that people can find it.
  const vier = spalten - 1;
  const door = { x: x0 + Math.round((x1 - x0) * 0.36), y: gy - 44, w: 46, h: 44 };
  const cw = Math.min(60, Math.round((W - x1) * 0.68)) & ~1;
  const c = { x: x1 + Math.round((W - x1 - cw) * 0.5), y: gy - 42, w: cw, h: 32 };
  return { gy, x0, x1, top, fenster, vier, door, c, ctop: gy - 60 };
}

export function zweiMonde(s: Size): Draw {
  const { W, H, portrait } = s;
  const p0 = plan(s);
  const { gy, x0, x1, top, fenster, vier, door, c, ctop } = p0;
  const back = layer(W, H, (p) => {
    sky(p, gy, 461, { stars: 0.009, cloud: 0.24, low: 0.42 });
    hills(p, gy - 34, 40, 0.012, 462, 0.22, { rim: 0.12 });
    const t = hills(p, gy - 14, 22, 0.018, 463, 0.13, { rim: 0.08 });
    for (let i = 0; i < 22; i++) {
      const x = hash2(i, 1, 464) * W;
      fir(p, x, t(x) + 5, 18 + hash2(i, 2, 464) * 26, hash2(i, 3, 464) > 0.5 ? C.VOID : C.S1, i);
    }
    moon(p, Math.round(W * (portrait ? 0.84 : 0.9)), Math.round(H * (portrait ? 0.1 : 0.2)), 10);
  });
  const haus = layer(W, H, (p) => {
    // The closed wing on the right, which is not closed any more.
    wall(p, x1, ctop, W - x1, gy - ctop, 0.2, 465, { pw: 38, ph: 24, ramp: RAMP.steel });
    p.rect(x1, ctop - 4, W - x1, 5, C.S3).rect(x1, ctop - 4, W - x1, 1, C.S6);
    p.block(c.x - 3, c.y - 3, c.w + 6, c.h + 6, C.S4, C.S6, C.S1).rect(c.x, c.y, c.w, c.h, C.VOID);
    p.rect(c.x + c.w / 2 - 5, ctop + 3, 11, 9, C.S1).text('C', c.x + c.w / 2 - 1, ctop + 5, C.S8);
    // The front, white even at night. Two coats.
    wall(p, x0, top, x1 - x0, gy - top, 0.5, 466, { pw: 60, ph: 34, ramp: [C.S3, C.S4, C.S5, C.S6, C.S7, C.S8] });
    p.rect(x0 - 4, top - 5, x1 - x0 + 8, 6, C.S3).rect(x0 - 4, top - 5, x1 - x0 + 8, 1, C.S7);
    fenster.forEach((f, i) => {
      p.block(f.x - 2, f.y - 2, FW + 4, FH + 4, C.S4, C.S7, C.S2).grad(f.x, f.y, FW, FH, [C.S1, C.S2, C.S2, C.S3], 1, 0).rect(f.x + FW / 2, f.y, 1, FH, C.S4);
      p.rect(f.x - 2, f.y + FH + 2, FW + 4, 3, C.BR1).rect(f.x - 2, f.y + FH + 2, FW + 4, 1, C.BR2);
      if (i === vier) p.rect(f.x + 4, f.y - 11, 12, 8, C.S2).text('04', f.x + 6, f.y - 9, C.S10);
    });
    // The glass door, with the garland that has been up since this morning.
    p.rect(door.x - 6, door.y - 9, door.w + 12, door.h + 9, C.S2).rect(door.x - 6, door.y - 9, door.w + 12, 1, C.S6).text('KA III', door.x + 13, door.y - 7, C.OCHRE);
    p.grad(door.x, door.y, door.w, door.h, [C.S1, C.S2, C.S3], 1, 0).rect(door.x + door.w / 2 - 1, door.y, 2, door.h, C.S5);
    for (let k = 0; k < 12; k++) p.rect(door.x + k * 4, door.y + 2 + Math.round(Math.sin((k / 11) * Math.PI) * 5), 2, 3, [C.RED_D, C.OCHRE, C.G1, C.S8][k % 4]);
  });
  const boden = layer(W, H, (p) => {
    p.each(0, gy, W, H - gy, (x, y) => {
      const v = (y - gy) / (H - gy);
      if (hash2(x, y, 467) < 0.03 * (1 - v)) return C.S8;
      return quantize(0.4 - v * 0.34 + (fbm(x * 0.05, y * 0.16, 468, 3) - 0.5) * 0.5, [C.S1, C.G0, C.G0, C.S3, C.G1, C.S5], x, y);
    });
    // The carpet. Red is almost black at this time of day.
    for (let y = gy; y < H; y++) {
      const k = (y - gy) / 60;
      p.rect(door.x + 6 - k * 16, y, 34 + k * 32, 1, y % 3 ? C.RED_D : C.BR0);
    }
    grass(p, 0, W, () => gy + 1, C.G0, 469, 4, 0.4);
  });
  const hy = gy - 6;
  const hr = portrait ? Math.round(W * 0.34) : x0 - 14;
  const hecke = layer(W, H, (p) => {
    p.each(0, hy - 40, hr, 52, (x, y) => {
      const u = (hr - x) / 12;
      const v = (y - hy + 40) / 8 + fbm(x * 0.12, 2, 470, 2) * 1.5 - 0.75;
      if (Math.min(u, v) < 0.3 + (hash2(x, y, 470) - 0.5) * 0.4 || y > hy + 9 - (x > hr - 8 ? 3 : 0)) return undefined;
      const q = fbm(x * 0.17, y * 0.17, 471, 3) + (y < hy - 34 ? 0.1 : 0);
      return q > 0.62 ? C.G1 : q > 0.5 ? C.G0 : q > 0.38 ? C.S1 : C.VOID;
    });
  });
  // One lit window, with everything it does to the wall and the grass around it.
  const schein = layer(FW + 28, FH + 26, (p) => {
    p.glow(14 + FW / 2, 13 + FH / 2, FW * 1.05, FH * 0.95, [C.S5, C.S6, C.S8, C.BR4], 0.5);
    p.each(14, 13, FW, FH, (x, y) => quantize(0.98 - Math.hypot((x - 14 - FW / 2) / FW, (y - 13 - 6) / FH) * 0.62, WARM, x, y)).rect(14 + FW / 2, 13, 1, FH, C.BR3);
  });
  const tuer = layer(door.w, door.h, (p) => p.each(0, 0, door.w, door.h, (x, y) => quantize(0.95 - Math.abs(x - door.w / 2) * 0.012 - (door.h - y) * 0.004, WARM, x, y)).rect(door.w / 2 - 1, 0, 2, door.h, C.BR3));
  const licht = layer(W, H, (p) => p.each(0, gy, W, H - gy, (x, y) => (Math.abs(x - door.x - door.w / 2) < door.w / 2 + (y - gy) * 0.5 && bayer(x, y) < 0.62 - (y - gy) * 0.014 ? (Math.abs(x - door.x - door.w / 2) < 17 + (y - gy) * 0.28 ? C.RED : C.OCHRE) : undefined)));
  // Which windows are lit when the film begins, and the way R-3MI takes through the house.
  const weg = fenster.map((_, i) => i).filter((i) => i !== vier && (hash2(i, 1, 472) > 0.28 || i < 2));
  // Whatever they are playing, it has a lot of green in it.
  const stube = [[C.G0, C.G1, C.G2, C.MINT], [C.S2, C.S4, C.S7, C.CYAN], [C.G0, C.G1, C.G1, C.G2], [C.G0, C.G1, C.G2, C.MINT], [C.BR0, C.BR2, C.OCHRE, C.AMBER], [C.G0, C.G1, C.G2, C.MINT]].map((ramp) =>
    layer(c.w, c.h, (p) => {
      const x0 = c.w / 2;
      p.each(0, 0, c.w, c.h, (x, y) => quantize(0.86 - Math.hypot((x - x0) / (c.w * 0.62), (y - 11) / 30) * 0.86, ramp, x, y));
      p.rect(x0 - 9, 4, 18, 14, C.VOID).rect(x0 - 8, 5, 16, 12, ramp[3]).rect(x0 - 3, 8, 2, 2, C.WHITE).rect(x0 + 2, 12, 4, 1, C.WHITE);
    }),
  );
  const paar = [0, 1].map((hop) =>
    layer(c.w, c.h, (p) => {
      // N3-CR0W on the left, very straight. Z0TTL-77 on the right, not straight at all.
      const l = Math.round(c.w * 0.25);
      const r = Math.round(c.w * 0.75);
      p.ellipse(l, c.h, 10, 9, C.VOID).ellipse(l, c.h - 14, 5, 5, C.VOID).rect(l + 4, c.h - 15, 4, 2, C.VOID).rect(l + 4, c.h - 13, 2, 1, C.VOID).rect(l - 3, c.h - 20, 2, 2, C.VOID);
      const y = c.h - 11 - hop;
      p.ellipse(r, c.h + 1, 8, 7, C.VOID).ellipse(r, y, 7, 6.4, C.VOID);
      p.line(r + 2, y - 6, r + 4, y - 10, C.VOID).line(r, y - 6, r, y - 11, C.VOID).line(r - 2, y - 6, r - 4, y - 9, C.VOID);
    }),
  );

  const zimmer = (g: G, x: number, y: number, w: number, h: number, draw: () => void): void => {
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    draw();
    g.restore();
  };

  return (g, n) => {
    g.drawImage(back, 0, 0);
    // The other moon. It has pedals.
    const k = n.beat ? 1 : n.still ? 0.42 : clamp01((n.t - 0.4) / 7.4);
    if (k < 1) {
      const mx = lerp(hr - 6, -40, k);
      const my = hy - 50 + (n.still ? 0 : Math.round(Math.sin(n.t * 3.4) * 1.2));
      kopf(g, 'MOND', mx, my, 13.4);
      fill(g, C.S7, mx - 21, my + 9, 6, 1);
      fill(g, C.S9, mx - 25, my + 5, 5, 6);
      fill(g, Math.floor(n.t * 1.3) % 3 === 0 ? C.WHITE : C.MINT, mx - 24, my + 6, 3, 4);
    }
    g.drawImage(haus, 0, 0);
    g.drawImage(boden, 0, 0);
    // From room to room.
    const takt = Math.min(0.95, 6.6 / Math.max(1, weg.length));
    const aus = n.beat === 0 ? -1 : n.beat > 1 || n.still ? weg.length + 1 : (n.bt - 0.5) / takt;
    weg.forEach((f, i) => {
      if (aus >= i + 0.8) return;
      const w = fenster[f];
      g.drawImage(schein, w.x - 14, w.y - 13);
      if (aus > i - 0.35 && aus >= -0.3) zimmer(g, w.x, w.y, FW, FH, () => drawActor(g, 'r3mi', aus > i + 0.45 ? 'press_sw' : 'idle_sw', 0, w.x + 10, w.y + 30, -9));
    });
    if (aus < weg.length) {
      g.drawImage(tuer, door.x, door.y);
      g.drawImage(licht, 0, 0);
    }
    // Kammer 04 stays on.
    g.drawImage(schein, fenster[vier].x - 14, fenster[vier].y - 13);
    // And so does this one: two people, two cushions, one more round.
    const f = n.still ? 0 : Math.floor(n.t * 1.1 + Math.sin(n.t * 0.7) + 9) % stube.length;
    g.drawImage(stube[f], c.x, c.y);
    const hops = n.still ? 0 : Math.max(0, Math.round(Math.sin(n.t * 2.3) * 1.4));
    zimmer(g, c.x, c.y, c.w, c.h, () => g.drawImage(paar[hops], c.x, c.y));
    g.drawImage(hecke, 0, 0);
  };
}

// ---------------------------------------------------------------- 2 · twelve strokes

export function zwoelfSchlaege(s: Size): Draw {
  const { W, H, portrait } = s;
  const gy = portrait ? Math.round(H * 0.66) : s.safe - 24;
  const tx = Math.round(W * (portrait ? 0.5 : 0.43)) - 62;
  const ty = gy - 104;
  const ux = portrait ? Math.round(W * 0.5) : tx + 176;
  const uy = portrait ? Math.max(40, ty - 62) : Math.max(42, gy - 112);
  const raum = layer(W, H, (p) => {
    p.each(0, 0, W, gy - 14, (x, y) => quantize(0.2 + (fbm(x * 0.02, y * 0.02, 481, 3) - 0.5) * 0.14 + Math.max(0, 0.34 - Math.hypot((x - tx - 62) / 190, (y - ty - 40) / 130) * 0.34), [C.VOID, C.S1, C.S2, C.S3, C.S4], x, y));
    p.each(0, gy - 14, W, H - gy + 14, (x, y) => {
      const v = (y - gy + 14) / (H - gy + 14);
      const u = (x - W / 2) / (0.5 + v * 1.1) / 30 + 40;
      if (u % 1 < 0.05) return C.VOID;
      const gl = Math.max(0, 0.6 - Math.hypot((x - tx - 62) / 100, (y - gy + 2) / 34) * 0.6);
      return quantize(0.24 - v * 0.1 + gl + (hash2(Math.floor(u), 3, 482) - 0.5) * 0.08, [C.VOID, C.S1, C.BR0, C.BR1, C.BR2, C.BR3], x, y);
    });
    // The scenery, turned round. Someone has written on each piece what it is, in pencil.
    const kulisse = (x: number, w: number, h: number, name: string) => {
      const y = gy - 10 - h;
      p.rect(x - 1, y - 1, w + 2, h + 2, C.VOID).each(x, y, w, h, (a, b) => quantize(0.34 + (fbm(a * 0.05, b * 0.4, 483, 2) - 0.5) * 0.3 - Math.abs(a - tx - 62) * 0.0011, [C.BR0, C.BR1, C.BR2, C.BR3], a, b));
      for (const dx of [6, w - 9]) p.rect(x + dx, y, 3, h, C.BR0).rect(x + dx, y, 1, h, C.BR3);
      p.rect(x, y + h * 0.3, w, 3, C.BR0).rect(x, y + h * 0.3, w, 1, C.BR3);
      p.text(name, Math.round(x + w / 2 - (name.length * 4 - 1) / 2), Math.round(y + h * 0.52), C.S8);
    };
    kulisse(portrait ? -14 : 14, portrait ? 58 : 50, portrait ? 150 : 128, 'SÄULE');
    if (!portrait) kulisse(-30, 34, 104, '');
    kulisse(portrait ? W - 46 : W - 64, 74, portrait ? 116 : 96, 'LÖWE');
  });
  const uhr = layer(56, 56, (p) => {
    p.ellipse(28, 28, 24, 24, C.VOID).ellipse(28, 28, 23, 23, C.BR2).ellipse(28, 28, 21, 21, C.BR3).ellipse(28, 28, 19, 19, C.S9).ellipse(28, 28, 18, 18, C.S10);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; p.rect(28 + Math.sin(a) * 15.4 - (i % 3 ? 0 : 1), 28 - Math.cos(a) * 15.4 - (i % 3 ? 0 : 1), i % 3 ? 1 : 2, i % 3 ? 1 : 2, C.S3); }
  });
  const geraet = layer(124, 122, (p) => {
    // Rabbit ears, a wooden box, a screen, and the trolley it has been taking its walks on.
    p.line(62, 20, 34, 0, C.S7).line(62, 20, 94, 2, C.S7).rect(32, 0, 3, 3, C.S9).rect(93, 1, 3, 3, C.S9).ellipse(62, 20, 7, 3, C.S5);
    p.rect(7, 20, 110, 74, C.VOID).each(8, 21, 108, 72, (x, y) => quantize(0.5 + (fbm(x * 0.05, y * 0.5, 484, 2) - 0.5) * 0.3 - (y - 21) * 0.003, [C.BR1, C.BR2, C.BR3, C.BR4], x, y)).rect(8, 21, 108, 2, C.OCHRE);
    p.rect(13, 27, 82, 60, C.VOID);
    for (const [i, y] of [34, 48].entries()) p.ellipse(105, y, 5, 5, C.VOID).ellipse(105, y, 4, 4, C.S6).rect(105, y - 3, 1, 4, i ? C.S10 : C.AMBER);
    for (let y = 60; y < 84; y += 4) p.rect(100, y, 11, 2, C.BR0);
    p.rect(16, 94, 92, 4, C.VOID).rect(17, 94, 90, 3, C.S6).rect(17, 94, 90, 1, C.S8);
    for (const x of [22, 98]) p.rect(x, 98, 3, 12, C.S4).ellipse(x + 1, 113, 4.6, 4.6, C.VOID).ellipse(x + 1, 113, 3, 3, C.S6);
  });
  const schirm = (w: string, hell: number) => layer(78, 56, (p) => {
    p.each(0, 0, 78, 56, (x, y) => (Math.min(x, 77 - x) + Math.min(y, 55 - y) < 4 ? C.VOID : quantize(0.9 * hell - Math.hypot((x - 39) / 60, (y - 28) / 44) * 0.34, [C.S3, C.S5, C.S7, C.S9, C.S10, C.WHITE], x, y)));
    if (w) p.text(w, Math.round(39 - (w.length * 12 - 3) / 2), 21, C.S1, 3);
  });
  const an = { MORGEN: schirm('MORGEN', 1), HEUTE: schirm('HEUTE.', 1), dazwischen: schirm('', 0.55) };
  return (g, n) => {
    g.drawImage(raum, 0, 0);
    // The last minute before twelve, and the first one after it.
    const schlag = n.beat === 0 ? 0 : n.beat > 1 || n.still ? 12 : Math.min(12, Math.floor((n.bt - 0.3) / 0.52) + 1);
    const m = n.beat === 0 && !n.still ? -0.14 + 0.1 * clamp01(n.bt / 6) : 0;
    g.drawImage(uhr, ux - 28, uy - 28 - (n.beat === 1 && !n.still && ((n.bt - 0.3) % 0.52) < 0.09 && schlag < 12 ? 1 : 0));
    const zeiger = (a: number, l: number, dick: number) => { for (let i = 0; i <= l; i++) fill(g, C.S1, ux + Math.sin(a) * i - (dick > 1 ? 1 : 0), uy - Math.cos(a) * i, dick, 1); };
    zeiger(m, 13, 1);
    zeiger(m / 12, 8, 2);
    fill(g, C.RED, ux - 1, uy - 1, 2, 2);
    g.drawImage(geraet, tx, ty);
    const kippt = n.beat === 2 && !n.still && n.bt > 0.5 && n.bt < 0.95;
    const heute = n.beat > 2 || (n.beat === 2 && (n.still || n.bt >= 0.95));
    g.drawImage(kippt ? an.dazwischen : heute ? an.HEUTE : an.MORGEN, tx + 15, ty + 29);
  };
}

// ---------------------------------------------------------------- 3 · somebody who is not there yet

const PFEIL = ['1', '11', '121', '1221', '12221', '122221', '1222221', '12222221', '122222221', '12222211111', '1221221', '121 1221', '11  1221', '1    1221', '     1221', '      11'];

export function niemandDa(s: Size): Draw {
  const { W, H, portrait } = s;
  const PW = 192;
  const PH = 128;
  const px0 = Math.round((W - PW) / 2);
  const py0 = portrait ? Math.round(H * 0.24) : Math.max(8, Math.round((s.safe - PH) * 0.3));
  const by = py0 + PH + 9;
  const saal = layer(W, H, (p) => {
    p.each(0, 0, W, by, (x, y) => quantize(0.14 + Math.max(0, 0.4 - Math.hypot((x - W / 2) / (W * 0.52), (y - py0 - 64) / 110) * 0.4) + (fbm(x * 0.02, y * 0.02, 491, 3) - 0.5) * 0.1, [C.VOID, C.VOID, C.S1, C.S2, C.S3], x, y));
    // A curtain on both sides, held back with a cord.
    for (const d of [-1, 1]) {
      const cx = d < 0 ? 0 : W;
      const cw = Math.max(18, px0 - 26);
      p.each(d < 0 ? 0 : W - cw, 0, cw, by + 4, (x, y) => {
        const u = Math.abs(x - cx);
        if (u > cw - Math.max(0, Math.sin((y / by) * Math.PI)) * cw * 0.34) return undefined;
        return quantize(0.42 + Math.sin(u * 0.62 + y * 0.012) * 0.28 - (1 - u / cw) * 0.2, [C.VOID, C.BR0, C.RED_D, C.RED_D, C.RED], x, y);
      });
    }
    p.each(0, by, W, H - by, (x, y) => {
      const v = (y - by) / (H - by);
      const u = (x - W / 2) / (0.42 + v * 1.1) / 26 + 40;
      if (u % 1 < 0.05) return C.VOID;
      const gl = Math.max(0, 0.72 - Math.hypot((x - W / 2) / (110 + v * 60), (y - by - 8) / 48) * 0.72);
      return quantize(0.12 + gl - v * 0.06 + (hash2(Math.floor(u), 5, 492) - 0.5) * 0.07, [C.VOID, C.BR0, C.BR1, C.BR2, C.BR3, C.BR4], x, y);
    });
  });
  const seite = layer(PW, PH, (p) => {
    K.seite(p, {});
    K.SPIEGEL.forEach((m, i) => p.rect(m.x - (i % 2 ? 0 : 3), m.y - (i % 2 ? 3 : 0), i % 2 ? 1 : 7, i % 2 ? 7 : 1, C.S9));
    K.bereit(p);
    K.loch(p, K.LOCH.x, K.LOCH.y, true);
  });
  // He rode home an hour ago. And yet.
  const l = nurKopf('LOGO');
  seite.getContext('2d')!.drawImage(cv(l.p, l.w, l.h), 1, -3);
  const stuhl = layer(48, 62, (p) => {
    p.rect(8, 0, 32, 26, C.VOID).each(9, 1, 30, 24, (x, y) => quantize(0.44 - (y - 1) * 0.008 + ((x - 9) % 10 === 0 ? -0.2 : 0), [C.VOID, C.BR0, C.BR1, C.BR2], x, y)).rect(9, 1, 30, 1, C.BR4);
    p.rect(6, 26, 36, 7, C.VOID).rect(7, 27, 34, 5, C.BR1).rect(7, 27, 34, 1, C.BR3);
    for (const x of [8, 36]) p.rect(x, 33, 4, 26, C.VOID).rect(x + 1, 33, 2, 25, C.BR1);
  });
  const pfeil = layer(13, 17, (p) => PFEIL.forEach((r, y) => [...r].forEach((q, x) => q !== ' ' && p.set(x, y, q === '1' ? C.VOID : C.WHITE))));
  // The last picture belongs to whoever sits in front of a screen somewhere.
  // As close as the height allows, in quarter steps: the whole page stays in the picture, its last line included.
  const nah = portrait ? 1.25 : Math.min(2, Math.max(1, Math.floor((H / PH) * 4) / 4));
  const mx = W / 2;
  const kx = portrait ? 96 : 96;
  const ky = portrait ? 64 : Math.min(64, H / nah / 2);
  return (g, n) => {
    const e = n.beat < 1 ? 0 : n.still ? 1 : n.ease(1, 3.2, 0.3);
    g.imageSmoothingEnabled = false;
    if (e < 1) g.drawImage(saal, 0, 0);
    else fill(g, C.VOID, 0, 0, W, H);
    const k = lerp(1, nah, e);
    const cx = lerp(px0 + 96, mx, e) - lerp(96, kx, e) * k;
    const cy = lerp(py0 + 64, portrait ? py0 + 64 : H / 2, e) - lerp(64, ky, e) * k;
    fill(g, C.VOID, cx - 3, cy - 3, PW * k + 6, PH * k + 6);
    if (e < 1) fill(g, C.S4, cx - 2, cy - 2, PW * k + 4, PH * k + 4);
    g.drawImage(seite, Math.round(cx), Math.round(cy), Math.round(PW * k), Math.round(PH * k));
    if (e < 0.5) g.drawImage(stuhl, Math.round(W / 2 - 24), Math.round(by + (portrait ? 16 : 4) + e * 160));
    // Nobody comes at midnight.
    if (n.beat >= 1) {
      const q = n.still ? 1 : clamp01((n.bt - 4.1) / 2.1);
      if (q > 0) {
        const w = 1 - (1 - q) ** 3;
        const x = lerp(W + 4, W * 0.56, w);
        const y = lerp(H * 0.86, H * (portrait ? 0.47 : 0.55), w) + Math.sin(q * Math.PI) * 14;
        g.drawImage(pfeil, Math.round(x), Math.round(y), portrait ? 13 : 13, 17);
      }
    }
  };
}
