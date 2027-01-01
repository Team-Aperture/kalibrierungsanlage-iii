/**
 * KAPITEL 4 · PLACE 2 – RÜCKGANG. The same wall as in the foyer, seen from behind: battens,
 * pencil marks, and everything that was not supposed to be seen. All other places branch off here.
 */

import { FLUEGEL_BOX, HAUFEN, LEHNT_BOX, RAD_BOX, RG_LIGHTING, RGK, RGK_LINTEL, RGK_POSTA, RGK_POSTB, rueckgangJobs, STAENDER_BOX, TISCH_BOX } from '../../../art/rooms/k4/rueckgang';
import { HZ, H1, L, ME, N, PR, R, RM } from '../../../content/k1/lines';
import { blendeHinten, RG } from '../../../content/rooms/k4.layout';
import type { GameState } from '../../../state/gameState';
import { griffe, halbzeit, kennenlernen, vorZollstock, zollstock } from '../../k4/szenen';
import type { PropDef, Verb } from '../types';
import { alleDa, beides, besetzung, box, fotografiert, getroffen, geurteilt, hintenOffen, k1Room, look, rect, ringDone, stockDone, versteckt, zweiteHaelfte } from './common';

const imTisch = (s: GameState): boolean => getroffen(s) && !stockDone(s);
/** The four handles have been handed over: from then on the door stands open, with its wings swung back. */
const tuerOffen = (s: GameState): boolean => s.flag('k4.griffe') || zweiteHaelfte(s);
/** The coat stand moves to the stage. It is gone from here once the player has seen it there. */
const staenderDa = (s: GameState): boolean => !s.flag('k4.buehne');
/** A heap goes when its owner does: R-3MI's at half time, the box of GUN1-BANDE when everybody is on the stage. */
const haufenWeg = (id: (typeof HAUFEN)[number]['id'], s: GameState): boolean => (id === 'ordner' ? zweiteHaelfte(s) : id === 'karton' ? alleDa(s) : false);
const haufenDa = (s: GameState): number => HAUFEN.filter(({ id }) => !haufenWeg(id, s)).length;

/** Rätsel 3 can be started at the table and with either of the two who are standing at it. */
const falten = (s: GameState): Verb[] =>
  imTisch(s)
    ? [{ id: 'use', label: s.flag('k4.tuer') ? 'Den Zollstock zusammenfalten' : 'Was macht ihr da?', primary: true, run: async (c) => (c.state.flag('k4.tuer') ? zollstock(c) : vorZollstock(c)) }]
    : [];

/**
 * What is written on the backs. Two of them are covered by a heap; there one looks at the heap.
 * After the verdict the flats stand the other way round (`vorn`): then the painted sides face this corridor.
 */
const rueck = (i: number, name: string, text: string, vorn = false): PropDef => {
  const b = blendeHinten(i);
  const x = (b.x0 + b.x1) / 2;
  return {
    id: `${vorn ? 'vorn' : 'rueck'}.${i}`,
    box: { x0: b.x0 + 2, y0: 6, z0: 8, x1: b.x1 - 2, y1: 9, z1: 60 },
    texture: null,
    embedded: true,
    interact: { name, points: [{ x, y: 18 }, { x: b.x1, y: 18 }, { x, y: 42 }], hotspot: { x, y: 8, z: 46 }, reach: 13, enabled: (s) => geurteilt(s) === vorn, verbs: () => [look(async (c) => c.say(text))] },
  };
};

