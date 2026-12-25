/**
 * The films of Kapitel 2: the first ride in the lift that never stops, the short ones that
 * play when it takes you somewhere new, and the morning at the end.
 */

import type { Beat, Draw, Shot, Size } from './film';
import { readingTime } from './film';
import { C } from '../art/palette';
import { drawActor, drawPlayer } from './cast';
import { fill } from './scenery';
import { aufzug } from './shots/aufzug';
import { bullauge } from './shots/bullauge';
import { at, du, fahrgast, glide, HALF, haus, huete, LOOP, opposite, SEAT, WALL, type HouseLook, type Level, type Ride } from './shots/haus';
import { morgen } from './shots/morgen';
import { sonne } from './shots/sonne';
import { teichHut } from './shots/teich';

/** Seconds a beat stays, for a ride that should arrive with the last word. */
const time = (b: Beat): number => (b.ms ?? readingTime(b.text ?? '', 60)) / 1000;

/** Who is in the house tonight, and where. The rooms decide that; the films only draw it. */
export interface Bewohner {
  vtgm: 'regie' | 'fund' | 'hof' | null;
  zottl: 'fund' | 'hof' | null;
  gun: 'fund' | 'hof' | null;
  brad: boolean;
}
/** What the house looks like at the moment. */
export interface Lage {
  who: Bewohner;
  look: HouseLook;
}
/** Until R-3MI gets off the lift: three of them in the lost-property office, one in the workshop. */
export const ABEND: Lage = { who: { vtgm: 'fund', zottl: 'fund', gun: 'fund', brad: true }, look: { plate: 0 } };

const bewohner = (w: Bewohner): NonNullable<Ride['extras']> => (g, n, m, y) => {
  const l = m - HALF - WALL;
  const r = m + HALF + WALL;
  if (w.vtgm === 'regie') drawActor(g, 'vtgm', 'idle_se', n.t, l - 13, y(1));
  if (w.vtgm === 'fund') {
    // On the second seat, with page one of nine.
    drawActor(g, 'vtgm', 'idle_sw', n.t, r + SEAT(1), y(1) - 10);
    fill(g, C.WHITE, r + SEAT(1) - 11, y(1) - 18, 5, 6);
    fill(g, C.S7, r + SEAT(1) - 10, y(1) - 16, 3, 1);
  }
  if (w.vtgm === 'hof') drawActor(g, 'vtgm', 'idle_sw', n.t, r + 58, y(2));
  if (w.gun === 'fund') drawActor(g, 'gun', 'idle_sw', n.t, r + 86, y(1) - 60);
  if (w.gun === 'hof') drawActor(g, 'gun', 'idle_sw', n.t, r + 104, y(2));
  if (w.zottl === 'fund') drawActor(g, 'zottl', 'idle_sw', n.t, r + 27, y(1) - 24);
  if (w.zottl === 'hof') drawActor(g, 'zottl', 'idle_sw', n.t, r + 82, y(2));
  if (w.brad) drawActor(g, 'brad', 'arbeit_se', n.t, r + 46, y(-1));
};

const FAHRT: Beat[] = [
  { text: 'Die linke Kabine fährt nach oben. Zur Werkstatt geht es allerdings nach unten. Das fällt dir ungefähr auf halber Strecke ein.', ms: 8400 },
  { text: 'Es ist aber eine schöne Fahrt. Zum ersten Mal siehst du das ganze Haus auf einmal, und niemand schreibt mit, wie lange du dafür brauchst.', ms: 9000 },
  { text: 'Dann kommt keine Öffnung mehr, nur noch ein Schild: WEITERFAHRT UNGEFÄHRLICH. Das ist genau so ein Satz, bei dem man anfängt nachzudenken.', ms: 8200 },
  { text: 'Oben ist es dunkel und riecht nach Schmierfett. Ein großes Rad schiebt die Kabine zur Seite, ganz gemütlich, und du stehst danach immer noch richtig herum. Das war bis eben nicht sicher.', ms: 10600 },
  { who: 'R-3MI', text: '„Ach, hallo! Ich fahr hier nur kurz mit!“', ms: 5600 },
  { text: 'Du willst ihn noch fragen, wohin. Aber da ist er schon ein Stockwerk weiter oben.', ms: 7000 },
  { text: 'Ganz unten steht EBENE −1 an der Wand. Der Aufzug hält auch hier nicht an, er wird nicht einmal langsamer. Also wartest du, bis der Boden passt, und steigst aus.', ms: 9600 },
];

