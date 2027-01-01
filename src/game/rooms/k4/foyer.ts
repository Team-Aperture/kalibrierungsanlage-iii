/**
 * KAPITEL 4 · PLACE 1 – FOYER. The front: carpet, garland, seven painted flats. Everybody hides
 * behind them (Rätsel 1), and in the evening everything ends here, front and back together.
 */

import { AUSST, blendeBox, FO_LIGHTING, FOK, FOK_LINTEL, FOK_POSTA, FOK_POSTB, FOK_VORHANG, FPALME_BOX, foyerJobs, FTV_BOX, GIRL_BOX, lampeBox, TRESEN_BOX } from '../../../art/rooms/k4/foyer';
import { ANTRAG_TITEL, antrag, OFFEN } from '../../../content/k4/antrag';
import { ME, N } from '../../../content/k1/lines';
import { blendeVorn, FO } from '../../../content/rooms/k4.layout';
import { openGirlande, openVersteck } from '../../k4/panels';
import { abschluss } from '../../k4/rekord';
import { ankunft, ENTTARNT, enttarnt, urteil } from '../../k4/szenen';
import type { GameState } from '../../../state/gameState';
import type { PropDef, Verb } from '../types';
import { alleDa, besetzung, box, dahinter, fotografiert, front, geurteilt, getroffen, hintenOffen, k1Room, look, mitSpiegel, namenDone, rect, ringDone, versteckt, vorbei } from './common';

const mitte = (i: number) => (blendeVorn(i).x0 + blendeVorn(i).x1) / 2;
const suchen = (s: GameState): boolean => versteckt(s) && !namenDone(s);

/** While they hide, listening is the first thing one can do at every flat. */
const horchen = (s: GameState): Verb[] =>
  suchen(s)
    ? [
        {
          id: 'use',
          label: 'Horchen, wer dahinter steht',
          primary: true,
          run: async (c) => {
            if (await openVersteck(c)) await enttarnt(c);
          },
        },
      ]
    : [];

const BLENDE: Array<{ name: string; text: string; back?: 'saeule' }> = [
  { name: 'Säule', text: 'Eine gemalte Säule. Von vorn sieht man wirklich fast nichts. Nur wenn man dagegenklopft, klingt sie nach Frühstücksbrett.', back: 'saeule' },
  { name: 'Gemalte Palme', text: 'Eine gemalte Palme. Der Topf hat ein Gesicht. „Das war um drei Uhr morgens“, hat Z0TTL-77 dazu gesagt. „Da wird man gesellig.“' },
  { name: 'Fenster', text: 'Ein gemaltes Fenster mit gemalter Sonne. Hier drin ist also immer schönes Wetter. Das ist schon mal ein guter erster Eindruck.' },
  { name: 'Doppeltür', text: 'Eine gemalte Doppeltür. Mit gemalten Griffen, gemalten Scharnieren und einem gemalten Schlüsselloch. Nur der Türspalt ist erstaunlich echt.' },
  { name: 'Kamin', text: 'Ein gemalter Kamin mit gemaltem Feuer. Darüber hängt ein Ahnenbild in Gold: der Wels aus dem alten Kühlbecken. Er sieht aus, als hätte er das Haus gebaut.' },
  { name: 'Löwe', text: 'Ein goldener Löwe. Er guckt, als hätte ihm gerade jemand gesagt, dass er ein Löwe ist.' },
  { name: 'Zweite Säule', text: 'Diese Säule steht auf dem Kopf. Man merkt es nur, wenn man es weiß. Tut mir leid. Jetzt weißt du es.' },
];