const haufen: PropDef[] = HAUFEN.map(({ id, box: b }, k): PropDef => {
  const weg = (s: GameState): boolean => haufenWeg(id, s);
  return {
    id: `haufen.${id}`,
    box: box(b),
    texture: (s) => (weg(s) ? null : RGK.haufen(k, !(id === 'nichts' && s.flag('k4.nichts')))),
    interact: {
      name: id === 'nichts' ? 'Dritter Haufen' : id === 'karton' ? 'Zweiter Haufen' : 'Erster Haufen',
      points: [{ x: (b[0] + b[3]) / 2, y: b[4] + 10 }, { x: b[3] + 9, y: 26 }, { x: b[0] - 9, y: 26 }],
      hotspot: { x: (b[0] + b[3]) / 2, y: (b[1] + b[4]) / 2, z: b[5] },
      reach: 13,
      enabled: (s) => !weg(s),
      verbs: ({ state }) => [
        {
          id: 'use',
          label: 'Das Tuch anheben',
          primary: true,
          run: async (c) => {
            const s = c.state;
            if (id === 'ordner')
              return c.say(
                ...(c.actor('r3mi')
                  ? [RM('„NICHT!“', 'nervous'), N('R-3MI steht vor dem Tuch, bevor du dich gebückt hast.'), RM('„Da ist nichts drunter! Nur ganz viel Nichts! Nach Datum SORTIERT!“', 'nervous')]
                  : [N('Du hebst eine Ecke an. Darunter steht ein roter Aktenordner neben dem anderen. Du lässt die Ecke wieder los. Das soll dir R-3MI selbst zeigen.')]),
              );
            if (id === 'karton')
              return c.say(...(c.actor('gun') ? [L('„FINGER WEG!“'), R('„Er meint: Es ist noch nicht so weit.“'), L('„Da ist gar nichts drin!“'), R('„Und das, was nicht drin ist, soll eine Überraschung bleiben.“')] : [N('Unter dem Tuch guckt ein Stück rotes Band hervor. Du steckst es wieder zurück. Manche Dinge will man gar nicht vorher wissen.')]));
            if (s.flag('k4.nichts')) return c.say('Es ist immer noch nichts. Es ist wirklich sehr gleichmäßig nichts.');
            c.sfx('paper');
            c.setFlag('k4.nichts');
            await c.say(
              N('Du hebst das Tuch an. Darunter ist nichts.'),
              N('Also wirklich nichts. Nur ein zweites Tuch, ordentlich zusammengefaltet.'),
              ...(c.actor('r3mi') ? [ME('„R-3MI? Unter dem hier ist ja wirklich nichts.“'), RM('„Ja! Den haben wir extra dazugestellt! Damit die anderen beiden nicht so AUFFALLEN!“', 'happy')] : [N('Daran hängt ein Zettel: „Der hier ist nur, damit die anderen beiden nicht so auffallen.“')]),
            );
          },
        },
        look(
          async (c) =>
            c.say(
              id === 'nichts' && state.flag('k4.nichts')
                ? 'Zwei Tücher, zwischen denen nichts ist.'
                : // As many as are still lying here.
                  `Ein Tuch mit einer Beule darunter. Von diesen Haufen gibt es ${['nur noch den einen', 'noch zwei', 'drei'][haufenDa(c.state) - 1]}. „Nichts“, haben alle gesagt. Alle gleichzeitig.`,
            ),
          false,
        ),
      ],
    },
  };
});

