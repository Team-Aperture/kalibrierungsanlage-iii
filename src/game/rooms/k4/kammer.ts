/**
 * KAPITEL 4 · PLACE 5 – KAMMER 04. A page from the very first facility, large enough to walk
 * around in: headline, buttons, a text box, and a pointer nobody has moved since. Behind the
 * back wall is the stage. H1 and HATZZ are this evening's audience.
 */

import { BILD_BOX, daumenBox, KM_LIGHTING, KMK, KNOPF, LEISTE_BOX, kammerJobs, titelBox, ZEIGER_BOX } from '../../../art/rooms/k4/kammer';
import { H1, HZ, ME, N, RM, VOX, VT } from '../../../content/k1/lines';
import { KM } from '../../../content/rooms/k4.layout';
import { kammerAnkunft } from '../../k4/szenen';
import type { GameState } from '../../../state/gameState';
import type { PropDef } from '../types';
import { alleDa, besetzung, spiegelDone, box, dahinter, fotografiert, k1Room, look, rect, ringDone, wandDone } from './common';

/** While the lamp behind it is burning, the page has a picture. */
const strahlt = (s: GameState): boolean => spiegelDone(s) && !fotografiert(s);
const unten = (s: GameState): boolean => s.flag('k4.scroll');

const LINKS: PropDef[] = [
  {
    id: 'link.hinweis',
    box: { x0: 60, y0: 177, z0: 0, x1: 236, y1: 198, z1: 1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Hinweis anfordern',
      points: [{ x: 148, y: 170 }, { x: 84, y: 170 }],
      hotspot: { x: 148, y: 186, z: 2 },
      reach: 13,
      verbs: () => [
        {
          id: 'use',
          label: 'Darauftreten',
          primary: true,
          run: async (c) => {
            c.sfx('ui');
            await c.say(
              N('„Hinweis anfordern“, steht auf dem Boden, so lang wie ein Teppich. Du trittst vorsichtig auf das H.'),
              N('Es passiert nichts.'),
              ...(c.actor('vtgm') ? [VT('“That one only works from the outside.”', 'Der funktioniert nur von außen.', 'deadpan'), ME('„Von welcher Seite sind wir denn jetzt?“'), VT('“Not from that one.”', 'Nicht von der.', 'amused')] : [N('Wahrscheinlich funktioniert er nur von der anderen Seite. Von da, wo jemand davorsitzt.')]),
            );
          },
        },
        look(async (c) => c.say('Ein Link, unterstrichen, so lang wie ein Teppich. An einer Stelle ist die Farbe ganz blank. Da muss jemand ziemlich oft draufgedrückt haben.'), false),
      ],
    },
  },
  {
    id: 'link.anfang',
    box: { x0: 128, y0: 61, z0: 0, x1: 236, y1: 82, z1: 1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Zum Anfang',
      points: [{ x: 176, y: 90 }, { x: 152, y: 54 }],
      hotspot: { x: 176, y: 72, z: 2 },
      reach: 12,
      aside: true,
      verbs: () => [look(async (c) => c.say('Noch ein Link: „Zum Anfang“.', 'Unter dem Strich steht, so klein, dass man sich bücken muss: „Dauert etwas länger. Führt aber hin.“'))],
    },
  },
];

