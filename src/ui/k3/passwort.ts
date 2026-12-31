/**
 * RÄTSEL 6 „Passwort“: an open notebook. On the left what he had reached back then, on the
 * right the word the game gave him for it. The last entry has met a cup of tea.
 */

import { C } from '../../art/palette';
import { isDone, LETTERS, PAGES, password, spell, TRAITS, type State } from '../../game/puzzles/k3/passwort';
import { arrowHead, dither, frame, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { big, bigC, helpOf, ring, zahl, type BoardOpts } from '../k2/draw';
import { sprite } from './draw';

const W = 206;
const TOP = 26;
const ROW = 14;

export interface PasswortOpts extends BoardOpts {
  round: number;
  entry: Array<number | null>;
  tries: number;
  onChange: (round: number, entry: Array<number | null>, tries: number) => void;
  onSolved: () => void;
}

const TITLE = ['SEITE 1 · ZUM ÜBEN', 'SEITE 7', 'DIE LETZTE SEITE'];
const NAME = { raum: 'Raum', herzen: 'Herzen', federn: 'Federn' } as const;
const HEAD = { raum: 'RAUM', herzen: 'HERZEN', federn: 'FEDERN' } as const;
const COL = { raum: 22, herzen: 56, federn: 94 } as const;
const PW = 122;
const HEART = ['.r.r.', 'rrrrr', 'rrrrr', '.rrr.', '..r..'];
const FEDER = ['...SS', '..SSS', '.SSS.', '.SS..', 's....'];
const DOOR = ['.bbb.', 'bBBBb', 'bBBBb', 'bBBab', 'bBBBb'];
const ICON = { raum: DOOR, herzen: HEART, federn: FEDER } as const;

export function passwortPanel(o: PasswortOpts): PixelPanel {
  let round = o.round;
  let entry = o.entry.slice();
  let tries = o.tries;
  let slot = Math.max(0, entry.findIndex((x) => x === null));
  let done = false;
  let note: [string, 'ok' | 'err'] | null = null;

  const page = () => PAGES[round];
  const n = () => page().rules.length;
  const rowsH = () => TOP + PAGES[2].notes.length * ROW;
  const WANT = rowsH() + 5;
  const ABC = WANT + 40;
  const H = ABC + 19;
  /** Letters sit in columns, so that each can be followed down the page. */
  const lx = (i: number) => PW + i * 16;
  const sx = (i: number) => Math.round(W / 2 - (n() * 34) / 2 + i * 34 + 30);

  function traits(b: Buf, s: State, y: number, c: number, at: Record<keyof State, number> = COL): void {
    for (const t of TRAITS) {
      sprite(b, ICON[t], at[t] - 9, y);
      text(b, String(s[t]), at[t] + 1, y, c);
    }
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    // Two covers and a page of squared paper.
    rect(b, 0, 0, W, H, C.BR1);
    rect(b, 3, 2, W - 6, H - 4, C.WHITE);
    for (let y = 2; y < H - 3; y += 7) for (let x = 3; x < W - 3; x++) if (x % 2) px(b, x, y + 3, C.PEACH);
    for (let x = 9; x < W - 4; x += 7) for (let y = 3; y < H - 3; y += 2) px(b, x, y, C.PEACH);
    for (let y = 8; y < H - 6; y += 12) {
      ring(b, 3, y, 2, C.S5);
      rect(b, 5, y - 1, 2, 2, C.S3);
    }
    const p = page();
    text(b, ['NOTIZEN ZUM KRÄHENFLUG', 'NOTIZEN, SCHON ERNSTER', 'NACHTS, MIT TASCHENLAMPE'][round], 14, 6, C.BR2);
    for (const k of TRAITS) text(b, HEAD[k], COL[k] - 9, 17, C.BR2);
    text(b, 'PASSWORT', PW, 17, C.BR2);
    rect(b, 12, 24, W - 22, 1, C.BR3);
    // The column of the letter that is being worked on.
    if (!done) {
      const x = lx(slot);
      for (let y = TOP - 1; y < TOP + p.notes.length * ROW - 1; y++) for (let k = -3; k < 11; k++) px(b, x + k, y, C.AMBER);
    }
    p.notes.forEach((s, i) => {
      const y = TOP + i * ROW;
      traits(b, s, y + 3, C.VOID);
      password(p, s).forEach((l, k) => big(b, LETTERS[l], lx(k), y, C.S2));
      for (let x = 12; x < W - 10; x += 2) px(b, x, y + ROW - 2, C.S8);
    });
    // The entry that is needed, with a ring where the cup stood.
    const wy = WANT;
    rect(b, 8, wy, W - 16, 38, C.PEACH);
    frame(b, 8, wy, W - 16, 38, C.BR3);
    ring(b, 172, wy + 18, 21, C.OCHRE, 2);
    ring(b, 172, wy + 18, 20, C.SALMON, 1, 9);
    text(b, 'HIER WEITER:', 13, wy + 4, C.RED_D);
    traits(b, p.wanted, wy + 4, C.VOID, { raum: 82, herzen: 112, federn: 142 });
    entry.forEach((l, i) => {
      const x = sx(i) - 18;
      const on = slot === i && !done;
      const X = x;
      rect(b, X, wy + 13, 28, 22, on ? C.AMBER : C.WHITE);
      frame(b, X, wy + 13, 28, 22, focus === `s.${i}` ? C.VOID : on ? C.RED_D : C.BR3);
      if (l !== null) bigC(b, LETTERS[l], X + 15, wy + 17, done ? C.G1 : C.VOID);
      else if (on && (o.reducedMotion || Math.floor(t / 500) % 2)) rect(b, X + 8, wy + 29, 12, 2, C.RED_D);
      else textC(b, '?', X + 15, wy + 20, C.BR4);
    });
    if (done) {
      rect(b, 60, wy - 26, 86, 20, C.G0);
      frame(b, 61, wy - 25, 84, 18, C.MINT);
      textC(b, 'PASSWORT OK', W / 2, wy - 19, C.MINT);
    }
    // The alphabet goes round.
    text(b, 'ES GIBT NUR:', 12, ABC + 6, C.BR2);
    [...LETTERS].forEach((l, i) => {
      text(b, l, 66 + i * 14, ABC + 6, C.VOID);
      if (i < 7) arrowHead(b, 77 + i * 14, ABC + 8, 1, 0, C.BR4, 2);
    });
    const x1 = 66 + 7 * 14 + 8;
    for (let x = 68; x <= x1; x++) px(b, x, ABC + 14, C.BR4);
    rect(b, x1, ABC + 8, 1, 7, C.BR4);
    rect(b, 68, ABC + 13, 1, 2, C.BR4);
    arrowHead(b, 68, ABC + 12, 0, -1, C.BR4, 2);
    if (round) dither(b, 184, 4, 14, 5, C.PEACH, C.OCHRE, 0.3);
  }

  const hits = (): Hit[] =>
    entry.map((l, i): Hit => ({
      id: `s.${i}`,
      x: sx(i) - 20,
      y: WANT + 8,
      w: 32,
      h: 30,
      label: `Buchstabe ${i + 1}: ${l === null ? 'noch leer' : LETTERS[l]}`,
      pressed: slot === i,
      disabled: done,
      onClick: () => {
        slot = i;
        o.sfx('blip', { volume: 0.4 });
        panel.update();
      },
    }));

  function type(l: number): void {
    if (done) return;
    entry[slot] = l;
    note = null;
    slot = (slot + 1) % n();
    o.sfx('click', { volume: 0.4 });
    o.onChange(round, entry, tries);
    panel.update();
  }

  function enter(): void {
    if (done) return;
    if (entry.some((x) => x === null)) {
      note = ['Da fehlt noch mindestens ein Buchstabe.', 'err'];
      slot = entry.findIndex((x) => x === null);
      panel.update();
      return;
    }
    tries++;
    const want = password(page(), page().wanted);
    if (!isDone(page(), entry)) {
      const ok = want.filter((x, i) => x === entry[i]).length;
      note = [`„${spell(entry)}“ – PASSWORT FALSCH. ${ok ? `Aber ${zahl(ok, 'einer')} von ${zahl(n())} Buchstaben ${ok === 1 ? 'stimmt' : 'stimmen'} schon.` : 'Kein einziger Buchstabe stimmt. Das ist auch eine Leistung.'}`, 'err'];
      o.sfx('bump', { volume: 0.6 });
      o.onChange(round, entry, tries);
      panel.update();
      return;
    }
    done = true;
    note = null;
    o.sfx('win8', { volume: 0.8 });
    o.onChange(round, entry, tries);
    panel.update();
    window.setTimeout(
      () => {
        if (round === PAGES.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        entry = page().rules.map(() => null);
        slot = 0;
        done = false;
        o.onChange(round, entry, tries);
        panel.update();
      },
      o.reducedMotion ? 900 : 1500,
    );
  }

  function readout(): Array<string | [string, 'ok' | 'err']> {
    if (done) return [[`„${spell(entry)}“ stimmt! Genau das hat er damals aufgeschrieben, nur ohne Tee.`, 'ok']];
    const w = page().wanted;
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (note) out.push(note);
    out.push(`Gesucht: das Passwort für Raum ${w.raum}, ${zahl(w.herzen, 'ein')} ${w.herzen === 1 ? 'Herz' : 'Herzen'} und ${zahl(w.federn, 'eine')} ${w.federn === 1 ? 'Feder' : 'Federn'}. Gerade bist du beim ${['ersten', 'zweiten', 'dritten', 'vierten', 'fünften'][slot]} Buchstaben.`);
    return out;
  }

  function helpText(stage: number): string {
    const p = page();
    const count = (r: (typeof p.rules)[number]) => TRAITS.filter((t) => r[t]).length;
    // What stage 1 says about a page is counted out in tests/unit/k3.puzzles.test.ts against the rules.
    if (stage === 1)
      return [
        'Vergleich zwei Einträge, die sich nur wenig unterscheiden. Der erste Buchstabe wandert im Alphabet weiter, wenn die Raumnummer größer wird. Und die anderen beiden?',
        'Schreib dir für jeden Buchstaben auf, der wievielte er im Alphabet ist (B = 0, D = 1, F = 2 …). Einer geht rückwärts, einer macht Zweierschritte, und einer hört auf zwei Angaben gleichzeitig.',
        'Such Einträge, bei denen nur eine einzige Angabe anders ist, und schau, welche Buchstaben sich dann bewegen. Hier hören zwei Buchstaben auf zwei Dinge auf einmal, der letzte sogar auf alle drei.',
      ][round];
    if (stage === 2) {
      const r = p.rules[slot];
      const list = TRAITS.filter((t) => r[t]).map((t) => `${t === 'raum' ? 'der Raumnummer' : `den ${NAME[t]}`} (pro ${t === 'raum' ? 'Raum' : t === 'herzen' ? 'Herz' : 'Feder'} ${zahl(Math.abs(r[t]), 'einen')} ${Math.abs(r[t]) === 1 ? 'Schritt' : 'Schritte'} ${r[t] > 0 ? 'weiter' : 'zurück'})`);
      return `Zum ${['ersten', 'zweiten', 'dritten', 'vierten', 'fünften'][slot]} Buchstaben: Er hängt ${count(r) === 1 ? 'nur ' : ''}von ${list.join(' und ')} ab.`;
    }
    return `Der ${['erste', 'zweite', 'dritte', 'vierte', 'fünfte'][slot]} Buchstabe ist ${LETTERS[password(p, p.wanted)[slot]]}.`;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'passwort',
    keys: 'letters',
    tag: '◤ DAS ALTE HEFT',
    title: () => TITLE[round],
    aria: 'Das alte Heft: ein Passwort aus alten Notizen herleiten',
    w: W,
    h: H,
    goal: () => 'Finde heraus, wie das Passwort für die Zeile „Hier weiter“ lautet.',
    steps: () => [
      'Früher gab ein Spiel dir beim Ausschalten ein Passwort. Darin steckte dein ganzer Spielstand: der Raum, die Herzen und die Federn.',
      'Die alten Einträge zeigen, welches Passwort zu welchem Spielstand gehört. Dahinter steckt immer dieselbe Regel.',
      'Jeder Buchstabe hat seine eigene Regel. Verfolg ihn in seiner Spalte von oben nach unten.',
      `Es gibt nur acht Buchstaben, immer in dieser Reihenfolge, und nach T geht es wieder mit B los.`,
    ],
    draw,
    hits,
    readout,
    actions: () => [
      ...[...LETTERS].map((l, i) => ({ id: `l.${l}`, label: l, aria: `Buchstabe ${l}`, group: 'board' as const, disabled: done, onClick: () => type(i) })),
      { id: 'enter', label: 'Passwort eingeben', primary: true, disabled: done || entry.some((x) => x === null), onClick: enter },
      {
        id: 'reset',
        label: 'Alles löschen',
        disabled: done || entry.every((x) => x === null),
        onClick: () => {
          entry = entry.map(() => null);
          slot = 0;
          note = null;
          o.sfx('click');
          o.onChange(round, entry, tries);
          panel.update();
        },
      },
    ],
    help,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !o.reducedMotion,
    finishing: () => done,
  });
  // Typing works as well, of course.
  panel.el.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || done) return;
    const k = LETTERS.indexOf(e.key.toUpperCase());
    if (e.key.length === 1 && k >= 0) {
      e.preventDefault();
      e.stopPropagation();
      type(k);
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (entry[slot] === null) slot = (slot + n() - 1) % n();
      entry[slot] = null;
      o.onChange(round, entry, tries);
      panel.update();
    }
  });
  return panel;
}
