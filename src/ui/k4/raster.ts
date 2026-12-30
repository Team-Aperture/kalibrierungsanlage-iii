/**
 * RÄTSEL 6 „Probestrahl“: the grid of Kammer 04 as a plan. A beam is sent in from any place at
 * the edge and only its end is known: where it comes out, or that a wall or the receiver has
 * swallowed it. Places that belong together get the same letter. A mirror is entered by tapping
 * a cell, and the plan is counted against every beam that has been sent so far.
 */

import { C } from '../../art/palette';
import { anzahl, erklaert, frei, gegenprobe, geloest, istKern, istWand, raender, randNr, RASTER, strahl, wahr, weiter, type Ergebnis, type Rand, type Raster } from '../../game/puzzles/k4/raster';
import { check, frame, line, pixelPanel, px, rect, text, textC, type Buf, type Hit, type PixelPanel } from '../k1/panel';
import { helpOf, zahl, type BoardOpts } from '../k2/draw';

export interface RasterOpts extends BoardOpts {
  round: number;
  plan: string;
  proben: number[];
  onChange: (round: number, plan: string, proben: number[]) => void;
  onSolved: () => void;
}

const W = 206;
const H = 128;
/** One cell and the gap next to it. */
const P = 17;
const Z = 16;
/** How deep the places at the edge are. */
const D = 14;
const LINKS = 134;
const PX = 139;

const SEITE: Record<Rand['seite'], string> = { L: 'links', O: 'oben', R: 'rechts', U: 'unten' };
const KURZ: Record<Rand['seite'], string> = { L: 'L', O: 'O', R: 'R', U: 'U' };
const rein = (v: Rand): string => `von ${SEITE[v.seite]} in ${v.seite === 'L' || v.seite === 'R' ? 'Reihe' : 'Spalte'} ${v.i + 1}`;
const raus = (v: Rand): string => `${SEITE[v.seite]} aus ${v.seite === 'L' || v.seite === 'R' ? 'Reihe' : 'Spalte'} ${v.i + 1}`;
const buchstabe = (k: number): string => String.fromCharCode(65 + k);

