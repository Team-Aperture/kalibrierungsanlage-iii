/**
 * RÄTSEL 4 „Jedes Verb nur einmal“ as a point-and-click adventure: a picture, a bag, nine
 * verbs underneath and the sentence that is just being put together. Without a verb a click
 * only looks, and looking is free.
 *
 * Nothing has to be found out by spending a verb: the hint booklet under the picture lists
 * every step of the act and every verb that could do it, and before a verb is used up the
 * game says so and waits for a second tap. Which verb goes where is all there is to work out.
 */

import { C } from '../../art/palette';
import { DEED, DONE, HEFT, HEFT_SEITE, HEFT_VERB, LOOK_NOW, NOTHING, NOTHING_NOW, NOTHING_UNTIL, SCENE_GOAL, SCENE_TITLE, SHRUG, THING, VERB_NAME, WHY, WITHOUT_ITEM } from '../../content/k3/knut';
import { bag, deedFor, doIt, isDone, replay, SCENES, solve, visible, type Move, type Play, type Verb } from '../../game/puzzles/k3/verben';
import { bevel, dither, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { disc, helpOf, ring, zahl, type BoardOpts } from '../k2/draw';
import { sprite, type Ink, INK } from './draw';

const W = 206;
const PH = 104;
const BAG = PH + 13;
const H = BAG + 31;

export interface VerbenOpts extends BoardOpts {
  round: number;
  moves: Move[];
  onChange: (round: number, moves: Move[]) => void;
  onSolved: () => void;
}

type Box = [x: number, y: number, w: number, h: number];

const KNUT = ['...BBBB....', '..BBBBBB...', '..RRRRRRR..', '..pppppp...', '..pkppkp...', '..pppppp...', '...pllp....', '.WcWcWcWc..', '.cWcWcWcc..', '.WcWcWcWp..', '.pcWcWcc...', '..SSSSSS...', '..SS..SS...', '..SS..SS...', '..SS..SS...', '..bb..bb...', '..bbb.bbb..'];
/**
 * Knut and the landlord as they stand in the two rooms, where the picture is closer: drawn at that size dot by
 * dot. (Doubling the small Knut put blocks of two by two next to scenery of single pixels.)
 */
const KNUT_BIG = [
  '.......BBBBBB.........', '......BBBBBBBB........', '.....BBBBBBBBBB.......', '....BBBBBBBBBBBB......', '....RRRRRRRRRRRRRR....', '....rrrrrrrrrrrrRRR...',
  '....pppppppppppp......', '....pppppppppppp......', '....ppkkppppkkpp......', '....ppkkppppkkpp......', '....pppppppppppp......', '....pppppppppppp......',
  '.....pplpppplpp.......', '......ppllllpp........', '...WccWWcppcWWccW.....', '..WWccWWccWWccWWcc....', '..ccWWccWWccWWcccc....', '..ccWWccWWccWWcccc....',
  '..WWccWWccWWccWWpp....', '..WWccWWccWWccWWpp....', '..ppccWWccWWcccc......', '...pccWWccWWcccc......', '....KKKKKaaKKKKK......', '....SSSSSSSSSSSS......',
  '....SSSSSssSSSSS......', '....SSSSs..sSSSS......', '....SSSs....sSSS......', '....SSSs....sSSS......', '....SSSs....sSSS......', '....SSSs....sSSS......',
  '....bbbb....bbbb......', '....bbbbb...bbbbb.....', '....bbbbbb..bbbbbb....', '....bbbbbb..bbbbbb....',
];
const WIRT = [
  '.......BBBBBBBB.........', '.....BBBBBBBBBBBB.......', '....BBBBBBBBBBBBBB......', '....BBBBBBBBBBBBBB......', '....BppppppppppppB......', '....ppBBppppppBBpp......',
  '....ppkkppppppkkpp......', '....ppkkppppppkkpp......', '....ppppppllpppppp......', '....pppppllllppppp......', '....BBBBBBBBBBBBBB......', '....BBBBBbbbbBBBBB......',
  '.....BBBBBBBBBBBB.......', '.......BBBBBBBB.........', '...WWWWWwwwwwwWWWWW.....', '..WWWWWWWWWWWWWWWWWw.w.w', 'WWWWWWaaoWWWWWWWWWWw.wWw', 'WWWWWWaaoWWWWWWWWWWw.w.w',
  'WWWWWWaaoWWWWWWWWWWwpw.w', 'WWWWWWaooWWWWWWWWWWwpw.w', 'ppWWWWWWWWWWWWWWWWWw.www', '.pWWWWWWWWWWWWWWWWWw....', '..WWWWWWWWWWWWWWWWWw....', '..WWWWWWWWWWWWWWWWWw....',
];
const GULL = ['......wWW...', '.....WWkWoo.', '.....WWWW...', '..WWWWWWW...', '.WwwwwWWW...', 'SSwwwwWW....', '..SSWWW.....', '....o.o.....'];
const KEY = ['.aaa......', 'a...aaaaaa', 'a...a..a.a', '.aaa......'];
const SPOON = ['.www......', 'wSSwwwwwww', 'wSSw......', '.ww.......'];
const BREAD = ['..oooooo..', '.oBBBBBBo.', 'aaaaaaaaaa', 'oBBBBBBBBo', '.oooooooo.'];
const RUSK = ['.oooooooo.', 'oaaaaaaaao', 'oaoaaoaaao', 'oaaaaaaoao', 'oaaoaaaaao', '.oooooooo.'];
const LANTERN = ['...SS...', '..SSSS..', '.SkkkkS.', '.SkkkkS.', '.SkkkkS.', '.SkkkkS.', '.SSSSSS.', '..SSSS..'];
const PARROT = ['..mmm...', '.mWkmm..', '.oomRm..', '..mmRm..', '..mRRm..', '..mRmm..', '...mm...', '...cc...', '...c....'];
const ITEM: Record<string, string[]> = { schluessel: KEY, loeffel: SPOON, brot: BREAD, zwieback: RUSK, laterne: LANTERN };

/** Where things are; some of them move. */
function boxes(round: number, p: Play): Record<string, Box> {
  const f = p.facts;
  if (round === 0) return { tuer: [146, 14, 38, 72], matte: f.has('matte.weg') ? [96, 84, 34, 16] : [140, 87, 50, 13], schublade: [16, 46, 50, 42], schluessel: [156, 87, 20, 12] };
  if (round === 1)
    return {
      faehrmann: [152, 44, 30, 34],
      glocke: [8, 18, 26, 40],
      kiste: [44, 56, 32, 24],
      laterne: [88, 40, 16, 16],
      moewe: f.has('kiste.offen') ? [46, 42, 28, 16] : f.has('moewe.weg') ? [10, 4, 24, 14] : [84, 24, 26, 16],
      tau: [112, 66, 28, 16],
    };
  return {
    wirt: [92, 28, 28, 36],
    papagei: [6, 6, 26, 38],
    bild: [146, 8, 34, 26],
    fenster: [40, 10, 34, 34],
    schrank: [166, 42, 36, 48],
    haken: [128, 34, 18, 20],
    fass: f.has('fass.weg') ? [44, 62, 28, 34] : [10, 62, 28, 34],
    falltuer: [6, 86, 36, 14],
  };
}

export function verbenPanel(o: VerbenOpts): PixelPanel {
  let round = o.round;
  let moves = o.moves.map((m) => [...m] as Move);
  let verb: Verb | null = null;
  let item: string | null = null;
  let done = false;
  let note: [string, 'ok' | 'err'] | string | null = null;
  let pop = 0;
  /** A click that would really do something, waiting for the second tap that spends its verb. */
  let armed: Move | null = null;
  const sameMove = (a: Move | null, z: Move) => !!a && a[0] === z[0] && a[1] === z[1] && (a[2] ?? '') === (z[2] ?? '');

  const scene = () => SCENES[round];
  const play = () => replay(scene(), moves)!;

  // ---------------------------------------------------------------- the picture

  function drawFlur(b: Buf, f: ReadonlySet<string>): void {
    dither(b, 0, 0, W, 82, C.BR2, C.BR1, 0.3);
    for (let x = 0; x < W; x += 13) for (let y = 6; y < 56; y += 12) rect(b, x + ((y / 12) % 2) * 6, y, 2, 2, C.BR3);
    rect(b, 0, 56, W, 2, C.OCHRE);
    dither(b, 0, 58, W, 26, C.BR1, C.BR2, 0.3);
    dither(b, 0, 84, W, PH - 84, C.BR3, C.BR2, 0.35);
    for (let y = 88; y < PH; y += 6) rect(b, 0, y, W, 1, C.BR2);
    // The door.
    const open = f.has('tuer.offen');
    rect(b, 143, 11, 44, 75, C.BR1);
    if (open) {
      dither(b, 146, 14, 38, 72, C.S3, C.S2, 0.4);
      disc(b, 172, 28, 6, C.WHITE);
      rect(b, 146, 74, 38, 12, C.S5);
      bevel(b, 138, 14, 9, 72, C.G1, C.G2, C.G0, C.VOID);
    } else {
      bevel(b, 146, 14, 38, 72, C.G1, C.G2, C.G0, C.VOID);
      bevel(b, 152, 20, 26, 22, C.G0, C.G1, C.G2, C.G1);
      bevel(b, 152, 50, 26, 28, C.G0, C.G1, C.G2, C.G1);
      disc(b, 180, 48, 2, C.AMBER);
      rect(b, 180, 52, 1, 3, C.VOID);
    }
    // Chest of drawers with a plant.
    bevel(b, 16, 46, 50, 38, C.BR3, C.BR4, C.BR2, C.VOID);
    for (let i = 0; i < 3; i++) {
      const out = i === 0 && f.has('lade.offen') ? 4 : 0;
      bevel(b, 20 - out / 2, 49 + i * 11 + out, 42 + out, 9, C.BR3, C.OCHRE, C.BR2, C.BR1);
      disc(b, 41, 53 + i * 11 + out, 1, C.AMBER);
    }
    rect(b, 28, 38, 10, 8, C.RED_D);
    for (const [x, y] of [[33, 30], [28, 33], [38, 33], [31, 26], [36, 27]]) disc(b, x, y, 3, C.G1);
    rect(b, 82, 16, 30, 22, C.BR1);
    rect(b, 84, 18, 26, 18, C.S4);
    sprite(b, ['....w....', '....ww...', '....www..', '....wwww.', '....w....', 'BBBBBBBBB', '.BBBBBBB.'], 92, 24);
    if (f.has('matte.weg')) {
      dither(b, 96, 86, 34, 12, C.OCHRE, C.BR3, 0.4);
      if (!f.has('hat.schluessel') && !open) sprite(b, KEY, 161, 91);
    } else {
      dither(b, 140, 89, 50, 10, C.OCHRE, C.BR3, 0.4);
      frame(b, 140, 89, 50, 10, C.BR2);
    }
    sprite(b, KNUT_BIG, open ? 154 : 98, open ? 62 : 58);
  }

  function drawHafen(b: Buf, f: ReadonlySet<string>, t: number): void {
    dither(b, 0, 0, W, 60, C.S2, C.S3, 0.35);
    for (let i = 0; i < 26; i++) px(b, (i * 53) % W, (i * 31) % 48, C.S8);
    disc(b, 124, 16, 8, C.WHITE);
    disc(b, 121, 14, 2, C.PEACH);
    disc(b, 127, 19, 2, C.PEACH);
    // The island with the tavern, one lit window.
    for (let x = 0; x < 60; x++) rect(b, 60 + x, 56 - Math.round(Math.sin((x / 60) * Math.PI) * 9), 1, 10, C.S1);
    rect(b, 88, 44, 8, 6, C.S1);
    rect(b, 91, 46, 2, 2, C.AMBER);
    const w = o.reducedMotion ? 0 : Math.floor(t / 500);
    for (let y = 60; y < PH; y++) for (let x = 0; x < W; x++) px(b, x, y, (x + y * 3 + w * 2) % 17 < 5 && y % 3 === 0 ? C.S6 : y % 2 ? C.S3 : C.S4);
    for (let y = 62; y < PH; y += 3) rect(b, 121 - ((y * 7) % 5), y, 8, 1, C.S8);
    // The quay.
    bevel(b, -2, 78, 118, PH - 76, C.S5, C.S7, C.S3, C.VOID);
    for (let x = 6; x < 114; x += 18) rect(b, x, 82, 1, 22, C.S3);
    rect(b, 0, 90, 115, 1, C.S3);
    // The bell on its post.
    rect(b, 20, 20, 3, 58, C.BR3);
    rect(b, 12, 20, 20, 3, C.BR3);
    for (let i = 0; i < 9; i++) rect(b, 14 - Math.floor(i / 3), 24 + i, 5 + Math.floor(i / 3) * 2, 1, C.AMBER);
    rect(b, 16, 33, 1, 20, C.PEACH);
    // The crate of fish.
    const open = f.has('kiste.offen');
    bevel(b, 44, 60, 32, 19, C.BR3, C.BR4, C.BR2, C.VOID);
    rect(b, 46, 66, 28, 1, C.BR1);
    rect(b, 46, 72, 28, 1, C.BR1);
    if (open) {
      for (let i = 0; i < 4; i++) sprite(b, ['.ccc.c', 'ckcccc', '.ccc.c'], 46 + i * 7, 57 + (i % 2));
      rect(b, 40, 56, 3, 22, C.BR4);
    } else bevel(b, 42, 56, 36, 5, C.BR4, C.OCHRE, C.BR2, C.VOID);
    // The lantern on its pole.
    const lit = f.has('an');
    rect(b, 95, 56, 3, 22, C.BR3);
    if (!f.has('hat.laterne') && !f.has('laterne.dort')) lamp(b, 92, 46, lit);
    const gone = f.has('moewe.weg');
    if (!gone) sprite(b, GULL, 91, 38 - (o.reducedMotion ? 0 : Math.floor(t / 700) % 2));
    else if (open) sprite(b, GULL, 52, 49);
    else sprite(b, GULL, 14, 12);
    // The ferry, its rope, and its captain.
    line(b, 108, 78, 112, 72, C.BR3);
    rect(b, 106, 72, 5, 7, C.S3);
    const sag = f.has('tau.stramm') ? 0 : 7;
    for (let x = 0; x <= 28; x++) rect(b, 110 + x, Math.round(73 + Math.sin((x / 28) * Math.PI) * sag), 1, 2, C.PEACH);
    for (let i = 0; i < 12; i++) rect(b, 134 + i, 76 + i, 64 - i * 2, 1, i < 2 ? C.OCHRE : i < 5 ? C.RED_D : C.BR2);
    rect(b, 186, 44, 2, 32, C.BR3);
    // Awake he stands on the deck, asleep he sits on it.
    const awake = f.has('wach');
    sprite(b, ['...SSSS....', '..SSSSSSS..', '..KKKKKKKK.', awake ? '..pkppkp...' : '..pppppp...', '..pppppp...', '..wwwwww...', '..wwwwww...', '.SSwwwwSS..', '.SSSwwSSS..', '.SSSSSSSS..', '.pSSSSSSp..', '..SSSSSS...', ...(awake ? ['..KK..KK...', '..KK..KK...'] : [])], 160, awake ? 62 : 64);
    if (!awake) for (let i = 0; i < 3; i++) text(b, 'Z', 174 + i * 6, 54 - i * 7 + (o.reducedMotion ? 0 : Math.floor(t / 600 + i) % 2), C.S8);
    if (f.has('laterne.dort')) lamp(b, 183, 38, true);
    const off = f.has('faehre.los');
    sprite(b, KNUT, off ? 142 : 74, off ? 59 : 82 - 21, {});
  }
  function lamp(b: Buf, x: number, y: number, lit: boolean): void {
    if (lit) for (let r = 11; r > 5; r -= 2) ring(b, x + 4, y + 4, r, C.BR3, 1, 12);
    sprite(b, LANTERN, x, y, { ink: { ...INK, k: lit ? C.AMBER : C.S2 } });
    if (lit) rect(b, x + 3, y + 3, 2, 2, C.WHITE);
    rect(b, x + 3, y + 6, 2, 1, C.RED);
  }

  function drawFlaute(b: Buf, f: ReadonlySet<string>, t: number): void {
    dither(b, 0, 0, W, 84, C.BR1, C.BR2, 0.35);
    for (let x = 0; x < W; x += 30) rect(b, x, 0, 3, 84, C.BR1);
    rect(b, 0, 0, W, 4, C.BR1);
    dither(b, 0, 84, W, PH - 84, C.BR2, C.BR1, 0.3);
    for (let y = 88; y < PH; y += 5) rect(b, 0, y, W, 1, C.BR1);
    // Cage with the parrot.
    const quiet = f.has('still');
    rect(b, 18, 4, 1, 6, C.S6);
    frame(b, 7, 10, 24, 32, C.OCHRE);
    for (let x = 11; x < 30; x += 5) rect(b, x, 10, 1, 32, C.OCHRE);
    sprite(b, PARROT, 14, 24, quiet ? { flip: true } : {});
    // Window.
    const shut = f.has('fenster.zu');
    rect(b, 40, 10, 34, 34, C.BR4);
    dither(b, 43, 13, 28, 28, C.S3, C.S2, 0.4);
    disc(b, 62, 21, 4, C.S9);
    if (shut) {
      rect(b, 56, 13, 2, 28, C.BR4);
      rect(b, 43, 26, 28, 2, C.BR4);
    } else {
      bevel(b, 34, 12, 7, 32, C.BR3, C.BR4, C.BR2, C.VOID);
      bevel(b, 73, 12, 7, 32, C.BR3, C.BR4, C.BR2, C.VOID);
    }
    // The painting of this very room.
    rect(b, 146, 8, 34, 26, C.OCHRE);
    dither(b, 149, 11, 28, 20, C.BR2, C.BR1, 0.3);
    rect(b, 149, 26, 28, 5, C.BR3);
    if (f.has('gesehen')) {
      rect(b, 151, 27, 8, 3, C.VOID);
      disc(b, 168, 25, 3, C.BR4);
      ring(b, 155, 28, 6, C.RED, 1);
    } else {
      disc(b, 168, 25, 3, C.BR4);
      rect(b, 151, 27, 8, 2, C.BR1);
    }
    // Counter, landlord, hook.
    for (let i = 0; i < 6; i++) rect(b, 86 + i * 8, 14, 4, 8, i % 2 ? C.G1 : C.RED_D);
    rect(b, 82, 22, 58, 2, C.BR4);
    if (!f.has('wirt.weg')) sprite(b, WIRT, 94, 37);
    rect(b, 134, 38, 5, 2, C.S7);
    rect(b, 137, 38, 2, 5, C.S7);
    if (!f.has('hat.schluessel') && !f.has('schloss.auf')) sprite(b, ['.aa.', 'a..a', '.aa.', '.a..', '.a..', '.aa.', '.a..', '.aa.'], 135, 42);
    bevel(b, 78, 62, 70, 24, C.BR3, C.BR4, C.BR2, C.VOID);
    rect(b, 76, 60, 74, 4, C.OCHRE);
    // The cupboard that glows.
    const light = f.has('licht');
    bevel(b, 166, 42, 36, 48, C.BR2, C.BR4, C.BR1, C.VOID);
    rect(b, 183, 44, 1, 44, light ? C.VOID : C.AMBER);
    if (light) rect(b, 169, 45, 13, 42, C.VOID);
    else for (let i = 0; i < 4; i++) rect(b, 170 + ((i * 7 + Math.floor(t / 400)) % 12), 52 + i * 9, 2, 1, C.AMBER);
    disc(b, 186, 66, 1, C.AMBER);
    // Barrel and trapdoor.
    if (f.has('fass.weg')) {
      const open = f.has('unten');
      bevel(b, 7, 87, 34, 12, open ? C.VOID : C.BR3, C.BR4, C.BR1, C.VOID);
      if (!open) for (let i = 0; i < 4; i++) rect(b, 14 + i * 7, 89, 1, 8, C.BR1);
      if (!f.has('schloss.auf')) {
        rect(b, 21, 91, 6, 5, C.S8);
        frame(b, 22, 88, 4, 4, C.S8);
      }
      if (open) for (let k = 0; k < 5; k++) for (let i = 0; i < 26; i++) px(b, 12 + i, 78 - k * 9 + Math.round(Math.sin(i * 0.4 + k + (o.reducedMotion ? 0 : t / 160)) * 3), C.WHITE);
    }
    const bx = f.has('fass.weg') ? 44 : 10;
    for (let j = 0; j < 32; j++) {
      const r = 11 + Math.round(Math.sin((j / 31) * Math.PI) * 3);
      rect(b, bx + 14 - r, 64 + j, r * 2, 1, j % 10 === 4 || j % 10 === 5 ? C.S6 : C.BR3);
      rect(b, bx + 14 - r, 64 + j, 3, 1, j % 10 === 4 || j % 10 === 5 ? C.S8 : C.BR4);
    }
    sprite(b, KNUT_BIG, 124, 67);
    if (light) for (let i = 0; i < 8; i++) px(b, 126 + ((i * 7 + Math.floor(t / 300)) % 18), 64 + (i % 4), C.AMBER);
    if (!quiet && (o.reducedMotion || Math.floor(t / 900) % 3 === 0)) {
      rect(b, 6, 45, 24, 9, C.WHITE);
      rect(b, 16, 43, 3, 2, C.WHITE);
      text(b, 'DIEB!', 8, 47, C.RED_D);
    }
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    const s = scene();
    const p = play();
    rect(b, 0, 0, W, H, C.VOID);
    if (round === 0) drawFlur(b, p.facts);
    else if (round === 1) drawHafen(b, p.facts, t);
    else drawFlaute(b, p.facts, t);
    frame(b, 0, 0, W, PH, C.S5);
    const pos = boxes(round, p);
    const f = focus?.startsWith('d.') ? focus.slice(2) : null;
    if (f && pos[f] && visible(s, p).includes(f)) {
      const [x, y, w, h] = pos[f];
      for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w - 1, y, -1, 1], [x, y + h - 1, 1, -1], [x + w - 1, y + h - 1, -1, -1]]) {
        for (let i = 0; i < 5; i++) {
          px(b, cx + dx * i, cy, C.WHITE);
          px(b, cx, cy + dy * i, C.WHITE);
        }
      }
    }
    // The sentence.
    rect(b, 0, PH, W, 12, C.S1);
    const say = sentence(f ?? (focus?.startsWith('i.') ? focus.slice(2) : null)).toUpperCase().replace('…', '...');
    textC(b, say, W / 2, PH + 3, verb ? C.CYAN : C.S7);
    // The bag.
    const items = bag(s, p);
    text(b, 'TASCHE', 6, BAG + 11, C.S6);
    for (let i = 0; i < 4; i++) {
      const r = pocket(i);
      const id = items[i];
      bevel(b, r.x, r.y, r.w, r.h, id && item === id ? C.S4 : C.S2, C.S4, C.S1, id && (focus === `i.${id}` || item === id) ? C.WHITE : C.VOID);
      if (id) {
        const g = ITEM[id];
        if (id === 'laterne') lamp(b, r.x + 13, r.y + 9, p.facts.has('an'));
        else sprite(b, g, r.x + Math.floor((r.w - g[0].length * 2) / 2), r.y + Math.floor((r.h - g.length * 2) / 2), { k: 2 });
      }
    }
    if (done) {
      const w = performance.now() - pop;
      if (w > 500 || o.reducedMotion) {
        rect(b, 34, 40, W - 68, 24, C.VOID);
        frame(b, 35, 41, W - 70, 22, C.AMBER);
        textC(b, round === 2 ? 'DER WIND IST FREI!' : 'ENDE DES AKTES', W / 2, 49, C.AMBER);
      }
    }
  }
  const pocket = (i: number) => ({ x: 40 + i * 41, y: BAG, w: 38, h: 28 });

  function sentence(to: string | null): string {
    if (!verb) return to ? `${nom(to)}` : 'Geh zu …';
    const it = item ? THING[item] : null;
    const th = to && to !== item ? THING[to] : null;
    switch (verb) {
      case 'gib':
        return it ? `Gib ${it.den} … ${th ? th.dem : 'wem?'}` : `Gib ${to && isItem(to) ? THING[to].den : 'was?'}`;
      case 'benutze':
        return it ? `Benutze ${it.den} mit ${th ? th.dem : '…'}` : `Benutze ${th ? th.den : '…'}`;
      case 'schau':
        return th ? `Schau ${th.den} an` : 'Schau … an';
      case 'rede':
        return `Rede mit ${th ? th.dem : '…'}`;
      default:
        return `${VERB_NAME[verb]} ${th ? th.den : '…'}`;
    }
  }
  const nom = (id: string): string => THING[id].den.replace(/^den /, 'der ');
  const isItem = (id: string): boolean => bag(scene(), play()).includes(id);

  // ---------------------------------------------------------------- clicks

  const hits = (): Hit[] => {
    const s = scene();
    const p = play();
    const pos = boxes(round, p);
    const items = bag(s, p);
    return [
      ...visible(s, p)
        .filter((id) => !items.includes(id) && pos[id])
        .map((id): Hit => {
          const [x, y, w, h] = pos[id];
          return { id: `d.${id}`, x, y, w, h, label: nom(id), disabled: done, onClick: () => click(id) };
        }),
      ...items.map((id, i): Hit => ({ id: `i.${id}`, ...pocket(i), label: `In der Tasche: ${nom(id)}`, pressed: item === id, disabled: done, onClick: () => click(id) })),
    ];
  };

  function click(id: string): void {
    if (done) return;
    const own = isItem(id);
    if (!verb) {
      armed = null;
      // Whatever a step has changed is described as it is now.
      const now = LOOK_NOW[id];
      note = now && play().facts.has(now[0]) ? now[1] : THING[id].look;
      o.sfx('blip', { volume: 0.4 });
      panel.update();
      return;
    }
    // Two verbs need something from the bag first.
    if ((verb === 'gib' || verb === 'benutze') && own && item !== id) {
      armed = null;
      if (item) {
        note = `${cap(THING[item].den)} und ${THING[id].den}? Das gibt nur Krümel.`;
        item = id;
      } else {
        item = id;
        note = null;
      }
      o.sfx('blip', { volume: 0.5 });
      panel.update();
      return;
    }
    if (verb === 'gib' && !item) {
      note = 'Erst etwas aus der Tasche antippen, dann den, der es bekommen soll.';
      panel.update();
      return;
    }
    if (item === id) {
      item = null;
      armed = null;
      panel.update();
      return;
    }
    attempt(item ? [verb, id, item] : [verb, id]);
  }

  /** Which step of the booklet a deed belongs to (1 …), or 0 if the booklet does not know it. */
  function page(m: Move): number {
    const s = scene();
    const d = deedFor(s, play(), m);
    return d ? HEFT[s.id].findIndex((h) => d.then.includes(h.fact)) + 1 : 0;
  }
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

  function attempt(m: Move): void {
    const s = scene();
    const p = play();
    const q = doIt(s, p, m);
    if (q && !sameMove(armed, m)) {
      // It would work. Nothing is spent yet: say what it costs, and wait for the second tap.
      armed = m;
      const n = page(m);
      // (The booklet does mention the drawer, in brackets: so „kein eigener Schritt“, not „steht nicht drin“.)
      const where = n ? `Im Lösungsheft ist das Schritt ${n}.` : 'Im Lösungsheft ist das allerdings kein eigener Schritt.';
      note = `Das würde klappen, und es verbraucht „${VERB_NAME[m[0]]}“. ${where} Tipp noch einmal darauf, wenn Knut es ${n ? '' : 'trotzdem '}tun soll.`;
      o.sfx('blip', { volume: 0.6 });
      panel.update();
      return;
    }
    if (q) {
      note = [DEED[`${s.id}:${m.join(':')}`] ?? 'Es klappt!', 'ok'];
      moves = [...moves, m];
      verb = null;
      item = null;
      armed = null;
      o.sfx(isDone(s, q) ? 'win8' : 'tink', { volume: 0.7 });
      o.onChange(round, moves);
      if (isDone(s, q)) finish();
      panel.update();
      return;
    }
    // There is such a deed, but not now: say what is missing.
    const [v, to, w] = m;
    const near = s.deeds.find((d) => d.verb === v && d.to === to && (d.with ?? undefined) === w);
    const miss = near?.need?.find((n) => (n[0] === '!' ? p.facts.has(n.slice(1)) : !p.facts.has(n)));
    if (near && miss) note = miss[0] === '!' ? DONE[moves.length % DONE.length] : (WHY[`${s.id}:${miss}`] ?? 'Noch nicht.');
    else {
      // An answer written for the scene as it started is left out once the scene has moved on.
      const fits = (k: string): string | undefined => (NOTHING_UNTIL[k]?.some((f) => p.facts.has(f)) ? NOTHING_NOW[k] : NOTHING[k]);
      // With something from the bag named, a line that asks „Womit?“ is no answer either.
      const plain = w && WITHOUT_ITEM.includes(`${v}:${to}`) ? undefined : fits(`${v}:${to}`);
      note = fits(m.join(':')) ?? plain ?? SHRUG[v][(to.length + moves.length) % 2];
    }
    item = null;
    armed = null;
    o.sfx('bump', { volume: 0.35 });
    panel.update();
  }

  function finish(): void {
    done = true;
    pop = performance.now();
    window.setTimeout(
      () => {
        if (round === SCENES.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        moves = [];
        verb = null;
        item = null;
        armed = null;
        note = null;
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 2600 : 3200,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const s = scene();
    const p = play();
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    if (done) return out.length ? out : [['Der Akt ist zu Ende gespielt.', 'ok']];
    const left = s.verbs.length - p.used.size;
    if (!note) out.push(verb ? (verb === 'gib' ? 'Tipp auf etwas in der Tasche, dann auf den, der es bekommen soll.' : verb === 'benutze' ? 'Tipp auf etwas in der Tasche und dann auf ein Ding im Bild. Oder gleich auf das Ding.' : 'Tipp jetzt auf ein Ding im Bild.') : 'Wähl ein Verb und tipp dann auf etwas im Bild. Ohne Verb schaust du dich nur um, das kostet nichts. Was zu tun ist, steht im Lösungsheft.');
    if (!solve(s, p)) out.push([`Da fehlt jetzt ein Verb. ${left === 1 ? 'Mit dem einen, das noch da ist,' : left ? `Mit den ${zahl(left)}, die noch da sind,` : 'So'} kommt Knut nicht mehr ans Ziel.`, 'err']);
    else if (moves.length) out.push(left ? `Noch ${zahl(left, 'ein')} ${left === 1 ? 'Verb' : 'Verben'} übrig.` : 'Kein Verb mehr übrig.');
    return out;
  }

  function helpText(stage: number): string {
    const s = scene();
    if (stage === 1)
      return [
        'Im Lösungsheft stehen drei Schritte. Für zwei davon kennt es nur ein einziges Verb. Diese beiden Verben sind damit vergeben. Was bleibt dann für die Fußmatte?',
        'Such im Lösungsheft zuerst die Schritte, für die es nur ein einziges Verb gibt. Diese Verben darfst du nirgendwo anders ausgeben. Was bleibt dann noch für die Möwe und fürs Wecken?',
        'Neun Schritte, neun Verben, jedes genau einmal. Fang mit den Schritten an, für die das Lösungsheft nur ein Verb kennt: Gemälde, Haken und Schloss. Streich diese drei Verben in Gedanken überall sonst durch.',
      ][round];
    if (stage === 2)
      return [
        'NIMM brauchst du für den Schlüssel und BENUTZE für die Tür. Für die Fußmatte bleibt also nur ZIEHE. Die Schublade bleibt zu.',
        'Die Laterne geht nur mit DRÜCKE an, also weckst du den Fährmann mit ZIEHE an der Glocke. GIB brauchst du für die Laterne und REDE für den Fährmann. Für die Möwe bleibt also nur ÖFFNE: die Fischkiste.',
        'BENUTZE ist für das Schloss. Also geht der Schrank mit ÖFFNE auf, also die Falltür mit ZIEHE, also das Fass mit DRÜCKE, also das Fenster mit SCHLIESSE. SCHAU gehört dem Gemälde. Für den Papagei bleibt GIB und für den Wirt REDE.',
      ][round];
    const way = solve(s, play());
    // Nothing is left to do (the board was closed before the next act came): there is no next step to name.
    if (way && !way.length) return 'Hier ist nichts mehr zu tun: Dieser Akt ist zu Ende gespielt.';
    if (!way) {
      for (let k = moves.length - 1; k >= 0; k--) if (solve(s, replay(s, moves.slice(0, k))!)) return `Von hier fehlt dir ein Verb. Nimm ${moves.length - k === 1 ? 'einen Schritt' : `${moves.length - k} Schritte`} zurück.`;
      return 'Fang noch einmal von vorn an.';
    }
    const [v, to, w] = way[0];
    const T = THING[to];
    return `Als Nächstes: ${v === 'gib' ? `Gib ${T.dem} ${THING[w!].den}` : v === 'benutze' ? `Benutze ${w ? `${THING[w].den} mit ${T.dem}` : T.den}` : v === 'rede' ? `Rede mit ${T.dem}` : v === 'schau' ? `Schau ${T.den} an` : `${VERB_NAME[v]} ${T.den}`}.`;
  }

  const back = (n: number) => {
    moves = moves.slice(0, Math.max(0, moves.length - n));
    verb = null;
    item = null;
    armed = null;
    note = null;
    o.sfx('click');
    o.onChange(round, moves);
    panel.update();
  };

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'verben',
    keys: 'words',
    tag: '◤ KNUT IN DER FLAUTE',
    title: () => SCENE_TITLE[round],
    aria: 'Knut in der Flaute: ein Abenteuer, in dem jedes Verb nur einmal funktioniert',
    w: W,
    h: H,
    goal: () => SCENE_GOAL[round],
    steps: () => [
      'Wähl ein Verb und tipp dann auf etwas im Bild oder in der Tasche.',
      'Jedes Verb funktioniert nur einmal. Bevor eins verbraucht wird, sagt das Spiel Bescheid und wartet auf einen zweiten Tipp.',
      'Passiert nichts, kostet es auch nichts. Du darfst also jeden Unsinn ausprobieren.',
      'Im Lösungsheft steht, was Knut erledigen muss und welche Verben dafür taugen. Verteil sie so, dass jedes genau einmal gebraucht wird.',
    ],
    book: () => {
      // What has been brought about so far, and with which verb.
      const s = scene();
      const by = new Map<string, Verb>();
      let p: Play = replay(s, [])!;
      for (const m of moves) {
        for (const f of deedFor(s, p, m)!.then) if (f[0] !== '!' && !by.has(f)) by.set(f, m[0]);
        p = doIt(s, p, m)!;
      }
      return {
        title: HEFT_SEITE[round],
        lines: HEFT[s.id].map((h) => (by.has(h.fact) ? { text: `${h.text.split(':')[0]}. Erledigt mit ${HEFT_VERB[by.get(h.fact)!]}.`, done: true } : { text: h.text })),
      };
    },
    draw,
    hits,
    readout,
    actions: () => {
      const p = play();
      return [
        ...scene().verbs.map((v) => ({
          id: `v.${v}`,
          label: p.used.has(v) ? `✕ ${VERB_NAME[v]}` : verb === v ? `▸ ${VERB_NAME[v]}` : VERB_NAME[v],
          aria: `${VERB_NAME[v]}${p.used.has(v) ? ', verbraucht' : verb === v ? ', gewählt' : ''}`,
          group: 'board' as const,
          primary: verb === v,
          disabled: p.used.has(v) || done,
          onClick: () => {
            verb = verb === v ? null : v;
            item = null;
            armed = null;
            note = null;
            o.sfx('blip', { volume: 0.5 });
            panel.update();
          },
        })),
        // Always there, right under the verbs, so that nothing jumps when it wakes up.
        { id: 'tun', label: '▸ Knut soll das tun', group: 'board' as const, primary: !!armed, disabled: !armed || done, onClick: () => armed && attempt(armed) },
        { id: 'undo', label: '↶ Rückgängig', key: 'U', disabled: !moves.length || done, onClick: () => back(1) },
        { id: 'reset', label: 'Von vorn', disabled: !moves.length || done, onClick: () => back(moves.length) },
      ];
    },
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion || done,
    finishing: () => done,
  });
  // Saved with the last step done, closed before the next act came: the act ends now, by itself.
  if (isDone(scene(), play())) {
    finish();
    panel.update();
  }
  return panel;
}
export type { Ink };
