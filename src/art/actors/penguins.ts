/**
 * The six wind-up mail penguins of Kapitel 1 ("Die letzte Reihe" and "Dein erster Versuch").
 *
 * Toy-like, round, black-and-white enamel with amber feet and beak, a brass wind-up key on
 * the back and a little brown mail satchel on the right hip. Every bird carries a BELLY
 * EMBLEM plate (A bell, B cup, C feather) and optionally a HEADPIECE (1 knitted cap with
 * pompom, 2 upside-down funnel, 3 little propeller). Emblems and headpieces differ by SHAPE
 * first and colour second, at every size:
 *
 *   bell     – a solid dome with a flared rim (amber)
 *   cup      – an open U with a handle (cyan / green)
 *   feather  – a diagonal quill (salmon vanes, white shaft)
 *   cap      – a low round dome with a white pompom dot on top (red, ribbed)
 *   funnel   – a wide flat brim rising to a thin spout (tin grey)
 *   propeller– a wide thin bar on a stalk above the head (wood)
 *
 * The in-world sprite is 10 × 13 with its anchor (feet) at (5, 12). The close-ups for the
 * testers' private viewers share ONE plain background and are drawn symmetric and centred,
 * so no slot, pose or direction leaks into them.
 *
 * Self-contained (no imports): runs in the game and under `node --experimental-strip-types`.
 */

export interface Pix {
  w: number;
  h: number;
  data: Uint8Array;
}
export type Belly = 'A' | 'B' | 'C';
export type HeadPiece = 0 | 1 | 2 | 3;

// ---------------------------------------------------------------------------------------------
// Raster helpers
// ---------------------------------------------------------------------------------------------

const T = 255;

const pix = (w: number, h: number, fill = T): Pix => ({ w, h, data: new Uint8Array(w * h).fill(fill) });

function put(a: Pix, x: number, y: number, c: number): void {
  x = Math.round(x);
  y = Math.round(y);
  if (x < 0 || y < 0 || x >= a.w || y >= a.h) return;
  a.data[y * a.w + x] = c;
}

function get(a: Pix, x: number, y: number): number {
  if (x < 0 || y < 0 || x >= a.w || y >= a.h) return T;
  return a.data[y * a.w + x];
}

/** 4-neighbour outline around everything drawn so far. */
function outline(a: Pix, col: number): Pix {
  const o = new Uint8Array(a.data);
  for (let y = 0; y < a.h; y++) {
    for (let x = 0; x < a.w; x++) {
      if (a.data[y * a.w + x] !== T) continue;
      if (get(a, x - 1, y) !== T || get(a, x + 1, y) !== T || get(a, x, y - 1) !== T || get(a, x, y + 1) !== T) o[y * a.w + x] = col;
    }
  }
  a.data = o;
  return a;
}

function over(dst: Pix, src: Pix, dx = 0, dy = 0): void {
  for (let y = 0; y < src.h; y++) {
    for (let x = 0; x < src.w; x++) {
      const c = src.data[y * src.w + x];
      if (c !== T) put(dst, x + dx, y + dy, c);
    }
  }
}

/** Stamps ASCII art; characters missing from `map` are skipped. */
function stamp(a: Pix, rows: string[], x0: number, y0: number, map: Record<string, number>): void {
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const c = map[r[x]];
      if (c !== undefined) put(a, x0 + x, y0 + y, c);
    }
  });
}

const widthOf = (rows: string[]) => Math.max(...rows.map((r) => r.length));

/** Filled ellipse with a per-pixel colour callback (nx, ny in -1..1). */
function ellipse(a: Pix, cx: number, cy: number, rx: number, ry: number, color: (nx: number, ny: number, x: number, y: number) => number): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const nx = (x + 0.5 - cx) / rx;
      const ny = (y + 0.5 - cy) / ry;
      if (nx * nx + ny * ny > 1) continue;
      const c = color(nx, ny, x, y);
      if (c !== T) put(a, x, y, c);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Palette roles
