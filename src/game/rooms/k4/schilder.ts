/**
 * KAPITEL 4 · PLACE 3 – SCHILDERLAGER. Z0TTL-77's store of signs: on the wall the good ones,
 * from the ceiling the ones that went wrong, in the red shelf the reasons. Rätsel 2.
 */

import { BANK_BOX, EIMER_BOX, HAUFEN_BOX, haengtBox, KEIN_SCHILD, REGAL_BOX, schilderJobs, SL_LIGHTING, SLK, SLK_LINTEL, SLK_POSTA, SLK_POSTB, STAFF_BOX } from '../../../art/rooms/k4/schilder';
import { N, ZO } from '../../../content/k1/lines';
import { SL } from '../../../content/rooms/k4.layout';
import { schildGemalt, stichprobe, vorSchilder } from '../../k4/szenen';
import type { GameState } from '../../../state/gameState';
import type { PropDef, Verb } from '../types';
import { besetzung, box, dahinter, geurteilt, k1Room, look, mitSpiegel, rect, ringDone, schilderDone, zweiteHaelfte } from './common';

const pruefen = (s: GameState): Verb[] =>
  schilderDone(s) ? [] : [{ id: 'use', label: s.flag('k4.schilder') ? 'Die Stichprobe machen' : 'Was ist da drin?', primary: true, run: async (c) => (c.state.flag('k4.schilder') ? stichprobe(c) : vorSchilder(c)) }];

const HAENGEND = [
  'VORSICH, und in der nächsten Zeile ein T. Es hat nicht mehr in die Zeile gepasst. „Das T hat keine Schuld“, steht hinten drauf.',
  'LINGS. Z0TTL-77s drittes Schild überhaupt. Man weiß trotzdem sofort, wo es langgeht.',
  'BITTE WEDEN. Ein Buchstabe fehlt. Seitdem weiß niemand, ob man wenden oder wedeln soll. Die meisten machen vorsichtshalber beides.',
  'NICHT LESEN. Zu spät.',
  'OBNE. Alles da, nur nicht in der richtigen Reihenfolge. Man versteht es trotzdem, wenn man den Kopf ein bisschen schief hält.',
];

/**
 * In the evening LINGS stands on a plinth in the foyer, and its place under the ceiling is empty. It goes
 * with the verdict, not with the ring: whoever looks in here on the way to the foyer is not to miss it yet.
 */
const LINGS = 1;
const haengtNoch = (s: GameState, i: number): boolean => !(i === LINGS && geurteilt(s));