const blenden: PropDef[] = BLENDE.map((b, i) => ({
  id: `blende.${i}`,
  box: box(blendeBox(i)),
  texture: (s: GameState) => (i === 3 && hintenOffen(s) ? FOK.tuer : FOK.blende(i, ringDone(s) && i !== 3)),
  interact: {
    name: b.name,
    points: [{ x: mitte(i), y: 55 }],
    hotspot: { x: mitte(i), y: 44, z: 42 },
    reach: 14,
    enabled: (s: GameState) => i !== 3 || !hintenOffen(s),
    verbs: (c) => {
      const h = horchen(c.state);
      return [...h, look(async (x) => x.say(ringDone(x.state) ? HINTEN[i] : b.text), !h.length), ...(b.back ? dahinter(c, b.back) : [])];
    },
    ...(b.back ? mitSpiegel(b.back) : {}),
  },
}));
/** In the evening the flats have been turned round, one and all. */
const HINTEN = [
  'Die Säule von hinten: Sperrholz, zwei Stützen und der Abdruck von R-3MI. Davor steht jetzt ein kleines Schild: „Selbst gemacht“.',
  'Die Rückseite der Palme. Drei Grüntöne zum Ausprobieren, und neben jedem steht, wie er heißt: „Grün“, „Grün“, „Erbse“.',
  'Das Fenster von hinten. Es hat eine Strichliste: Regen zwei, Sonne vier. Die Sonne hat gewonnen.',
  '',
  'Der Kamin von hinten. „Vorsicht, heiß“ steht darauf. Und darunter: „Stimmt gar nicht. Aber man fühlt es.“',
  'Der Löwe von hinten. Hier klebt noch die Vorlage: ein Foto von L-UX, kurz nach dem Aufwachen. „Er weiß es noch nicht“, steht darunter.',
  'Die zweite Säule von hinten. Mit Pfeil und der Aufschrift „OBEN“. Der Pfeil zeigt nach unten.',
];

/** What everybody had hidden, on small plinths. */
const AUSSTELLUNG: Record<(typeof AUSST)[number]['id'], { name: string; text: string }> = {
  heft: { name: 'V-TGMs Heft', text: 'Ein Schulheft: DEUTSCH, SEHR GEHEIM. Aufgeschlagen ist die Seite mit dem einen Satz. „Er sieht zurück“ ist dreimal unterstrichen, und daneben steht: “Do not fix.”' },
  schild: { name: 'LINGS', text: 'Z0TTL-77s drittes Schild: LINGS. Es hängt gerade, und man darf die Rückseite lesen: „Ich war so froh, dass mich jemand gefragt hat, dass ich zu schnell geschrieben habe.“' },
  karten: { name: 'Eine Karteikarte', text: 'Eine Karteikarte von N3-CR0W, mit der Rückseite nach vorn: „Ich habe heute gelacht. Es war niemand da, dem ich es hätte sagen können. Deshalb schreibe ich es auf.“' },
  ordner: { name: 'Fehler Nummer eins', text: 'R-3MIs Ordner, aufgeschlagen auf der ersten Seite: „In den Eimer getreten.“ Darunter steht jetzt, in einer sehr geraden Schrift: „Vier Minuten nicht bewegt. Aus Rücksicht.“' },
  griff: { name: 'Ein gelber Griff', text: 'Einer von den vier Griffen. „Zum Aufmachen“, steht auf dem Schild. Darunter hat HATZZ schreiben lassen: „ODER ZUM ZUMACHEN! ABER LIEBER AUF!“' },
  karton: { name: 'Leerer Karton', text: 'Der Karton von GUN1-BANDE. Er ist leer, weil alle Geschenke verschenkt sind. „So sieht ein voller Karton aus, wenn er fertig ist“, hat Rechts dazu geschrieben.' },
};

const tv = (s: GameState): string | null => (!versteckt(s) ? null : FOK.tv(geurteilt(s) ? 'MORGEN' : ringDone(s) ? 'DANKE!' : 'SDBH-R'));

