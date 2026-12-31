/**
 * RÄTSEL 1 „Der Grüne Wald“ as a handheld: a small green screen, four arrows, and the
 * contrast wheel on the side. A tap on the screen walks there. Whatever has been on the
 * screen once leaves an after-image, as such screens did, so nobody has to remember it.
 */

import { C } from '../../art/palette';
import { act, allGot, at, isDone, items, replay, SCREENS, solve, startOf, visible, walk, walkable, width, type Act, type Contrast, type Refusal } from '../../game/puzzles/k3/kontrast';
import { arrowHead, bevel, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { big, helpOf, zahl, type BoardOpts } from '../k2/draw';
import { once, spriteC, type Ink } from './draw';

const W = 206;
const LCD = { x: 5, y: 12, w: 134, h: 100 };
const SIDE = { x: 146, w: 55 };
const BTN_Y = 120;
const H = BTN_Y + 35;
const STEP_MS = 85;

export interface KontrastOpts extends BoardOpts {
  round: number;
  acts: Act[];
  onChange: (round: number, acts: Act[]) => void;
  onSolved: () => void;
}

const TITLE = ['BILD 1 · WIESE', 'BILD 2 · WALD', 'BILD 3 · DIE LETZTE INSEL'];
const ORDER: Array<'l' | 'u' | 'd' | 'r'> = ['l', 'u', 'd', 'r'];
const VEC = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] } as const;
const NAME: Record<Act, string> = { u: 'hoch', d: 'runter', l: 'links', r: 'rechts', '+': 'Kontrast stärker', '-': 'Kontrast schwächer' };
const LEVEL = ['', 'schwach', 'normal', 'stark'];

const G: Ink = { '#': C.G0, '+': C.G1, '-': C.G2 };
const HERO = ['...###...', '..#####..', '#########', '..#---#..', '..#-#-#..', '..#---#..', '.#######.', '##-###-##', '..#####..', '..##.##..', '..##.##..'];
const HOUSE = ['....#....', '...###...', '..#####..', '.#######.', '#########', '.#-----#.', '.#-###-#.', '.#-#+#-#.', '.#-###-#.', '.#-###-#.'];
const SHROOM = ['..####..', '.#--#-#.', '#-#--#-#', '########', '...--...', '..#--#..', '..####..'];
const HEDGE = ['.##..##.', '########', '##-##-##', '########', '########', '#-####-#', '########', '.######.'];
/** The same hedge for the cells of the later screens (14 to 19 pixels). Drawn, not stretched: at one and a half its dots came out in four sizes. */
const HEDGE_MID = ['.####..####.', '############', '############', '###--##--###', '############', '############', '############', '############', '#--######--#', '############', '############', '.##########.'];