const props: PropDef[] = [
  {
    id: 'regal',
    box: box(REGAL_BOX),
    texture: () => SLK.regal,
    interact: {
      name: 'Rotes Regal',
      points: [{ x: 32, y: 80 }, { x: 32, y: 104 }, { x: 32, y: 56 }],
      hotspot: { x: 22, y: 80, z: 40 },
      reach: 14,
      verbs: ({ state }) => {
        const p = pruefen(state);
        return [...p, look(async (c) => c.say('Ein Regal voller Schilder, hochkant wie Bücher. Alle, die schiefgegangen sind, stehen hier. Es sind ziemlich viele.', schilderDone(c.state) ? 'Seit heute kleben an ein paar von ihnen runde grüne Aufkleber.' : 'An der Seite steht: „Bitte nicht wegwerfen. Ich lerne noch daraus.“'), !p.length)];
      },
    },
  },
  {
    id: 'bank',
    box: box(BANK_BOX),
    texture: () => SLK.bank,
    interact: {
      name: 'Malbank',
      points: [{ x: 100, y: 34 }, { x: 78, y: 34 }],
      hotspot: { x: 100, y: 16, z: 28 },
      reach: 13,
      verbs: () => [
        look(async (c) =>
          c.say(
            'Vier Farbtöpfe, neun Pinsel und ein Glas mit Wasser, das inzwischen jede Farbe schon einmal war.',
            'Mitten auf der Bank steht in Ocker: BITTE HIER KEINE FARBE. Es ist sehr schön geschrieben. Mit Farbe.',
          ),
        ),
      ],
    },
  },
  {
    id: 'eimer',
    box: box(EIMER_BOX),
    texture: () => SLK.eimer,
    interact: {
      name: 'Farbeimer',
      points: [{ x: 155, y: 34 }],
      hotspot: { x: 155, y: 16, z: 14 },
      reach: 12,
      verbs: () => [look(async (c) => c.say('Zwei Eimer Farbe. Auf dem einen steht OCKER, auf dem anderen steht AUCH OCKER.', 'Um beide herum ist ein Kreidestrich gezogen, mit der Aufschrift: „R-3MI: Hier bitte NICHT reintreten. Danke. Z.“'))],
    },
  },
  {
    id: 'staffelei',
    box: box(STAFF_BOX),
    texture: (s) => SLK.staffelei(zweiteHaelfte(s) ? 'weg' : schilderDone(s) ? 'nass' : 'leer'),
    interact: {
      name: 'Staffelei',
      points: [{ x: 190, y: 36 }, { x: 168, y: 30 }],
      hotspot: { x: 190, y: 20, z: 44 },
      reach: 13,
      verbs: () => [
        look(async (c) =>
          c.say(
            ...(zweiteHaelfte(c.state)
              ? ['Die Staffelei ist leer. Auf dem Brett sind drei kleine ockerfarbene Tropfen. Das Schild steht jetzt auf der Bühne.']
              : schilderDone(c.state)
                ? ['BITTE LEISE. Die Farbe ist noch nass, und an drei Stellen läuft sie ein bisschen.', ZO('„Das sieht nachher keiner!“', 'grin')]
                : ['Ein leeres Holzschild auf einer Staffelei. Z0TTL-77 schaut es an, wie andere Leute aus dem Fenster schauen.']),
          ),
        ),
      ],
    },
  },
  {
    id: 'haufen',
    box: box(HAUFEN_BOX),
    texture: () => SLK.haufen,
    interact: {
      name: 'Ein Haufen',
      points: [{ x: 84, y: 158 }, { x: 52, y: 134 }],
      hotspot: { x: 52, y: 159, z: 10 },
      reach: 13,
      verbs: () => [look(async (c) => c.say('Vier Schilder, die noch keinen Platz haben: HM, NIE, EY und OHA.', 'Zusammen ergeben sie ein sehr kurzes und ziemlich vollständiges Gespräch.'))],
    },
  },
  ...SL.haengt.map((b, i): PropDef => {
    return {
      id: `haengt.${i}`,
      box: box(haengtBox(i)),
      texture: (s) => (haengtNoch(s, i) ? SLK.haengt(i, 1) : null),
      interact: {
        name: 'Hängendes Schild',
        points: [{ x: b.x + 14, y: b.y }, { x: b.x + 14, y: b.y - 28 }],
        hotspot: { x: b.x, y: b.y, z: b.z + 8 },
        reach: 14,
        aside: true,
        enabled: (s) => haengtNoch(s, i),
        verbs: () => [look(async (c) => c.say(HAENGEND[i]))],
      },
    };
  }),
  {
    id: 'wand',
    box: { x0: 60, y0: -1, z0: 40, x1: 160, y1: 1, z1: 124 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Schilderwand',
      points: [{ x: 116, y: 36 }, { x: 58, y: 28 }],
      hotspot: { x: 116, y: 0, z: 76 },
      reach: 14,
      verbs: () => [
        look(async (c) =>
          c.say(
            'Die ganze Wand hängt voll: ZIEHEN, DRÜCKEN, OBEN, JEIN, NOTEINGANG, 2A und noch viel mehr. Es ist, als hätte jemand ein sehr langes Gespräch in kleine Stücke gesägt.',
            'GANZ DORT hängt ein Stück weiter weg als DORT. NACHSICHT hängt gleich neben VORSICHT. Du findest, das ist gut sortiert.',
          ),
        ),
      ],
    },
  },
  {
    id: 'hinweisschild',
    box: { x0: KEIN_SCHILD.x, y0: -1, z0: KEIN_SCHILD.z - 1, x1: KEIN_SCHILD.x + 51, y1: 1, z1: KEIN_SCHILD.z + 12 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Kein Schild',
      points: [{ x: 220, y: 34 }],
      hotspot: { x: KEIN_SCHILD.x + 26, y: 0, z: KEIN_SCHILD.z + 5 },
      reach: 14,
      verbs: (c) => [
        look(async (x) =>
          x.say(
            'KEIN SCHILD, steht auf dem Schild.',
            // From half time on Z0TTL-77 is elsewhere: then nobody answers, and the sentence is only remembered.
            x.actor('zottl')
              ? ZO('„Das hab ich gemalt, als mir nichts eingefallen ist! Es hängt da nur, damit die Stelle nicht leer ist!“', 'grin')
              : N('„Das hab ich gemalt, als mir nichts eingefallen ist“, hat Z0TTL-77 dazu gesagt. „Es hängt da nur, damit die Stelle nicht leer ist.“'),
          ),
        ),
        ...dahinter(c, 'hinweisschild'),
      ],
      ...mitSpiegel('hinweisschild'),
    },
  },
  {
    id: 'regeln',
    box: { x0: -1, y0: 132, z0: 26, x1: 1, y1: 178, z1: 72 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Aushang',
      points: [{ x: 18, y: 136 }],
      hotspot: { x: 0, y: 154, z: 50 },
      reach: 14,
      verbs: () => [look(async (c) => c.say('Rot: SCHIEF. Gelb: SPÄTER. Grün: HÄNGT.', N('Das ist die ganze Ordnung von diesem Lager. Sie passt auf ein einziges Blatt, und sie funktioniert.')))],
    },
  },
  { id: 'postA', box: box(SLK_POSTA), texture: () => SLK.postA },
  { id: 'postB', box: box(SLK_POSTB), texture: () => SLK.postB },
  { id: 'lintel', box: box(SLK_LINTEL), texture: () => SLK.lintel },
];