const props: PropDef[] = [
  ...blenden,
  {
    id: 'girlande',
    box: box(GIRL_BOX),
    texture: () => FOK.girlande,
    interact: {
      name: 'Girlande',
      points: [{ x: 92, y: 56 }, { x: 246, y: 56 }],
      hotspot: { x: 92, y: 38, z: 82 },
      reach: 15,
      enabled: (s) => !suchen(s),
      verbs: ({ state }) => {
        const offen = getroffen(state) && !state.k4.girlande.solved;
        const lk = look(
          async (c) =>
            c.say(
              ...(c.state.k4.girlande.solved
                ? ['Jeder Wimpel hat jetzt zwei Wörter: eins für vorn und eins für hinten. Und beide sind richtig herum.']
                : ['HERZLICH WILLKOMMEN: achtzehn Wimpel mit Buchstaben und ein leerer dazwischen. V-TGM hat die Abstände nachgemessen.', 'Wenn man dahinter steht, scheinen die Buchstaben durch. Dann steht da: NEMMOKLLIW HCILZREH. Es klingt wie ein sehr alter Fluch.']),
            ),
          !offen,
        );
        return offen ? [{ id: 'use', label: 'Wimpel für beide Seiten suchen', primary: true, run: async (c) => void (await openGirlande(c)) }, lk] : [lk];
      },
    },
  },
  {
    id: 'plakat',
    box: { x0: -1, y0: 38, z0: 40, x1: 1, y1: 78, z1: 78 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Plakat',
      points: [{ x: 14, y: 60 }],
      hotspot: { x: 0, y: 58, z: 60 },
      reach: 14,
      verbs: (c) => [look(async (x) => x.say('BALD OFFEN! LÄCHELN!', N('Das Ausrufezeichen hinter OFFEN zittert ein bisschen. Das hinter LÄCHELN auch.'))), ...dahinter(c, 'plakat')],
      ...mitSpiegel('plakat'),
    },
  },
  {
    id: 'glastuer',
    box: { x0: -1, y0: FO.glas.y0, z0: 0, x1: 1, y1: FO.glas.y1, z1: FO.glas.h },
    texture: null,
    embedded: true,
    interact: {
      name: 'Eingang',
      points: [{ x: 14, y: 116 }],
      hotspot: { x: 0, y: 116, z: 40 },
      reach: 14,
      verbs: ({ state }) => [
        look(async (c) =>
          c.say(
            ...(vorbei(state)
              ? [`Draußen ist es dunkel. Am Türgriff hängt das Schild, und die richtige Seite ist vorn: ${OFFEN[state.k4.fuerWen ?? 'naechste']}`, 'Auf der Rückseite ist jetzt ein Fisch. Man sieht ihn nur, wenn man geht. Er lächelt.']
              : ringDone(state)
              ? ['Draußen ist es dunkel. Im Glas spiegelt sich das ganze Foyer, und mittendrin spiegelst du dich.', 'Am Türgriff hängt ein Schild. Auf der einen Seite steht GESCHLOSSEN. Auf der anderen steht noch gar nichts.']
              : alleDa(state)
              ? ['Draußen wird es Abend. Man sieht den Weg, die Hecke und ganz hinten die Haltestelle.', 'Am Türgriff hängt ein Schild. Auf der einen Seite steht GESCHLOSSEN. Auf der anderen steht noch gar nichts.']
              : ['Die große Glastür. Bis gestern hing hier noch das Schild: UMBAU. BITTE HINTEN HERUM. Jetzt sieht man den Weg, die Hecke und ganz hinten die Haltestelle.', 'An der Haltestelle steht genau ein Schild. Irgendwie hättest du schwören können, dass es gestern zwei waren.']),
          ),
        ),
        ...(vorbei(state) ? [{ id: 'ende', label: 'Den Tag gut sein lassen', run: abschluss }] : []),
      ],
    },
  },
  {
    id: 'tresen',
    box: box(TRESEN_BOX),
    texture: () => FOK.tresen,
    interact: {
      name: 'Tresen',
      points: [{ x: 240, y: 112 }, { x: 240, y: 142 }, { x: 262, y: 168 }],
      hotspot: { x: 262, y: 118, z: 34 },
      reach: 14,
      verbs: () => [
        { id: 'use', label: 'Den Antrag lesen', primary: true, run: async (c) => void (await c.hold(c.app.openReader(ANTRAG_TITEL, antrag(c.state.k4.fuerWen), true))) },
        look(async (c) => c.say('Der Empfangstresen. Eine Klingel, eine Vase mit einer Papierblume und der Durchschlag von einem Antrag.', 'Neben der Klingel steht: „Bitte nur klingeln, wenn wir nicht schon hier stehen.“'), false),
        {
          id: 'ring',
          label: 'Klingeln',
          run: async (c) => {
            c.sfx('bell');
            await c.say(...(versteckt(c.state) && !namenDone(c.state) ? [N('Hinter den Kulissen flüstert jemand: „Er KLINGELT! Er ist jetzt VORN!“'), ME('„Das war ich.“'), N('Dann ist es wieder still. Sehr angestrengt still.')] : [N('Pling. Der Ton ist viel zu fein für dieses Haus. Er gibt sich aber große Mühe.')]));
          },
        },
      ],
    },
  },
  {
    id: 'tv',
    box: box(FTV_BOX),
    texture: tv,
    interact: {
      name: 'Kleiner Fernseher',
      points: [{ x: 84, y: 160 }, { x: 52, y: 148 }],
      hotspot: { x: 50, y: 170, z: 40 },
      reach: 14,
      enabled: (s) => versteckt(s),
      verbs: () => [
        look(async (c) =>
          c.say(
            ...(geurteilt(c.state)
              ? ['Auf dem Bildschirm steht MORGEN. Es ist dasselbe Wort wie auf seiner Anzeige. „Er hat wohl wirklich denselben Kanal“, sagt N3-CR0W.']
              : ringDone(c.state)
                ? ['Auf dem Bildschirm steht DANKE! Niemand hat etwas gedrückt.']
                : ['N3-CR0Ws kleiner Fernseher. Es steht noch das letzte Wort darauf: SDBH-R.', 'Oben in der Ecke, wenn man ganz nah herangeht, sind immer noch drei Punkte. SPIELER 3 hat nichts gesagt. Aber auch nicht aufgelegt.']),
          ),
        ),
      ],
    },
  },
  {
    id: 'palme',
    box: box(FPALME_BOX),
    texture: () => FOK.palme,
    interact: {
      name: 'Palme',
      points: [{ x: 284, y: 92 }, { x: 310, y: 98 }],
      hotspot: { x: 310, y: 70, z: 40 },
      reach: 14,
      verbs: (c) => [look(async (x) => x.say('Die einzige echte Palme im Raum. Neben der gemalten sieht sie ein bisschen unecht aus.')), ...dahinter(c, 'palme')],
      ...mitSpiegel('palme'),
    },
  },
  ...FO.lampen.map(
    (l, i): PropDef => ({
      id: `lampe.${i}`,
      box: box(lampeBox(i)),
      texture: () => FOK.lampe(i),
      tall: true,
      interact: {
        name: 'Stehlampe',
        points: [{ x: l.x, y: l.y + 14 }, { x: l.x - 14, y: l.y + 2 }],
        hotspot: { x: l.x, y: l.y, z: 50 },
        reach: 12,
        aside: true,
        verbs: () => [look(async (c) => c.say(i ? 'Noch eine Stehlampe. Sie ist heller als die erste, weil R-3MI hier sehen will, wo SDBH-R das Formular hinlegt.' : 'Eine Stehlampe mit Fransen. Sie ist echt. In diesem Raum muss man das dazusagen.'))],
      },
    }),
  ),
  { id: 'postA', box: box(FOK_POSTA), texture: () => FOK.postA },
  { id: 'postB', box: box(FOK_POSTB), texture: () => FOK.postB },
  { id: 'lintel', box: box(FOK_LINTEL), texture: () => FOK.lintel },
  { id: 'vorhang', box: box(FOK_VORHANG), texture: (s) => (alleDa(s) ? null : FOK.vorhang) },
  ...AUSST.map(
    ({ id, box: b }, k): PropDef => ({
      id: `ausst.${id}`,
      box: box([b[0] - 2, b[1] - 2, 0, b[3] + 2, b[4] + 2, 46]),
      texture: (s) => (ringDone(s) ? FOK.ausst(k, geurteilt(s) || s.flag('k4.kleber')) : null),
      interact: {
        name: AUSSTELLUNG[id].name,
        points: front(b, 9),
        hotspot: { x: (b[0] + b[3]) / 2, y: (b[1] + b[4]) / 2, z: 34 },
        reach: 12,
        enabled: ringDone,
        verbs: () => [look(async (c) => c.say(AUSSTELLUNG[id].text))],
      },
    }),
  ),
];