// ---------------------------------------------------------------------------------------------

const OUT = 0; // outline: void, so the black enamel (2–5) stays readable against it
const BLK = 3;
const BLK_HI = 6;
const BLK_LO = 2;
const WHT = 27;
const WHT_SH = 10;
const ORG = 26; // amber stands in for orange: beak and feet
const ORG_SH = 16;
const BRASS = 16;
const BRASS_HI = 26;
const BAG = 14;
const BAG_SH = 13;
const BAG_HI = 15;

// Emblem colours: bell amber, cup cyan/green, feather salmon/white.
const EMB: Record<Belly, Record<string, number>> = {
  A: { A: 26, a: 16, d: 15, h: 27 },
  B: { C: 25, c: 23, h: 27, d: 22 },
  C: { F: 19, f: 17, q: 27, d: 17 },
};

// ---------------------------------------------------------------------------------------------
// Emblems
// ---------------------------------------------------------------------------------------------

/** 3 × 3 glyphs painted straight on the white belly of the in-world sprite. */
const EMBLEM_S: Record<Belly, string[]> = {
  A: ['.a.', 'aAa', 'AAA'],
  B: ['c.c', 'cCc', 'ccc'],
  C: ['..f', '.F.', 'f..'],
};

/** 7 × 7 glyphs for the large penguin's round belly plate. */
const EMBLEM_M: Record<Belly, string[]> = {
  A: [
    '   a   ',
    '  hAa  ',
    ' hAAAa ',
    ' AAAAa ',
    ' AAAAa ',
    'aAAAAaa',
    '   d   ',
  ],
  B: [
    '       ',
    'hhhhc  ',
    'CCCCcc ',
    'CCCCc c',
    'CCCCcc ',
    ' cccc  ',
    'ccccccc',
  ],
  C: [
    '    Ff ',
    '   FFf ',
    '  FFqf ',
    '  FqFf ',
    ' FFq f ',
    ' Fqff  ',
    ' q     ',
  ],
};

/** 13 × 13 glyphs for the belly close-up. */
const EMBLEM_L: Record<Belly, string[]> = {
  A: [
    '      a      ',
    '     a a     ',
    '     hAa     ',
    '    hAAAa    ',
    '   hAAAAAa   ',
    '   AAAAAAa   ',
    '   AAAAAAa   ',
    '   AAAAAAa   ',
    '  AAAAAAAaa  ',
    ' aAAAAAAAAaa ',
    ' aaaaaaaaaaa ',
    '      dd     ',
    '      dd     ',
  ],
  B: [
    '             ',
    '             ',
    ' hhCCCCCCc   ',
    ' CCCCCCCCcccc',
    ' CCCCCCCCc  c',
    ' CCCCCCCCc  c',
    ' CCCCCCCcc cc',
    '  CCCCCCcccc ',
    '   CCCCcc    ',
    '    cccc     ',
    '             ',
    ' cccccccccc  ',
    '  dddddddd   ',
  ],
  C: [
    '          FFf',
    '        FFFqf',
    '       FFFqFf',
    '      FFFqFFf',
    '     FFFqFFf ',
    '    FFFqFFf  ',
    '    FFqFFf   ',
    '   FFqFff  f ',
    '   FqFff  ff ',
    '   Fqff      ',
    '   qf        ',
    '  q          ',
    ' q           ',
  ],
};

// ---------------------------------------------------------------------------------------------
// Headpieces
// ---------------------------------------------------------------------------------------------

// Characters: cap R red / r rib / w pompom / v pompom shade; funnel S tin / s shade / L light;
// propeller P wood / p wood shade / H hub / h hub shade / k stalk.
const HP_MAP: Record<string, number> = {
  R: 18, r: 17, w: 27, v: 10,
  S: 9, s: 7, L: 10, n: 8,
  P: 16, p: 14, H: 10, h: 8, k: 7,
};

/**
 * Headpieces at the in-world size: three rows each, centred on the crown, bottom row on the
 * head's widest top row. Silhouettes: a low dome with a dot (cap), a brim wider than the head
 * rising to a spout (funnel), a wide bar on a stalk (propeller).
 */