const props: PropDef[] = [
  rueck(1, 'Rückseite der Palme', 'Auf dem Sperrholz steht mit Bleistift PALME. Daneben hat jemand drei verschiedene Grüntöne ausprobiert und dazugeschrieben, wie sie heißen: Grün, Grün, Erbse.'),
  rueck(2, 'Rückseite des Fensters', 'FENSTER steht darauf, und darunter ist eine Strichliste: Regen zwei, Sonne vier. Offenbar wurde abgestimmt.'),
  rueck(4, 'Rückseite des Kamins', 'KAMIN. VORSICHT, HEISS. Darunter, kleiner: „Stimmt gar nicht. Aber man fühlt es.“'),
  rueck(5, 'Rückseite des Löwen', 'LÖWE. Hier klebt noch die Vorlage: ein Foto von L-UX, kurz nach dem Aufwachen. Darunter steht: „Er weiß es noch nicht.“'),
  rueck(1, 'Gemalte Palme', 'Die gemalte Palme. Seit heute Abend zeigt die schöne Seite nach hinten, und der Topf lächelt den Gang an.', true),
  rueck(2, 'Gemaltes Fenster', 'Das gemalte Fenster mit der gemalten Sonne. Jetzt ist hier hinten immer schönes Wetter.', true),
  rueck(4, 'Gemalter Kamin', 'Der gemalte Kamin mit dem gemalten Feuer. Hier hinten ist es davon genauso warm wie vorn: gar nicht. Aber man fühlt es.', true),
  rueck(5, 'Goldener Löwe', 'Der goldene Löwe. Jetzt guckt er in den Gang, und zwar immer noch so, als hätte ihm gerade jemand gesagt, dass er ein Löwe ist.', true),
  ...haufen,
  {
    id: 'tisch',
    box: box(TISCH_BOX),
    texture: (s) => RGK.tisch(!stockDone(s)),
    interact: {
      name: 'Tapeziertisch',
      points: [{ x: 228, y: 113 }, { x: 228, y: 74 }, { x: 198, y: 92 }],
      hotspot: { x: 228, y: 94, z: 24 },
      reach: 13,
      enabled: getroffen,
      verbs: ({ state }) => {
        const f = falten(state);
        return [...f, look(async (c) => c.say(stockDone(c.state) ? 'Ein Tapeziertisch. Der Zollstock ist wieder in seinem Etui, und das Etui ist wieder in der Tasche. Als wäre nie etwas gewesen.' : 'Auf dem Tisch liegt ein Zollstock, komplett ausgeklappt. Er ist länger als der Tisch. Daneben liegt ein kleines, sehr leeres Etui.'), !f.length)];
      },
    },
  },
  {
    id: 'lehnt',
    box: box(LEHNT_BOX),
    texture: (s) => RGK.lehnt(!tuerOffen(s)),
    interact: {
      name: 'Tür ohne Wand',
      points: [{ x: 110, y: 118 }, { x: 110, y: 74 }, { x: 140, y: 100 }],
      hotspot: { x: 110, y: 104, z: 40 },
      reach: 14,
      enabled: getroffen,
      verbs: ({ state }) => [
        {
          id: 'use',
          label: 'Hindurchgehen',
          primary: true,
          run: async (c) => {
            const vorn = c.scene.player.y > 97;
            // An open door makes no sound.
            if (!tuerOffen(c.state)) c.sfx('door', { volume: 0.5 });
            await c.walkTo(110, vorn ? 74 : 118);
            c.face(vorn ? 'N' : 'S');
            await c.say(...(state.flag('k4.durch') ? ['Du gehst durch die Tür. Du bist wieder hier.'] : ['Du gehst durch die Tür und bist auf der anderen Seite. Die andere Seite ist hier.', 'Es ist vielleicht die erste Tür, bei der man auf beiden Seiten richtig ist.']));
            c.setFlag('k4.durch');
          },
        },
        look(
          async (c) =>
            c.say(
              ...(tuerOffen(c.state)
                ? ['Die Tür steht offen und braucht keine Griffe mehr. HATZZ hat einen Zettel daran geklebt: „OFFEN! IMMER!“']
                : ['Eine grüne Tür mit Rahmen, aber ohne Wand. Sie hat vier gelbe Griffe. An jedem hängt ein Zettel: AUF, AUF, ZU und ZU.']),
            ),
          false,
        ),
      ],
    },
  },
  { id: 'lehnt.fluegel', box: box(FLUEGEL_BOX), texture: (s) => (tuerOffen(s) ? RGK.fluegel : null) },
  {
    id: 'rad',
    box: box(RAD_BOX),
    texture: (s) => (s.flag('k4.schluss') ? null : RGK.rad),
    interact: {
      name: 'Radl',
      points: [{ x: 306, y: 114 }, { x: 278, y: 106 }],
      hotspot: { x: 306, y: 98, z: 28 },
      reach: 13,
      enabled: (s) => !s.flag('k4.schluss'),
      verbs: () => [
        look(async (c) => c.say('Ein grünes Radl, blitzsauber, sogar zwischen den Speichen. Hinten klemmt eine Tasche für den Ersatzspiegel. Und eine kleinere für den Ersatz vom Ersatzspiegel.', 'Es steht auf den Zentimeter genau neben der Aufschrift BITTE HIER NICHTS ABSTELLEN.')),
        {
          id: 'ring',
          label: 'Klingeln',
          run: async (c) => {
            c.sfx('klingel');
            await c.wait(c.settings.reducedMotion ? 100 : 500);
            await c.say(...(c.actor('hatzz') && !c.state.flag('k4.klingel') ? [HZ('„NOCH MAL!“', 'froh'), H1('„HATZZ. Das ist ein Dienstfahrrad.“', 'skeptisch'), PR('„Es ist ein Radl. Klingeln Sie ruhig. Dafür ist die Klingel da.“', 'WITZIG'), HZ('„H1! Er hat RUHIG klingeln gesagt! Geht RUHIG klingeln überhaupt?“', 'erstaunt')] : ['Kling-kling. Es ist ein sehr zufriedenes Geräusch.']));
            c.setFlag('k4.klingel');
          },
        },
      ],
    },
  },
  {
    id: 'staender',
    box: box(STAENDER_BOX),
    texture: (s) => (staenderDa(s) ? RGK.staender : null),
    interact: {
      name: 'Garderobenständer',
      points: [{ x: 44, y: 108 }, { x: 28, y: 90 }],
      hotspot: { x: 25, y: 104, z: 44 },
      reach: 13,
      enabled: (s) => getroffen(s) && staenderDa(s),
      verbs: () => [
        look(async (c) =>
          c.say('Ein Garderobenständer mit Hut und grünem Mantel. Wenn man nicht genau hinguckt, könnte er jemand sein.', ...(c.actor('r3mi') ? [RM('„Ich hab mich bei ihm entschuldigt! Er hat es gut aufgenommen!“', 'nervous')] : [])),
        ),
      ],
    },
  },
  {
    id: 'verbot',
    box: { x0: -1, y0: 88, z0: 44, x1: 1, y1: 127, z1: 68 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Aufschrift',
      points: [{ x: 12, y: 92 }],
      hotspot: { x: 0, y: 106, z: 58 },
      reach: 14,
      verbs: () => [
        look(async (c) => {
          const s = c.state;
          // Only what is standing under it right now.
          const dinge = [...(s.flag('k4.schluss') ? [] : ['ein Fahrrad']), 'eine Tür', 'ein Tisch', ['ein Haufen Nichts', 'zwei Haufen Nichts', 'drei Haufen Nichts'][haufenDa(s) - 1]];
          await c.say(`BITTE HIER NICHTS ABSTELLEN. Darunter stehen zurzeit: ${dinge.slice(0, -1).join(', ')} und ${dinge[dinge.length - 1]}.`, ...(staenderDa(s) ? ['Daran gehalten hat sich nur der Garderobenständer. Der wurde nämlich angelehnt.'] : []));
        }),
      ],
    },
  },
  { id: 'postA', box: box(RGK_POSTA), texture: () => RGK.postA },
  { id: 'postB', box: box(RGK_POSTB), texture: () => RGK.postB },
  { id: 'lintel', box: box(RGK_LINTEL), texture: () => RGK.lintel },
];

