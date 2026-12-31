/**
 * KAPITEL 4 · PLACE 4 – WARTUNGSSEKTOR. The first room of KA-II, exactly as it was, except
 * that one is standing in it this time: with the header over the wall and the text box hanging
 * from the front edge. Rätsel 4: where did the camera stand?
 */

import { ORDNER_BOX, ORT_BOX, SE_BOX, SE_LIGHTING, SE_TEILE, SEK, sektorJobs, TAFEL_BOX } from '../../../art/rooms/k4/sektor';
import { ME, N, RM } from '../../../content/k1/lines';
import { SE } from '../../../content/rooms/k4.layout';
import { leiterMit, sektorAnkunft, standpunkt } from '../../k4/szenen';
import type { GameState } from '../../../state/gameState';
import type { PropDef, Verb } from '../types';
import { besetzung, box, dahinter, geurteilt, k1Room, leiterDone, look, mitSpiegel, rect, ringDone } from './common';

/** The ladder goes along to the stage. */
const mitgenommen = (s: GameState): boolean => s.flag('k4.leiter');
const messen = (s: GameState): Verb[] =>
  leiterDone(s) ? [] : [{ id: 'use', label: 'Den Standpunkt ausrechnen', primary: true, run: async (c) => (c.state.flag('k4.sektor') ? standpunkt(c) : sektorAnkunft(c)) }];

const TEILE: Record<(typeof SE_TEILE)[number], { name: string; text: string }> = {
  fass: { name: 'Fass', text: 'Ein Ölfass ohne Öl. Früher war es das Erste, was man hier sah. Dass dahinter jemand hocken kann, sieht man erst von hier.' },
  leiter: { name: 'Trittleiter', text: 'Eine Trittleiter mit vier Stufen. Auf der zweiten ist der Lack weg, genau in der Form von einem Fuß.' },
  pult: { name: 'Altes Pult', text: 'Das Pult von damals. Auf dem Bildschirm steht immer noch: SEKTOR 4-C / STATUS: NICHT VERFÜGBAR.' },
  schild: { name: 'Schild', text: 'NEUES SCHILD, steht auf dem Schild. Es hängt dort, seit R-3MI einmal bemängelt hat, dass hier ein neues Schild fehlt.' },
  lampe: { name: 'Arbeitslampe', text: 'Eine Arbeitslampe. Sie hat in der ganzen Zeit nur einmal geflackert, und zwar genau dann, als es gepasst hat.' },
  pflanze: { name: 'Zimmerpflanze', text: 'Eine Zimmerpflanze. Niemand gießt sie. Alle dachten immer, das macht jemand anders. Ihr geht es hervorragend.' },
  rohr: { name: 'Rohr', text: 'Ein Rohr mit einem roten Rad. „NICHT DREHEN“ steht daran, und darunter: „WIRKLICH NICHT.“ Und darunter: „Gut, einmal.“' },
  eimer: { name: 'Eimer', text: 'Ein Eimer mit einer Beule. Sie ist genau so groß wie ein linker Fuß von R-3MI. Es ist DER Eimer.' },
};