export const schilder = k1Room({
  id: 'schilder',
  title: 'Schilderlager',
  L: SL.L,
  W: SL.W,
  bg: SLK.bg,
  lighting: SL_LIGHTING,
  jobs: schilderJobs,
  props,
  solids: () => [rect(REGAL_BOX), rect(BANK_BOX), rect(EIMER_BOX), rect(STAFF_BOX), rect(HAUFEN_BOX), rect(SLK_POSTA), rect(SLK_POSTB)],
  arrivals: SL.arrivals,
  exits: [{ id: 'rueckgang', rect: { x0: SL.L - 9, y0: SL.gate.y0 + 4, x1: SL.L, y1: SL.gate.y1 - 3 }, approach: { x: SL.L - 5, y: 93 }, to: 'rueckgang', arrival: 'fromSchilder' }],
  doors: [
    {
      exit: 'rueckgang',
      name: 'Zurück in den Rückgang',
      box: [SL.L - 6, SL.gate.y0, 0, SL.L, SL.gate.y1, SL.gate.h],
      hotspot: { x: SL.L - 3, y: 93, z: 46 },
      look: 'ZURÜCK steht auf dem Balken. Es ist das einzige Schild hier drin, das noch nie jemand umgemalt hat.',
    },
  ],
  ambience: () => 'hum',
  status: (s) => (ringDone(s) ? 'ALLES HÄNGT' : schilderDone(s) ? 'STICHPROBE · UNBEANSTANDET' : 'STICHPROBE · AUSSTEHEND'),
  cast: besetzung('schilder', ['zottl', 'pruefer'], { zottl: (c) => pruefen(c.state) }),
  setup: (c) => ({
    // They hang like laundry, and every now and then somebody has just walked past.
    update: (time) => {
      if (c.settings.reducedMotion) return;
      SL.haengt.forEach((_, i) => {
        if (!haengtNoch(c.state, i)) return;
        const w = Math.sin(time / 1500 + i * 1.3) + Math.sin(time / 2300 + i * 2.1) * 0.6;
        c.scene.setPropBase(`haengt.${i}`, SLK.haengt(i, w > 0.75 ? 2 : w < -0.75 ? 0 : 1));
      });
    },
  }),
  onEnter: async (c) => {
    c.app.audio.music('rueckgang');
    const s = c.state;
    if (!s.flag('k4.schilder') && !schilderDone(s)) return vorSchilder(c);
    if (schilderDone(s) && !s.flag('k4.schild')) return schildGemalt(c);
  },
});