const KNOEPFE = (['senden', 'zurueck', 'route'] as const).map((k): PropDef => {
  const b = KNOPF[k].box;
  const mx = (b[0] + b[3]) / 2;
  return {
    id: `knopf.${k}`,
    box: box(b),
    texture: (s) => KMK.knopf(k, s.flag(`k4.druck.${k}`)),
    interact: {
      name: { senden: 'Strahl senden', zurueck: 'Zurücksetzen', route: 'Route' }[k],
      points: [{ x: mx, y: b[4] + 9 }, { x: mx, y: b[1] - 9 }],
      hotspot: { x: mx, y: (b[1] + b[4]) / 2, z: 12 },
      reach: 13,
      verbs: (ctx) => [
        {
          id: 'use',
          label: 'Drücken',
          primary: true,
          run: async (c) => {
            c.state.setFlag(`k4.druck.${k}`);
            c.refresh();
            c.sfx('click');
            await c.wait(c.settings.reducedMotion ? 80 : 260);
            c.state.setFlag(`k4.druck.${k}`, false);
            c.refresh();
            if (k === 'senden') {
              c.sfx('bell', { volume: 0.6 });
              await c.say(
                ...(fotografiert(c.state)
                  ? [N('Hinten klingelt es. Das Tuch wird hell und dann wieder dunkel. Die Anlage klingt zufrieden.')]
                  : [N('Hinter der Wand klingelt etwas. Dann fällt etwas um. Dann fällt noch etwas um.'), VOX('HINTER DER WAND', '„NOCH NICHT! Wir sind noch nicht FERTIG!“'), ...(c.actor('hatzz') ? [HZ('„Noch mal!“', 'froh'), H1('„HATZZ.“', 'skeptisch')] : [])]),
              );
            } else if (k === 'zurueck') {
              await c.say('Du drückst auf ZURÜCKSETZEN. Alles bleibt, wie es ist. Wahrscheinlich war schon alles, wie es war.');
            } else {
              c.sfx('rotate', { volume: 0.6 });
              await c.say('Du drückst. Jetzt steht da ROUTE: B. Du drückst noch einmal. C. Dann D. Dann E.', 'Nach E kommt wieder A. Es sieht genauso aus wie vorhin. Nur du weißt, dass es schon einmal herum ist.');
            }
          },
        },
        look(
          async (c) =>
            c.say(
              {
                senden: 'STRAHL SENDEN. Ein Knopf, so groß wie ein Bett. Er ist warm. Offenbar sitzt da öfter jemand drauf.',
                zurueck: 'ZURÜCKSETZEN. Der Knopf hat eine Delle in der Mitte. Von allen drei Knöpfen wurde der hier am meisten gedrückt.',
                route: 'ROUTE: A. Man kann damit durchzählen, von A bis E und dann wieder von vorn.',
              }[k],
            ),
          false,
        ),
        ...(k === 'senden' ? dahinter(ctx, 'knopf') : []),
      ],
    },
  };
});

