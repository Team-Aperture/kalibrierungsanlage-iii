/**
 * KAPITEL 4 · PLACE 6 – BÜHNE. The back of Kammer 04: battens, a ladder, a mirror, a lamp on a
 * crate, and a sheet that everybody on the other side takes for a test beam. Rätsel 5 and 6,
 * the last viewpoint, the rehearsal, and the photo.
 */

import { BKREUZ_BOX, BRETTER_BOX, BU_BOX, BU_LIGHTING, BU_TEILE, buehneJobs, BUK, DINGE_BOX, LAMPE_BOX, MINI_BOX, SPIEGEL_BOX, TUCH_BOX } from '../../../art/rooms/k4/buehne';
import { titelBox } from '../../../art/rooms/k4/kammer';
import { ME, N, RM, ZO } from '../../../content/k1/lines';
import { BU } from '../../../content/rooms/k4.layout';
import { alle, bretter, buehneAnkunft, geprobtJetzt, kreuzWo, premiere, bremsweg, wandSteht, werWar } from '../../k4/szenen';
import type { GameState } from '../../../state/gameState';
import type { PropDef, Verb } from '../types';
import { alleDa, besetzung, plaetzeDone, box, dahinter, fotografiert, gebaut, geprobt, k1Room, kreuzDone, look, mitSpiegel, rect, ringDone, wandDone } from './common';

const strahlt = (s: GameState): boolean => plaetzeDone(s) && !fotografiert(s);
const leiterDa = (s: GameState): boolean => s.flag('k4.leiter');
const wandAuf = (s: GameState): Verb[] =>
  wandDone(s) ? [] : [{ id: 'use', label: 'Die Bretter umhängen', primary: true, run: async (c) => (c.state.flag('k4.buehne') ? bretter(c) : buehneAnkunft(c)) }];
const lampeAn = (s: GameState): Verb[] => (alleDa(s) && !plaetzeDone(s) ? [{ id: 'use', label: 'Alle auf ihre Plätze', primary: true, run: bremsweg }] : []);
const woStand = (s: GameState): Verb[] => (geprobt(s) && !kreuzDone(s) ? [{ id: 'use', label: 'Ausrechnen, wo die Kamera stand', primary: true, run: kreuzWo }] : []);

const TEILE: Record<(typeof BU_TEILE)[number], { name: string; text: string }> = {
  leise: { name: 'BITTE LEISE', text: 'BITTE LEISE, frisch gemalt. An drei Buchstaben ist die Farbe ein kleines Stück heruntergelaufen, bevor sie trocken war.' },
  noten: { name: 'Notenständer', text: 'Ein Notenständer mit einem Mikrofon daneben. Es liegen Karteikarten darauf. Auf der obersten steht ein einziger Satz, und der ist auf Deutsch.' },
  leiter: { name: 'Trittleiter', text: 'Die Trittleiter aus dem Wartungssektor. Von der dritten Stufe aus ist man genau auf Höhe des Lochs im Tuch.' },
  kurbeln: { name: 'Vier Kurbeln', text: 'Ein Holzkasten mit vier gelben Kurbeln, eine für jeden Spiegel im Raster. Von jeder läuft eine Schnur hinter das Tuch. Welche Kurbel welchen Spiegel dreht, steht nirgends.' },
  turm: { name: 'Turm', text: 'Ein Turm aus Aktenschrank, Fernseher und Karton. Obendrauf kann man sitzen, wenn einem das Wackeln nichts ausmacht. Von oben sieht man beide Seiten.' },
  eimer: { name: 'Eimer', text: 'Ein Eimer. „Den stell ich absichtlich HIERHIN!“, hat R-3MI gesagt. „Dann weiß ich, wo er ist!“' },
  staender: { name: 'Garderobenständer', text: 'Der Garderobenständer mit Hut und Mantel. Er steht so, dass man ihn im Spiegel sieht. R-3MI sagt, er sei heute für die Haltung zuständig.' },
};