export const rueckgang = k1Room({
  id: 'rueckgang',
  title: 'Rückgang',
  L: RG.L,
  W: RG.W,
  bg: RGK.bg,
  bgs: { gewendet: RGK.bgGewendet },
  lighting: RG_LIGHTING,
  // The same lamps all day. Only the wall changes: after the verdict the flats stand the other way round.
  lightingKey: (s) => (geurteilt(s) ? 'gewendet' : 'an'),
  jobs: rueckgangJobs,
  props,
  solids: (s) => [
    { x0: 34, y0: 0, x1: RG.tuer.x0 + 4, y1: 10 },
    { x0: RG.tuer.x1 - 4, y0: 0, x1: 302, y1: 10 },
    ...HAUFEN.filter(({ id }) => !haufenWeg(id, s)).map(({ box: b }) => rect(b)),
    { x0: 206, y0: 82, x1: 250, y1: 104 },
    // The door without a wall: one walks through it, not through its frame (nor through its open wings).
    { x0: 90, y0: tuerOffen(s) ? FLUEGEL_BOX[1] : 95, x1: 97, y1: 107 },
    { x0: 123, y0: tuerOffen(s) ? FLUEGEL_BOX[1] : 95, x1: 130, y1: 107 },
    ...(s.flag('k4.schluss') ? [] : [{ x0: 286, y0: 94, x1: 326, y1: 102 }]),
    ...(staenderDa(s) ? [{ x0: 19, y0: 99, x1: 29, y1: 109 }] : []),
    rect(RGK_POSTA),
    rect(RGK_POSTB),
  ],
  arrivals: RG.arrivals,
  exits: [
    { id: 'foyer', rect: { x0: RG.tuer.x0 + 6, y0: 0, x1: RG.tuer.x1 - 6, y1: 11 }, approach: { x: 167, y: 8 }, to: 'foyer', arrival: 'fromRueckgang' },
    { id: 'schilder', rect: { x0: 0, y0: RG.schilder.y0 + 3, x1: 8, y1: RG.schilder.y1 - 3 }, approach: { x: 5, y: 64 }, to: 'schilder', arrival: 'fromRueckgang', active: getroffen },
    { id: 'dunkelkammer', rect: { x0: RG.dunkel.x0 + 3, y0: 0, x1: RG.dunkel.x1 - 3, y1: 9 }, approach: { x: 17, y: 6 }, to: 'dunkelkammer', arrival: 'fromRueckgang', active: fotografiert },
    { id: 'sektor', rect: { x0: RG.sektor.x0 + 3, y0: 0, x1: RG.sektor.x1 - 3, y1: 9 }, approach: { x: 319, y: 6 }, to: 'sektor', arrival: 'fromRueckgang', active: zweiteHaelfte },
    { id: 'buehne', rect: { x0: RG.L - 13, y0: RG.buehne.y0 + 3, x1: RG.L, y1: RG.buehne.y1 - 3 }, approach: { x: RG.L - 8, y: 69 }, to: 'buehne', arrival: 'fromRueckgang', active: zweiteHaelfte },
  ],
  doors: [
    {
      exit: 'foyer',
      name: 'Zurück nach vorn',
      box: [RG.tuer.x0 + 2, 0, 0, RG.tuer.x1 - 2, 9, 58],
      hotspot: { x: 167, y: 6, z: 40 },
      look: 'Durch die Tür sieht man das Foyer: Teppich, Gold, Kronleuchterlicht. Von hier aus wirkt es ein bisschen wie Fernsehen.',
      label: 'Nach vorn gehen',
    },
    {
      exit: 'schilder',
      name: 'Schilderlager',
      box: [-1, RG.schilder.y0, 0, 1, RG.schilder.y1, RG.schilder.h],
      hotspot: { x: 0, y: 64, z: 40 },
      look: 'Hinter der Tür riecht es nach Farbe. Außen kleben Probestriche in jeder Farbe, die Z0TTL-77 je aufgemacht hat.',
      closed: () => 'Erst der Prüfer. Alle gucken schon.',
    },
    {
      exit: 'dunkelkammer',
      name: 'Dunkelkammer',
      box: [RG.dunkel.x0, -1, 0, RG.dunkel.x1, 1, RG.dunkel.h],
      hotspot: { x: 17, y: 0, z: 38 },
      look: (s) => (fotografiert(s) ? 'Ein schwarzer Vorhang. Unten kommt ein Streifen rotes Licht heraus.' : 'Ein schwarzer Vorhang mit einem roten Streifen am unteren Rand. Darüber leuchtet eine rote Lampe. Zu entwickeln gibt es noch nichts.'),
      closed: () => 'Im Augenblick gibt es noch kein Foto, das man entwickeln könnte.',
    },
    {
      exit: 'sektor',
      name: 'Wartungssektor',
      box: [RG.sektor.x0, -1, 0, RG.sektor.x1, 1, RG.sektor.h],
      hotspot: { x: 319, y: 0, z: 40 },
      look: 'Eine Stahltür. Dahinter ist es dunkelblau, und irgendwo blinkt etwas in Türkis. Du kennst dieses Blinken.',
      closed: () => 'Verschlossen. Durch den Spalt sieht man etwas Türkises blinken. SDBH-R sagt, eins nach dem anderen.',
    },
    {
      exit: 'buehne',
      name: 'Bühne',
      box: [RG.L - 6, RG.buehne.y0, 0, RG.L, RG.buehne.y1, RG.buehne.h],
      hotspot: { x: RG.L - 3, y: 69, z: 46 },
      look: 'BÜHNE steht auf dem Balken. Dahinter ist es sehr groß und sehr dunkel, und es riecht nach Holz.',
      closed: () => 'Dahinter liegt die alte Bühne von Kammer 04. Solange nichts da ist, was man hinstellen kann, bleibt sie zu.',
    },
  ],
  ambience: () => 'hum',
  status: (s) => (ringDone(s) ? 'RÜCKSEITE · AUFGERÄUMT' : alleDa(s) ? 'RÜCKSEITE · ALLE SIND WEITER' : 'RÜCKSEITE · HIER IST NICHTS'),
  cast: besetzung('rueckgang', ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'crow', 'pruefer'], { h1: (c) => falten(c.state), hatzz: (c) => falten(c.state) }),
  wenden: 'foyer',
  onEnter: async (c) => {
    const s = c.state;
    c.app.audio.music('rueckgang');
    if (versteckt(s) && hintenOffen(s) && !getroffen(s)) return kennenlernen(c);
    if (stockDone(s) && !s.flag('k4.griffe')) return griffe(c);
    if (beides(s) && !zweiteHaelfte(s)) return halbzeit(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
rueckgang.guests = ['zottl', 'r3mi', 'crow'];