const HEAD_S: Record<1 | 2 | 3, string[]> = {
  1: ['  w  ', ' RRR ', 'rRrRr'],
  2: ['   n   ', '  LSs  ', 'nnnnnnn'],
  3: ['PPpHPPp', '   k   ', '       '],
};

/** Headpieces at the large size (penguinLarge, headgearCloseup). */
const HEAD_L: Record<1 | 2 | 3, string[]> = {
  1: [
    '     wwv     ',
    '    wwwvv    ',
    '     wvv     ',
    '   RRRRRRR   ',
    '  RRRRRRRRr  ',
    ' RRRRRRRRRRr ',
    ' RRRRRRRRRRr ',
    'rRrRrRrRrRrRr',
    'rRrRrRrRrRrRr',
  ],
  2: [
    '      Ls      ',
    '      Ls      ',
    '      Ls      ',
    '     LSSs     ',
    '    LSSSSs    ',
    '   LSSSSSSs   ',
    '  LSSSSSSSSs  ',
    'nnnnnnnnnnnnnn',
    ' ssssssssssss ',
  ],
  3: [
    'pPPPPPPHHPPPPPPp',
    ' pppppphhpppppp ',
    '       kk       ',
    '       kk       ',
    '       kk       ',
  ],
};

/** Headpieces for the workbench tray icons (16 × 12). */
const HEAD_M: Record<1 | 2 | 3, string[]> = {
  1: [
    '    wwv    ',
    '    wvv    ',
    '  RRRRRRr  ',
    ' RRRRRRRRr ',
    ' RRRRRRRRr ',
    'rRrRrRrRrRr',
    'rRrRrRrRrRr',
  ],
  2: [
    '     Ls     ',
    '     Ls     ',
    '    LSSs    ',
    '   LSSSSs   ',
    '  LSSSSSSs  ',
    'nnnnnnnnnnnn',
    ' ssssssssss ',
  ],
  3: [
    'pPPPPPHHPPPPPp',
    ' ppppphhppppp ',
    '      kk      ',
    '      kk      ',
    '     kkkk     ',
  ],
};

// ---------------------------------------------------------------------------------------------
// In-world sprite (10 × 13, anchor (5, 12))
// ---------------------------------------------------------------------------------------------

// Materials: K black, W white, e eye, O beak, F foot, E emblem cell (white unless painted),
// b brass key, s satchel, t strap. Authored per facing; shading is applied afterwards.
const BODY_S: Record<'se' | 'sw', string[]> = {
  se: [
    '          ',
    '          ',
    '    KKK   ',
    '   KKKKK  ',
    ' b KKWeW  ',
    ' bbKKWWWO ',
    ' bKKWWWWt ',
    '  KKEEEWK ',
    ' sKKEEEWK ',
    ' sKKEEEWK ',
    '  KKKWWK  ',
    '   KKKK   ',
    '   FF FF  ',
  ],
  // Not a mirror: the satchel on the unit's right hip shows behind the body on the left,
  // and the key has no room to stand off the back, so it sits close behind the head.
  sw: [
    '          ',
    '          ',
    '    KKK   ',
    '   KKKKK  ',
    '   WeWKKb ',
    '  OWWWKKb ',
    '  tWWWWKK ',
    '  KWEEEKK ',
    ' sKWEEEKK ',
    ' sKWEEEKK ',
    '   KWWKKK ',
    '    KKKK  ',
    '   FF FF  ',
  ],
};