function umlauf(s: Size): Draw {
  const down = at(-1, 'down');
  const pos = glide([272, 372, 478, 548, 648, 752, 862, down + 44], FAHRT.map(time));
  let where = 0;
  let left: number | null = null;
  const ride: Ride = {
    s: (n) => {
      where = pos(n);
      if (n.beat < 6) left = null;
      else if (left === null && (where >= down - 1 || n.still)) left = n.t;
      return where;
    },
    riders: [
      { cabin: 0, draw: (g, x, y, n) => left === null && du(n.beat === 4 ? 'W' : n.beat === 6 ? 'E' : n.beat === 1 || n.beat === 5 ? 'SE' : 'S')(g, x, y, n) },
      { cabin: 4, draw: (g, x, y, n) => drawActor(g, 'r3mi', n.beat === 4 && !n.still ? 'wave_se' : 'idle_se', n.t, x, y) },
    ],
    // R-3MI has just followed; V-TGM is still standing there.
    extras: bewohner({ ...ABEND.who, vtgm: 'regie' }),
    over: (g, n, m, y) => {
      if (left === null) return;
      const k = n.still ? 1 : Math.min(1, (n.t - left) / 0.85);
      const x = m + (HALF + 5) / 2 + k * (HALF / 2 + WALL + 10);
      drawPlayer(g, x, y(-1) - Math.round(Math.sin(k * Math.PI) * 5), 'E', k < 1 ? 'walk' : 'idle', k < 1 ? k * 6 : n.t * 2, 0.96);
    },
  };
  return haus(s, ride);
}

export const UMLAUF: Shot[] = [
  {
    id: 'aufzug',
    ambience: 'hum',
    make: aufzug,
    beats: [
      { text: 'Hinter der Regie gibt es wirklich keine Tür. Es gibt zwei Öffnungen in der Wand, und dahinter ziehen Kabinen vorbei: links nach oben, rechts nach unten.', sfx: [['lift', 200, { volume: 0.4 }]] },
      { text: 'Einen Knopf gibt es auch nicht. „Er hält nicht an“, hat B-RADF1SH am Telefon gesagt. Du hattest gehofft, dass das ein Witz ist.' },
      { text: 'Du lässt ein paar Kabinen vorbeifahren, damit es nach Absicht aussieht. Dann steigst du ein.', ms: 8600, sfx: [['step', 1900], ['step', 2300], ['step', 2700]] },
    ],
  },
  { id: 'umlauf', ambience: 'hum', music: 'umlauf', make: umlauf, beats: FAHRT.map((b, i) => (i === 3 ? { ...b, sfx: [['ratchet', 1200, { volume: 0.4 }], ['ratchet', 4200, { volume: 0.4 }]] } : i === 6 ? { ...b, sfx: [['step', 7600]] } : b)) },
];

// ---------------------------------------------------------------- rides with the two keys

/** A ride: where the cabin is on the loop when each beat begins, and at the end of the last one. */
export interface Fahrt extends Shot {
  stops: number[];
}

/** `s` positions for every beat; each leg moves at one speed. */
function legs(secs: number[], ...parts: Array<{ beats: number; from: number; to: number }>): number[] {
  const stops = [parts[0].from];
  let i = 0;
  for (const p of parts) {
    const part = secs.slice(i, i + p.beats);
    const all = part.reduce((a, b) => a + b, 0);
    let sum = 0;
    for (const x of part) stops.push(p.from + ((p.to - p.from) * (sum += x)) / all);
    i += p.beats;
  }
  return stops;
}

