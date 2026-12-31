/**
 * RÄTSEL 2 „Die ewige Gruft“ as a role-playing game that takes itself very seriously: a map
 * of rooms, a monster in each, and at the bottom the party. Pick a room, then decide who
 * comes along afterwards.
 */

import { C } from '../../art/palette';
import { allRaised, cost, CRYPTS, fight, isRaised, mostHearts, open, replay, RING, scaredOf, scares, solve, startOf, type Fight, type Kind } from '../../game/puzzles/k3/gruft';
import { arrowHead, bevel, check, dither, frame, glyph, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { helpOf, zahl, type BoardOpts } from '../k2/draw';
import { CROW, sprite, spriteC, type Ink, INK } from './draw';

const W = 206;
const PX = 50;
const PY = 45;
const RW = 42;
const RH = 36;
const TOP = 17;
const BAR = TOP + 3 * PY;
const H = BAR + 30;

export interface GruftOpts extends BoardOpts {
  round: number;
  fights: Fight[];
  onChange: (round: number, fights: Fight[]) => void;
  onSolved: () => void;
}

const TITLE = ['I · VORRAUM DES SCHRECKENS', 'II · GEWÖLBE DES GRÖSSEREN SCHRECKENS', 'III · NOCH TIEFER'];
const ROOM = ['', 'erster', 'zweiter', 'dritter'];

/** Nominative, accusative, dative, and what is said when it gets up again. */
export const MONSTER: Record<Kind, { name: string; den: string; dem: string; up: string }> = {
  schleim: { name: 'der Schleim', den: 'den Schleim', dem: 'dem Schleim', up: 'Der Schleim macht „Blob“. Es klingt versöhnlich.' },
  ruestung: { name: 'die Rüstung', den: 'die Rüstung', dem: 'der Rüstung', up: 'Die Rüstung steht auf und entschuldigt sich für das Scheppern.' },
  spinne: { name: 'die Spinne', den: 'die Spinne', dem: 'der Spinne', up: 'Die Spinne reicht dir ein Bein. Dann noch eins. Dann noch sechs.' },
  fledermaus: { name: 'die Fledermaus', den: 'die Fledermaus', dem: 'der Fledermaus', up: 'Die Fledermaus hängt sich wieder auf. Freundlich, aber verkehrt herum.' },
  gespenst: { name: 'das Gespenst', den: 'das Gespenst', dem: 'dem Gespenst', up: 'Das Gespenst war vorher schon tot. Es nimmt das hier als Kompliment.' },
};
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

export const MON: Record<Kind, string[]> = {
  schleim: ['.....MM.......', '...mmmmMm.....', '..mmmmmmMmm...', '.mmmmmmmmMmm..', '.mWWmmmWWmMm..', 'mmWkmmmWkmmmm.', 'mmmmmmmmmmmmm.', 'mmmkkkkkmmmmm.', 'GmmmmmmmmmmmG.', '.GGGGGGGGGGG..'],
  ruestung: ['......R.......', '.....RR.......', '....wwww......', '...wwwwww.....', '...wkkkkw..w..', '...wwwwww..w..', '..SwwwwwwS.w..', '.SSwwSSwwSSw..', '.SS.wSSw.SSo..', '....wwww...w..', '...SS..SS.....', '...SS..SS.....', '..SSS..SSS....'],
  spinne: ['..K........K..', '.K.K......K.K.', 'K...K.ss.K...K', '....ssssss....', '.KKssRssRssKK.', 'K..ssssssss..K', '...ssssssss...', '.KKssWssWssKK.', 'K...ssssss...K', '..KK.ssss.KK..', '.K..K....K..K.', 'K...K....K...K'],
  fledermaus: ['.....K..K.....', 'K....KKKK....K', 'KK..KKKKKK..KK', 'KsKKKaKKaKKKsK', 'KssKKKKKKKKssK', '.KsKKWKKWKKsK.', '.K..KKKKKK..K.', '....KKKKKK....', '.....KKKK.....', '......KK......'],
  gespenst: ['.....WWWW.....', '...WWWWWWWW...', '..WWWWWWWWWW..', '..WWkkWWkkWW..', '..WWkkWWkkWW..', '..WWWWWWWWWW..', '.WWWWWkkWWWWW.', '.wWWWWkkWWWWw.', '..WWWWWWWWWW..', '..WWWWWWWWWW..', '..WW.WWWW.WW..', '..w...WW...w..'],
};
const HEARTS = ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...'];
const TINY = ['##.##', '#####', '.###.', '..#..'];

/** Bats and spiders are drawn in the dark: a rim light keeps them readable. */
const LIT: Ink = { ...INK, K: C.S5, s: C.S7 };
const FADE: Ink = Object.fromEntries(Object.keys(INK).map((k) => [k, { W: C.MINT, w: C.G2, S: C.G2, s: C.G1, K: C.G1, k: C.VOID }[k] ?? C.G2]));

export function gruftPanel(o: GruftOpts): PixelPanel {
  let round = o.round;
  let fights = o.fights.map((f) => [...f] as Fight);
  let sel: number | null = null;
  let done = false;
  let note: [string, 'ok' | 'err'] | null = null;
  let flash = { t: 0, room: -1 };

  const crypt = () => CRYPTS[round];
  const party = () => replay(crypt(), fights)!;
  const off = () => {
    const cols = Math.max(...crypt().rooms.map((r) => r.x)) + 1;
    const rows = Math.max(...crypt().rooms.map((r) => r.y)) + 1;
    return { x: Math.floor((W - (cols * PX - (PX - RW))) / 2), y: TOP + Math.floor((3 * PY - (rows * PY - (PY - RH))) / 2) };
  };
  const box = (i: number) => {
    const g = off();
    const r = crypt().rooms[i];
    return { x: g.x + r.x * PX, y: g.y + r.y * PY, w: RW, h: RH };
  };

  function draw(b: Buf, t: number, focus: string | null): void {
    const c = crypt();
    const p = party();
    const can = open(c, p);
    dither(b, 0, 0, W, H, C.VOID, C.S1, 0.4);
    // Doors first, rooms over them.
    for (const [a, z] of c.doors) {
      const A = box(a);
      const Z = box(z);
      const both = isRaised(p, a) || isRaised(p, z);
      const ax = A.x + RW / 2;
      const ay = A.y + RH / 2;
      const zx = Z.x + RW / 2;
      const zy = Z.y + RH / 2;
      for (let k = -3; k <= 3; k++) line(b, ax + (ay === zy ? 0 : k), ay + (ay === zy ? k : 0), zx + (ay === zy ? 0 : k), zy + (ay === zy ? k : 0), Math.abs(k) === 3 ? C.S5 : both ? C.BR2 : C.S2);
    }
    c.rooms.forEach((r, i) => {
      const { x, y } = box(i);
      const up = isRaised(p, i);
      const ok = can.includes(i) && !done;
      dither(b, x, y, RW, RH, up ? C.G0 : ok ? C.BR1 : C.S1, up ? C.S1 : ok ? C.BR2 : C.S2, 0.3);
      frame(b, x, y, RW, RH, up ? C.G1 : ok ? C.OCHRE : C.S5);
      if (sel === i) frame(b, x - 1, y - 1, RW + 2, RH + 2, C.WHITE);
      if (focus === `r.${i}` && sel !== i) frame(b, x - 1, y - 1, RW + 2, RH + 2, C.S8);
      const bob = o.reducedMotion || !ok ? 0 : Math.round(Math.sin(t / 300 + i));
      const cy = y + RH / 2 - 3;
      if (up) {
        spriteC(b, MON[r.kind], x + RW / 2, cy, { ink: FADE });
        check(b, x + RW - 10, y + RH - 9);
      } else spriteC(b, MON[r.kind], x + RW / 2, cy + bob, { ink: LIT });
      if (!up) {
        // What it takes: hearts under the monster. Crossed out when the helper scares it.
        const free = cost(c, p, i) === 0;
        const w = r.hurt * 6 - 1;
        const hx = Math.round(x + RW / 2 - w / 2);
        for (let k = 0; k < r.hurt; k++) glyph(b, TINY, hx + k * 6, y + RH - 7, free ? C.S6 : C.RED);
        if (free) {
          rect(b, hx - 3, y + RH - 5, w + 6, 1, C.MINT);
          text(b, '0', hx + w + 5, y + RH - 8, C.MINT);
        }
      }
      if (flash.room === i && performance.now() - flash.t < 420 && !o.reducedMotion) {
        const k = (performance.now() - flash.t) / 420;
        frame(b, Math.round(x - k * 6), Math.round(y - k * 6), Math.round(RW + k * 12), Math.round(RH + k * 12), C.MINT);
      }
    });
    // Hearts along the top.
    text(b, 'LEBEN', 5, 5, C.S7);
    for (let i = 0; i < c.hearts; i++) glyph(b, HEARTS, 34 + i * 9, 5, i < p.hearts ? C.RED : C.S3);
    const n = c.rooms.length;
    const upN = c.rooms.filter((_, i) => isRaised(p, i)).length;
    const say = `AUFGESTANDEN ${upN}/${n}`;
    text(b, say, W - 5 - say.length * 4, 5, upN === n ? C.MINT : C.S7);
    // The party.
    bevel(b, 2, BAR, 66, 28, C.S2, C.S4, C.VOID, C.S1);
    sprite(b, CROW, 7, BAR + 9, { ink: { ...INK, K: C.S5, k: C.VOID, s: C.S6 } });
    text(b, 'BEGLEITUNG', 20, BAR + 3, C.S7);
    if (p.helper) spriteC(b, MON[p.helper], 45, BAR + 18, { ink: LIT });
    else textC(b, 'NIEMAND', 44, BAR + 14, C.S5);
    // Who is afraid of whom, all the way round.
    bevel(b, 71, BAR, W - 73, 28, C.S2, C.S4, C.VOID, C.S1);
    text(b, 'ERSCHRECKT DEN NÄCHSTEN:', 75, BAR + 3, C.S7);
    RING.forEach((k, i) => {
      const x = 84 + i * 26;
      const hot = p.helper === k || (p.helper && scares(p.helper, k));
      spriteC(b, MON[k], x, BAR + 18, { ink: LIT });
      if (hot) rect(b, x - 7, BAR + 25, 14, 1, p.helper === k ? C.AMBER : C.MINT);
      if (i < 4) arrowHead(b, x + 15, BAR + 18, 1, 0, C.OCHRE, 3);
    });
    // The arrow from the last back to the first.
    for (let x = 80; x < 194; x += 3) px(b, x, BAR + 26, C.S4);
    if (done) {
      rect(b, 30, BAR - 80, W - 60, 24, C.VOID);
      frame(b, 31, BAR - 79, W - 62, 22, C.MINT);
      textC(b, 'NIEMAND BLEIBT LIEGEN.', W / 2, BAR - 71, C.MINT);
    }
  }

  const hits = (): Hit[] =>
    crypt().rooms.map((r, i): Hit => {
      const p = party();
      const up = isRaised(p, i);
      const can = open(crypt(), p).includes(i);
      return {
        id: `r.${i}`,
        ...box(i),
        label: `${cap(MONSTER[r.kind].name)}, ${up ? 'aufgestanden' : `${price(cost(crypt(), p, i))}${can ? '' : ', noch nicht erreichbar'}`}`,
        pressed: sel === i,
        disabled: done,
        onClick: () => pick(i),
      };
    });

  /** „kostet zwei Herzen“, „kostet ein Herz“, „kostet nichts“. */
  const price = (n: number): string => (n ? `kostet ${zahl(n, 'ein')} ${n === 1 ? 'Herz' : 'Herzen'}` : 'kostet nichts');

  function pick(i: number): void {
    if (done) return;
    const p = party();
    note = null;
    if (isRaised(p, i)) {
      sel = null;
      note = [`${cap(MONSTER[crypt().rooms[i].kind].name)} steht schon wieder und winkt.`, 'ok'];
    } else if (!open(crypt(), p).includes(i)) {
      sel = null;
      note = ['Dorthin führt noch keine Tür. Es geht nur in Räume, die neben einem erledigten liegen.', 'err'];
      o.sfx('bump', { volume: 0.4 });
    } else {
      sel = i;
      o.sfx('blip', { volume: 0.6 });
    }
    panel.update();
  }

  function go(take: 0 | 1): void {
    if (sel === null || done) return;
    const c = crypt();
    const p = party();
    const room = sel;
    const q = fight(c, p, [room, take]);
    const k = c.rooms[room].kind;
    if (!q) {
      note = [`${cap(MONSTER[k].name)} kostet ${zahl(cost(c, p, room), 'ein')} ${cost(c, p, room) === 1 ? 'Herz' : 'Herzen'}, und du hast ${zahl(p.hearts, 'eins')}. Mindestens eins muss übrig bleiben.`, 'err'];
      o.sfx('bump', { volume: 0.5 });
      panel.update();
      return;
    }
    const paid = p.hearts - q.hearts;
    note = [`${paid ? `Das hat ${zahl(paid, 'ein')} ${paid === 1 ? 'Herz' : 'Herzen'} gekostet.` : `${cap(MONSTER[p.helper!].name)} hat gereicht, um ${MONSTER[k].den} umzuwerfen. Kein Kratzer!`} ${MONSTER[k].up}`, paid ? 'err' : 'ok'];
    fights = [...fights, [room, take]];
    flash = { t: performance.now(), room };
    sel = null;
    o.sfx('raise', { volume: 0.7 });
    o.onChange(round, fights);
    if (allRaised(c, q)) finish();
    panel.update();
  }

  function finish(): void {
    done = true;
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), 350);
    window.setTimeout(
      () => {
        if (round === CRYPTS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        fights = [];
        sel = null;
        note = null;
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 900 : 1700,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const c = crypt();
    const p = party();
    if (done) return [['Alle stehen wieder. Jemand hat angefangen, Tee zu machen.', 'ok']];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    if (sel !== null) {
      const r = c.rooms[sel];
      const n = cost(c, p, sel);
      out.push(n ? `${cap(MONSTER[r.kind].name)} kostet ${zahl(n, 'ein')} ${n === 1 ? 'Herz' : 'Herzen'}. Angst hat ${r.kind === 'gespenst' ? 'es' : r.kind === 'schleim' ? 'er' : 'sie'} nur vor ${MONSTER[scaredOf(r.kind)].dem}.` : `${cap(MONSTER[r.kind].name)} fürchtet sich vor deiner Begleitung und kostet nichts.`);
      out.push('Und danach: Wer kommt mit?');
      return out;
    }
    if (!fights.length) out.push('Tipp auf den ersten Raum. Er leuchtet schon ganz erwartungsvoll.');
    else if (p.helper) out.push(`Bei dir ist ${MONSTER[p.helper].name}. Davor fürchtet sich ${MONSTER[RING[(RING.indexOf(p.helper) + 1) % 5]].name}, sonst niemand.`);
    if (!solvable()) out.push(['Es sieht nicht gut aus: Mit diesen Herzen kommst du nicht mehr bei allen vorbei.', 'err']);
    return out;
  }
  const solvable = (): boolean => solve(crypt(), party()) !== null;

  function helpText(stage: number): string {
    const c = crypt();
    if (stage === 1) return 'Du hast viel weniger Herzen, als die Monster zusammen kosten. Die meisten müssen also gratis umfallen. Rechne von den teuren Räumen rückwärts: Wer müsste dafür neben dir stehen, und wo wohnt der?';
    if (stage === 2) {
      // Counted over every way there is: the lowest floor can be left with two hearts, although most ways leave one.
      const most = mostHearts(c);
      return `Es ist erlaubt, eine Begleitung zu behalten, auch wenn gerade jemand Neues aufgestanden ist. Manchmal lohnt es sich, dafür einen Umweg zu gehen. Am Ende ${most === 1 ? 'bleibt höchstens ein Herz' : `bleiben höchstens ${zahl(most)} Herzen`} übrig.`;
    }
    const way = solve(c, party());
    // Everybody is up already (the board was closed before the next floor came): there is no next room to name.
    if (way && !way.length) return 'Hier ist nichts mehr zu tun: Alle stehen wieder.';
    if (!way) {
      for (let k = fights.length - 1; k >= 0; k--) if (solve(c, replay(c, fights.slice(0, k))!)) return `Von hier geht es nicht mehr auf. Nimm ${fights.length - k === 1 ? 'einen Kampf' : `${fights.length - k} Kämpfe`} zurück.`;
      return 'Fang noch einmal von vorn an.';
    }
    const [room, take] = way[0];
    const r = c.rooms[room];
    const g = Math.max(...c.rooms.map((q) => q.y));
    // „Zweiter Raum von links“ counts the rooms of that row, not the columns of the map; a row with one room needs no number.
    const row = c.rooms.filter((q) => q.y === r.y);
    const nth = `${ROOM[row.filter((q) => q.x < r.x).length + 1] ?? 'vierter'} Raum von links`;
    const level = ['oben', 'in der Mitte', 'unten'][g === 1 ? r.y * 2 : r.y];
    const where = !g ? nth : row.length === 1 ? level : `${level}, ${nth}`;
    return `Als Nächstes: ${MONSTER[r.kind].name} (${where}). ${take ? 'Nimm das Monster danach mit.' : 'Behalte danach deine Begleitung.'}`;
  }

  const back = (n: number) => {
    fights = fights.slice(0, Math.max(0, fights.length - n));
    sel = null;
    note = null;
    o.sfx('click');
    o.onChange(round, fights);
    panel.update();
  };

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'gruft',
    tag: '◤ DIE EWIGE GRUFT',
    title: () => TITLE[round],
    aria: 'Die ewige Gruft: alle Monster besiegen und wieder aufwecken',
    w: W,
    h: H,
    goal: () => 'Du spielst die Totenbeschwörung: Besiege jedes Monster einmal, dann steht es auf und ist auf deiner Seite. Niemand bleibt liegen!',
    steps: () => [
      'Jeder Kampf kostet so viele Herzen, wie unter dem Monster stehen. Ein Herz musst du immer behalten.',
      'Steht das Richtige neben dir, erschrickt das Monster und kostet nichts. Wer wen erschreckt, steht unten rechts. Das Gespenst erschreckt wieder den Schleim.',
      'Nach dem Kampf darf nur eins mit: das neue Monster oder das, was schon bei dir ist.',
      'Du kommst nur in Räume, die neben einem erledigten liegen.',
    ],
    draw,
    hits,
    readout,
    actions: () => {
      const c = crypt();
      const p = party();
      const s = sel;
      const pickBtns =
        s === null
          ? []
          : [
              { id: 'take', label: `Kämpfen, dann ${MONSTER[c.rooms[s].kind].den} mitnehmen`, primary: true, group: 'board' as const, onClick: () => go(1) },
              ...(p.helper ? [{ id: 'keep', label: `Kämpfen, aber ${MONSTER[p.helper].den} behalten`, group: 'board' as const, onClick: () => go(0) }] : []),
            ];
      return [
        ...pickBtns,
        { id: 'undo', label: '↶ Rückgängig', key: 'U', disabled: !fights.length || done, onClick: () => back(1) },
        { id: 'reset', label: 'Von vorn', disabled: !fights.length || done, onClick: () => back(fights.length) },
      ];
    },
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    finishing: () => done,
  });
  // Saved with the last one raised, closed before the next floor came: the floor ends now, by itself.
  if (allRaised(crypt(), party())) {
    finish();
    panel.update();
  }
  void startOf;
  return panel;
}