const props: PropDef[] = [
  { id: 'titel', box: box(titelBox(BU.titel)), texture: (s) => BUK.titel(wandDone(s)), embedded: true },
  // A plain sheet until the lamp behind it is really on (the rehearsal switches it on, and tells so).
  { id: 'tuch', box: box(TUCH_BOX), texture: (s) => BUK.tuch(strahlt(s) ? true : null), embedded: true },
  { id: 'mini', box: box(MINI_BOX), texture: (s) => (s.flag('k4.kreuz') ? BUK.mini : null), embedded: true },
  {
    id: 'rueckwand',
    box: { x0: BU.titel.x0, y0: -1, z0: BU.titel.z0, x1: BU.titel.x1, y1: 1, z1: BU.titel.z1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Rückseite der Überschrift',
      points: [{ x: 150, y: 18 }, { x: 206, y: 18 }],
      hotspot: { x: 150, y: 0, z: 104 },
      reach: 15,
      verbs: () => [
        look(async (c) =>
          c.say(
            ...(wandDone(c.state)
              ? ['Von hinten steht auf den Brettern: NOCH EINE RUNDE MIT DIR ?', 'Besucher werden das nie sehen. N3-CR0W hat gesagt, das macht nichts. Der Satz muss nicht gelesen werden. Er muss nur stimmen.']
              : ['Auf der Rückseite der Bretter stehen auch Buchstaben. Sie ergeben noch nichts. Aber sie sehen aus, als wüssten sie, dass sie etwas ergeben könnten.']),
          ),
        ),
      ],
    },
  },
  {
    id: 'leinwand',
    box: { x0: BU.tuch.x0, y0: -1, z0: BU.tuch.z0, x1: BU.loch.x - 10, y1: 3, z1: BU.tuch.z1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Tuch',
      points: [{ x: 154, y: 18 }],
      hotspot: { x: 154, y: 2, z: 54 },
      reach: 15,
      verbs: () => [
        look(async (c) =>
          c.say(
            ...(strahlt(c.state)
              ? ['Das Raster von hinten. Wo vorn eine Wand ist, bleibt es hier dunkel, und links und rechts sind vertauscht.', 'Dahinter läuft rotes Licht von Spiegel zu Spiegel. Hier hinten ist es eine Taschenlampe mit einem Bonbonpapier davor. Von vorn ist es der Teststrahl.']
              : ['Ein Bettlaken in einem Rahmen, mit dreißig Feldern in Bleistift. Von vorn ist es das Raster von Kammer 04. Unten links ist ein Monogramm eingestickt: R3.', ...(c.actor('r3mi') ? [RM('„Das war mein GUTES!“', 'happy')] : [])]),
          ),
        ),
      ],
    },
  },
  {
    id: 'loch',
    box: { x0: BU.loch.x - 10, y0: -1, z0: BU.loch.z - 12, x1: BU.loch.x + 10, y1: 3, z1: BU.loch.z + 12 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Loch im Tuch',
      points: [{ x: 193, y: 18 }, { x: 176, y: 18 }, { x: 210, y: 18 }],
      hotspot: { x: BU.loch.x, y: 0, z: BU.loch.z },
      reach: 15,
      verbs: () => [
        look(async (c) => c.say(N('Ein Loch im Tuch, sauber umsäumt. Es sitzt genau da, wo vorn das Startfeld ist. Von vorn sieht man nur ein Feld, das dunkler ist als die anderen.'), N('Du schaust hindurch. Auf der anderen Seite ist die Kammer 04, und zwar so, wie du sie von früher kennst.'), ME('„Von hier hat also jemand zurückgesehen.“'), N('Der Saum ist ganz abgegriffen. Da hat schon oft jemand seine Stirn drangehalten.'))),
      ],
    },
  },
  {
    id: 'spiegel',
    box: box(SPIEGEL_BOX),
    texture: () => BUK.spiegel,
    interact: {
      name: 'Großer Spiegel',
      points: [{ x: 92, y: 18 }, { x: 72, y: 18 }],
      hotspot: { x: 94, y: 4, z: 34 },
      reach: 14,
      verbs: (c) => [look(async (x) => x.say('Ein großer Spiegel in einem Holzrahmen. Man sieht darin Sachen, die eigentlich hinter einem stehen. Dafür ist er da.')), ...dahinter(c, 'spiegel')],
      ...mitSpiegel('spiegel'),
    },
  },
  ...BU_TEILE.map((t): PropDef => {
    const b = BU_BOX[t];
    const x = (b[0] + b[3]) / 2;
    const y = (b[1] + b[4]) / 2;
    return {
      id: t,
      box: box(b),
      texture: (s) => (t === 'leiter' && !leiterDa(s) ? null : BUK.teil(t)),
      interact: {
        name: TEILE[t].name,
        points: [{ x, y: b[4] + 9 }, { x: b[0] - 9, y }, { x: b[3] + 9, y }],
        hotspot: { x, y, z: Math.min(44, b[5]) },
        reach: 12,
        enabled: (s) => !(t === 'leiter' && !leiterDa(s)),
        verbs: ({ state }) => {
          const w = t === 'turm' ? woStand(state) : [];
          const dreh: Verb[] =
            t === 'kurbeln'
              ? [
                  {
                    id: 'turn',
                    label: 'Kurbeln',
                    primary: true,
                    run: async (c) => {
                      c.sfx('ratchet');
                      await c.say(...(c.actor('crow') ? ['Du drehst an der vierten Kurbel. Irgendwo hinter dem Tuch dreht sich ein kleiner Spiegel. N3-CR0W dreht ihn wortlos wieder zurück.'] : ['Du drehst an der vierten Kurbel. Irgendwo hinter dem Tuch dreht sich ein kleiner Spiegel. Du drehst ihn lieber gleich wieder zurück.']));
                    },
                  },
                ]
              : [];
          return [
            ...w,
            ...dreh,
            look(async (c) => c.say(TEILE[t].text, ...(t === 'leise' && c.actor('zottl') ? [ZO('„Das sieht von vorn keiner! Und von hinten ist ja NIEMAND!“', 'grin'), N('Ihr schaut beide einen Moment lang den Prüfer an. Z0TTL-77 dreht das Schild ein kleines Stück zur Seite.')] : [])), !w.length && !dreh.length),
          ];
        },
      },
    };
  }),
  {
    id: 'lampe',
    box: box(LAMPE_BOX),
    texture: (s) => BUK.lampe(strahlt(s)),
    interact: {
      name: 'Lampe',
      points: [{ x: 133, y: 136 }, { x: 152, y: 118 }, { x: 114, y: 118 }],
      hotspot: { x: 133, y: 118, z: 26 },
      reach: 12,
      verbs: ({ state }) => {
        const l = lampeAn(state);
        return [...l, look(async (c) => c.say(strahlt(c.state) ? 'Die Lampe brennt. Vorn leuchtet davon das ganze Raster, alle dreißig Felder auf einmal.' : 'Eine Lampe auf einer Holzkiste. Sie zeigt genau auf das Tuch, damit vorn das Raster leuchtet.'), !l.length)];
      },
    },
  },
  {
    id: 'dinge',
    box: box(DINGE_BOX),
    texture: () => BUK.dinge,
    interact: {
      name: 'Kiste mit Dingen',
      points: [{ x: 238, y: 168 }, { x: 206, y: 188 }],
      hotspot: { x: 238, y: 186, z: 14 },
      reach: 13,
      verbs: ({ state }) => {
        const l = lampeAn(state);
        return [...l, look(async (c) => c.say('Vier kleine Ersatzspiegel, jeder in Zeitungspapier gewickelt. Auf zweien klebt ein roter Punkt: SERVICE.', 'Daneben liegt eine Tüte rote Bonbons. Es fehlt genau eins. Auf der Tüte steht: „TESTSTRAHL, ERSATZ. Bitte nicht alle aufessen.“'), !l.length)];
      },
    },
  },
  {
    id: 'bretter',
    box: box(BRETTER_BOX),
    texture: () => BUK.bretter,
    interact: {
      name: 'Bretter',
      points: [{ x: 52, y: 168 }, { x: 84, y: 186 }],
      hotspot: { x: 52, y: 187, z: 14 },
      reach: 13,
      verbs: ({ state }) => {
        const w = wandAuf(state);
        return [...w, look(async (c) => c.say(wandDone(c.state) ? 'Die Bretter, die übrig sind. N3-CR0W hat sie nach dem Alphabet sortiert, falls noch einmal jemand etwas sagen möchte.' : 'Bretter mit Buchstaben, vorn und hinten. Sie kommen aus dem Archiv. N3-CR0W hat jedes einzelne getragen.'), !w.length)];
      },
    },
  },
  {
    id: 'ablauf',
    box: { x0: -1, y0: 146, z0: 44, x1: 1, y1: 202, z1: 96 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Ablaufplan',
      points: [{ x: 22, y: 166 }, { x: 18, y: 144 }],
      hotspot: { x: 0, y: 172, z: 70 },
      reach: 15,
      verbs: () => [look(async (c) => c.say('ABLAUF. 1. LICHT. 2. SATZ. 3. KERN. 4. NICHTS UMWERFEN.', 'Punkt vier ist dreimal unterstrichen. Daneben ist ein Pfeil, und der Pfeil zeigt auf R-3MIs Platz.'))],
    },
  },
  {
    id: 'kreuz',
    box: box(BKREUZ_BOX),
    texture: (s) => (kreuzDone(s) ? BUK.kreuz : null),
    interact: {
      name: 'Kreidekreuz',
      points: [{ x: BU.ort.x, y: BU.ort.y + 14 }, { x: BU.ort.x - 14, y: BU.ort.y }],
      hotspot: { x: BU.ort.x, y: BU.ort.y, z: 4 },
      reach: 11,
      enabled: kreuzDone,
      verbs: ({ state }) =>
        fotografiert(state)
          ? [look(async (c) => c.say('Ein Kreuz aus Kreide. Hier hat jemand gestanden und auf den Auslöser gedrückt.', ringDone(c.state) ? 'Es ist ein bisschen verwischt. Zwei verschiedene Schuhe, könnte man meinen. Oder zweimal derselbe.' : 'Dieser Jemand warst du.'))]
          : [{ id: 'use', label: 'Daraufstellen', primary: true, run: premiere }, look(async (c) => c.say('Ein Kreuz aus Kreide, genau da, wo der Bühnenplan es sagt.'), false)],
    },
  },
];