function shadeSmall(rows: string[], ox: number, oy: number, out: Pix): void {
  const at = (x: number, y: number) => (y >= 0 && y < rows.length && x >= 0 && x < rows[y].length ? rows[y][x] : ' ');
  rows.forEach((r, y) => {
    for (let x = 0; x < r.length; x++) {
      const m = r[x];
      if (m === ' ') continue;
      let c: number;
      switch (m) {
        case 'K': {
          // Glossy enamel: a lit rim on the upper left, deeper on the lower right.
          const lit = at(x - 1, y) === ' ' || at(x, y - 1) === ' ';
          const low = at(x + 1, y) === ' ' || at(x, y + 1) === ' ';
          c = lit && y < 9 && x < 6 ? BLK_HI : low && (x > 5 || y > 9) ? BLK_LO : BLK;
          break;
        }
        case 'W':
        case 'E': {
          const right = at(x + 1, y) === 'K' || at(x + 1, y) === ' ';
          c = right || y >= 10 ? WHT_SH : WHT;
          break;
        }
        case 'e':
          c = OUT;
          break;
        case 'O':
          c = ORG;
          break;
        case 'F':
          c = at(x - 1, y) === 'F' ? ORG_SH : ORG;
          break;
        case 'b':
          c = y === 4 ? BRASS_HI : BRASS;
          break;
        case 's':
          c = y === 8 ? BAG_HI : BAG;
          break;
        case 't':
          c = BAG_SH;
          break;
        default:
          c = T;
      }
      put(out, ox + x, oy + y, c);
    }
  });
}

const smallCache = new Map<string, Pix>();

/**
 * In-world sprite: frame 10 × 13 (figure ~11 px), anchor at (5, 12).
 * frame 0–3 = waddle cycle, 4 = still. facing 'se' | 'sw'.
 */
export function penguinSmall(belly: Belly, head: HeadPiece, frame: number, facing: 'se' | 'sw'): Pix {
  const f = ((Math.floor(frame) % 5) + 5) % 5;
  const key = `${belly}${head}${f}${facing}`;
  const hit = smallCache.get(key);
  if (hit) return hit;
  // Waddle: rock to one side with the far foot lifted, pass through centre a pixel higher.
  const sway = [-1, 0, 1, 0, 0][f];
  const lift = [0, -1, 0, -1, 0][f];
  const footUp = [1, 0, -1, 0, 0][f]; // +1 lifts the screen-right foot, -1 the left one
  const rows = BODY_S[facing];
  const body = pix(10, 13);
  // Body without the feet, moved by the sway/lift.
  shadeSmall(rows.slice(0, 12), sway, lift, body);
  // Emblem glyph on the belly.
  const ex = 4 + sway;
  const ey = 7 + lift;
  // (rows 7–9 of the template are the emblem cells)
  stamp(body, EMBLEM_S[belly], ex, ey, EMB[belly]);
  // Headpiece over the crown.
  if (head !== 0) {
    const hp = HEAD_S[head];
    const hw = widthOf(hp);
    const crownX = 5 + sway;
    stamp(body, hp, crownX - Math.floor(hw / 2), 1 + lift, HP_MAP);
  }
  outline(body, OUT);
  // Feet stay planted (the lifted one hovers a pixel), drawn after the outline: amber reads on any floor.
  const feetRow = rows[12];
  for (let x = 0; x < 10; x++) {
    if (feetRow[x] !== 'F') continue;
    const right = x >= 5;
    const up = (footUp > 0 && right) || (footUp < 0 && !right) ? 1 : 0;
    put(body, x, 12 - up, feetRow[x - 1] === 'F' ? ORG_SH : ORG);
  }
  smallCache.set(key, body);
  return body;
}

// ---------------------------------------------------------------------------------------------
// Large penguin (28 × 34, facing the viewer)
// ---------------------------------------------------------------------------------------------

function drawEmblemPlate(a: Pix, belly: Belly, cx: number, cy: number, rx: number, ry: number, glyph: string[]): void {
  // An oval dark enamel medal with a light steel rim catching the key light.
  ellipse(a, cx, cy, rx, ry, (nx, ny) => {
    const d = Math.hypot(nx, ny);
    if (d > 0.82) return nx + ny < -0.3 ? 10 : nx + ny > 0.5 ? 7 : 9;
    return 2;
  });
  const gw = widthOf(glyph);
  stamp(a, glyph, Math.round(cx - gw / 2), Math.round(cy - glyph.length / 2), EMB[belly]);
}