const props: PropDef[] = [
  { id: 'titel', box: box(titelBox(KM.titel)), texture: (s) => KMK.titel(wandDone(s)), embedded: true },
  { id: 'bild', box: box(BILD_BOX), texture: (s) => (spiegelDone(s) ? KMK.bild(strahlt(s)) : null), embedded: true },
  {
    id: 'ueberschrift',
    box: { x0: KM.titel.x0, y0: -1, z0: KM.titel.z0, x1: KM.titel.x1, y1: 1, z1: KM.titel.z1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Überschrift',
      points: [{ x: 176, y: 20 }, { x: 112, y: 20 }],
      hotspot: { x: 176, y: 0, z: 100 },
      reach: 15,
      verbs: () => [
        look(async (c) =>
          c.say(
            ...(wandDone(c.state)
              ? ['KAMMER 04, STRAHLUMLEITUNG. Vierundzwanzig Bretter, und alle hängen richtig herum.', 'Was auf der Rückseite steht, sieht man von hier aus nicht. Man muss es wissen.']
              : ['Die Überschrift. Ein paar von den Brettern hängen am falschen Platz. Man kann es aber mit gutem Willen lesen. Mit sehr gutem Willen.']),
          ),
        ),
      ],
    },
  },
  {
    id: 'feld',
    box: { x0: KM.feld.x0 - 4, y0: -1, z0: KM.feld.z0 - 6, x1: KM.feld.x1 + 4, y1: 1, z1: KM.feld.z1 + 4 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Raster',
      points: [{ x: 122, y: 18 }, { x: 90, y: 18 }],
      hotspot: { x: 122, y: 0, z: 54 },
      reach: 15,
      verbs: () => [
        look(async (c) => {
          const s = c.state;
          if (strahlt(s)) return c.say('Das Raster leuchtet. Der Strahl wandert rot von Feld zu Feld, um vier Ecken, bis in den schwarzen Kasten. Genau wie damals im letzten Sektor.', 'Du weißt genau, dass es eine Taschenlampe mit einem Bonbonpapier davor ist. Es hilft überhaupt nichts. Du möchtest trotzdem auf „Strahl senden“ drücken.');
          if (spiegelDone(s)) return c.say('Das Raster von Kammer 04: sechs mal fünf Felder, zwei Wände, vier Spiegel und unten links der schwarze Kasten.', 'Die vier Striche sind frisch gemalt. Einer ist ein bisschen dicker als die anderen.');
          await c.say('Das Raster von Kammer 04: sechs mal fünf Felder, zwei Wände und unten links der schwarze Kasten. Darunter steht: „Strahlsystem bereit.“', 'Irgendetwas fehlt. Früher waren da kleine Striche in ein paar Feldern. Jetzt ist alles sehr sauber gestrichen.', 'Das Startfeld links ist dunkler als die anderen. Wenn man die Hand davorhält, zieht es ein bisschen.');
        }),
      ],
    },
  },
  {
    id: 'anleitung',
    box: { x0: 6, y0: -1, z0: 30, x1: 54, y1: 1, z1: 96 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Anleitung',
      points: [{ x: 30, y: 18 }],
      hotspot: { x: 30, y: 0, z: 62 },
      reach: 15,
      verbs: () => [look(async (c) => c.say('„Drehen Sie die Spiegel, senden Sie den Strahl und warten Sie, bis er antwortet.“', ME('„Das hab ich damals auch gelesen. Ich dachte, das ist nur so ein Spruch.“')))],
    },
  },
  {
    id: 'quelltext',
    box: { x0: -1, y0: 108, z0: 24, x1: 1, y1: 206, z1: 104 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Quelltext',
      points: [{ x: 18, y: 130 }, { x: 18, y: 160 }],
      hotspot: { x: 0, y: 140, z: 60 },
      reach: 15,
      verbs: () => [
        {
          id: 'use',
          label: 'Lesen',
          primary: true,
          run: async (c) =>
            void (await c.hold(
              c.app.openReader(
                'KAMMER 04 · QUELLTEXT',
                [
                  ' 1  <seite>',
                  ' 2    <h1>Kammer 04</h1>',
                  ' 3    <h2>Strahlumleitung</h2>',
                  '~ 4    <!-- Vorsicht, Stufe -->',
                  ' 5    <taste>Strahl senden</taste>',
                  ' 6    <loch>?</loch>',
                  '~ 7    <!-- da schaut jemand durch -->',
                  ' 8    <p>Bitte leise.</p>',
                  '~ 9    <!-- wenn alle da sind: Licht -->',
                  '10  </seite>',
                  '',
                  '~Wer bis hierher liest, liest auch weiter. Schön!',
                ],
              ),
            )),
        },
        look(async (c) => c.say('Die ganze linke Wand ist Quelltext. Wenn man sich dagegenlehnt, bleibt ein grünes Komma an der Schulter hängen.'), false),
      ],
    },
  },
  ...KNOEPFE,
  ...LINKS,
  { id: 'leiste', box: box(LEISTE_BOX), texture: () => KMK.leiste },
  ...([false, true] as const).map(
    (u): PropDef => ({
      id: u ? 'daumen.unten' : 'daumen.oben',
      box: box(daumenBox(u)),
      texture: (s) => (unten(s) === u ? KMK.daumen(u) : null),
      interact: {
        name: 'Bildlaufleiste',
        points: [{ x: 250, y: (daumenBox(u)[1] + daumenBox(u)[4]) / 2 }],
        hotspot: { x: 265, y: (daumenBox(u)[1] + daumenBox(u)[4]) / 2, z: 16 },
        reach: 14,
        enabled: (s) => unten(s) === u,
        verbs: () => [
          {
            id: 'use',
            label: u ? 'Nach oben schieben' : 'Nach unten schieben',
            primary: true,
            run: async (c) => {
              c.sfx('rail');
              c.setFlag('k4.scroll', !u);
              if (!c.settings.reducedMotion) c.scene.cameras.main.shake(260, 0.003);
              await c.say(
                ...(c.actor('h1') && !c.state.flag('k4.gescrollt')
                  ? [N('Du schiebst. Einen Moment lang hast du das Gefühl, der ganze Raum fährt ein Stück nach oben.'), H1('„Da steht extra: ‚Bitte nicht scrollen!‘“', 'skeptisch'), HZ('„Mir ist jetzt ein bisschen SCHLECHT! Noch mal!“', 'froh')]
                  : [u ? 'Du schiebst die Leiste wieder nach oben. Der Raum fühlt sich sofort aufgeräumter an.' : 'Du schiebst die Leiste nach unten. Weiter unten kommt nichts mehr. Das ist beruhigend.']),
              );
              c.setFlag('k4.gescrollt');
            },
          },
          look(async (c) => c.say('Eine Bildlaufleiste. Darauf klebt ein Zettel: „Bitte nicht scrollen!“ Und darunter: „Außer man will.“'), false),
        ],
      },
    }),
  ),
  {
    id: 'zeiger',
    box: box(ZEIGER_BOX),
    texture: () => KMK.zeiger(0),
    interact: {
      name: 'Mauszeiger',
      points: [{ x: 214, y: 98 }, { x: 230, y: 84 }],
      hotspot: { x: 214, y: 84, z: 52 },
      reach: 13,
      verbs: (c) => [
        look(async (x) =>
          x.say(
            'Ein Mauszeiger, so groß wie du. Er hängt an dünnen Fäden von der Decke und schaukelt ein bisschen.',
            ringDone(x.state) ? 'Du könntest schwören, dass er vorhin ein kleines Stück weiter links war.' : 'So steht er schon seit damals. Seit die letzte Person, die hier war, ihre Maus losgelassen hat.',
          ),
        ),
        ...dahinter(c, 'zeiger'),
      ],
    },
  },
  {
    id: 'kasten',
    box: { x0: 0, y0: KM.W, z0: -40, x1: KM.L, y1: KM.W + 6, z1: 0 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Textfeld',
      points: [{ x: 96, y: KM.W - 10 }, { x: 190, y: KM.W - 10 }],
      hotspot: { x: 96, y: KM.W, z: -12 },
      reach: 15,
      verbs: () => [
        look(async (c) =>
          c.say(
            '„Strahlsystem bereit. Bitte sehen Sie nicht direkt in den Teststrahl. Er sieht zurück.“',
            ...(c.actor('r3mi') ? [RM('„Das bin ICH! Der Strahl bin ICH!“', 'happy')] : ['Der Satz steht da, als wäre er schon immer so gewesen.']),
          ),
        ),
      ],
    },
  },
];