/** A ride with H1 and HATZZ. `route` gets the length of every beat and says where the cabin is. */
function zuDritt(id: string, beats: Beat[], route: (secs: number[]) => number[], { who, look }: Lage): Fahrt {
  const secs = beats.map(time);
  const stops = route(secs);
  const talks = (who: string) => beats.flatMap((b, i) => (b.who === who ? [i] : []));
  // R-3MI has to be in the picture, on the other side, while he is calling something.
  const call = talks('R-3MI')[0];
  const remi = call === undefined ? null : opposite((stops[call] + stops[call + 1]) / 2);
  return {
    id,
    ambience: 'hum',
    music: 'umlauf',
    beats,
    stops,
    make: (s) =>
      haus(s, {
        s: glide(stops, secs),
        look,
        riders: [
          { cabin: 0, draw: fahrgast('h1', 'idle_se', -13, talks('H1')) },
          { cabin: 0, draw: fahrgast('hatzz', 'idle_sw', 13, talks('HATZZ')) },
          { cabin: 0, draw: du('S') },
          { cabin: 0, draw: huete(talks('H1'), talks('HATZZ')) },
          ...(remi === null ? [] : [{ cabin: remi, draw: fahrgast('r3mi', 'idle_se', 0, talks('R-3MI')) }]),
        ],
        extras: bewohner(who),
      }),
  };
}

/** From one storey straight to another, on the side that goes there. */
const direkt = (from: Level, to: Level) => (secs: number[]): number[] => {
  const lane = to > from ? 'up' : 'down';
  return legs(secs, { beats: secs.length, from: at(from, lane) + 6, to: at(to, lane) - 10 });
};

const ZAHL: Record<Level, string> = { [-1]: 'Minus eins', 0: 'Null', 1: 'Eins', 2: 'Zwei' };

/** What HATZZ reads on the pillar on the way up again, and where everybody gets off. */
function vorgelesen(to: Level): string {
  const seen = ([-1, 0, 1, 2] as Level[]).filter((n) => n <= to).map((n) => `${ZAHL[n]}!`);
  return `„Und jetzt wieder rauf! Ich lese die Zahlen vor! ${seen.join(' ')} ${ZAHL[to]} ist unsere, hier müssen wir raus!“`;
}

/** The first ride together. HATZZ takes the first cabin that comes, and that one goes down. */
export const fahrtUnten = (from: Level, to: Level, now = ABEND): Fahrt[] => [
  zuDritt(
    'fahrt-unten',
    [
      { who: 'H1', text: '„HATZZ! Das ist die Kabine nach unten! Wir wollten nach oben!“' },
      { who: 'HATZZ', text: '„Die kam aber zuerst! Und unten herum kommt man auch nach oben, es dauert nur länger.“' },
      { who: 'H1', text: '„Außerdem steht hier: zwei Personen. Wir sind zu dritt.“' },
      { who: 'HATZZ', text: '„Eine Person und zwei Schlüssel. Schlüssel sind Gepäck. Das haben wir beim Vorab-Lauf geklärt.“' },
      { who: 'H1', text: '„Das haben wir nicht geklärt. Das hast du behauptet, und dann sind wir gefahren.“' },
      { text: 'Ganz unten wird es kurz dunkel. Und dann ist da plötzlich ein rundes Fenster in der Wand. Dahinter ist Wasser, und im Wasser ist jemand.', sfx: [['bubbles', 1800, { volume: 0.6 }]] },
      { who: 'HATZZ', text: '„Hallo, Wels! Guck, er ist noch da! Er schaut jedes Mal herein, wenn hier unten einer vorbeikommt.“' },
      { who: 'H1', text: '„Er zählt mit, glaube ich. Beim Vorab-Lauf waren wir sechsundvierzig Mal hier unten. Jedes Mal aus demselben Grund.“' },
      { who: 'HATZZ', text: '„Siebenundvierzig! Heute ist ja auch dabei.“' },
      { who: 'HATZZ', text: vorgelesen(to), ms: 6400 + 900 * (to + 1) },
    ],
    (secs) =>
      legs(secs, { beats: 9, from: at(from, 'down') + 6, to: LOOP + at(-1, 'up') - 26 }, { beats: 1, from: LOOP + at(-1, 'up') - 26, to: LOOP + at(to, 'up') - 10 }),
    now,
  ),
];