function largeBody(belly: Belly, sway: number, lift: number): Pix {
  const a = pix(28, 34);
  const cx = 14 + sway;
  // Flippers (behind the body edge), the wind-up key behind the right shoulder.
  const back = pix(28, 34);
  ellipse(back, cx - 10, 22 + lift, 2.2, 5.5, (nx, ny) => (nx + ny < -0.4 ? BLK_HI : BLK));
  ellipse(back, cx + 10, 22 + lift, 2.2, 5.5, (nx, ny) => (nx + ny > 0.2 ? BLK_LO : BLK));
  // Brass key: a shaft and a butterfly bow peeking over the right shoulder.
  stamp(back, [' BB  BB ', 'BBbbbbBb', 'Bbb  bbb', ' bb  bb ', '   bb   ', '   bb   '], cx + 4, 5 + lift, { B: BRASS_HI, b: BRASS });
  outline(back, OUT);
  over(a, back);

  const body = pix(28, 34);
  // Body egg and head ball, glossy black enamel lit from the upper left.
  const blk = (nx: number, ny: number) => {
    const l = -nx * 0.7 - ny * 0.7;
    return l > 0.75 ? 6 : l > 0.45 ? BLK_HI : l < -0.55 ? BLK_LO : BLK;
  };
  ellipse(body, cx, 22.5 + lift, 10, 10, blk);
  ellipse(body, cx, 12 + lift, 7.5, 7, blk);
  // White belly and face mask.
  ellipse(body, cx, 23.5 + lift, 7.2, 8.2, (nx, ny) => (nx * 0.6 + ny * 0.8 > 0.55 ? WHT_SH : WHT));
  ellipse(body, cx - 2.6, 12.5 + lift, 2.6, 2.8, (nx, ny) => (nx + ny > 0.9 ? WHT_SH : WHT));
  ellipse(body, cx + 2.6, 12.5 + lift, 2.6, 2.8, (nx, ny) => (nx + ny > 0.9 ? WHT_SH : WHT));
  ellipse(body, cx, 14.8 + lift, 4.2, 1.8, () => WHT);
  // Eyes with a glint, and the beak.
  for (const s of [-1, 1]) {
    put(body, cx + s * 2.6 - 0.5, 12 + lift, OUT);
    put(body, cx + s * 2.6 - 0.5, 13 + lift, OUT);
    put(body, cx + s * 2.6 + 0.5, 12 + lift, OUT);
    put(body, cx + s * 2.6 + 0.5, 13 + lift, OUT);
    put(body, cx + s * 2.6 - 0.5, 12 + lift, WHT);
  }
  stamp(body, ['OOO', ' o '], cx - 1, 14 + lift, { O: ORG, o: ORG_SH });
  // Satchel strap from the bag up the flank to the unit's right shoulder (viewer's left).
  for (let k = 0; k <= 8; k++) put(body, cx - 6 - Math.round(k * 0.25), 15 + lift + k, k < 2 ? BAG : BAG_SH);
  drawEmblemPlate(body, belly, cx, 24.5 + lift, 5, 5.6, EMBLEM_M[belly]);
  outline(body, OUT);
  over(a, body);

  // Satchel on the unit's right hip (viewer's left) with an envelope peeking out.
  const bag = pix(28, 34);
  stamp(bag, ['  wwww ', 'HHHHHHH', 'hhhhhhH', 'BBBBBBh', 'BBBBBBh', 'BBBBBhh'], cx - 13, 24 + lift, { H: BAG_HI, h: BAG, B: BAG, w: WHT });
  stamp(bag, ['      ', '      ', '      ', '      ', 'bbbbb '], cx - 13, 24 + lift, { b: BAG_SH });
  outline(bag, OUT);
  over(a, bag);
  return a;
}

