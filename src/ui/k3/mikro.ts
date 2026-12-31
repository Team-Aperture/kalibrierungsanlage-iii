/**
 * RÄTSEL 5 „Mikrochaos“: an order in huge letters, a handful of things, one click. The fuse
 * at the top burns like mad and does nothing at all. What makes it hard are the house rules,
 * and those are always written underneath.
 */

import { C } from '../../art/palette';
import { checkpoint, judge, newRuleAt, ROUNDS, rulesAt, type Kind, type Order, type RuleId, type Side, type Thing, type Tint } from '../../game/puzzles/k3/mikro';
import { bevel, check, cross, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { bigC, helpOf, zahl, type BoardOpts } from '../k2/draw';
import { spriteC, type Ink } from './draw';

const W = 206;
const BAN = 12;
const GRID = { x: 3, y: 46, cw: 40, ch: 33 };
const RULES = GRID.y + GRID.ch * 3 + 4;
// One house rule to a line, in whole sentences: what a rule changes has to be beyond doubt.
const H = RULES + 45;
const FUSE_MS = 9000;

export interface MikroOpts extends BoardOpts {
  round: number;
  game: number;
  wrong: number;
  onChange: (round: number, game: number, wrong: number) => void;
  onSolved: () => void;
}

const TITLE = ['PROBERUNDE', 'RUNDE 1', 'RUNDE 2 · CHAOS'];
const NAME: Record<Kind, string> = { fisch: 'Fisch', vogel: 'Vogel', knopf: 'Knopf', schluessel: 'Schlüssel', zwieback: 'Zwieback', wuerfel: 'Würfel' };
const FARBE: Record<Tint, string> = { rot: 'rot', gruen: 'grün', blau: 'blau', gelb: 'gelb' };
const SIZE = ['', 'klein', 'mittelgroß', 'groß'];
const SEITE: Record<Side, string> = { links: 'ganz links', rechts: 'ganz rechts', oben: 'ganz oben', unten: 'ganz unten' };
/** The wall under the games. Every rule says exactly what it changes; whatever it does not name stays as it was. */
const SHORT: Record<RuleId, string> = {
  klein: 'OHNE SEITE IM BEFEHL: NIMM DAS KLEINSTE',
  rot: 'ROTES IST HEISS: NIE NEHMEN',
  schlaf: 'WER SCHLÄFT, WIRD NICHT GEWECKT',
  anders: 'SEITE UND GRÖSSE SIND UMGEDREHT, SONST NICHTS',
  eben: 'ES GILT DER BEFEHL VOM SPIEL DAVOR',
};
const CARD: Record<RuleId, [string, string[]]> = {
  klein: ['DAS KLEINSTE', ['STEHT IM BEFEHL KEINE SEITE,', 'NIMM DAS KLEINSTE.']],
  rot: ['ROT IST HEISS', ['ROTES DARFST DU NIE NEHMEN.', 'MAN SIEHT ES AUCH AM DAMPF.']],
  schlaf: ['PSSST!', ['WER SCHLÄFT, WIRD NICHT', 'GEWECKT. NIMM WEN ANDERS.']],
  // „Alles andersherum“ could be read as „hol alles, nur keinen Schlüssel“. So the card says what turns round, and what does not.
  anders: ['ANDERSHERUM', ['NUR SEITE UND GRÖSSE DREHEN SICH UM:', 'LINKS HEISST RECHTS, OBEN HEISST UNTEN,', 'UND OHNE SEITE ZÄHLT DAS GRÖSSTE.', 'WAS DU HOLEN SOLLST, BLEIBT GLEICH.']],
  eben: ['MOMENT, NOCH MAL', ['ES GILT IMMER DER BEFEHL, DER IM SPIEL', 'DAVOR OBEN STAND. DEN NEUEN MERKST', 'DU DIR FÜR DAS NÄCHSTE SPIEL.']],
};
const RULE_TEXT: Record<RuleId, string> = {
  klein: 'Steht im Befehl keine Seite, zählt das Kleinste.',
  rot: 'Rotes ist heiß und darf nie genommen werden.',
  schlaf: 'Wer schläft, wird nicht geweckt.',
  anders: 'Andersherum, aber nur bei Seite und Größe: Links heißt rechts, oben heißt unten, und ohne Seite zählt das Größte. Was du holen sollst, bleibt gleich, und Rotes und Schlafende bleiben verboten.',
  eben: 'Es gilt immer der Befehl, der im Spiel davor oben stand. Den neuen merkst du dir für das nächste Spiel.',
};
/** Where the card with a new rule puts its button: under its last line. */
const losAt = (r: RuleId) => GRID.y + 6 + 35 + CARD[r][1].length * 8 + 2;

// X body, x shade, h light; k and W stay as they are.
const PIC: Record<Kind, string[]> = {
  fisch: ['....XX....', 'X..XhhXX..', 'XXXXXXXkX.', '.XXXXXXXXX', 'XXXxxxXXX.', 'X..XxxX...', '....xx....'],
  vogel: ['...XXX....', '..XhXXX...', '..XXkXXaa.', '.xXXXXX...', 'xxxXXXXX..', '.xxxXXXX..', '..xXXXX...', '....a.a...'],
  knopf: ['..XXXXX..', '.XhhXXXX.', 'XhXXXXXXx', 'XhXkXkXXx', 'XXXXXXXXx', 'XXXkXkXXx', 'XXXXXXXxx', '.XXXXXxx.', '..xxxxx..'],
  schluessel: ['.XXX......', 'XhhXX.....', 'XhkXXXXXXX', 'XXkXXxxxxX', 'XXXXX..X.X', '.XXx...x.x'],
  zwieback: ['.XXXXXXXX.', 'XhhhhhhhXx', 'XhXkXXkXXx', 'XhXXXXXXXx', 'XhXXkXXkXx', 'XXXXXXXXxx', '.xxxxxxxx.'],
  wuerfel: ['XXXXXXXXx', 'XWWXXXXXx', 'XWWXXXXXx', 'XXXXWWXXx', 'XXXXWWXXx', 'XXXXXXWWx', 'XXXXXXWWx', 'xxxxxxxxx'],
};
const TINT: Record<Tint, Ink> = {
  rot: { X: C.RED, x: C.RED_D, h: C.PEACH },
  gruen: { X: C.G2, x: C.G1, h: C.MINT },
  blau: { X: C.S7, x: C.S5, h: C.CYAN },
  gelb: { X: C.AMBER, x: C.OCHRE, h: C.WHITE },
};
const BOMB = ['..KKK..', '.KSKKK.', 'KSKKKKK', 'KKKKKKK', 'KKKKKKK', '.KKKKK.', '..KKK..'];

export const orderText = (o: Order): string => (o.side ? `${NAME[o.kind]} ${SEITE[o.side]}!` : `Einen ${NAME[o.kind]}!`);

export function mikroPanel(o: MikroOpts): PixelPanel {
  let round = o.round;
  let i = o.game;
  let wrong = o.wrong;
  let done = false;
  let picked = -1;
  let fail: string | null = null;
  let good = 0;
  let asked = false;
  let card: RuleId | null = newRuleAt(ROUNDS[round], i);
  let t0 = performance.now();
  let puff = false;
  let timer = 0;

  const R = () => ROUNDS[round];
  const G = () => R().games[i];
  const rules = () => rulesAt(R(), i);
  /** A rule that already held in an earlier round. Every round starts with a list of its own: one of them is gone for a while and comes back. */
  const known = (r: RuleId): boolean => ROUNDS.slice(0, round).some((q) => q.rules.includes(r) || q.adds.some((a) => a.rule === r));
  const announce = (r: RuleId): string => `${known(r) ? 'Die Hausregel ist wieder da' : 'Neue Hausregel'}: ${RULE_TEXT[r]}`;

  function thing(b: Buf, t: Thing, x: number, y: number, time: number): void {
    const cx = x + GRID.cw / 2;
    const cy = y + GRID.ch / 2 + 1;
    const pic = PIC[t.kind];
    const hop = good && G().things[picked] === t && !o.reducedMotion ? -Math.round(Math.abs(Math.sin((performance.now() - good) / 110)) * 6) : 0;
    spriteC(b, pic, cx, cy + hop, { k: t.size, ink: { ...TINT[t.tint], k: C.VOID, W: C.WHITE, a: C.OCHRE } });
    if (t.tint === 'rot') {
      // Steam: red is told by shape as well as by colour.
      const w = o.reducedMotion ? 0 : Math.floor(time / 250);
      for (const dx of [-5, 0, 5]) for (let k = 0; k < 5; k++) px(b, cx + dx + ((k + w) % 4 < 2 ? 0 : 1), cy - (pic.length * t.size) / 2 - 2 - k, k > 3 ? C.S6 : C.S9);
    }
    if (t.asleep) {
      const w = o.reducedMotion ? 0 : Math.floor(time / 500) % 2;
      rect(b, x + GRID.cw - 14, y + 1, 13, 9, C.VOID);
      text(b, 'ZZ', x + GRID.cw - 12, y + 2 + w, C.CYAN);
    }
  }

  function draw(b: Buf, time: number, focus: string | null): void {
    dither(b, 0, 0, W, H, C.S1, C.VOID, 0.4);
    // The fuse. It has no consequences whatsoever.
    const burnt = o.reducedMotion || card || fail || done ? 0 : Math.min(1, (performance.now() - t0) / FUSE_MS);
    const end = 18 + Math.round((W - 66) * (1 - burnt));
    spriteC(b, BOMB, 9, 6);
    for (let x = 14; x < end; x++) px(b, x, 6 + Math.round(Math.sin(x / 6)), C.PEACH);
    if (burnt > 0 && burnt < 1) for (const [dx, dy] of [[0, 0], [2, -1], [1, 2], [-1, -2], [3, 1]]) if ((Math.floor(time / 60) + dx) % 2) px(b, end + dx, 6 + dy, dx ? C.AMBER : C.WHITE);
    if (burnt >= 1) text(b, 'PUFF', 18, 4, C.S7);
    const tag = `SPIEL ${i + 1}/${R().games.length}`;
    text(b, tag, W - 4 - tag.length * 4, 3, C.S8);
    // The order.
    const own = G().order;
    const col = [C.RED_D, C.G1, C.S4, C.BR3][(i + round) % 4];
    bevel(b, 2, BAN, W - 4, 31, col, C.S9, C.VOID, C.VOID);
    text(b, rules().includes('eben') ? 'NEUER BEFEHL, FÜRS NÄCHSTE SPIEL:' : 'HOL DIR:', 7, BAN + 4, C.PEACH);
    bigC(b, orderText(own).toUpperCase(), W / 2, BAN + 13, C.WHITE);
    // The things.
    const g = G();
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 5; x++) {
        const X = GRID.x + x * GRID.cw;
        const Y = GRID.y + y * GRID.ch;
        dither(b, X, Y, GRID.cw - 1, GRID.ch - 1, C.S2, C.S1, (x + y) % 2 ? 0.2 : 0.5);
      }
    g.things.forEach((t, k) => {
      const X = GRID.x + t.x * GRID.cw;
      const Y = GRID.y + t.y * GRID.ch;
      if (focus === `t.${k}`) {
        rect(b, X, Y, GRID.cw - 1, GRID.ch - 1, C.S3);
        frame(b, X, Y, GRID.cw - 1, GRID.ch - 1, C.WHITE);
      }
      thing(b, t, X, Y, time);
      if (picked === k) {
        frame(b, X, Y, GRID.cw - 1, GRID.ch - 1, good ? C.MINT : C.RED);
        if (good) check(b, X + 3, Y + 3);
        else cross(b, X + 3, Y + 3);
      }
    });
    // House rules, always in sight.
    const rs = rules();
    text(b, rs.length ? 'HAUSREGELN' : 'NOCH KEINE HAUSREGELN. NOCH.', 4, RULES, C.S7);
    rs.forEach((r, k) => {
      const y = RULES + 8 + k * 7;
      rect(b, 4, y + 1, 3, 3, r === card ? C.AMBER : C.MINT);
      text(b, SHORT[r], 10, y, r === card ? C.AMBER : C.S9);
    });
    if (card) {
      const [head, lines] = CARD[card];
      const y = GRID.y + 6;
      const go = losAt(card);
      bevel(b, 10, y, W - 20, go - y + 26, C.S1, C.AMBER, C.OCHRE, C.VOID);
      textC(b, known(card) ? 'DIE HAUSREGEL IST WIEDER DA' : 'NEUE HAUSREGEL', W / 2, y + 7, C.AMBER);
      bigC(b, head, W / 2, y + 17, C.WHITE);
      lines.forEach((l, k) => textC(b, l, W / 2, y + 35 + k * 8, C.S9));
      bevel(b, W / 2 - 32, go, 64, 22, C.G1, C.MINT, C.G0, focus === 'los' ? C.WHITE : C.VOID);
      bigC(b, 'LOS!', W / 2, go + 5, C.WHITE);
    }
    if (done) {
      const y = GRID.y + 30;
      bevel(b, 24, y, W - 48, 34, C.S1, C.MINT, C.G1, C.VOID);
      bigC(b, round === 2 ? 'GESCHAFFT!' : 'WEITER GEHT’S!', W / 2, y + 11, C.MINT);
    }
  }

  const hits = (): Hit[] => {
    if (done || good || fail) return [];
    if (card) return [{ id: 'los', x: W / 2 - 40, y: losAt(card) - 4, w: 80, h: 30, label: `${announce(card)} Los!`, onClick: start }];
    return G()
      .things.map((t, k): Hit => ({
        id: `t.${k}`,
        x: GRID.x + t.x * GRID.cw,
        y: GRID.y + t.y * GRID.ch,
        w: GRID.cw - 1,
        h: GRID.ch - 1,
        label: `${NAME[t.kind]}, ${FARBE[t.tint]}, ${SIZE[t.size]}${t.asleep ? ', schläft' : ''}, Spalte ${t.x + 1}, Zeile ${t.y + 1}`,
        onClick: () => pick(k),
      }))
      .sort((a, b) => a.y - b.y || a.x - b.x);
  };

  function start(): void {
    card = null;
    t0 = performance.now();
    puff = false;
    o.sfx('fuse', { volume: 0.7 });
    panel.update();
  }

  function pick(k: number): void {
    if (done || good || fail || card) return;
    const v = judge(R(), i);
    picked = k;
    if (k === v.answer) {
      good = performance.now();
      o.sfx('coin', { volume: 0.6 });
      timer = window.setTimeout(next, o.reducedMotion ? 550 : 700);
      panel.update();
      return;
    }
    wrong++;
    fail = why(k);
    o.sfx('bump', { volume: 0.7 });
    o.onChange(round, i, wrong);
    panel.update();
  }

  /** The first reason that applies, in the order the rules are checked. */
  function why(k: number): string {
    const v = judge(R(), i);
    const t = G().things[k];
    const rs = rules();
    if (v.out[k] === 'art') return rs.includes('eben') && i > 0 ? (t.kind === G().order.kind ? `Das wäre der neue Befehl gewesen. Es gilt aber der von eben, und der hieß: „${orderText(v.order)}“` : `Es gilt der Befehl von eben, und da ging es nicht um einen ${NAME[t.kind]}.`) : `Das ist ein ${NAME[t.kind]}. Gesucht war aber ein ${NAME[v.order.kind]}.${rs.includes('anders') ? ' Umgedreht sind nur Seite und Größe. Die Sorte bleibt, wie sie im Befehl steht.' : ''}`;
    if (v.out[k] === 'rot') return `Autsch, heiß! Der ${NAME[t.kind]} ist rot, und Rotes darfst du nie nehmen.`;
    if (v.out[k] === 'schlaf') return `Pssst! Der ${NAME[t.kind]} schläft. Jetzt ist er wach und hat schlechte Laune.`;
    const real = v.by === 'klein' ? 'ein kleinerer' : v.by === 'gross' ? 'ein größerer' : `einer, der weiter ${v.by} ist`;
    if (rs.includes('anders')) return v.order.side ? `„${SEITE[v.order.side][0].toUpperCase() + SEITE[v.order.side].slice(1)}“ heißt hier „${SEITE[v.by as Side]}“. Da gibt es noch ${real.replace('einer', 'einen')}.` : 'Keine Seite im Befehl heißt eigentlich „das Kleinste“. Andersherum ist es das Größte!';
    return `Richtige Sorte! Aber da ist noch ${real}, und der zählt.`;
  }

  function next(): void {
    good = 0;
    picked = -1;
    asked = false;
    if (i === R().games.length - 1) {
      done = true;
      o.sfx('win8', { volume: 0.8 });
      panel.update();
      timer = window.setTimeout(
        () => {
          if (round === ROUNDS.length - 1) {
            o.onSolved();
            return;
          }
          round++;
          i = 0;
          done = false;
          help.fresh();
          enter();
        },
        o.reducedMotion ? 900 : 1500,
      );
      return;
    }
    i++;
    enter();
  }
  function enter(): void {
    card = newRuleAt(R(), i);
    t0 = performance.now();
    puff = false;
    picked = -1;
    o.onChange(round, i, wrong);
    panel.update();
  }

  function again(): void {
    fail = null;
    picked = -1;
    asked = false;
    i = checkpoint(R(), i);
    // The rule itself is known by now; its card does not come back.
    card = null;
    t0 = performance.now();
    puff = false;
    o.onChange(round, i, wrong);
    panel.update();
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [['Alles erwischt! Irgendwo klatschen sehr kleine Hände.', 'ok']];
    if (fail) {
      // Back to the game a rule last came with. Where none has come yet in this round, that is its first game.
      const cp = checkpoint(R(), i);
      return [[fail, 'err'], cp === i ? `Spiel ${i + 1} kommt gleich noch einmal.` : newRuleAt(R(), cp) ? `Es geht zurück zu Spiel ${cp + 1}: Da kam zuletzt eine Hausregel dazu.` : 'Es geht zurück an den Anfang der Runde, zu Spiel 1.'];
    }
    if (good) return [[['Ja!', 'Genau der!', 'Zack!', 'Erwischt!'][(i + round) % 4], 'ok']];
    if (card) return [`${announce(card)} Sie bleibt für den Rest dieser Runde bestehen.`];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (asked) out.push(`Der Befehl von eben war: „${orderText(R().games[i - 1].order)}“`);
    if (puff) out.push('Die Zündschnur ist abgebrannt. Es war zum Glück nur Deko. Lass dir so viel Zeit, wie du willst.');
    if (!out.length) out.push(rules().includes('eben') && i > 0 ? 'Es gilt der Befehl von EBEN. Den neuen brauchst du erst im nächsten Spiel.' : 'Lies den Befehl, geh die Hausregeln durch, und dann schnapp zu!');
    return out;
  }

  function helpText(stage: number): string {
    const v = judge(R(), i);
    const rs = rules();
    if (stage === 1) return `Geh immer in derselben Reihenfolge vor: Erst schauen, welche Sorte gesucht ist. Dann alles streichen, was verboten ist. Und erst ganz am Schluss entscheidet ${rs.includes('anders') ? 'die Seite oder die Größe, aber andersherum' : 'die Seite oder die Größe'}.`;
    const left = v.out.filter((x) => !x).length;
    if (stage === 2) return `${rs.includes('eben') && i > 0 ? `Es gilt der Befehl von eben: „${orderText(v.order)}“ ` : ''}Nach dem Streichen ${left === 1 ? 'bleibt nur einer übrig' : `bleiben noch ${zahl(left)} übrig`}.`;
    const t = G().things[v.answer];
    return `Nimm den ${NAME[t.kind]} in Spalte ${t.x + 1}, Zeile ${t.y + 1}.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'mikro',
    tag: '◤ MIKROCHAOS',
    title: () => TITLE[round],
    aria: 'Mikrochaos: winzige Spiele mit immer mehr Hausregeln',
    w: W,
    h: H,
    goal: () => `Schaff ${zahl(R().games.length)} winzige Spiele hintereinander. Es ist jedes Mal nur ein einziger Klick.`,
    steps: () => [
      'Oben steht der Befehl: was du dir holen sollst, und manchmal auch, auf welcher Seite.',
      'Unten stehen die Hausregeln, die gerade gelten. In jeder Runde kommen neue dazu, und bis zum Ende der Runde geht keine wieder weg.',
      'Jede Hausregel ändert genau das, was auf ihr steht. Alles andere bleibt, wie es war.',
      'Es gibt immer genau eine richtige Antwort. Gehst du daneben, sagt dir das Spiel, warum, und du machst bei dem Spiel weiter, mit dem in dieser Runde zuletzt eine Regel dazukam (sonst bei Spiel 1).',
      'Die Zündschnur kannst du ignorieren. Sie ist nur aufgeregt.',
    ],
    draw,
    hits,
    readout,
    actions: () => [
      ...(fail ? [{ id: 'weiter', label: checkpoint(R(), i) === i ? 'Noch einmal' : `Weiter ab Spiel ${checkpoint(R(), i) + 1}`, primary: true, group: 'board' as const, onClick: again }] : []),
      ...(rules().includes('eben') && i > 0 && !fail && !card && !done
        ? [
            {
              id: 'eben',
              label: 'Was war eben?',
              disabled: asked || !!good,
              onClick: () => {
                asked = true;
                o.sfx('blip', { volume: 0.5 });
                panel.update();
              },
            },
          ]
        : []),
    ],
    help,
    onClose: () => {
      window.clearTimeout(timer);
      window.clearInterval(fuse);
      o.onClose();
    },
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    finishing: () => done,
  });
  // The fuse only ever has something to say, never something to do.
  const fuse = window.setInterval(() => {
    if (o.reducedMotion || card || fail || done || good || puff) return;
    if (performance.now() - t0 > FUSE_MS) {
      puff = true;
      o.sfx('bump', { volume: 0.25, rate: 0.7 });
      panel.update();
    }
  }, 300);
  const destroy = panel.destroy;
  panel.destroy = () => {
    window.clearInterval(fuse);
    window.clearTimeout(timer);
    destroy();
  };
  return panel;
}