const STILL: Beat[] = [
  { who: 'HATZZ', text: '„Früher haben wir beim Fahren immer Türen geraten. Welche kommt als Nächstes, und wer von uns beiden passt hinein.“' },
  { who: 'H1', text: '„Heute passt keiner von uns irgendwo hinein. Es ist ja alles offen.“' },
  { who: 'HATZZ', text: '„Das ist doch schön!“' },
  { who: 'H1', text: '„Ja. Das ist sehr schön, ich beschwere mich auch nicht. Ich frage mich nur, was man als Schlüssel den ganzen Tag macht, wenn nichts mehr abgeschlossen ist.“' },
  { text: 'Eine Weile sagt niemand etwas. Man hört nur die Ketten.', ms: 5200, sfx: [['ratchet', 900, { volume: 0.3 }], ['ratchet', 2600, { volume: 0.3 }]] },
  { who: 'HATZZ', text: '„Also, ich finde ja, wir fahren schon mal ziemlich gut Aufzug.“' },
];

/** The second ride, wherever it goes. What does a key do when nothing is locked? */
export const fahrtOffen = (from: Level, to: Level, now = ABEND): Fahrt[] => [zuDritt(`fahrt-offen-${from}-${to}`, STILL, direkt(from, to), now)];

/** On the way to the Lichthof. R-3MI comes down on the other side while H1 is still being indignant. */
export const fahrtOben = (from: Level, now = ABEND): Fahrt[] => [
  zuDritt(
    'fahrt-oben',
    [
      { who: 'HATZZ', text: '„Ganz oben waren wir beim Vorab-Lauf am liebsten. Da gibt es Fenster! Richtige, mit Himmel dahinter!“' },
      { who: 'H1', text: '„Und einen Leuchter. Er hing damals schon schief. Wir haben ihn gemeldet: ‚Da hängt etwas sehr Großes sehr schief.‘“' },
      { who: 'HATZZ', text: '„Und weißt du, was zurückkam? ‚Das ist so gewollt.‘“' },
      { who: 'H1', text: '„Es war nicht so gewollt. Man erkennt das daran, dass die Leute beim Durchgehen den Kopf einziehen.“' },
      { who: 'R-3MI', text: '„Immer noch kurz! Ich steig gleich aus! Ich guck nur noch, wo!“' },
      { who: 'HATZZ', text: '„War das nicht R-3MI? Der fährt ja schon den ganzen Abend.“' },
      { who: 'H1', text: '„Und jedes Mal, wenn eine Öffnung kommt, geht er einen Schritt zurück. Das ist mir aufgefallen.“' },
    ],
    direkt(from, 2),
    now,
  ),
];

/**
 * The first ride with hats. The third one is for the catfish, so it goes down first, past
 * the round window; at night the pond gets a look at it, too.
 */