/** Close-up for puzzle panels: 28 × 34, facing the viewer, centred, feet at the bottom. */
export function penguinLarge(belly: Belly, head: HeadPiece, opts?: { waddle?: number; highlight?: boolean }): Pix {
  const w = opts?.waddle;
  const phase = w === undefined ? -1 : ((Math.floor(w) % 4) + 4) % 4;
  const sway = phase < 0 ? 0 : [-1, 0, 1, 0][phase];
  const lift = phase < 0 ? 0 : [0, -1, 0, -1][phase];
  const a = largeBody(belly, sway, lift);
  if (head !== 0) {
    const hp = pix(28, 34);
    const rows = HEAD_L[head];
    const hw = widthOf(rows);
    const bottom = head === 3 ? 7 : 8;
    stamp(hp, rows, Math.round(14 + sway - hw / 2), bottom + lift - rows.length + 1, HP_MAP);
    outline(hp, OUT);
    over(a, hp);
  }
  // Feet: amber, planted; the off foot lifts a pixel mid-waddle.
  const feet = pix(28, 34);
  for (const s of [-1, 1]) {
    const up = (phase === 0 && s > 0) || (phase === 2 && s < 0) ? 1 : 0;
    const fx = 14 + s * 4;
    stamp(feet, ['OOOOo', 'oOOoo'], fx - 2, 32 - up, { O: ORG, o: ORG_SH });
  }
  outline(feet, OUT);
  over(a, feet, 0, 0);
  if (opts?.highlight) {
    // Selection ring: one amber pixel outside the outline all around.
    const ring = new Uint8Array(a.data);
    for (let y = 0; y < a.h; y++) {
      for (let x = 0; x < a.w; x++) {
        if (a.data[y * a.w + x] !== T) continue;
        if (get(a, x - 1, y) === OUT || get(a, x + 1, y) === OUT || get(a, x, y - 1) === OUT || get(a, x, y + 1) === OUT) ring[y * a.w + x] = 26;
      }
    }
    a.data = ring;
  }
  return a;
}

// ---------------------------------------------------------------------------------------------
// Close-ups for the private viewers (28 × 20, one shared plain background)
// ---------------------------------------------------------------------------------------------

const CLOSE_BG = 4;

function closeBackground(): Pix {
  // Plain and identical for every close-up: flat steel with a soft dark frame.
  const a = pix(28, 20, CLOSE_BG);
  for (let x = 0; x < 28; x++) {
    put(a, x, 0, 2);
    put(a, x, 19, 2);
  }
  for (let y = 0; y < 20; y++) {
    put(a, 0, y, 2);
    put(a, 27, y, 2);
  }
  return a;
}

/** Headpieces drawn large for the close-up, centred on x = 14 with their base on `base`. */
function drawHeadXL(a: Pix, head: 1 | 2 | 3, base: number): void {
  const cx = 14;
  if (head === 1) {
    // Knitted cap: a ribbed band, a soft dome with a few stitch marks, a fat pompom.
    ellipse(a, cx, base - 3, 10.5, 9, (nx, ny, x, y) => {
      if (y > base - 4) return T;
      const l = -nx * 0.7 - ny * 0.7;
      if ((x + y) % 4 === 0 && (y % 3 === 0)) return 17;
      return l > 0.55 ? 19 : l < -0.35 ? 17 : 18;
    });
    for (let y = base - 3; y <= base; y++) {
      for (let x = cx - 10; x <= cx + 10; x++) put(a, x, y, (x & 1) === 0 ? (x > cx + 6 ? 17 : 18) : 17);
    }
    ellipse(a, cx, base - 12.5, 3.2, 3, (nx, ny) => (nx + ny > 0.5 ? 10 : 27));
  } else if (head === 2) {
    // Upside-down tin funnel: wide brim on the head, a cone, the thin spout on top.
    for (let y = base - 9; y <= base - 2; y++) {
      const t = (y - (base - 9)) / 7;
      const hw = 2 + t * 7.5;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - (cx - hw)) / (2 * hw);
        put(a, x, y, u < 0.2 ? 10 : u < 0.55 ? 9 : u < 0.85 ? 8 : 7);
      }
    }
    for (let y = base - 16; y <= base - 9; y++) {
      put(a, cx - 1, y, 10);
      put(a, cx, y, 8);
      put(a, cx + 1, y, 7);
    }
    put(a, cx - 1, base - 16, 9);
    put(a, cx + 1, base - 16, 6);
    for (let x = cx - 11; x <= cx + 11; x++) {
      put(a, x, base - 1, x < cx - 6 ? 9 : 8);
      put(a, x, base, x < cx + 7 ? 7 : 6);
    }
  } else {
    // Little wooden propeller on a steel stalk.
    for (let y = base - 6; y <= base; y++) {
      put(a, cx - 1, y, 9);
      put(a, cx, y, 7);
    }
    ellipse(a, cx - 6.5, base - 8.5, 6.5, 1.8, (_nx, ny) => (ny < -0.2 ? 26 : ny > 0.4 ? 14 : 16));
    ellipse(a, cx + 6, base - 8, 6.5, 1.8, (_nx, ny) => (ny < -0.3 ? 16 : ny > 0.3 ? 13 : 14));
    ellipse(a, cx - 0.5, base - 8.5, 2, 2, (nx, ny) => (nx + ny < 0 ? 10 : 8));
  }
}