export const kammer = k1Room({
  id: 'kammer',
  title: 'Kammer 04',
  L: KM.L,
  W: KM.W,
  bg: KMK.bg,
  lighting: KM_LIGHTING,
  lightingKey: (s) => (strahlt(s) ? 'premiere' : 'an'),
  jobs: kammerJobs,
  props,
  solids: (s) => [...(['senden', 'zurueck', 'route'] as const).map((k) => rect(KNOPF[k].box)), rect(LEISTE_BOX), rect(daumenBox(unten(s)))],
  arrivals: KM.arrivals,
  exits: [
    { id: 'buehne', rect: { x0: KM.klappe.x0 + 3, y0: 0, x1: KM.klappe.x1 - 3, y1: 9 }, approach: { x: 248, y: 6 }, to: 'buehne', arrival: 'fromKammer' },
    { id: 'foyer', rect: { x0: 0, y0: KM.foyer.y0 + 3, x1: 8, y1: KM.foyer.y1 - 3 }, approach: { x: 5, y: 80 }, to: 'foyer', arrival: 'fromKammer', active: alleDa },
  ],
  doors: [
    { exit: 'buehne', name: 'Klappe nach hinten', box: [KM.klappe.x0, -1, 0, KM.klappe.x1, 1, KM.klappe.h], hotspot: { x: 248, y: 0, z: 36 }, look: 'Eine Klappe in der Wand. Dahinter sieht man Latten und braunes Papier. Früher ist sie niemandem aufgefallen, weil alle nur auf den Strahl geguckt haben.', label: 'Hinter die Wand gehen' },
    { exit: 'foyer', name: 'Ausgang zum Foyer', box: [-1, KM.foyer.y0, 0, 1, KM.foyer.y1, KM.foyer.h], hotspot: { x: 0, y: 80, z: 40 }, look: 'Hinter dem Türrahmen sieht man das Foyer.', closed: () => 'Von der anderen Seite hängt der Vorhang davor. Mit neun Sicherheitsnadeln.' },
  ],
  ambience: () => 'none',
  frameDown: 30,
  status: (s) => (ringDone(s) ? 'KAMMER 04 · BEREIT' : strahlt(s) ? 'KAMMER 04 · PROBE' : 'KAMMER 04 · IM AUFBAU'),
  cast: besetzung('kammer', ['vtgm', 'h1', 'hatzz', 'pruefer']),
  wenden: 'buehne',
  setup: (c) => ({
    // The pointer sways a little on its threads.
    update: (time) => {
      if (!c.settings.reducedMotion) c.scene.setPropBase('zeiger', KMK.zeiger(Math.sin(time / 900) > 0.2 ? 2 : 0));
    },
  }),
  onEnter: async (c) => {
    c.app.audio.music('premiere');
    if (!c.state.flag('k4.kammer') && !alleDa(c.state)) return kammerAnkunft(c);
  },
});
