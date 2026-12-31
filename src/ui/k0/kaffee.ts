/**
 * RÄTSEL 1 „Erst mal Kaffee“: the emergency net as a row of units, underneath one card per
 * device with what it takes to start and what it needs afterwards.
 */

import { C } from '../../art/palette';
import { fits, isSolved, isStuck, load, NETS, orders, toggle } from '../../game/puzzles/k0/kaffee';
import { bevel, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { big, bigC, helpOf, type BoardOpts } from '../k2/draw';
import { sprite } from '../k3/draw';
import { boardTimers } from './draw';

const W = 206;
const H = 160;
const CARD_W = 67;
const CARD_H = 57;
const TOP = 42;
const TITLE = ['NETZ A · ÜBUNG', 'NETZ B · DIE GANZE ANLAGE'];

const ICONS: Record<string, string[]> = {
  kaffee: ['kkkkkkkkkkkkkk', 'krRRRRRRRRRRrk', 'krRkkkkkkkkRrk', 'krRkMkakakkRrk', 'krRkkkkkkkkRrk', 'krrrrrrrrrrrrk', 'kkkkkkSSkkkkkk', '.krk..oo..krk.', '.krk.WWWW.krk.', '.krk.WWWWWkrk.', '.krk.WWWW.krk.', 'kkkkkkkkkkkkkk', 'kSSSSSSSSSSSSk', 'kkkkkkkkkkkkkk'],
  radio: ['...........k..', '..........k...', '.........k....', 'kkkkkkkkkkkkkk', 'kBBBBBBBBBBBBk', 'kBkkkkkBkkkkBk', 'kBkokokBkaakBk', 'kBkkokkBkkkkBk', 'kBkokokBBBBBBk', 'kBkkkkkBoBoBBk', 'kbbbbbbbbbbbbk', 'kkkkkkkkkkkkkk', '.kk........kk.'],
  kolben: ['..kkkkkkkkkk..', '..kSwwwwwwSk..', '..kSSSSSSSSk..', '..kkkkkkkkkk..', '.....kwSk.....', '.....kwSk.....', '.....kwSk.....', '.kkkkkkkkkkkk.', '.kSwwwwwwSssk.', '.kSkkkkkkkksk.', '.kSoaoaoaoosk.', '.kSkkkkkkkksk.', '.kSSSSSSSsssk.', '.kkkkkkkkkkkk.'],
  schott: ['kkkkkkkkkkkkkk', 'kSSSSSSSSSSSSk', 'kSkkkkkkkkkkSk', 'kSkwwSkkwwSkSk', 'kSkwSskkwSskSk', 'kSkwSskkwSskSk', 'kSkakakakakkSk', 'kSkkakakakakSk', 'kSkwSskkwSskSk', 'kSkwSskkwSskSk', 'kSkwSskkwSskSk', 'kSkkkkkkkkkkSk', 'kkkkkkkkkkkkkk'],
  messwerk: ['....kkkkkk....', '...kcMMMMck...', '...kcMWWMck...', '...kcMMMMck...', '..kkkkkkkkkk..', '.kSwwwwSSSssk.', '.kSkkkkkkkksk.', '.kSkgMMgggksk.', '.kSkggMgggksk.', '.kSkgMMMggksk.', '.kSkkkkkkkksk.', '.kSSSSSSSsssk.', '.kkkkkkkkkkkk.'],
  licht: ['......kk......', '......kk......', '....kkkkkk....', '...kSwwwwSk...', '..kSwwwwwwSk..', '.kkkkkkkkkkkk.', '....kWWWWk....', '..a..kWWk..a..', '......aa......', '..a...aa...a..', '.a..a....a..a.', '....a....a....'],
  lampe: ['..............', '.........kkk..', '........kwwkaa', 'kkkkkkkkkwWkaa', 'krRRRRRRSwWkaa', 'krrrrrrrSwWkaa', 'kkkkkkkkkwWkaa', '........kwwkaa', '.........kkk..'],
  heizung: ['.kkkkkkkkkkkk.', '.kSwwwwwwwwSk.', '.kSkkkkkkkkSk.', '.kSkRlRlRlkSk.', '.kSkkkkkkkkSk.', '.kSkRlRlRlkSk.', '.kSkkkkkkkkSk.', '.kSkRlRlRlkSk.', '.kSkkkkkkkkSk.', '.kSSSSSSSoSSk.', '.kkkkkkkkkkkk.', '..kk......kk..'],
  gong: ['kkkkkkkkkkkkkk', 'kBBBBBBBBBBBBk', 'kkkkkkkkkkkkkk', '...k......k...', '....kkkkkk....', '...koaaaaok...', '..koaaaaaaok..', '..koaaWWaaok..', '..koaaaaaaok..', '..kooaaaaook..', '...kooooook...', '....kkkkkk....'],
};
/** Every device has its own colour in the row of units. */
const TINT: Record<string, number> = { kaffee: C.SALMON, radio: C.OCHRE, kolben: C.S9, schott: C.PEACH, messwerk: C.MINT, licht: C.AMBER, lampe: C.AMBER, heizung: C.SALMON, gong: C.MINT };

export interface KaffeeOpts extends BoardOpts {
  /** „Bildschirmflackern“: with it off, the row of units does not blink after a start that failed. */
  flicker: boolean;
  round: number;
  on: number[];
  onChange: (round: number, on: number[]) => void;
  onSolved: () => void;
}

export function kaffeePanel(o: KaffeeOpts): PixelPanel {
  let round = o.round;
  let on = o.on.slice();
  let done = false;
  /** What the net has just been through: a start that worked, or one that did not. */
  let act: { dev: number; at: number; ok: boolean; before: number } | null = null;
  /** The beat after the last switch: its timers stop with the board (see boardTimers). */
  const uhr = boardTimers();

  const net = () => NETS[round];
  const card = (i: number) => ({ x: 3 + (i % 3) * CARD_W, y: (round === 0 ? TOP + 26 : TOP) + Math.floor(i / 3) * CARD_H });
  const now = () => performance.now();

  function draw(b: Buf, _t: number, focus: string | null): void {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(b, x, y, (x + y * 2) % 13 === 0 ? C.S3 : C.S2);
    bar(b, focus);
    net().devices.forEach((_d, i) => device(b, i, focus === `d.${i}`));
  }

  function bar(b: Buf, focus: string | null): void {
    const { power, devices } = net();
    const cw = Math.floor(186 / power);
    const x0 = Math.floor((W - cw * power) / 2);
    const y = 13;
    const hh = 15;
    const age = act ? now() - act.at : Infinity;
    const failing = !!act && !act.ok && age < 1500;
    const peak = !!act && act.ok && age < 750 && !o.reducedMotion;
    const used = load(net(), on);
    const pre = focus?.startsWith('d.') ? Number(focus.slice(2)) : -1;
    const showPre = pre >= 0 && !on.includes(pre) && !done && !failing && !peak;
    bevel(b, 2, 1, W - 4, 37, C.S3, C.S5, C.S1, C.VOID);
    text(b, 'LÄUFT', 7, 5, C.S8);
    text(b, String(used), 29, 5, C.WHITE);
    const free = `${power - used} FREI`;
    text(b, free, W - 7 - free.length * 4, 5, power - used ? C.MINT : C.SALMON);
    textC(b, `NOTSTROM: ${power}`, W / 2, 5, C.PEACH);
    // Who has which unit.
    const owner: number[] = [];
    for (const i of on) for (let k = 0; k < devices[i].run; k++) owner.push(i);
    const extra = peak ? devices[act!.dev].start - devices[act!.dev].run : showPre ? devices[pre].start : 0;
    for (let k = 0; k < power; k++) {
      const x = x0 + k * cw;
      rect(b, x, y, cw - 1, hh, C.VOID);
      const i = owner[k];
      if (failing) {
        const blink = o.reducedMotion || !o.flicker || Math.floor(age / 120) % 2 === 0;
        rect(b, x + 1, y + 1, cw - 3, hh - 2, blink ? C.RED : C.RED_D);
      } else if (i !== undefined) {
        const c = TINT[devices[i].id];
        rect(b, x + 1, y + 1, cw - 3, hh - 2, c);
        rect(b, x + 1, y + 1, cw - 3, 1, C.WHITE);
        rect(b, x + 1, y + hh - 3, cw - 3, 2, C.S4);
      } else if (k < used + extra) {
        // Hatched: needed for a moment only.
        const late = showPre && k >= used + devices[pre].run;
        for (let yy = 1; yy < hh - 1; yy++) for (let xx = 1; xx < cw - 2; xx++) if ((xx + yy) % 4 < (late ? 2 : 3)) px(b, x + xx, y + yy, peak ? C.WHITE : TINT[devices[showPre ? pre : act!.dev].id]);
      } else rect(b, x + 1, y + 1, cw - 3, hh - 2, C.S1);
    }
    // The sum, in figures.
    const d = failing || peak ? devices[act!.dev] : showPre ? devices[pre] : null;
    if (!d) return;
    const before = failing || peak ? act!.before : used;
    const sum = before + d.start;
    const ok = sum <= power;
    textC(b, `${before} + ${d.start} ANLAUF = ${sum}  ${ok ? 'PASST' : `ZU VIEL, ES GIBT NUR ${power}`}`, W / 2, 31, ok ? C.MINT : C.SALMON);
  }

  function device(b: Buf, i: number, lit: boolean): void {
    const d = net().devices[i];
    const c = card(i);
    const runs = on.includes(i);
    const can = fits(net(), on, i);
    const tint = TINT[d.id];
    const failed = act && !act.ok && act.dev === i && now() - act.at < 1500;
    bevel(b, c.x, c.y, CARD_W - 1, CARD_H - 1, runs ? C.G0 : C.S3, runs ? C.G2 : C.S5, C.S1, C.VOID);
    rect(b, c.x + 2, c.y + 2, CARD_W - 5, 9, runs ? C.G1 : C.S4);
    textC(b, d.name.toUpperCase(), c.x + CARD_W / 2, c.y + 4, C.WHITE);
    const ic = ICONS[d.id];
    const shake = failed && !o.reducedMotion ? Math.round(Math.sin(now() / 25)) : 0;
    rect(b, c.x + 3, c.y + 14, 17, 20, C.S1);
    sprite(b, ic, c.x + 4 + shake, c.y + 14 + Math.floor((20 - ic.length) / 2));
    rect(b, c.x + 3, c.y + 35, 17, 2, tint);
    // What it takes: first a lot, then little.
    text(b, 'ANLAUF', c.x + 22, c.y + 14, C.PEACH);
    bigC(b, String(d.start), c.x + 33, c.y + 22, !runs && !can ? C.SALMON : C.WHITE);
    text(b, 'DANN', c.x + 48, c.y + 14, C.S8);
    big(b, String(d.run), c.x + 52, c.y + 22, runs ? C.MINT : C.S9);
    // Switch and state.
    const sy = c.y + 41;
    rect(b, c.x + 5, sy, 18, 10, C.VOID);
    rect(b, c.x + 6, sy + 1, 16, 8, runs ? C.G1 : C.S2);
    rect(b, runs ? c.x + 14 : c.x + 7, sy + 2, 7, 6, runs ? C.MINT : C.S7);
    text(b, runs ? `LÄUFT ${on.indexOf(i) + 1}.` : 'AUS', c.x + 27, sy + 3, runs ? C.MINT : C.S7);
    if (lit) frame(b, c.x, c.y, CARD_W - 1, CARD_H - 1, C.WHITE);
    if (failed) frame(b, c.x, c.y, CARD_W - 1, CARD_H - 1, C.RED);
  }

  function hits(): Hit[] {
    return net().devices.map((d, i) => {
      const c = card(i);
      return {
        id: `d.${i}`,
        x: c.x,
        y: c.y,
        w: CARD_W - 1,
        h: CARD_H - 1,
        label: `${d.name}: braucht ${d.start} zum Anlaufen, danach ${d.run}. ${on.includes(i) ? 'Läuft. Ausschalten' : 'Ist aus. Einschalten'}`,
        pressed: on.includes(i),
        disabled: done,
        onClick: () => press(i),
      };
    });
  }

  function press(i: number): void {
    if (done) return;
    const was = on.includes(i);
    const next = toggle(net(), on, i);
    if (was) {
      act = null;
      o.sfx('switch', { volume: 0.5, rate: 0.8 });
    } else {
      act = { dev: i, at: now(), ok: !!next, before: load(net(), on) };
      if (next) {
        o.sfx('switch', { volume: 0.6 });
        o.sfx('whir', { volume: 0.35, rate: 0.8 + net().devices[i].start / 20 });
      } else {
        o.sfx('klack', { volume: 0.7 });
        o.sfx('deny', { volume: 0.5 });
      }
    }
    if (next) {
      on = next;
      o.onChange(round, on.slice());
      if (isSolved(net(), on)) finish();
    }
    panel.update();
  }

  function finish(): void {
    done = true;
    uhr.later(() => o.sfx('solved', { volume: 0.7 }), o.reducedMotion ? 0 : 700);
    uhr.later(
      () => {
        if (round === NETS.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        on = [];
        act = null;
        done = false;
        o.onChange(round, []);
        panel.update();
      },
      o.reducedMotion ? 700 : 1900,
    );
  }

  const list = () => on.map((i) => net().devices[i].name).join(', ');

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const n = net();
    if (done) return [[`Alles läuft: ${list()}.`, 'ok']];
    const used = load(n, on);
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (act && !act.ok) {
      const d = n.devices[act.dev];
      out.push([`${d.name} bleibt aus: ${act.before} + ${d.start} = ${act.before + d.start}, der Notstrom schafft nur ${n.power}.`, 'err']);
    }
    const frei = n.power - used;
    out.push(on.length ? `${on.length === 1 ? 'Es läuft' : 'Es laufen'}: ${list()}. Zusammen ${used} von ${n.power}, frei ${frei === 1 ? 'ist' : 'sind'} ${frei}.` : `Noch ist alles aus. Alle ${n.power} Einheiten sind frei.`);
    if (isStuck(n, on)) out.push(['So geht kein Gerät mehr an. Schalt etwas aus und versuch eine andere Reihenfolge.', 'err']);
    return out;
  }

  function helpText(stage: number): string {
    const n = net();
    if (stage === 1) return `Anschalten geht nur, wenn „läuft schon“ plus ANLAUF höchstens ${n.power} ergibt. Je mehr schon läuft, desto weniger bleibt also für einen großen Anlauf. Es reicht aber nicht, einfach mit dem größten anzufangen.`;
    if (stage === 2) return 'Rechne bei jedem Gerät ANLAUF minus DANN. So viel gibt es nach dem Start wieder zurück. Wer am meisten zurückgibt, sollte zuerst dran sein.';
    const best = orders(n, [])[0];
    const k = on.findIndex((x, i) => x !== best[i]);
    if (k >= 0) return `${n.devices[on[k]].name} war zu früh dran. Schalt das Gerät noch einmal aus. An diese Stelle gehört ${n.devices[best[k]].name}.`;
    return `Als Nächstes kommt ${n.devices[best[on.length]]?.name ?? 'nichts mehr'}.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'kaffee',
    tag: '◤ V-2',
    title: () => TITLE[round],
    aria: 'Verteiler V-2: Geräte in der richtigen Reihenfolge einschalten',
    w: W,
    h: H,
    goal: () => (round === 0 ? 'Übung: Bring alle drei Geräte zum Laufen. Der Notstrom schafft höchstens 8 auf einmal.' : 'Bring alle sechs Geräte zum Laufen. Der Notstrom schafft höchstens 12 auf einmal.'),
    steps: () => [
      'Tipp auf ein Gerät, um es ein- oder auszuschalten.',
      'Im ersten Moment braucht es seinen ANLAUF. Der muss noch zu allem passen, was schon läuft.',
      'Danach braucht es nur noch den Wert unter DANN.',
      'Kaputt geht hier nichts. Du darfst jederzeit alles wieder ausschalten.',
    ],
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'reset',
        label: 'Alles aus',
        disabled: done || !on.length,
        onClick: () => {
          on = [];
          act = null;
          o.sfx('klack', { volume: 0.5 });
          o.onChange(round, []);
          panel.update();
        },
      },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !!act && now() - act.at < 1700,
    finishing: () => done,
  });
  uhr.bind(panel);
  // Saved in the beat between the last switch and its booking (a reload just then): everything runs already. The
  // board goes on from there instead of standing open with nothing left to switch.
  if (isSolved(net(), on)) {
    finish();
    panel.update();
  }
  return panel;
}