export function rasterPanel(o: RasterOpts): PixelPanel {
  let round = o.round;
  let plan = o.plan;
  let proben = o.proben.slice();
  /** The beam whose way through the plan is drawn. */
  let gewaehlt: number | null = proben.length ? proben.length - 1 : null;
  let done = false;
  let blitz = 0;
  let hinweis: string | null = null;

  const g = (): Raster => RASTER[round];
  const alle = (): Rand[] => raender(g());
  const gw = () => g().w * P - 1;
  const gh = () => g().h * P - 1;
  const gx = () => Math.floor((LINKS - gw()) / 2);
  const gy = () => 10 + Math.floor((H - 12 - gh()) / 2);
  const zelle = (r: number, c: number) => ({ x: gx() + c * P, y: gy() + r * P });
  const platz = (v: Rand) =>
    v.seite === 'L'
      ? { x: gx() - 2 - D, y: gy() + v.i * P, w: D, h: Z }
      : v.seite === 'R'
        ? { x: gx() + gw() + 2, y: gy() + v.i * P, w: D, h: Z }
        : v.seite === 'O'
          ? { x: gx() + v.i * P, y: gy() - 2 - D, w: Z, h: D }
          : { x: gx() + v.i * P, y: gy() + gh() + 2, w: Z, h: D };
  const echt = (k: number): Ergebnis => strahl(g(), wahr(g()), alle()[proben[k]]).ergebnis;
  /** Which beam a place at the edge belongs to, as the way in or as the way out. */
  function gehoert(n: number): { k: number; rolle: 'ein' | 'aus' } | null {
    const ein = proben.indexOf(n);
    if (ein >= 0) return { k: ein, rolle: 'ein' };
    for (let k = 0; k < proben.length; k++) {
      const e = echt(k);
      if (e.art === 'raus' && randNr(g(), e.rand) === n) return { k, rolle: 'aus' };
    }
    return null;
  }
  const passt = (k: number): boolean => erklaert(g(), plan, alle()[proben[k]]);
  const erklaertAlle = (): boolean => proben.every((_, k) => passt(k));

  // ------------------------------------------------------------------ picture

  function strich(b: Buf, x: number, y: number, art: string, c: number): void {
    // Two pixels thick, corner to corner, as the page wrote it.
    for (let i = 3; i <= 12; i++) {
      const yy = art === '/' ? y + 15 - i : y + i;
      px(b, x + i, yy, c);
      px(b, x + i, yy + (art === '/' ? -1 : 1), c);
    }
  }

  function draw(b: Buf, t: number, focus: string | null): void {
    const q = g();
    const hell = !o.reducedMotion && blitz && performance.now() - blitz < 520;
    text(b, 'DAS RASTER, WIE VON VORN', 2, 2, C.S8);
    // The cells.
    for (let r = 0; r < q.h; r++)
      for (let c = 0; c < q.w; c++) {
        const { x, y } = zelle(r, c);
        const wand = istWand(q, r, c);
        const kern = istKern(q, r, c);
        rect(b, x + 1, y, Z - 2, Z, wand ? C.VOID : C.S2);
        rect(b, x, y + 1, Z, Z - 2, wand ? C.VOID : C.S2);
        const rand = wand ? C.S5 : kern ? C.S9 : frei(q, r, c) ? C.S4 : C.S5;
        rect(b, x + 1, y, Z - 2, 1, rand);
        rect(b, x + 1, y + Z - 1, Z - 2, 1, rand);
        rect(b, x, y + 1, 1, Z - 2, rand);
        rect(b, x + Z - 1, y + 1, 1, Z - 2, rand);
        if (wand) for (let i = 2; i < Z - 2; i += 3) line(b, x + 2, y + i, x + i, y + 2, C.S3), line(b, x + Z - 3, y + i, x + i, y + Z - 3, C.S3);
        if (kern) {
          rect(b, x + 1, y + 1, Z - 2, Z - 2, C.S1);
          rect(b, x + 5, y + 4, 6, 6, done || (hell && gewaehlt !== null && echt(gewaehlt).art === 'kern') ? C.WHITE : C.S10);
          rect(b, x + 9, y + 12, 5, 1, C.S7);
        }
        if (q.start && q.start.r === r && q.start.c === c) {
          for (let k = 0; k < 4; k++) rect(b, x + 5 + k, y + 4 + k, 1, 8 - k * 2, C.WHITE);
        }
        (q.ausgaenge ?? []).forEach((a, n) => {
          if (a.r !== r || a.c !== c) return;
          // ↑ → ↓, in the order of the page.
          const [mx, my] = [x + 8, y + 8];
          if (n === 1) {
            rect(b, mx - 4, my - 1, 7, 2, C.G2);
            for (let k = 0; k < 3; k++) rect(b, mx + 1 + k, my - 3 + k, 1, 6 - k * 2, C.G2);
          } else {
            rect(b, mx - 1, my - 4, 2, 8, C.G2);
            for (let k = 0; k < 3; k++) rect(b, mx - 3 + k, n === 0 ? my - 2 - k + 1 : my + 1 + k - 1, 6 - k * 2, 1, C.G2);
          }
        });
        const m = plan[r * q.w + c];
        if (m !== '.') strich(b, x, y, m, done ? C.MINT : C.WHITE);
        if (!done && help.stage() >= 3) {
          const w = wahr(q)[r * q.w + c];
          if (w !== '.' && w !== m) for (let i = 3; i <= 12; i += 2) px(b, x + i, w === '/' ? y + 15 - i : y + i, C.CYAN);
        }
        if (focus === `z.${r}.${c}`) frame(b, x - 1, y - 1, Z + 2, Z + 2, C.WHITE);
      }
    // The way the chosen beam takes if the plan is right.
    if (gewaehlt !== null && !done) {
      const von = alle()[proben[gewaehlt]];
      const lauf = strahl(q, plan, von);
      const farbe = passt(gewaehlt) ? C.MINT : C.RED;
      const p0 = platz(von);
      let [ax, ay] = [p0.x + Math.floor(p0.w / 2), p0.y + Math.floor(p0.h / 2)];
      const zu = (x: number, y: number) => {
        line(b, ax, ay, x, y, farbe, 2);
        [ax, ay] = [x, y];
      };
      for (const z of lauf.weg) zu(zelle(z.r, z.c).x + 8, zelle(z.r, z.c).y + 8);
      if (lauf.ergebnis.art === 'raus') {
        const p1 = platz(lauf.ergebnis.rand);
        zu(p1.x + Math.floor(p1.w / 2), p1.y + Math.floor(p1.h / 2));
      }
    }
    // The places at the edge.
    alle().forEach((v, n) => {
      const p = platz(v);
      const wer = gehoert(n);
      const dran = wer !== null && wer.k === gewaehlt;
      const ok = wer !== null && passt(wer.k);
      rect(b, p.x, p.y, p.w, p.h, wer ? (dran && hell ? C.WHITE : C.S1) : C.BR0);
      frame(b, p.x, p.y, p.w, p.h, focus === `e.${n}` ? C.WHITE : dran ? C.WHITE : wer ? (ok ? C.G2 : C.OCHRE) : C.BR2);
      const [mx, my] = [p.x + Math.floor(p.w / 2), p.y + Math.floor(p.h / 2)];
      if (!wer) {
        // An arrow into the wall.
        const [dx, dy] = v.seite === 'L' ? [1, 0] : v.seite === 'R' ? [-1, 0] : v.seite === 'O' ? [0, 1] : [0, -1];
        for (let k = 0; k < 4; k++) for (let s = -k; s <= k; s++) px(b, mx + dx * (2 - k) + (dx ? 0 : s), my + dy * (2 - k) + (dy ? 0 : s), C.AMBER);
        return;
      }
      const e = echt(wer.k);
      const farbe = dran && hell ? C.VOID : ok ? C.MINT : C.AMBER;
      if (wer.rolle === 'ein' && e.art !== 'raus') {
        // Swallowed: the letter, and what has swallowed it.
        text(b, buchstabe(wer.k), mx - 4, my - 3, farbe);
        if (e.art === 'wand') rect(b, mx + 2, my - 2, 3, 5, C.S7);
        else frame(b, mx + 1, my - 3, 5, 6, C.S10), rect(b, mx + 3, my - 1, 1, 2, C.S10);
      } else textC(b, buchstabe(wer.k), mx + 1, my - 3, farbe);
    });

    // The record on the right.
    text(b, 'PROTOKOLL', PX, 2, C.S8);
    const zeilen = proben.map((_, k) => k).slice(-11);
    zeilen.forEach((k, i) => {
      const y = 11 + i * 8;
      const von = alle()[proben[k]];
      const e = echt(k);
      const ok = passt(k);
      if (k === gewaehlt) rect(b, PX - 2, y - 1, W - PX + 1, 8, C.S2);
      text(b, buchstabe(k), PX, y, ok ? C.MINT : C.AMBER);
      text(b, `${KURZ[von.seite]}${von.i + 1}`, PX + 8, y, C.S10);
      text(b, '>', PX + 20, y, C.S7);
      text(b, e.art === 'raus' ? `${KURZ[e.rand.seite]}${e.rand.i + 1}` : e.art === 'wand' ? 'WAND' : 'KERN', PX + 26, y, e.art === 'raus' ? C.S10 : C.S8);
      if (ok) check(b, W - 9, y - 1, C.MINT);
      else rect(b, W - 7, y + 2, 4, 2, C.AMBER);
    });
    if (!proben.length) {
      text(b, 'NOCH KEIN', PX, 13, C.S6);
      text(b, 'STRAHL', PX, 21, C.S6);
    }
    rect(b, PX - 2, H - 22, W - PX + 2, 1, C.S4);
    const n = anzahl(plan);
    text(b, 'SPIEGEL', PX, H - 18, C.S8);
    text(b, `${n}/${q.spiegel.length}`, W - 16, H - 18, n === q.spiegel.length ? C.MINT : n > q.spiegel.length ? C.RED : C.WHITE);
    text(b, 'ERKLÄRT', PX, H - 9, C.S8);
    const gut = proben.filter((_, k) => passt(k)).length;
    text(b, `${gut}/${proben.length}`, W - (proben.length > 9 ? 24 : gut > 9 ? 20 : 16), H - 9, proben.length && gut === proben.length ? C.MINT : C.AMBER);
    if (done) check(b, LINKS - 12, 1, C.MINT);
    void t;
  }

  // ------------------------------------------------------------------ moves

  function melde(): void {
    o.onChange(round, plan, proben.slice());
    if (!done && geloest(g(), plan)) finish();
    panel.update();
  }

  function sende(n: number): void {
    if (done) return;
    const wer = gehoert(n);
    hinweis = null;
    if (wer) {
      gewaehlt = wer.k;
      if (wer.rolle === 'aus') hinweis = `Hier kommt Strahl ${buchstabe(wer.k)} heraus. Von hier aus liefe er denselben Weg zurück, das verrät nichts Neues.`;
      o.sfx('blip', { volume: 0.4 });
      panel.update();
      return;
    }
    proben = [...proben, n];
    gewaehlt = proben.length - 1;
    blitz = performance.now();
    const e = echt(gewaehlt);
    o.sfx('spark', { volume: 0.45 });
    if (e.art === 'wand') window.setTimeout(() => o.sfx('bump', { volume: 0.4 }), 160);
    if (e.art === 'kern') window.setTimeout(() => o.sfx('bell', { volume: 0.4 }), 160);
    melde();
  }

  function trage(r: number, c: number): void {
    if (done || !frei(g(), r, c)) return;
    hinweis = null;
    plan = weiter(g(), plan, r, c);
    o.sfx(plan[r * g().w + c] === '.' ? 'thud' : 'tink', { volume: 0.4 });
    melde();
  }

  function finish(): void {
    done = true;
    window.setTimeout(() => o.sfx('solved', { volume: 0.7 }), 300);
    window.setTimeout(
      () => {
        if (round === RASTER.length - 1) {
          o.onSolved();
          return;
        }
        round++;
        help.fresh();
        plan = '.'.repeat(g().w * g().h);
        proben = [];
        gewaehlt = null;
        hinweis = null;
        done = false;
        o.onChange(round, plan, []);
        panel.update();
      },
      o.reducedMotion ? 1600 : 2600,
    );
  }

  // ------------------------------------------------------------------ words

  const ende = (e: Ergebnis): string =>
    e.art === 'raus'
      ? `Der Strahl kommt ${raus(e.rand)} wieder heraus.`
      : e.art === 'wand'
        ? '„Strahl blockiert. Der Teststrahl hat eine Wand gefunden und ist nun beleidigt.“'
        : '„Terminal-Empfänger getroffen. Der schwarze Kern reagiert.“';

  function readout(): Array<string | [string, 'ok' | 'err']> {
    const q = g();
    if (done)
      return [
        [
          [
            'Gefunden! Der Strahl ist um die Ecke gegangen, also musste genau dort ein Spiegel sein.',
            'Beide gefunden! Die Wand hat nichts verraten, außer wo sie selbst steht.',
            '„Strahlroute stabil. Das System ist stolz, möchte aber nicht zugeben, dass Sie geholfen haben.“',
          ][round],
          'ok',
        ],
      ];
    const out: Array<string | [string, 'ok' | 'err']> = [];
    if (hinweis) out.push(hinweis);
    else if (gewaehlt === null) out.push('Strahlsystem bereit. Tipp außen auf einen Pfeil: Von dort schickt R-3MI einen Strahl ins Raster.');
    else {
      const von = alle()[proben[gewaehlt]];
      const e = echt(gewaehlt);
      // The page had its own words for a beam that comes back out on the side of the start.
      const akte = q.start && von.seite === 'L' && von.i === q.start.r && e.art === 'raus' && e.rand.seite === 'L' ? ' „Ungültiger Ausgang. Der Strahl hat einen Weg gewählt, der in keiner Wartungsakte existiert.“' : '';
      out.push(`Strahl ${buchstabe(gewaehlt)}, ${rein(von)}: ${ende(e)}${akte}`);
    }
    const n = anzahl(plan);
    const soll = q.spiegel.length;
    if (!n) out.push(proben.length ? 'Tipp auf ein Feld, um dort einen Spiegel einzutragen: einmal für /, zweimal für \\.' : `In diesem Raster ${soll === 1 ? 'steckt ein Spiegel' : `stecken ${zahl(soll)} Spiegel`}.`);
    else if (n > soll) out.push([`Im Raster ${soll === 1 ? 'steckt nur ein Spiegel' : `stecken nur ${zahl(soll)} Spiegel`}. Du hast ${zahl(n)} eingetragen.`, 'err']);
    else if (!proben.length) out.push(`Du hast ${n === 1 ? 'einen Spiegel' : `${zahl(n)} Spiegel`} eingetragen. Ob das stimmt, zeigt erst ein Strahl.`);
    else if (!erklaertAlle()) {
      const k = proben.findIndex((_, i) => !passt(i));
      out.push([`Dein Plan passt noch nicht zu Strahl ${buchstabe(k)}: Nach dem Plan käme er woanders an. Tipp außen auf ${buchstabe(k)}, dann siehst du den Weg in Rot.`, 'err']);
    } else if (n < soll) out.push([`Dein Plan passt zu allen Strahlen bisher. Es ${soll - n === 1 ? 'fehlt noch ein Spiegel' : `fehlen noch ${zahl(soll - n)} Spiegel`}.`, 'ok']);
    else out.push('Dein Plan passt zu allen Strahlen, die du geschickt hast. Irgendwo stimmt er trotzdem noch nicht: Drück auf „Gegenprobe“.');
    return out;
  }

  const helpText = (stage: number): string =>
    [
      [
        'Schick von links einen Strahl in jede Reihe. Kommt er gegenüber wieder heraus, ist in dieser Reihe kein Spiegel.',
        'Von links in Reihe 2 kommt der Strahl oben aus Spalte 3. Er hat sich also in Reihe 2, Spalte 3 nach oben gedreht. Das macht nur „/“.',
        'Ich habe dir den Spiegel gepunktet eingezeichnet. Tipp das Feld an, bis dein Strich genauso liegt.',
      ],
      [
        'Geh die Ränder der Reihe nach durch. Jeder Strahl, der gegenüber wieder herauskommt, schließt seine ganze Reihe oder Spalte aus.',
        'Von oben in Spalte 2 kommt der Strahl rechts aus Reihe 1: ein „\\“ gleich im ersten Feld. Von rechts in Reihe 3 kommt er unten aus Spalte 4: ein „/“ in Reihe 3, Spalte 4.',
        'Ich habe dir beide Spiegel gepunktet eingezeichnet. Tipp die Felder an, bis deine Striche genauso liegen.',
      ],
      [
        'Das alte Foto zeigt, in welchen vier Feldern die Spiegel damals saßen. Ob sie heute dort sitzen und wie herum, verraten nur die Strahlen: Fang von oben in Spalte 5 und von unten in Spalte 2 an.',
        'Oben in Spalte 5 hinein, rechts aus Reihe 1 heraus: ein „\\“ in Reihe 1, Spalte 5. Unten in Spalte 2 hinein, rechts aus Reihe 3 heraus: ein „/“ in Reihe 3, Spalte 2. Die anderen beiden sitzen in Reihe 1 und in Reihe 4.',
        'Ich habe dir alle vier Spiegel gepunktet eingezeichnet. Tipp die Felder an, bis deine Striche genauso liegen.',
      ],
    ][round][stage - 1];

  function hits(): Hit[] {
    const q = g();
    const out: Hit[] = alle().map((v, n) => {
      const p = platz(v);
      const wer = gehoert(n);
      return {
        id: `e.${n}`,
        x: p.x,
        y: p.y,
        w: p.w,
        h: p.h,
        label: wer ? `Strahl ${buchstabe(wer.k)}, ${wer.rolle === 'ein' ? `hinein ${rein(v)}` : `heraus ${raus(v)}`}` : `Strahl ${rein(v)} schicken`,
        pressed: wer !== null && wer.k === gewaehlt,
        disabled: done,
        onClick: () => sende(n),
      };
    });
    for (let r = 0; r < q.h; r++)
      for (let c = 0; c < q.w; c++) {
        if (!frei(q, r, c)) continue;
        const { x, y } = zelle(r, c);
        const m = plan[r * q.w + c];
        out.push({
          id: `z.${r}.${c}`,
          x,
          y,
          w: Z,
          h: Z,
          label: `Reihe ${r + 1}, Spalte ${c + 1}: ${m === '.' ? 'kein Spiegel eingetragen' : m === '/' ? 'Spiegel /' : 'Spiegel \\'}`,
          disabled: done,
          onClick: () => trage(r, c),
        });
      }
    return out;
  }

  const help = helpOf(o, helpText);
  const panel = pixelPanel({
    id: 'raster',
    tag: '◤ PROBESTRAHL',
    title: () => g().name,
    aria: 'Mit Probestrahlen herausfinden, wo die Spiegel sitzen',
    w: W,
    h: H,
    goal: () =>
      [
        'Im Raster steckt ein Spiegel. Finde heraus, in welchem Feld und wie herum.',
        'Im Raster stecken zwei Spiegel. Finde heraus, wo sie sitzen und wie herum.',
        'Kammer 04 hat vier Spiegel. Finde heraus, wo sie sitzen und wie sie gerade stehen.',
      ][round],
    steps: () => [
      'Tipp außen auf einen Pfeil: Von dort wird ein Strahl ins Raster geschickt.',
      'Der Strahl läuft geradeaus. Ein Spiegel schickt ihn um die Ecke, eine Wand schluckt ihn. Du siehst nur, wo er endet.',
      'Gleiche Buchstaben am Rand gehören zusammen: hier hinein, dort heraus.',
      'Tipp auf ein Feld, um einen Spiegel einzutragen: einmal für /, zweimal für \\, dreimal für leer.',
      round === 2
        ? 'Start, Ausgänge und Kern sind wie auf der alten Seite. Der Strahl läuft über Start und Ausgänge hinweg, der schwarze Kern schluckt ihn.'
        : 'Raten musst du nicht: Geht ein Strahl geradeaus durch, liegt auf seinem Weg kein Spiegel. Biegt er ab, sitzt der Spiegel dort, wo sich seine Reihe und seine Spalte kreuzen.',
    ],
    draw,
    hits,
    readout,
    actions: () => [
      {
        id: 'gegen',
        label: 'Gegenprobe',
        key: 'G',
        aria: 'Gegenprobe: einen Strahl schicken, der zeigt, wo der Plan nicht stimmt',
        disabled: done || anzahl(plan) !== g().spiegel.length || !erklaertAlle(),
        onClick: () => {
          const v = gegenprobe(g(), plan);
          if (v) sende(randNr(g(), v));
        },
      },
      {
        id: 'leer',
        label: 'Plan leeren',
        disabled: done || !anzahl(plan),
        onClick: () => {
          plan = '.'.repeat(g().w * g().h);
          hinweis = null;
          o.sfx('thud', { volume: 0.5 });
          melde();
        },
      },
    ],
    help,
    exact: true,
    onClose: o.onClose,
    reducedMotion: o.reducedMotion,
    animated: () => !!blitz && performance.now() - blitz < 600,
    finishing: () => done,
  });
  return panel;
}