export function kontrastPanel(o: KontrastOpts): PixelPanel {
  let round = o.round;
  let acts = o.acts.slice();
  let done = false;
  let no: { why: Refusal; a: Act; t: number } | null = null;
  let path: Act[] = [];
  let timer = 0;

  const scr = () => SCREENS[round];
  const pos = () => replay(scr(), acts)!;
  const geo = () => {
    const w = width(scr());
    const h = scr().rows.length;
    const c = Math.min(Math.floor(LCD.w / w), Math.floor(LCD.h / h));
    return { w, h, c, x: LCD.x + Math.floor((LCD.w - w * c) / 2), y: LCD.y + Math.floor((LCD.h - h * c) / 2) };
  };

  function water(b: Buf, x: number, y: number, c: number, t: number): void {
    rect(b, x, y, c, c, C.G0);
    const p = o.reducedMotion ? 0 : Math.floor(t / 600) % 4;
    for (let j = 2; j < c; j += 5) for (let i = 0; i < c; i++) if ((i + j + p * 2) % 9 < 3) px(b, x + i, y + j + ((i + j) % 9 === 1 ? 0 : 1), C.G1);
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    const s = scr();
    const p = pos();
    const g = geo();
    // The case.
    dither(b, 0, 0, W, H, C.S6, C.S7, 0.35);
    frame(b, 0, 0, W, H, C.S3);
    bevel(b, LCD.x - 3, LCD.y - 9, LCD.w + 6, LCD.h + 12, C.S2, C.S4, C.VOID, C.S1);
    text(b, 'VIER FARBEN REICHEN', LCD.x + 22, LCD.y - 7, C.S7);
    rect(b, LCD.x + 4, LCD.y - 6, 4, 4, p.turns < s.battery ? C.RED : C.RED_D);
    dither(b, LCD.x, LCD.y, LCD.w, LCD.h, C.G2, C.G1, 0.12);
    s.rows.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        const X = g.x + x * g.c;
        const Y = g.y + y * g.c;
        const wet = ch === '#' || ch === 'b' || ch === 'B';
        if (wet) water(b, X, Y, g.c, t);
        else dither(b, X, Y, g.c, g.c, C.MINT, C.G2, (x + y) % 2 ? 0.16 : 0.06);
        const pale = ch === 'h' || ch === 'b';
        if (ch === 'h' || ch === 'H') {
          if (visible(ch, p.k)) {
            const ink: Ink = pale ? { '#': C.G2, '-': C.MINT } : { '#': p.k === 3 ? C.G0 : C.G1, '-': C.G2 };
            const k = g.c >= 20 ? 2 : 1;
            spriteC(b, k === 1 && g.c >= 14 ? HEDGE_MID : HEDGE, X + g.c / 2, Y + g.c / 2, { k, ink });
            frame(b, X + 1, Y + 1, g.c - 2, g.c - 2, ink['#']);
          } else ghost(b, X, Y, g.c, C.G1, pale ? 3 : 2);
        }
        if (ch === 'b' || ch === 'B') {
          if (visible(ch, p.k)) {
            const c1 = pale ? C.G2 : p.k === 3 ? C.MINT : C.G2;
            for (let k = 0; k < 4; k++) {
              const w = Math.floor((g.c - 2) / 4);
              rect(b, X + 1 + k * w, Y + 1, w - 1, g.c - 2, c1);
              rect(b, X + 1 + k * w, Y + g.c - 3, w - 1, 1, C.G1);
            }
          } else ghost(b, X, Y, g.c, C.G2, pale ? 3 : 2);
        }
        const k = g.c >= 20 ? 2 : 1;
        if (ch === 'Z') spriteC(b, HOUSE, X + g.c / 2, Y + g.c / 2, { k, ink: { ...G, '-': C.MINT } });
        if (ch === 'o' && !(p.got & (1 << items(s).indexOf(y * g.w + x)))) spriteC(b, SHROOM, X + g.c / 2, Y + g.c / 2, { k, ink: { ...G, '-': C.MINT } });
      }),
    );
    const hx = g.x + (p.cell % g.w) * g.c;
    const hy = g.y + Math.floor(p.cell / g.w) * g.c;
    const k = g.c >= 20 ? 2 : 1;
    let sx = 0;
    let sy = 0;
    if (no && !o.reducedMotion && no.a !== '+' && no.a !== '-') {
      const q = Math.sin(Math.min(1, (performance.now() - no.t) / 160) * Math.PI) * 2;
      sx = VEC[no.a][0] * q;
      sy = VEC[no.a][1] * q;
    }
    spriteC(b, HERO, hx + g.c / 2 + sx, hy + g.c / 2 + sy - (o.reducedMotion ? 0 : Math.floor(t / 400) % 2), { k, ink: { '#': C.G0, '-': C.MINT } });
    if (done) {
      rect(b, LCD.x + 18, LCD.y + 38, LCD.w - 36, 22, C.G0);
      frame(b, LCD.x + 19, LCD.y + 39, LCD.w - 38, 20, C.MINT);
      textC(b, round === 2 ? 'ENDE GUT!' : 'GESCHAFFT!', LCD.x + LCD.w / 2, LCD.y + 46, C.MINT);
    }
    // The wheel: two buttons and a scale of three steps between them.
    text(b, 'KONTRAST', SIDE.x + 4, 5, C.S2);
    for (const a of ['+', '-'] as const) {
      const r = wheel(a);
      const off = done || (a === '+' ? p.k === 3 : p.k === 1) || p.turns >= s.battery;
      bevel(b, r.x, r.y, r.w, r.h, off ? C.S5 : C.S3, off ? C.S6 : C.S5, C.S2, focus === a ? C.WHITE : C.VOID);
      for (let i = 3; i < r.w - 3; i += 4) rect(b, r.x + i, r.y + 3, 1, r.h - 6, off ? C.S6 : C.S4);
      big(b, a, r.x + r.w / 2 - 4, r.y + r.h / 2 - 6, off ? C.S7 : C.WHITE, 2);
    }
    for (let i = 1; i <= 3; i++) {
      const x = SIDE.x + (i - 1) * 19;
      const on = p.k === i;
      rect(b, x, 45, 17, 14, on ? C.G0 : C.S5);
      frame(b, x, 45, 17, 14, on ? C.MINT : C.S4);
      // Little pictures of what each step shows: one, two or three dots.
      for (let q = 0; q < 3; q++) rect(b, x + 3 + q * 4, 50, 3, 4, q < i ? (on ? C.MINT : C.S7) : on ? C.G1 : C.S4);
    }
    text(b, 'BATTERIE', SIDE.x + 4, 98, C.S2);
    const left = s.battery - p.turns;
    const w = Math.min(7, Math.floor((SIDE.w - 2) / s.battery));
    for (let i = 0; i < s.battery; i++) rect(b, SIDE.x + 1 + i * w, 105, w - 1, 7, i < left ? (left <= 2 ? C.RED : C.G2) : C.S4);
    ORDER.forEach((d, i) => {
      const r = btn(i);
      bevel(b, r.x, r.y, r.w, r.h, C.S2, C.S4, C.S1, focus === `d.${d}` ? C.WHITE : C.VOID);
      const [dx, dy] = VEC[d];
      arrowHead(b, r.x + r.w / 2 + dx * 7, r.y + r.h / 2 + dy * 7, dx, dy, C.S8, 9);
    });
  }
  /**
   * Something that is there but cannot be seen at this contrast: four faint corners, and as many dots as the
   * step of the wheel at which it shows (two: from "normal", three: only at "stark"). Nothing on the screen is
   * hidden from the player, so every turn of the wheel can be planned before the battery pays for it.
   */
  function ghost(b: Buf, x: number, y: number, c: number, col: number, from = 0): void {
    for (const [i, j] of [[2, 2], [c - 3, 2], [2, c - 3], [c - 3, c - 3]]) {
      px(b, x + i, y + j, col);
      px(b, x + i + (i < c / 2 ? 1 : -1), y + j, col);
      px(b, x + i, y + j + (j < c / 2 ? 1 : -1), col);
    }
    const w = from * 3 - 1;
    for (let k = 0; k < from; k++) rect(b, x + Math.floor((c - w) / 2) + k * 3, y + Math.floor(c / 2) - 1, 2, 2, col);
  }

  const btn = (i: number) => ({ x: 3 + i * 51, y: BTN_Y, w: 47, h: 32 });
  const wheel = (a: '+' | '-') => ({ x: SIDE.x, y: a === '+' ? 12 : 62, w: SIDE.w, h: 31 });

  const hits = (): Hit[] => [
    ...(['+', '-'] as const).map((a): Hit => ({ id: a, ...wheel(a), label: `${NAME[a]} (jetzt ${LEVEL[pos().k]})`, disabled: done, onClick: () => press(a) })),
    ...ORDER.map((d, i): Hit => ({ id: `d.${d}`, ...btn(i), label: `Gehen: ${NAME[d]}`, disabled: done, onClick: () => press(d) })),
  ];

  function press(a: Act): void {
    path = [];
    go(a);
  }

  function go(a: Act): boolean {
    if (done) return false;
    const p = pos();
    const q = act(scr(), p, a);
    if (typeof q === 'string') {
      no = { why: q, a, t: performance.now() };
      o.sfx('thud', { volume: 0.25 });
      panel.update();
      return false;
    }
    no = null;
    acts = [...acts, a];
    if (a === '+' || a === '-') o.sfx('dial', { volume: 0.5, rate: 0.8 + q.k * 0.15 });
    else o.sfx(q.got !== p.got ? 'tink' : 'blip', { volume: q.got !== p.got ? 0.6 : 0.25 });
    o.onChange(round, acts);
    if (isDone(scr(), q)) finish();
    panel.update();
    return true;
  }

  function follow(): void {
    window.clearTimeout(timer);
    const a = path.shift();
    if (!a || !go(a)) return;
    timer = window.setTimeout(follow, o.reducedMotion ? 0 : STEP_MS);
  }

  function finish(): void {
    done = true;
    path = [];
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), 80);
    window.setTimeout(
      () => {
        if (round === SCREENS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        acts = [];
        done = false;
        no = null;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 700 : 1300,
    );
  }

  const WHY: Record<Refusal, string> = {
    rand: 'Hier hört der Bildschirm auf.',
    wasser: 'Da ist Wasser. Der Wanderer kann vieles, aber nicht schwimmen.',
    hecke: 'Da steht eine Hecke. Solange man sie sieht, ist sie da.',
    steg: 'Da war ein Steg. Bei diesem Kontrast sieht man ihn nicht, also ist da nur Wasser.',
    anschlag: 'Weiter lässt sich das Rad nicht drehen.',
    batterie: 'Die Batterie ist leer: Das Rad dreht sich nicht mehr. Nimm Schritte zurück oder fang von vorn an.',
    waechst: 'Das Rad klemmt: Genau unter dem Wanderer würde jetzt eine Hecke auftauchen. Geh erst ein Feld weiter.',
    weg: 'Das Rad klemmt: Der Steg unter dem Wanderer würde verschwinden. Geh erst an Land.',
  };

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const p = pos();
    const s = scr();
    if (done) return [[round === 2 ? 'Der Wanderer ist zu Hause. Nach all den Jahren.' : 'Der Wanderer ist angekommen. Weiter geht’s!', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (no) out.push([WHY[no.why], 'err']);
    const miss = items(s).length - [...items(s)].filter((_, i) => p.got & (1 << i)).length;
    out.push(`Kontrast: ${LEVEL[p.k]}. ${p.k === 1 ? 'Nur ganz dunkle Dinge sind da.' : p.k === 2 ? 'Alles bis auf die ganz blassen Dinge ist da.' : 'Alles ist da, auch das Blasse.'}`);
    if (miss) out.push(`Noch ${zahl(miss, 'ein')} ${miss === 1 ? 'Pilz' : 'Pilze'}, dann nach Hause.`);
    else if (!allGot(s, p) || at(s, p.cell) !== 'Z') out.push('Alle Pilze sind im Korb. Ab nach Hause!');
    out.push(s.battery - p.turns > 0 ? `Die Batterie reicht noch für ${zahl(s.battery - p.turns, 'eine')} ${s.battery - p.turns === 1 ? 'Drehung' : 'Drehungen'} am Rad.` : 'Die Batterie ist leer. Laufen geht noch, drehen nicht mehr.');
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1) return 'Hecken und Stege wollen das Gegenteil: Eine Hecke ist im Weg, solange man sie sieht. Ein Steg trägt nur, solange man ihn sieht. Schau vor jeder Drehung, was davon als Nächstes kommt.';
    if (stage === 2) return 'Drehen geht nur, wo der Wanderer sicher steht: auf der Wiese, auf dem Startfeld, bei einem Pilz. Zwischen einem Steg und einer Hecke braucht es also immer ein freies Feld. Plan den Weg von einem sicheren Feld zum nächsten.';
    return third();
  }
  /** The third help searches the whole screen, and after a wrong turn every earlier position as well: once per position is enough. */
  const third = once(() => `${round}:${acts.join('')}`, () => nextLeg());
  function nextLeg(): string {
    const way = solve(scr(), pos());
    // He is at home already (the board was closed before the next screen came): there is no next leg to name.
    if (way && !way.length) return 'Hier ist nichts mehr zu tun: Der Wanderer ist zu Hause.';
    const turns = way?.filter((a) => a === '+' || a === '-').length ?? Infinity;
    if (!way || turns > scr().battery - pos().turns) {
      for (let k = acts.length - 1; k >= 0; k--) {
        const q = replay(scr(), acts.slice(0, k))!;
        const w = solve(scr(), q);
        if (w && w.filter((a) => a === '+' || a === '-').length <= scr().battery - q.turns) return `Von hier reicht die Batterie nicht mehr. Nimm ${acts.length - k === 1 ? 'einen Schritt' : `${acts.length - k} Schritte`} zurück.`;
      }
      return 'Fang noch einmal von vorn an.';
    }
    // The next leg: a walk, then one turn.
    const i = way.findIndex((a) => a === '+' || a === '-');
    const leg = way.slice(0, i < 0 ? way.length : i);
    const words = short(leg);
    if (i < 0) return `Du musst nicht mehr drehen. ${words ? `Geh ${words}.` : ''}`;
    return `${words ? `Geh ${words}. Dann dreh` : 'Dreh jetzt'} den Kontrast auf ${LEVEL[(leg.length ? replay(scr(), [...acts, ...leg])!.k : pos().k) + (way[i] === '+' ? 1 : -1)]}. Danach brauchst du noch ${turns - 1 === 0 ? 'keine Drehung' : turns - 1 === 1 ? 'eine Drehung' : `${turns - 1} Drehungen`}.`;
  }
  const short = (leg: Act[]): string => {
    const out: string[] = [];
    for (let i = 0; i < leg.length; ) {
      let n = i;
      while (n < leg.length && leg[n] === leg[i]) n++;
      out.push(`${n - i > 1 ? `${n - i}-mal ` : ''}${NAME[leg[i]]}`);
      i = n;
    }
    return out.join(', ');
  };

  const back = (n: number) => {
    path = [];
    acts = acts.slice(0, Math.max(0, acts.length - n));
    no = null;
    o.sfx('click');
    o.onChange(round, acts);
    panel.update();
  };
  /** Back to where the last walk or turn began: single steps would be a lot of clicking. */
  const undoLength = (): number => {
    let n = 1;
    const wheelTurn = (a: Act) => a === '+' || a === '-';
    if (acts.length && !wheelTurn(acts[acts.length - 1])) while (n < acts.length && acts[acts.length - 1 - n] === acts[acts.length - 1]) n++;
    return n;
  };

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'kontrast',
    tag: '◤ DER GRÜNE WALD',
    title: () => TITLE[round],
    aria: 'Taschenspiel: den Wanderer mit dem Kontrastrad nach Hause bringen',
    w: W,
    h: H,
    goal: () => 'Sammle alle Pilze und bring den Wanderer nach Hause.',
    steps: () => [
      'Was man auf dem Bildschirm nicht sieht, ist nicht da. Sichtbare Hecken sind im Weg, nur sichtbare Stege tragen.',
      'Mit + und − drehst du am Kontrast. Jede Drehung kostet einen Strich Batterie.',
      'Laufen kostet nichts: mit den Pfeilen oder mit einem Tipp auf ein Feld.',
    ],
    legend: () => [
      { icon: (b) => (rect(b, 0, 0, 34, 16, C.MINT), spriteC(b, HEDGE, 8, 8, { ink: { '#': C.G1, '-': C.G2 } }), spriteC(b, HEDGE, 25, 8, { ink: { '#': C.G2, '-': C.MINT } })), w: 34, h: 16, text: 'Hecken: die dunkle sieht man ab „normal“, die blasse nur bei „stark“.' },
      {
        icon: (b) => {
          rect(b, 0, 0, 34, 16, C.G0);
          for (const [x, c] of [[2, C.MINT], [19, C.G2]]) for (let k = 0; k < 4; k++) rect(b, x + k * 3, 2, 2, 12, c);
        },
        w: 34,
        h: 16,
        text: 'Stege: der helle trägt ab „normal“, der blasse nur bei „stark“.',
      },
      { icon: (b) => (rect(b, 0, 0, 34, 16, C.MINT), ghost(b, 1, 1, 14, C.G1, 2), ghost(b, 18, 1, 14, C.G1, 3)), w: 34, h: 16, text: 'Vier blasse Ecken: Da ist etwas, das man gerade nicht sieht. Zwei Punkte: ab „normal“ ist es da. Drei Punkte: erst bei „stark“.' },
    ],
    draw,
    hits,
    readout,
    actions: () => [
      { id: 'undo', label: '↶ Rückgängig', key: 'U', disabled: !acts.length || done, onClick: () => back(undoLength()) },
      { id: 'reset', label: 'Von vorn', disabled: !acts.length || done, onClick: () => back(acts.length) },
    ],
    help,
    onClose: () => {
      window.clearTimeout(timer);
      o.onClose();
    },
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion || path.length > 0,
    finishing: () => done,
    onArrow: (d) => press(({ up: 'u', down: 'd', left: 'l', right: 'r' } as const)[d]),
  });
  panel.el.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '+' || e.key === '-') press(e.key);
    const d = ({ KeyW: 'u', KeyS: 'd', KeyA: 'l', KeyD: 'r' } as const)[e.code as 'KeyW'];
    if (d) press(d);
  });
  // A tap on the screen walks there, as far as that is possible at this contrast.
  const canvas = panel.el.querySelector('canvas')!;
  canvas.addEventListener('click', (e) => {
    if (done) return;
    const r = canvas.getBoundingClientRect();
    const g = geo();
    const x = Math.floor((((e.clientX - r.left) / r.width) * W - g.x) / g.c);
    const y = Math.floor((((e.clientY - r.top) / r.height) * H - g.y) / g.c);
    if (x < 0 || y < 0 || x >= g.w || y >= g.h) return;
    const to = y * g.w + x;
    const p = pos();
    const way = walk(scr(), p, to);
    if (way) {
      path = way;
      follow();
      return;
    }
    const ch = at(scr(), to);
    no = { why: ch === '#' ? 'wasser' : !walkable(ch, p.k as Contrast) ? (ch === 'h' || ch === 'H' ? 'hecke' : 'steg') : 'hecke', a: '+', t: performance.now() };
    if (walkable(ch, p.k)) no = null;
    o.sfx('thud', { volume: 0.25 });
    panel.update();
  });
  // However the board goes away (its own button, Esc, or the main menu closing everything): a walk that was tapped ends with it.
  const destroy = panel.destroy;
  panel.destroy = () => {
    window.clearTimeout(timer);
    path = [];
    destroy();
  };
  // Saved with the wanderer at home, closed before the next screen came: the screen ends now, by itself.
  if (isDone(scr(), pos())) {
    finish();
    panel.update();
  }
  void startOf;
  return panel;
}