export const foyer = k1Room({
  id: 'foyer',
  title: 'Foyer',
  L: FO.L,
  W: FO.W,
  bg: FOK.bg,
  bgs: { abend: FOK.bgAbend, nacht: FOK.bgNacht },
  lighting: FO_LIGHTING,
  // The day goes by outside the glass door: noon, dusk when the chamber is built, and at last night.
  lightingKey: (s) => (ringDone(s) ? 'nacht' : alleDa(s) ? 'abend' : 'mittag'),
  jobs: foyerJobs,
  props,
  // Nobody walks round the flats on this side: one goes through the door in the middle, or not at all.
  solids: (s) => [
    { x0: 0, y0: 0, x1: FO.L, y1: 38 },
    { x0: 0, y0: 38, x1: FO.tuer.x0 + 4, y1: 46 },
    { x0: FO.tuer.x1 - 4, y0: 38, x1: FO.L, y1: 46 },
    ...(hintenOffen(s) ? [] : [{ x0: FO.tuer.x0, y0: 38, x1: FO.tuer.x1, y1: 46 }]),
    rect(TRESEN_BOX),
    ...(versteckt(s) ? [{ x0: 28, y0: 158, x1: 50, y1: 180 }] : []),
    { x0: 300, y0: 60, x1: 320, y1: 80 },
    ...FO.lampen.map((l) => ({ x0: l.x - 4, y0: l.y - 4, x1: l.x + 4, y1: l.y + 4 })),
    rect(FOK_POSTA),
    rect(FOK_POSTB),
    ...(ringDone(s) ? AUSST.map((a) => rect(a.box)) : []),
  ],
  arrivals: FO.arrivals,
  exits: [
    { id: 'rueckgang', rect: { x0: FO.tuer.x0 + 6, y0: 38, x1: FO.tuer.x1 - 6, y1: 47 }, approach: { x: 167, y: 44 }, to: 'rueckgang', arrival: 'fromFoyer', active: hintenOffen },
    { id: 'kammer', rect: { x0: FO.L - 13, y0: 114, x1: FO.L, y1: 146 }, approach: { x: FO.L - 8, y: 130 }, to: 'kammer', arrival: 'fromFoyer', active: alleDa },
  ],
  doors: [
    {
      exit: 'rueckgang',
      name: 'Tür nach hinten',
      box: [FO.tuer.x0 + 2, 38, 0, FO.tuer.x1 - 2, 46, 58],
      hotspot: { x: 167, y: 44, z: 40 },
      look: 'Von vorn ist es eine gemalte Tür. Dass man durch sie hindurchgehen kann, hatte niemand gemerkt. Es hatte ja auch niemand probiert.',
      label: 'Nach hinten gehen',
      enabled: hintenOffen,
    },
    {
      exit: 'kammer',
      name: 'Zur Kammer 04',
      box: [FO.L - 6, FO.kammer.y0, 0, FO.L, FO.kammer.y1, FO.kammer.h],
      hotspot: { x: FO.L - 3, y: 130, z: 46 },
      look: (s) => (alleDa(s) ? 'Der Vorhang ist offen. Dahinter geht es in die Kammer 04, wie ein Besucher sie sieht.' : 'Ein roter Vorhang. Daran steckt ein Zettel: HEUTE ABEND.'),
      closed: () => 'Der Vorhang ist mit neun Sicherheitsnadeln zugesteckt. An jeder hängt ein Zettelchen: „Noch nicht.“',
    },
  ],
  ambience: () => 'humLit',
  status: (s) => (vorbei(s) ? 'BEIDE SEITEN · GEPRÜFT' : ringDone(s) ? 'BEIDE SEITEN' : suchen(s) ? 'VORDERSEITE · HIER IST NIEMAND' : 'VORDERSEITE · FRISCH GESTRICHEN'),
  cast: besetzung('foyer', ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'crow', 'pruefer']),
  wenden: 'rueckgang',
  onEnter: async (c) => {
    const s = c.state;
    c.app.audio.music(fotografiert(s) ? 'ring' : 'foyer');
    if (!versteckt(s)) return ankunft(c);
    if (namenDone(s) && !s.flag(ENTTARNT)) return enttarnt(c);
    if (ringDone(s) && !vorbei(s)) return urteil(c);
    // Whoever closed the game during the last film still gets the card.
    if (vorbei(s) && !s.data.chapterComplete) return abschluss(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
foyer.guests = ['crow'];