export const buehne = k1Room({
  id: 'buehne',
  title: 'Bühne',
  L: BU.L,
  W: BU.W,
  bg: BUK.bg,
  lighting: BU_LIGHTING,
  lightingKey: (s) => (strahlt(s) ? 'premiere' : 'an'),
  jobs: buehneJobs,
  props,
  solids: (s) => [
    ...BU_TEILE.filter((t) => t !== 'leiter' || leiterDa(s)).map((t) => rect(BU_BOX[t])),
    rect(SPIEGEL_BOX),
    { x0: BU.lampe.x - 8, y0: BU.lampe.y - 6, x1: BU.lampe.x + 8, y1: BU.lampe.y + 7 },
    rect(BRETTER_BOX),
    rect(DINGE_BOX),
  ],
  arrivals: BU.arrivals,
  exits: [
    { id: 'rueckgang', rect: { x0: 0, y0: BU.door.y0 + 3, x1: 8, y1: BU.door.y1 - 3 }, approach: { x: 5, y: 111 }, to: 'rueckgang', arrival: 'fromBuehne' },
    { id: 'kammer', rect: { x0: BU.klappe.x0 + 3, y0: 0, x1: BU.klappe.x1 - 3, y1: 9 }, approach: { x: 28, y: 6 }, to: 'kammer', arrival: 'fromBuehne' },
  ],
  doors: [
    { exit: 'rueckgang', name: 'Zurück in den Rückgang', box: [-1, BU.door.y0, 0, 1, BU.door.y1, BU.door.h], hotspot: { x: 0, y: 111, z: 40 }, look: 'Hinter der Tür liegt der Rückgang.' },
    { exit: 'kammer', name: 'Klappe nach vorn', box: [BU.klappe.x0, -1, 0, BU.klappe.x1, 1, BU.klappe.h], hotspot: { x: 28, y: 0, z: 36 }, look: 'Eine Klappe, gerade groß genug für jemanden mit guter Haltung. Dahinter ist die Vorderseite.', label: 'Nach vorn gehen' },
  ],
  zones: [{ id: 'kreuz', rect: { x0: BU.ort.x - 7, y0: BU.ort.y - 7, x1: BU.ort.x + 7, y1: BU.ort.y + 7 }, active: (s) => kreuzDone(s) && s.flag('k4.kreuz') && !fotografiert(s), enter: premiere }],
  ambience: () => 'hallQuiet',
  status: (s) => (fotografiert(s) ? 'BÜHNE · LICHT AUS' : strahlt(s) ? 'BÜHNE · LICHT AN' : 'BÜHNE · IM AUFBAU'),
  cast: besetzung('buehne', ['r3mi', 'vtgm', 'gun', 'zottl', 'crow', 'pruefer'], { crow: (c) => wandAuf(c.state), gun: (c) => lampeAn(c.state), pruefer: (c) => woStand(c.state) }),
  wenden: 'kammer',
  onEnter: async (c) => {
    c.app.audio.music(alleDa(c.state) && !fotografiert(c.state) ? 'premiere' : 'rueckgang');
    const s = c.state;
    if (!s.flag('k4.buehne')) return buehneAnkunft(c);
    if (wandDone(s) && !s.flag('k4.wand')) return wandSteht(c);
    if (gebaut(s) && !alleDa(s)) return alle(c);
    if (plaetzeDone(s) && !geprobt(s)) return geprobtJetzt(c);
    if (kreuzDone(s) && !s.flag('k4.kreuz')) return werWar(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
buehne.guests = ['r3mi', 'vtgm', 'gun', 'h1', 'hatzz', 'zottl', 'crow', 'pruefer'];