const props: PropDef[] = [
  ...SE_TEILE.map((t): PropDef => {
    const b = SE_BOX[t];
    const x = (b[0] + b[3]) / 2;
    const y = (b[1] + b[4]) / 2;
    return {
      id: t,
      box: box(b),
      texture: (s) => (t === 'leiter' && mitgenommen(s) ? null : SEK.teil(t)),
      interact: {
        name: TEILE[t].name,
        points: [{ x, y: b[4] + 9 }, { x: b[3] + 9, y }, { x: b[0] - 9, y }],
        hotspot: { x, y, z: Math.min(40, b[5]) },
        reach: 12,
        enabled: (s) => !(t === 'leiter' && mitgenommen(s)),
        verbs: () => [look(async (c) => c.say(TEILE[t].text, ...(t === 'eimer' && c.actor('r3mi') ? [RM('„Den hab ich aufgehoben! Der war dabei!“', 'happy')] : [])))],
      },
    };
  }),
  {
    id: 'tafel',
    box: box(TAFEL_BOX),
    texture: () => SEK.tafel,
    interact: {
      name: 'Pinnwand',
      points: [{ x: 128, y: 14 }, { x: 112, y: 14 }],
      hotspot: { x: 127, y: 2, z: 54 },
      reach: 14,
      verbs: ({ state }) => {
        const m = messen(state);
        return [...m, look(async (c) => c.say('Eine Pinnwand mit einem Foto und einem Plan von diesem Raum. Auf dem Plan sind zwei rote Nadeln und ein Stück Faden.', leiterDone(c.state) ? 'Der Faden ist jetzt gespannt. Beide Schnüre treffen sich in einem Punkt.' : 'Darunter steht: „Was sich auf dem Foto verdeckt, liegt in einer Linie.“'), !m.length)];
      },
    },
  },
  {
    id: 'ort',
    box: box(ORT_BOX),
    texture: (s) => (leiterDone(s) ? SEK.ort : null),
    interact: {
      name: 'Türkises Kreuz',
      points: [{ x: SE.ort.x, y: SE.ort.y - 12 }, { x: SE.ort.x + 14, y: SE.ort.y }],
      hotspot: { x: SE.ort.x, y: SE.ort.y, z: 4 },
      reach: 12,
      enabled: leiterDone,
      verbs: () => [
        look(async (c) =>
          c.say(N('Das Kreuz ist aus Klebeband. Genau hier war die Stelle, von der aus man früher in diesen Raum hineingesehen hat.'), ME('„Ich habe also die ganze Zeit hier gestanden. Und in meinem Kopf saß ich dabei zu Hause.“')),
        ),
      ],
    },
  },
  {
    id: 'ordner',
    box: box(ORDNER_BOX),
    texture: (s) => SEK.ordner(!s.flag('k4.sektor')),
    interact: {
      name: 'Aktenordner',
      points: [{ x: 239, y: 60 }, { x: 218, y: 46 }],
      hotspot: { x: 239, y: 40, z: 20 },
      reach: 13,
      enabled: (s) => s.flag('k4.sektor'),
      verbs: () => [
        look(async (c) =>
          c.say(
            // After the verdict number one is gone: R-3MI has carried it to the front himself (and nobody is to know before).
            geurteilt(c.state)
              ? 'Rote Aktenordner, dreizehn Stück. Auf allen steht dasselbe: MEINE FEHLER. Dahinter eine Nummer. Die Eins fehlt. R-3MI hat sie heute Abend selbst hinausgetragen.'
              : 'Rote Aktenordner, vierzehn Stück. Auf allen steht dasselbe: MEINE FEHLER. Dahinter eine Nummer.',
            leiterDone(c.state) ? 'Auf jedem klebt jetzt ein runder grüner Aufkleber. Ordner drei hat zwei, weil R-3MI sich den gewünscht hat.' : 'Sie sind nach Datum sortiert, und zwar tadellos. Es gibt darin keinen einzigen Fehler.',
          ),
        ),
      ],
    },
  },
  {
    id: 'striche',
    box: { x0: -1, y0: 40, z0: 30, x1: 1, y1: 122, z1: 84 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Striche an der Wand',
      points: [{ x: 18, y: 108 }, { x: 24, y: 62 }],
      hotspot: { x: 0, y: 84, z: 56 },
      reach: 14,
      verbs: () => [
        look(async (c) =>
          c.say(
            'Striche, immer fünf zusammen, eine ganze Wand voll. So viele Tage waren die beiden hier unten allein.',
            ...(c.actor('r3mi') ? [RM('„V-TGM hat jeden Tag einen gemacht! Ich hab irgendwann aufgehört zu zählen. Sie sind nämlich viel kürzer, wenn man zu zweit ist.“', 'soft')] : ['Beim letzten Fünferbündel fehlt der Querstrich. An dem Tag ist wohl jemand gekommen.']),
          ),
        ),
      ],
    },
  },
  {
    id: 'kasten',
    box: { x0: 0, y0: SE.W, z0: -46, x1: SE.L, y1: SE.W + 6, z1: 0 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Textkasten',
      points: [{ x: 196, y: SE.W - 8 }, { x: 96, y: SE.W - 8 }],
      hotspot: { x: 196, y: SE.W, z: -14 },
      reach: 15,
      verbs: (c) => [
        look(async (x) => x.say('Vor dem Boden hängt der Textkasten von damals. Von hier aus ist die Schrift spiegelverkehrt: *KNOLK*.', 'Links ist ein kleiner Lautsprecher eingebaut. Daher kam das also immer.')),
        ...dahinter(c, 'textkasten'),
      ],
      ...mitSpiegel('textkasten'),
    },
  },
];

export const sektor = k1Room({
  id: 'sektor',
  title: 'Wartungssektor',
  L: SE.L,
  W: SE.W,
  bg: SEK.bg,
  lighting: SE_LIGHTING,
  jobs: sektorJobs,
  props,
  solids: (s) => [...SE_TEILE.filter((t) => !(t === 'leiter' && mitgenommen(s))).map((t) => rect(SE_BOX[t])), rect(ORDNER_BOX)],
  arrivals: SE.arrivals,
  exits: [{ id: 'rueckgang', rect: { x0: 0, y0: SE.door.y0 + 3, x1: 8, y1: SE.door.y1 - 3 }, approach: { x: 5, y: 144 }, to: 'rueckgang', arrival: 'fromSektor' }],
  doors: [{ exit: 'rueckgang', name: 'Zurück in den Rückgang', box: [-1, SE.door.y0, 0, 1, SE.door.y1, SE.door.h], hotspot: { x: 0, y: 144, z: 40 }, look: 'Hinter der Tür ist es warm und voller Holz. Hier drin ist es immer noch ein bisschen KA-II.' }],
  ambience: () => 'hallQuiet',
  frameDown: 34,
  status: (s) => (ringDone(s) ? 'KA-II · KAPITEL 01 · VON INNEN' : 'KA-II · KAPITEL 01'),
  cast: besetzung('sektor', ['r3mi', 'pruefer'], { r3mi: (c) => messen(c.state), pruefer: (c) => messen(c.state) }),
  onEnter: async (c) => {
    c.app.audio.music('rueckgang');
    const s = c.state;
    if (!s.flag('k4.sektor')) return sektorAnkunft(c);
    if (leiterDone(s) && !s.flag('k4.leiter')) return leiterMit(c);
  },
});