/** Close-up of the headgear only: the crown of a head (no eyes, no beak) and what it wears. */
export function headgearCloseup(head: HeadPiece): Pix {
  const a = closeBackground();
  const crown = pix(28, 20);
  // The crown, symmetric, filling the bottom of the view.
  ellipse(crown, 14, 25, 12, 9, (nx, ny) => {
    const l = -nx * 0.7 - ny * 0.7;
    return l > 0.55 ? BLK_HI : l < -0.3 ? BLK_LO : BLK;
  });
  // The fitting socket on top of every head.
  stamp(crown, ['nSSn', 'snns'], 12, 16, HP_MAP);
  outline(crown, OUT);
  over(a, crown);
  if (head !== 0) {
    const hp = pix(28, 20);
    drawHeadXL(hp, head, 17);
    outline(hp, OUT);
    over(a, hp);
  }
  return a;
}

/** Close-up of the belly emblem only: white enamel, the plate and its glyph, symmetric. */
export function bellyCloseup(belly: Belly): Pix {
  const a = closeBackground();
  const layer = pix(28, 20);
  ellipse(layer, 14, 10, 13, 13, () => BLK);
  ellipse(layer, 14, 10, 10.5, 12, (nx, ny) => (nx * 0.6 + ny * 0.8 > 0.7 ? WHT_SH : WHT));
  drawEmblemPlate(layer, belly, 14, 10, 8.6, 9.4, EMBLEM_L[belly]);
  over(a, layer);
  return a;
}

// ---------------------------------------------------------------------------------------------
// Workbench tray (16 × 12)
// ---------------------------------------------------------------------------------------------

/** Loose headpieces for the workbench tray (16 × 12 each, centred). 0 gives the empty socket. */
export function headpieceIcon(head: HeadPiece): Pix {
  if (head === 0) return emptySocketIcon();
  const a = pix(16, 12);
  const rows = HEAD_M[head];
  const hw = widthOf(rows);
  stamp(a, rows, Math.floor((16 - hw) / 2), Math.floor((12 - rows.length) / 2), HP_MAP);
  outline(a, OUT);
  return a;
}

/** The empty tray socket a headpiece leaves behind (16 × 12). */
export function emptySocketIcon(): Pix {
  const a = pix(16, 12);
  // A shallow round recess seen from slightly above: steel rim, dark hollow, lit far wall.
  ellipse(a, 8, 6.5, 6.5, 3.6, (nx, ny) => {
    const d = Math.hypot(nx, ny);
    if (d > 0.72) return ny < -0.2 ? 7 : ny > 0.3 ? 10 : 9;
    return ny < -0.25 ? 4 : 1;
  });
  outline(a, OUT);
  return a;
}