export const fahrtHut = (night: boolean, from: Level = 1, now = ABEND): Shot[] => [
  zuDritt(
    'fahrt-hut',
    [
      { who: 'HATZZ', text: '„Abwärts! Wir fahren unten herum! Der dritte Hut ist doch für den Wels!“' },
      { who: 'H1', text: '„An der Wand steht: 2 PERSONEN. Über Hüte steht da nichts.“' },
      { who: 'H1', text: '„Meiner passt. Er muss dafür nur zweimal abbiegen.“' },
      { text: 'Der Hut von HATZZ ist auch zu hoch für die Kabine. Er stößt an die Decke, knickt um und hört auf deinem Kopf auf. Er ist weich und überraschend warm.' },
      { who: 'HATZZ', text: '„Dann hast du ja auch einen! Also, das letzte Stück von meinem!“' },
      { who: 'H1', text: '„Zwei Hüte auf drei Köpfen. Das geht nicht auf.“' },
      { who: 'HATZZ', text: '„Doch! Die sind doch alle AUF!“' },
    ],
    (secs) => legs(secs, { beats: secs.length, from: at(from, 'down') + 6, to: at(-1, 'down') + 40 }),
    now,
  ),
  {
    id: 'bullauge',
    ambience: 'hum',
    music: 'umlauf',
    make: bullauge,
    beats: [
      { who: 'HATZZ', text: '„Wels! WELS! Guck mal! Wir haben dir was mitgebracht!“', sfx: [['bubbles', 300, { volume: 0.4 }]] },
      { who: 'H1', text: '„HATZZ. Zwischen dem Wels und uns ist eine Scheibe.“' },
      { text: 'Unter der Scheibe ist eine kleine Klappe. Darauf steht: FUTTER.' },
      { who: 'HATZZ', text: '„Eine KLAPPE!“', ms: 4600, sfx: [['klack', 900, { volume: 0.7, rate: 0.6 }], ['splash', 1750, { volume: 0.5 }], ['bubbles', 1900, { volume: 0.6 }]] },
      { who: 'H1', text: '„Das war kein Futter, HATZZ.“' },
      { who: 'HATZZ', text: '„Er muss ihn ja auch nicht ESSEN! Nur aufsetzen!“' },
      {
        text: 'Erst passiert gar nichts. Und dann macht es hinter der Scheibe zwölfmal Klack. Unter Wasser klingt das wie ein kleiner, sehr höflicher Applaus.',
        ms: 8200,
        sfx: [...Array.from({ length: 12 }, (_v, i): ['klack', number, { volume: number; rate: number }] => ['klack', 2300 + i * 110, { volume: 0.3, rate: 0.42 + i * 0.03 }]), ['boing', 3900, { volume: 0.4, rate: 0.6 }]],
      },
      { who: 'HATZZ', text: '„Er freut sich! H1, guck doch, wie er sich freut!“' },
      { who: 'H1', text: '„Er guckt genau wie immer. Nur höher.“', ms: 6600, sfx: [['bubbles', 1500, { volume: 0.4 }]] },
    ],
  },
  ...(night
    ? [
        {
          id: 'teich-hut',
          ambience: 'water' as const,
          music: 'umlauf' as const,
          make: teichHut,
          beats: [
            { text: 'Draußen am Kühlbecken ist es mitten in der Nacht vollkommen still. Dann fährt langsam ein hoher schwarzer Hut vorbei.', ms: 8200, sfx: [['splash', 700, { volume: 0.25 }]] as Beat['sfx'] },
            { text: 'Auf dem Schild am Steg steht immer noch: 2,47 M. Das stimmt jetzt nur noch ohne Hut.', ms: 7600 },
          ],
        },
      ]
    : []),
];

/** Dawn, seen from the road. */
export const MORGEN: Shot[] = [
  {
    id: 'morgen',
    ambience: 'wind',
    music: 'dach',
    make: morgen,
    beats: [
      { text: 'Unten auf der Straße kommt der erste Bus des Tages. Der Fahrer kennt die Strecke im Schlaf, und an dieser Stelle war es immer dunkel.', ms: 8200, sfx: [['hiss', 5200, { volume: 0.5 }]] },
      { text: 'Heute hält er an. Er macht sogar den Motor aus. Dann beugt er sich nach vorn und guckt den Hang hinauf.', ms: 7600 },
      { text: 'Oben auf dem Dach steht in riesigen gelben Buchstaben, was hier ist.', ms: 6200 },
      { text: 'Er schaltet das Fernlicht ein und wieder aus. Und dann noch einmal. Unter Busfahrern heißt das ungefähr: Na also.', ms: 7400, sfx: [['click', 900], ['click', 1700], ['click', 2500], ['click', 3300]] },
    ],
  },
  {
    id: 'sonne',
    ambience: 'wind',
    make: sonne,
    beats: [
      { text: 'Das Licht kommt nicht auf einmal. Erst sind es nur die Berge ganz hinten und dann die ersten Baumspitzen.', ms: 6800 },
      { text: 'Dann ist es der halbe Wald.', ms: 5200 },
      { text: 'Und dann steht die Sonne genau hinter den Buchstaben. Man merkt es zuerst am Kopf, dann an den Schultern, und dann ist es überall warm.', ms: 8600 },
      { ms: 4600 },
      { text: 'R-3MI dreht sich trotzdem einmal um. Danach sieht er eine ganze Weile nur noch die Sonne.', ms: 6400 },
    ],
  },
];
