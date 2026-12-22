/**
 * RÄTSEL 4 „Zwei Schlösser, eine Kiste“: the table in the break room, seen shift after shift.
 * Whoever is on duty stands in the light; what can be done right now is written on the buttons.
 */

import { C } from '../../art/palette';
import { ACTS, arrived, DING_VON, inBox, locked, onDuty, other, plan, refuse, replay, step, VORGAENGE, type Act, type Ding, type Lage, type Who } from '../../game/puzzles/k0/kiste';
import { bevel, frame, heart, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { helpOf, type BoardOpts } from '../k2/draw';
import { sprite, type Ink } from '../k3/draw';
import { SCHICHT, zeichen } from './draw';

const W = 206;
const H = 120;
const TABLE = 104;
const NAME: Record<Who, string> = { F: 'Früh', N: 'Nacht' };
const FARBE: Record<Who, string> = { F: 'gelbe', N: 'blaue' };
const DING: Record<Ding, { die: string; kurz: string }> = { schoko: { die: 'die Schokolade', kurz: 'Schokolade' }, muetze: { die: 'die Mütze', kurz: 'Mütze' } };
const TITLE = ['VORGANG 40-A', 'VORGANG 40-B'];

const LOCK_ZU = ['...kkkkk...', '..kwwwwwk..', '.kwkkkkkwk.', '.kwk...kwk.', '.kwk...kwk.', 'kkkkkkkkkkk', 'kBAAAAAAAbk', 'kAAAAAAAAbk', 'kAAAkkkAAbk', 'kAAAkkkAAbk', 'kAAAAkAAAbk', 'kbbbbbbbbbk', 'kkkkkkkkkkk'];
const LOCK_AUF = ['kkkkk......', 'kwwwwwk....', 'kwkkkkwk...', 'kwk...kwk..', 'kkk...kwk..', '..kkkkkkkkkkk', '..kBAAAAAAAbk', '..kAAAAAAAAbk', '..kAAAkkkAAbk', '..kAAAkkkAAbk', '..kAAAAkAAAbk', '..kbbbbbbbbbk', '..kkkkkkkkkkk'].map((r) => r.padEnd(13, '.'));
const SCHOKO = ['kkkkkkkkkkkkkkkkk', 'krRRRRRRRRkbobokk', 'krRWWWWWRRkoboobk', 'krRRRRRRRRkbobokk', 'krRWWWRRRRkoboobk', 'krrrrrrrrrkbobokk', 'kkkkkkkkkkkkkkkkk'];
const MUETZE = ['......kk......', '.....kMMk.....', '....kkkkkk....', '..kkmMmMmMkk..', '.kmMmMmMmMmMk.', '.kMmMmMmMmMmk.', 'kkkkkkkkkkkkkk', 'kMMMMMMMMMMMMk', 'kGMGMGMGMGMGMk', 'kkkkkkkkkkkkkk'];
const lockInk = (w: Who): Ink => ({ k: C.VOID, w: C.S9, B: C.WHITE, A: SCHICHT[w].hell, b: SCHICHT[w].mitte });

export interface KisteOpts extends BoardOpts {
  round: number;
  acts: Act[];
  onChange: (round: number, acts: Act[]) => void;
  onSolved: () => void;
}

export function kistePanel(o: KisteOpts): PixelPanel {
  let round = o.round;
  let acts = o.acts.slice();
  let done = false;
  let note: [string, 'ok' | 'err'] | null = null;
  /** T-01 tidies up between two shifts. */
  let sweep = -1;

  const v = () => VORGAENGE[round];
  const lage = (): Lage => replay(v(), acts)!;
  const over = (l: Lage) => l.shift >= v().shifts;

  function draw(b: Buf, t: number, focus: string | null): void {
    const l = lage();
    const me = onDuty(l);
    const end = over(l);
    // Wallpaper, lit on the side of whoever is on duty.
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const lit = !end && !done && (me === 'F' ? x < 74 : x > 131);
        const stripe = Math.floor(x / 7) % 2;
        px(b, x, y, y > 92 ? (stripe ? C.BR1 : C.BR0) : lit ? (stripe ? C.BR3 : C.BR2) : stripe ? C.BR1 : C.BR0);
      }
    timeline(b, l);
    side(b, 'F', l);
    side(b, 'N', l);
    // Table.
    rect(b, 0, TABLE, W, 3, C.BR4);
    rect(b, 0, TABLE + 3, W, 9, C.BR3);
    rect(b, 0, TABLE + 12, W, 1, C.BR1);
    rect(b, 0, TABLE + 13, W, H - TABLE - 13, C.VOID);
    box(b, l);
    for (const w of ['F', 'N'] as const) if (l.lock[w] === 'tisch') sprite(b, LOCK_AUF, w === 'F' ? 50 : 143, TABLE - 11, { ink: lockInk(w), flip: w === 'N' });
    if (sweep >= 0) {
      const k = (performance.now() - sweep) / 900;
      const x = Math.round(k * W);
      for (let y = 18; y < TABLE + 12; y++) for (let q = -14; q < 1; q++) if ((x + q + y) % 3 === 0) px(b, x + q, y, q > -3 ? C.MINT : C.G2);
      rect(b, x, 18, 1, TABLE - 6, C.MINT);
      textC(b, 'T-01 RÄUMT AUF', W / 2, 24, C.MINT);
    }
    if (done) for (const [x, c] of [[24, C.AMBER], [W - 32, C.S10]] as const) heart(b, x, 24 + (o.reducedMotion ? 0 : Math.round(Math.sin(t / 200))), c, true);
    if (focus) {
      const h2 = hits().find((q) => q.id === focus);
      if (h2) frame(b, h2.x, h2.y, h2.w, h2.h, C.WHITE);
    }
  }

  function timeline(b: Buf, l: Lage): void {
    rect(b, 0, 0, W, 17, C.S1);
    const n = v().shifts;
    const w = 46;
    const x0 = Math.floor((W - n * w) / 2);
    for (let i = 0; i < n; i++) {
      const who: Who = i % 2 ? 'N' : 'F';
      const now = i === l.shift;
      const x = x0 + i * w;
      bevel(b, x, 1, w - 2, 15, now ? C.S4 : C.S2, now ? C.S7 : C.S3, C.S1, C.VOID);
      zeichen(b, who, x + 4, 5, i <= l.shift ? SCHICHT[who].hell : C.S6);
      text(b, NAME[who].toUpperCase(), x + 15, 6, now ? C.WHITE : i < l.shift ? C.S7 : C.S6);
      if (now) rect(b, x + 2, 15, w - 6, 1, SCHICHT[who].hell);
    }
  }

  /** What somebody has with them, or that they are asleep. */
  function side(b: Buf, w: Who, l: Lage): void {
    const x = w === 'F' ? 4 : W - 48;
    const here = onDuty(l) === w && !over(l);
    const s = SCHICHT[w];
    rect(b, x, 34, 44, 60, C.VOID);
    rect(b, x + 1, 35, 42, 58, here ? C.S3 : C.S1);
    rect(b, x + 1, 35, 42, 11, here ? s.hell : C.S3);
    zeichen(b, w, x + 4, 37, here ? C.S1 : s.mitte);
    text(b, NAME[w].toUpperCase(), x + 15, 38, here ? C.S1 : C.S7);
    if (!here && !done) textC(b, 'SCHLÄFT', x + 22, 86, C.S6);
    if (l.lock[w] === 'hand') sprite(b, LOCK_AUF, x + 15, 48, { ink: here ? lockInk(w) : { k: C.VOID, w: C.S6, B: C.S7, A: s.dunkel, b: C.S4 } });
    let y = 66;
    for (const d of v().things) {
      if (l.ding[d] !== w) continue;
      thing(b, d, x + 22, y + 4);
      if (DING_VON[d] !== w) heart(b, x + 34, y - 4, C.SALMON, true);
      y += 12;
    }
  }

  const thing = (b: Buf, d: Ding, cx: number, cy: number): void => sprite(b, d === 'schoko' ? SCHOKO : MUETZE, Math.round(cx - (d === 'schoko' ? 8 : 7)), Math.round(cy - (d === 'schoko' ? 3 : 5)));

  function box(b: Buf, l: Lage): void {
    const x = 72;
    const y = TABLE - 28;
    const w = 62;
    const shut = locked(l);
    const things = inBox(l);
    if (!shut) {
      // The lid stands open behind it.
      rect(b, x - 1, y - 20, w + 2, 21, C.VOID);
      rect(b, x, y - 19, w, 19, C.BR2);
      rect(b, x, y - 19, w, 2, C.BR4);
      rect(b, x + 4, y - 14, w - 8, 12, C.BR1);
      rect(b, x, y - 1, w, 4, C.VOID);
      things.forEach((d, i) => thing(b, d, x + (things.length > 1 ? 18 + i * 26 : w / 2), y - 3));
    }
    rect(b, x - 1, y, w + 2, 29, C.VOID);
    rect(b, x, y + 1, w, 27, C.BR3);
    for (let k = 0; k < 3; k++) rect(b, x, y + 8 + k * 8, w, 1, C.BR2);
    rect(b, x, y + 1, w, 2, C.OCHRE);
    for (const c of [x, x + w - 5]) {
      rect(b, c, y + 1, 5, 27, C.S6);
      rect(b, c, y + 1, 1, 27, C.S8);
    }
    if (shut) {
      rect(b, x - 1, y - 7, w + 2, 8, C.VOID);
      rect(b, x, y - 6, w, 6, C.BR3);
      rect(b, x, y - 6, w, 2, C.OCHRE);
      // One can remember what is inside.
      rect(b, x + 8, y - 25, w - 16, 16, C.VOID);
      rect(b, x + 9, y - 24, w - 18, 14, C.S2);
      px(b, x + w / 2, y - 9, C.S2);
      px(b, x + w / 2 - 1, y - 9, C.S2);
      if (things.length) things.forEach((d, i) => thing(b, d, x + (things.length > 1 ? 20 + i * 22 : w / 2), y - 17));
      else textC(b, 'LEER', x + w / 2, y - 19, C.S7);
    }
    text(b, v().id, x + w / 2 - 7, y + 21, C.BR1);
    // Two hasps, one per padlock.
    for (const who of ['F', 'N'] as const) {
      const hx = who === 'F' ? x + 12 : x + w - 23;
      rect(b, hx + 3, y - 2, 5, 6, C.S7);
      if (l.lock[who] === 'zu') sprite(b, LOCK_ZU, hx, y + 1, { ink: lockInk(who) });
    }
  }

  function hits(): Hit[] {
    const l = lage();
    if (done || over(l) || sweep >= 0) return [];
    const me = onDuty(l);
    const you = other(me);
    const out: Hit[] = [];
    const spot = (id: string, x: number, y: number, w: number, h: number, act: Act, label: string) => out.push({ id, x, y, w, h, label, onClick: () => press(act) });
    // What has arrived stays where it is, so nobody ever has more than one thing to give away.
    for (const d of v().things) if (l.ding[d] === me && DING_VON[d] === me) spot(`h.${d}`, me === 'F' ? 4 : W - 42, 64, 38, 29, d, label(d, l));
    if (l.lock[me] === 'hand') spot('h.lock', me === 'F' ? 11 : W - 41, 35, 30, 29, 'leg', label('leg', l));
    if (l.lock[me] === 'tisch') spot('h.lock', me === 'F' ? 48 : 139, TABLE - 13, 18, 16, 'nimm', label('nimm', l));
    if (l.lock[you] === 'tisch') spot('h.other', you === 'F' ? 48 : 139, TABLE - 13, 18, 16, 'fremd', label('fremd', l));
    const act: Act = l.lock[me] === 'zu' ? 'oeffne' : 'schliess';
    spot('h.box', 73, TABLE - 28, 60, 30, act, label(act, l));
    return out;
  }

  function label(a: Act, l: Lage): string {
    const me = onDuty(l);
    switch (a) {
      case 'schliess':
        return 'Mein Schloss an die Kiste hängen';
      case 'oeffne':
        return 'Mein Schloss aufschließen';
      case 'leg':
        return 'Mein Schloss offen auf den Tisch legen';
      case 'nimm':
        return 'Mein Schloss vom Tisch nehmen';
      case 'fremd':
        return `Das ${FARBE[other(me)]} Schloss zuschnappen lassen`;
      case 'schoko':
      case 'muetze':
        return l.ding[a] === 'kiste' ? `${DING[a].kurz} herausnehmen` : `${DING[a].kurz} in die Kiste legen`;
      case 'ende':
        return `Feierabend, ${NAME[me]}`;
    }
  }

  function press(a: Act): void {
    if (done || sweep >= 0) return;
    const l = lage();
    const no = refuse(v(), l, a);
    if (no) {
      const lose = inBox(l).map((d) => DING[d].die).join(' und ');
      note =
        no === 'ungesichert'
          ? [`So kann ${NAME[onDuty(l)]} nicht gehen: In der Kiste ${inBox(l).length > 1 ? 'liegen' : 'liegt'} ${lose}, und nichts ist abgeschlossen. T-01 würde alles wegräumen.`, 'err']
          : no === 'zu'
            ? [`An der Kiste hängt noch das ${FARBE[l.lock.F === 'zu' && onDuty(l) === 'N' ? 'F' : l.lock.N === 'zu' && onDuty(l) === 'F' ? 'N' : onDuty(l)]} Schloss. Sie geht nicht auf.`, 'err']
            : ['Das geht gerade nicht.', 'err'];
      o.sfx('deny', { volume: 0.5 });
      panel.update();
      return;
    }
    note = null;
    acts = [...acts, a];
    o.onChange(round, acts.slice());
    if (a === 'ende') {
      o.sfx('door', { volume: 0.35, rate: 1.3 });
      if (!o.reducedMotion && !over(lage())) {
        sweep = performance.now();
        o.sfx('whir', { volume: 0.3, rate: 1.4 });
        window.setTimeout(() => {
          sweep = -1;
          panel.update();
        }, 900);
      }
    } else o.sfx(a === 'schliess' || a === 'fremd' ? 'klack' : a === 'oeffne' ? 'click' : a === 'schoko' || a === 'muetze' ? 'paper' : 'tink', { volume: 0.55 });
    if (arrived(v(), lage())) finish();
    panel.update();
  }

  function finish(): void {
    done = true;
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), o.reducedMotion ? 0 : 350);
    window.setTimeout(
      () => {
        if (round === VORGAENGE.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        acts = [];
        note = null;
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 1500 : 2400,
    );
  }

  function back(all: boolean): void {
    acts = all ? [] : acts.slice(0, -1);
    note = null;
    o.sfx('click', { volume: 0.5, rate: 0.8 });
    o.onChange(round, acts.slice());
    panel.update();
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const l = lage();
    if (done) return [[round === 0 ? 'Die Schokolade ist bei Nacht angekommen, und T-01 hat nichts bemerkt.' : 'Schokolade bei Nacht, Mütze bei Früh. In vier Schichten, und nie lag etwas offen herum.', 'ok']];
    if (over(l)) return [[`Alle ${v().shifts} Schichten sind um, und es ist nicht alles angekommen. So war es also nicht.`, 'err'], 'Geh einen Schritt zurück oder fang von vorn an.'];
    const me = onDuty(l);
    const things = inBox(l);
    const locks = (['F', 'N'] as const).filter((w) => l.lock[w] === 'zu').map((w) => `das ${FARBE[w]} Schloss`);
    const out: Array<string | [string, 'ok' | 'err']> = [
      `Schicht ${l.shift + 1} von ${v().shifts}: ${NAME[me]} hat Dienst. ${NAME[other(me)]} schläft.`,
      `In der Kiste: ${things.length ? things.map((d) => DING[d].die).join(' und ') : 'nichts'}. ${locks.length ? `Zu ist ${locks.join(' und ')}.` : 'Sie ist offen.'}`,
    ];
    if (note) out.push(note);
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1) return round === 0 ? 'Früh kann die Kiste abschließen, aber Nacht bekommt das gelbe Schloss nicht auf. Überleg, was Nacht trotzdem mit der verschlossenen Kiste machen kann.' : 'Zuschnappen kann ein Schloss jede Person. Ein offenes Schloss auf dem Tisch ist also fast wie ein Briefkasten: Alle können etwas hineinwerfen, aber nur eine Person kommt wieder dran.';
    if (stage === 2)
      return round === 0
        ? 'An die Kiste passen zwei Schlösser. Nacht kann ein zweites davorhängen, bevor Früh das erste wieder aufschließt. Dann ist die Kiste nie offen.'
        : 'Früh braucht in der ersten Schicht noch gar nichts zu verschicken. Wichtiger ist, was Früh für Nacht auf dem Tisch liegen lässt. Dann kann Nacht schon in Schicht 2 etwas einpacken, das nur Früh wieder aufbekommt.';
    const next = plan(v(), lage());
    if (!next) return 'Von hier aus reichen die Schichten nicht mehr. Geh ein paar Schritte zurück, am besten bis zum Anfang.';
    return `Als Nächstes: „${label(next[0], lage())}“.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'kiste',
    tag: '◤ KISTE',
    title: () => TITLE[round],
    aria: 'Kiste: zeigen, wie die Geschenke von einer Schicht zur anderen gekommen sind',
    w: W,
    h: H,
    goal: () => (round === 0 ? 'Zeig T-01, wie die Schokolade von Früh zu Nacht gekommen ist. Sie lag dabei nie offen herum.' : 'Zeig T-01, wie in nur vier Schichten die Schokolade zu Nacht und die Mütze zu Früh gekommen ist.'),
    steps: () => [
      'Früh und Nacht arbeiten abwechselnd und sehen sich nie. Früh fängt an.',
      'Zwischen den Schichten räumt T-01 alles Private weg, das nicht in einer abgeschlossenen Kiste liegt.',
      'Aufschließen kann ein Schloss nur, wem es gehört. Zuschnappen lassen kann es jede Person.',
      'Werkzeug darf auf dem Tisch liegen bleiben, auch ein offenes Schloss.',
    ],
    draw,
    hits,
    readout,
    actions: () => {
      const l = lage();
      const idle = done || sweep >= 0;
      const can = ACTS.filter((a) => a !== 'ende' && refuse(v(), l, a) !== 'geht nicht' && refuse(v(), l, a) !== 'vorbei');
      return [
        ...can.map((a) => ({ id: `k.${a}`, label: label(a, l), group: 'board' as const, disabled: idle || !step(v(), l, a), onClick: () => press(a) })),
        ...(over(l) ? [] : [{ id: 'k.ende', label: label('ende', l), group: 'board' as const, primary: true, disabled: idle, onClick: () => press('ende') }]),
        { id: 'back', label: '↩ Schritt zurück', disabled: idle || !acts.length, onClick: () => back(false) },
        { id: 'reset', label: 'Von vorn', disabled: idle || !acts.length, onClick: () => back(true) },
      ];
    },
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => sweep >= 0 || (done && !o.reducedMotion),
    finishing: () => done,
    keys: 'saetze',
  });
  return panel;
}
