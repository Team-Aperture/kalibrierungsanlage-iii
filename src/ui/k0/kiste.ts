/**
 * RÄTSEL 4 „Zug um Zug“: the table in the break room, turn by turn. Whoever is on stands in the
 * light, the player on the left and the facility on the right; what can be done right now is
 * written on the buttons.
 */

import { C } from '../../art/palette';
import { ACTS, amZug, arrived, DING_VON, inBox, locked, other, plan, refuse, replay, step, VORGAENGE, type Act, type Ding, type Lage, type Who } from '../../game/puzzles/k0/kiste';
import { bevel, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { helpOf, type BoardOpts } from '../k2/draw';
import { sprite, type Ink } from '../k3/draw';
import { FARBE, stempelAbdruck, zeichen } from './draw';

const W = 206;
const H = 120;
const TABLE = 104;
/** The player is green, as on everything in this building that says SIE. */
const SEITE: Record<Who, { farbe: 'gelb' | 'gruen'; zeichen: 'du' | 'greifer'; name: string; schloss: string; Schloss: string }> = {
  D: { farbe: 'gruen', zeichen: 'du', name: 'Du', schloss: 'das grüne Schloss', Schloss: 'Grünes Schloss' },
  A: { farbe: 'gelb', zeichen: 'greifer', name: 'Anlage', schloss: 'das gelbe Schloss', Schloss: 'Gelbes Schloss' },
};
const DING: Record<Ding, { der: string; kurz: string; rows: string[]; ink: Ink }> = {
  ausweis: {
    der: 'der Ausweis',
    kurz: 'Ausweis',
    rows: ['kkkkkkkkkkkkkkk', 'kGGGGGGGGGGGGGk', 'kwwwwwwwwwwwwwk', 'kwbbbbwsssssswk', 'kwbhhbwwwwwwwwk', 'kwbhhbwssssswwk', 'kwhhhhwwwwwwwwk', 'kwhhhhwsssswwwk', 'kwwwwwwwwwwwwwk', 'kkkkkkkkkkkkkkk'],
    ink: { k: C.VOID, G: C.G2, w: C.WHITE, b: C.S9, h: C.BR3, s: C.S8 },
  },
  schluessel: {
    der: 'der Schlüssel',
    kurz: 'Schlüssel',
    rows: ['..kkkk.........', '.kwyyykkkkkkkkk', 'kwykkyyyyyyyyyk', 'kyyk.kyykkykkyk', 'kyykkyykkkykkyk', '.kyyyykk.kk..kk', '..kkkk.........'],
    ink: { k: C.VOID, w: C.WHITE, y: C.AMBER },
  },
};
const TITLE = ['RÜCKGABE · PROBE', 'RÜCKGABE'];

const LOCK_ZU = ['...kkkkk...', '..kwwwwwk..', '.kwkkkkkwk.', '.kwk...kwk.', '.kwk...kwk.', 'kkkkkkkkkkk', 'kBAAAAAAAbk', 'kAAAAAAAAbk', 'kAAAkkkAAbk', 'kAAAkkkAAbk', 'kAAAAkAAAbk', 'kbbbbbbbbbk', 'kkkkkkkkkkk'];
const LOCK_AUF = ['kkkkk......', 'kwwwwwk....', 'kwkkkkwk...', 'kwk...kwk..', 'kkk...kwk..', '..kkkkkkkkkkk', '..kBAAAAAAAbk', '..kAAAAAAAAbk', '..kAAAkkkAAbk', '..kAAAkkkAAbk', '..kAAAAkAAAbk', '..kbbbbbbbbbk', '..kkkkkkkkkkk'].map((r) => r.padEnd(13, '.'));
const lockInk = (w: Who): Ink => ({ k: C.VOID, w: C.S9, B: C.WHITE, A: FARBE[SEITE[w].farbe].hell, b: FARBE[SEITE[w].farbe].mitte });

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
  /** The inspection between two turns. */
  let sweep = -1;

  const v = () => VORGAENGE[round];
  const lage = (): Lage => replay(v(), acts)!;
  const over = (l: Lage) => l.turn >= v().turns;

  function draw(b: Buf, t: number, focus: string | null): void {
    const l = lage();
    const me = amZug(l);
    const end = over(l);
    // Wallpaper, lit on the side of whoever is on.
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const lit = !end && !done && (me === 'D' ? x < 74 : x > 131);
        const stripe = Math.floor(x / 7) % 2;
        px(b, x, y, y > 92 ? (stripe ? C.BR1 : C.BR0) : lit ? (stripe ? C.BR3 : C.BR2) : stripe ? C.BR1 : C.BR0);
      }
    timeline(b, l);
    side(b, 'D', l);
    side(b, 'A', l);
    // Table.
    rect(b, 0, TABLE, W, 3, C.BR4);
    rect(b, 0, TABLE + 3, W, 9, C.BR3);
    rect(b, 0, TABLE + 12, W, 1, C.BR1);
    rect(b, 0, TABLE + 13, W, H - TABLE - 13, C.VOID);
    box(b, l);
    for (const w of ['D', 'A'] as const) if (l.lock[w] === 'tisch') sprite(b, LOCK_AUF, w === 'D' ? 50 : 143, TABLE - 11, { ink: lockInk(w), flip: w === 'A' });
    if (sweep >= 0) {
      const k = (performance.now() - sweep) / 900;
      const x = Math.round(k * W);
      for (let y = 18; y < TABLE + 12; y++) for (let q = -14; q < 1; q++) if ((x + q + y) % 3 === 0) px(b, x + q, y, q > -3 ? C.SALMON : C.RED_D);
      rect(b, x, 18, 1, TABLE - 6, C.SALMON);
      textC(b, 'KONTROLLE', W / 2, 24, C.SALMON);
    }
    if (done) for (const x of [26, W - 26]) stempelAbdruck(b, x, 27 + (o.reducedMotion ? 0 : Math.round(Math.sin(t / 200))), C.MINT, x < 60 ? -1 : 1);
    if (focus) {
      const h2 = hits().find((q) => q.id === focus);
      if (h2) frame(b, h2.x, h2.y, h2.w, h2.h, C.WHITE);
    }
  }

  function timeline(b: Buf, l: Lage): void {
    rect(b, 0, 0, W, 17, C.S1);
    const n = v().turns;
    const w = 46;
    const x0 = Math.floor((W - n * w) / 2);
    for (let i = 0; i < n; i++) {
      const who = SEITE[i % 2 ? 'A' : 'D'];
      const now = i === l.turn;
      const x = x0 + i * w;
      bevel(b, x, 1, w - 2, 15, now ? C.S4 : C.S2, now ? C.S7 : C.S3, C.S1, C.VOID);
      zeichen(b, who.zeichen, x + 4, 5, i <= l.turn ? FARBE[who.farbe].hell : C.S6);
      text(b, who.name.toUpperCase(), x + 15, 6, now ? C.WHITE : i < l.turn ? C.S7 : C.S6);
      if (now) rect(b, x + 2, 15, w - 6, 1, FARBE[who.farbe].hell);
    }
  }

  /** What one of the two is holding, or that it is not their turn. */
  function side(b: Buf, w: Who, l: Lage): void {
    const x = w === 'D' ? 4 : W - 48;
    const here = amZug(l) === w && !over(l);
    const s = FARBE[SEITE[w].farbe];
    rect(b, x, 34, 44, 60, C.VOID);
    rect(b, x + 1, 35, 42, 58, here ? C.S3 : C.S1);
    rect(b, x + 1, 35, 42, 11, here ? s.hell : C.S3);
    zeichen(b, SEITE[w].zeichen, x + 4, 37, here ? C.S1 : s.mitte);
    text(b, SEITE[w].name.toUpperCase(), x + 15, 38, here ? C.S1 : C.S7);
    if (!here && !done) textC(b, 'WARTET', x + 22, 86, C.S6);
    if (l.lock[w] === 'hand') sprite(b, LOCK_AUF, x + 15, 48, { ink: here ? lockInk(w) : { k: C.VOID, w: C.S6, B: C.S7, A: s.dunkel, b: C.S4 } });
    let y = 66;
    for (const d of v().things) {
      if (l.ding[d] !== w) continue;
      thing(b, d, x + 22, y + 4);
      if (DING_VON[d] !== w) stempelAbdruck(b, x + 36, y - 1, C.MINT);
      y += 12;
    }
  }

  const thing = (b: Buf, d: Ding, cx: number, cy: number): void => sprite(b, DING[d].rows, Math.round(cx - 7), Math.round(cy - DING[d].rows.length / 2), { ink: DING[d].ink });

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
    textC(b, v().id, x + w / 2, y + 20, C.BR1);
    // Two hasps, one per padlock.
    for (const who of ['D', 'A'] as const) {
      const hx = who === 'D' ? x + 12 : x + w - 23;
      rect(b, hx + 3, y - 2, 5, 6, C.S7);
      if (l.lock[who] === 'zu') sprite(b, LOCK_ZU, hx, y + 1, { ink: lockInk(who) });
    }
  }

  function hits(): Hit[] {
    const l = lage();
    if (done || over(l) || sweep >= 0) return [];
    const me = amZug(l);
    const you = other(me);
    const out: Hit[] = [];
    const spot = (id: string, x: number, y: number, w: number, h: number, act: Act, label: string) => out.push({ id, x, y, w, h, label, onClick: () => press(act) });
    // What has arrived stays where it is, so nobody ever has more than one thing to give away.
    for (const d of v().things) if (l.ding[d] === me && DING_VON[d] === me) spot(`h.${d}`, me === 'D' ? 4 : W - 42, 64, 38, 29, d, label(d, l));
    if (l.lock[me] === 'hand') spot('h.lock', me === 'D' ? 11 : W - 41, 35, 30, 29, 'leg', label('leg', l));
    if (l.lock[me] === 'tisch') spot('h.lock', me === 'D' ? 48 : 139, TABLE - 13, 18, 16, 'nimm', label('nimm', l));
    if (l.lock[you] === 'tisch') spot('h.other', you === 'D' ? 48 : 139, TABLE - 13, 18, 16, 'fremd', label('fremd', l));
    const act: Act = l.lock[me] === 'zu' ? 'oeffne' : 'schliess';
    spot('h.box', 73, TABLE - 28, 60, 30, act, label(act, l));
    return out;
  }

  /** Every button names the colour, so it is always clear whose padlock is meant. */
  function label(a: Act, l: Lage): string {
    const me = SEITE[amZug(l)];
    switch (a) {
      case 'schliess':
        return `${me.Schloss} an die Kiste hängen`;
      case 'oeffne':
        return `${me.Schloss} aufschließen`;
      case 'leg':
        return `${me.Schloss} offen auf den Tisch legen`;
      case 'nimm':
        return `${me.Schloss} vom Tisch nehmen`;
      case 'fremd':
        return `${SEITE[other(amZug(l))].Schloss} zuschnappen lassen`;
      case 'ausweis':
      case 'schluessel':
        return l.ding[a] === 'kiste' ? `${DING[a].kurz} herausnehmen` : `${DING[a].kurz} in die Kiste legen`;
      case 'ende':
        return 'Zug beenden';
    }
  }

  function press(a: Act): void {
    if (done || sweep >= 0) return;
    const l = lage();
    const no = refuse(v(), l, a);
    if (no) {
      const lose = inBox(l).map((d) => DING[d].der).join(' und ');
      const zu = (['D', 'A'] as const).filter((w) => l.lock[w] === 'zu').map((w) => SEITE[w].schloss).join(' und ');
      note =
        no === 'ungesichert'
          ? [`So darf der Zug nicht enden: In der Kiste ${inBox(l).length > 1 ? 'liegen' : 'liegt'} ${lose}, und nichts ist abgeschlossen. Die Kontrolle würde alles ins Fundbüro bringen.`, 'err']
          : no === 'zu'
            ? [`An der Kiste ${zu.includes(' und ') ? 'hängen' : 'hängt'} noch ${zu}. Sie geht nicht auf.`, 'err']
            : ['Das geht gerade nicht.', 'err'];
      o.sfx('deny', { volume: 0.5 });
      panel.update();
      return;
    }
    note = null;
    acts = [...acts, a];
    o.onChange(round, acts.slice());
    if (a === 'ende') {
      o.sfx('beep', { volume: 0.35, rate: 1.1 });
      if (!o.reducedMotion && !over(lage())) {
        sweep = performance.now();
        o.sfx('whir', { volume: 0.3, rate: 1.4 });
        window.setTimeout(() => {
          sweep = -1;
          panel.update();
        }, 900);
      }
    } else o.sfx(a === 'schliess' || a === 'fremd' ? 'klack' : a === 'oeffne' ? 'click' : a === 'ausweis' || a === 'schluessel' ? 'paper' : 'tink', { volume: 0.55 });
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
    if (done) return [[round === 0 ? 'Der Ausweis ist bei der Anlage angekommen, und die Kontrolle hatte nichts zu tun. Jetzt in echt!' : 'Du hast den Schlüssel, die Anlage hat den Ausweis. In vier Zügen, und nie lag etwas offen herum.', 'ok']];
    if (over(l)) return [[`Alle ${v().turns} Züge sind vorbei, und es ist nicht alles angekommen. So geht es also nicht.`, 'err'], 'Geh einen Schritt zurück oder fang von vorn an.'];
    const me = amZug(l);
    const things = inBox(l);
    const locks = (['D', 'A'] as const).filter((w) => l.lock[w] === 'zu').map((w) => SEITE[w].schloss);
    const out: Array<string | [string, 'ok' | 'err']> = [
      `Zug ${l.turn + 1} von ${v().turns}: ${me === 'D' ? 'Du bist dran.' : 'Die Anlage ist dran. Sie tut, was in deinem Plan steht.'}`,
      `In der Kiste: ${things.length ? things.map((d) => DING[d].der).join(' und ') : 'nichts'}. ${locks.length ? `Zu ${locks.length > 1 ? 'sind' : 'ist'} ${locks.join(' und ')}.` : 'Sie ist offen.'}`,
    ];
    if (note) out.push(note);
    return out;
  }

  function helpText(stage: number): string {
    if (stage === 1)
      return round === 0
        ? 'Du kannst die Kiste mit dem grünen Schloss abschließen, aber die Anlage bekommt es nicht auf. Überleg, was sie mit der verschlossenen Kiste trotzdem machen kann.'
        : 'Zuschnappen lassen können beide jedes Schloss. Ein offenes Schloss auf dem Tisch ist also fast wie ein Briefkasten: Alle können etwas einwerfen, aber nur eine Seite kommt wieder dran.';
    if (stage === 2)
      return round === 0
        ? 'An die Kiste passen zwei Schlösser. Die Anlage kann ihr gelbes dazuhängen, bevor du dein grünes wieder aufschließt. Dann ist die Kiste nie offen.'
        : 'Im ersten Zug musst du noch gar nichts einpacken. Wichtiger ist, was du für die Anlage auf dem Tisch liegen lässt. Dann kann sie im zweiten Zug etwas einschließen, das nur du wieder aufbekommst.';
    const next = plan(v(), lage());
    if (!next) return 'Von hier aus reichen die Züge nicht mehr. Geh ein paar Schritte zurück, am besten bis zum Anfang.';
    return `Als Nächstes: „${label(next[0], lage())}“.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'kiste',
    tag: '◤ KISTE',
    title: () => TITLE[round],
    aria: 'Kiste: einen Ablaufplan schreiben, mit dem Ausweis und Schlüssel sicher den Besitzer wechseln',
    w: W,
    h: H,
    goal: () => (round === 0 ? 'Übung: Bring erst einmal nur deinen Ausweis zur Anlage, ohne dass er je offen herumliegt.' : 'Schreib den Ablaufplan: In vier Zügen bekommt die Anlage den Ausweis und du den Schlüssel.'),
    steps: () => [
      'Du und die Anlage seid abwechselnd dran, du fängst an. Den Plan schreibst du für beide.',
      'Nach jedem Zug kommt die Kontrolle. Sie nimmt alles mit, was in einer Kiste liegt, die nicht abgeschlossen ist.',
      'Aufschließen kann ein Schloss nur, wem es gehört: Grün gehört dir, Gelb der Anlage. Zuschnappen lassen können beide jedes Schloss.',
      'Ein offenes Schloss darf auf dem Tisch liegen bleiben. Das ist Werkzeug.',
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
