/**
 * KAPITEL 3 · PLACE 1 – FLÜGEL C. A corridor under dust sheets, closed "for the time
 * being" for years. Somebody has watered the plant. At the end there is a door with a sign
 * that asks to be knocked on, and nobody ever has.
 */

import { FC } from '../../../content/rooms/k3.layout';
import { CR, H1, HZ, ME, N } from '../../../content/k1/lines';
import { DOOR_BOX, FCK, FCRATES_BOX, FC_LIGHTING, FEGG_BOX, fluegelJobs, FTAPE_BOX, MACHINE_BOX, PLANT_BOX, SOFA_BOX } from '../../../art/rooms/k3/fluegelc';
import type { GameState } from '../../../state/gameState';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { abend, box, eggProp, fly, front, inside, k3Room, look, rect, right, staged, vorbei, withEgg } from './common';

const AT_DOOR = { x: 26, y: 48 };

async function intro(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  c.app.ui.chapterTitle('KAPITEL 3', 'NOCH EINE RUNDE');
  await staged(c, async () => {
    await c.wait(rm ? 600 : 2200);
    await Promise.all([c.walkTo(236, 58), fly(c, 'h1', 250, 40, { face: 'sw' }), fly(c, 'hatzz', 224, 34, { face: 'sw' })]);
    c.face('W');
    await c.say(
      N('Hinter der Außentür riecht es nach altem Teppich und nach Staub, der schon lange keinen Besuch mehr hatte. Über allem liegen weiße Tücher.'),
      H1('„Ein Riegelschloss mit vier Zuhaltungen. Und es hat beim ersten Mal ‚klack‘ gemacht. Von mir aus könnten wir jetzt wieder nach Hause gehen. Mein Tag ist schon vollkommen.“', 'froh'),
      HZ('„Darf ich auch mal? Ich schließ wieder zu, und dann schließ ich noch mal auf!“', 'froh'),
      H1('„Auf dem Rückweg, HATZZ.“'),
      ME('„Und hier war wirklich seit Jahren niemand mehr?“'),
      H1('„Niemand. Siehst du die Tücher? So deckt man Sachen zu, die man nicht mehr braucht. Hier ist alles geschlossen, abgeschlossen und abgeschrieben.“'),
      HZ('„Die Pflanze ist nass.“'),
      H1('„Welche Pflanze?“', 'erstaunt'),
    );
    await fly(c, 'hatzz', 138, 28, { face: 'sw', speed: 110 });
    void c.panTo({ x: 126, y: 14, z: 12 }, rm ? 200 : 900);
    void c.act('hatzz', 'wave');
    await c.say(
      HZ('„Die da! Die ist GEGOSSEN!“', 'froh'),
      N('Mitten zwischen den Tüchern steht eine einzige Topfpflanze. Sie ist grün, sie glänzt, und in ihrem Untersetzer steht frisches Wasser.'),
      H1('„… Dann nehme ich ‚niemand‘ hiermit zurück.“', 'erstaunt'),
    );
    void c.panTo({ x: 10, y: 48, z: 26 }, rm ? 200 : 1500);
    await c.say(
      N('Am Ende vom Flur ist noch eine Tür. Darunter leuchtet es grün hervor, und jemand hat ein Schild daran gehängt: BITTE KLOPFEN.'),
      HZ('„Noch eine Tür! Und auf der steht was DRAUF!“', 'froh'),
      H1('„Das hatten wir ja sowieso vor. Erst klopfen, dann fragen. Jetzt haben wir es sogar schriftlich.“', 'froh'),
    );
    c.setFlag('k3.intro');
    await c.followPlayer(rm ? 200 : 900);
  });
}

// ---------------------------------------------------------------- the door

/** Knocks as often as the list says; the pauses are in milliseconds. */
async function knocks(c: ScriptCtx, gaps: number[], volume = 0.9, rate = 1): Promise<void> {
  for (const g of gaps) {
    c.sfx('knock', { volume, rate });
    await c.wait(c.settings.reducedMotion ? Math.min(g, 220) : g);
  }
}

async function knock(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 14, y: 48, z: 24 }, rm ? 200 : 800);
    await Promise.all([c.walkTo(AT_DOOR.x, AT_DOOR.y), fly(c, 'h1', 48, 30, { face: 'sw' }), fly(c, 'hatzz', 46, 70, { face: 'nw' })]);
    c.face('W');
    if (!c.state.flag('k3.geklopft')) await c.say(HZ('„Klopfen! Klopfen klopfen klopfen! Wie klopft man denn am besten?“', 'froh'), H1('„So, dass sich drinnen niemand erschrickt.“'));
    const pick = await c.choose(
      [
        { id: 'drei', label: 'Dreimal, ganz höflich' },
        { id: 'muster', label: 'Das Muster aus dem Küchenradio' },
        { id: 'hatzz', label: 'HATZZ klopfen lassen' },
      ],
      'Wie klopfst du?',
    );
    c.setFlag('k3.geklopft');
    if (pick === 'hatzz') {
      await fly(c, 'hatzz', 20, 60, { face: 'nw', speed: 120 });
      await c.say(HZ('„ICH?! Ich darf KLOPFEN?!“', 'erstaunt'));
      await knocks(c, Array.from({ length: 17 }, () => 90), 0.7, 1.25);
      await c.wait(rm ? 300 : 1100);
      await knocks(c, [500], 0.8, 0.8);
      await c.say(
        N('Es bleibt eine Weile still. Dann klopft von drinnen jemand zurück. Einmal. Sehr trocken.'),
        HZ('„Das war ein NEIN!“', 'traurig'),
        H1('„Das war ein ‚Danke, ich habe es gehört‘.“'),
      );
    } else if (pick === 'muster') {
      c.setFlag('k3.klopf.muster');
      await knocks(c, [330, 900, 300, 300, 900, 700]);
      await c.wait(rm ? 300 : 1000);
      await knocks(c, [330, 900, 300, 300, 900, 700], 0.7, 0.8);
      await c.say(
        N('Zweimal, Pause, dreimal, Pause, einmal. Drinnen fällt etwas um. Und dann klopft jemand zurück: zweimal, Pause, dreimal, Pause, einmal.'),
        ME('„Da drin kennt das jemand.“'),
        H1('„Oder da drin kann jemand sehr gut zuhören.“', 'skeptisch'),
      );
    } else {
      await knocks(c, [420, 420, 420]);
      await c.wait(rm ? 300 : 1000);
      await knocks(c, [420, 420, 420, 420], 0.7, 0.8);
      await c.say(
        N('Du klopfst dreimal. Es bleibt eine Weile still. Dann klopft von drinnen jemand zurück. Viermal.'),
        HZ('„Einmal MEHR! Wir haben gewonnen! Oder verloren! Was haben wir gemacht?“', 'froh'),
        H1('„Wir haben uns unterhalten, HATZZ.“', 'froh'),
      );
    }
    await c.say(
      CR('„Einen Moment, bitte. Ich speichere nur noch.“'),
      N('Die Stimme ist ruhig und ein bisschen kratzig. Hinter der Tür raschelt es, jemand rührt in einer Tasse, und dann macht es sehr deutlich „pling“.'),
      H1('„Wir könnten Ihnen auch aufschließen! Ich sage nur, dass wir es könnten!“'),
      CR('„Das ist sehr freundlich. Aber es ist nicht abgeschlossen. Das war es noch nie.“'),
      N('H1 macht den Mund auf und wieder zu.'),
      H1('„Noch nie?“', 'erstaunt'),
      CR('„Nein. Es hat nur noch nie jemand geklopft.“'),
    );
    c.sfx('door', { volume: 0.8 });
    c.setFlag('k3.tuer');
    await c.wait(rm ? 200 : 900);
    await c.say(
      N('Die Tür geht auf. Von innen. Einfach so.'),
      HZ('„Habt ihr das GESEHEN? Sie ist von ALLEIN …“', 'erstaunt'),
      H1('„Nicht von allein. Jemand hat uns aufgemacht.“'),
      H1('„Zwei Türen an einem Vormittag. Die eine haben wir aufgeschlossen, und die andere hat uns jemand aufgemacht. Ich weiß gar nicht, welche ich schöner fand.“', 'froh'),
    );
    await c.followPlayer(rm ? 200 : 600);
  });
}

// ---------------------------------------------------------------- props

const props: PropDef[] = [
  {
    id: 'tuer',
    box: box(DOOR_BOX),
    texture: (s) => (inside(s) ? null : FCK.door),
    interact: {
      name: 'Tür zum Archiv',
      points: [AT_DOOR, { x: 24, y: 58 }],
      hotspot: { x: 0, y: 48, z: 42 },
      reach: 16,
      enabled: (s) => !inside(s),
      verbs: () => [
        { id: 'use', label: 'Klopfen', primary: true, run: knock },
        look(async (c) => c.say('Eine rote Tür. Das Schild daran ist sauber gemalt und hängt schon so lange da, dass die Farbe dahinter dunkler ist als der Rest: BITTE KLOPFEN.', 'An der Stelle, an der man klopfen würde, ist der Lack wie neu.'), false),
      ],
    },
  },
  {
    id: 'sofa',
    box: box(SOFA_BOX),
    texture: () => FCK.sofa,
    interact: {
      name: 'Zugedecktes Sofa',
      points: front(SOFA_BOX),
      hotspot: { x: 80, y: 12, z: 26 },
      verbs: () => [
        look(async (c) => {
          await c.say(N('Ein Sofa unter einem weißen Tuch. Ganz links hat das Tuch eine Kuhle, und in der Kuhle liegt ein kleines Kissen.'), H1('„Da sitzt regelmäßig jemand.“', 'erstaunt'), HZ('„Und guckt aus dem FENSTER! Von da sieht man bis zum großen Schild!“', 'froh'));
        }),
      ],
    },
  },
  {
    id: 'automat',
    box: box(MACHINE_BOX),
    texture: () => FCK.machine,
    interact: {
      name: 'Zugedeckter Automat',
      points: front(MACHINE_BOX),
      hotspot: { x: 190, y: 12, z: 56 },
      verbs: () => [
        look(async (c) => {
          await c.say(
            N('Unter dem Tuch steht ganz eindeutig ein Getränkeautomat. Durch den Schlitz sieht man noch die Auswahl: Kaffee, Kaffee schwarz und „Überraschung“.'),
            HZ('„ÜBERRASCHUNG! Drück Überraschung!“', 'froh'),
            N('Du drückst. Es rumpelt, und unten fällt ein Zettel heraus. Darauf steht: „Leer.“'),
            H1('„Das kam jetzt nicht ganz überraschend.“'),
          );
        }),
      ],
    },
  },
  {
    id: 'kisten',
    box: box(FCRATES_BOX),
    texture: () => FCK.crates,
    interact: {
      name: 'Kisten',
      points: [...front(FCRATES_BOX), ...right(FCRATES_BOX)],
      hotspot: { x: 28, y: 11, z: 24 },
      verbs: () => [
        look(async (c) => {
          await c.say(
            N('Drei Kisten mit Rohrpost-Aufklebern. Auf der ersten steht: KABEL. Auf der zweiten: KABEL, DIE ZU NICHTS PASSEN. Auf der dritten: KABEL, DIE ZU NICHTS PASSEN, ABER WER WEISS.'),
            H1('„Das ist entweder Unordnung oder die höchste Form von Ordnung.“', 'skeptisch'),
          );
        }),
      ],
    },
  },
  {
    id: 'pflanze',
    box: box(PLANT_BOX),
    texture: () => FCK.plant,
    interact: {
      name: 'Topfpflanze',
      points: front(PLANT_BOX, 10),
      hotspot: { x: 126, y: 12, z: 34 },
      // Pot and leaves.
      pick: { x0: 118, y0: 4, z0: 0, x1: 134, y1: 20, z1: 40 },
      verbs: () => [
        withEgg('flur', look(async (c) => {
          await c.say(
            N('Eine Topfpflanze in bester Verfassung. Im Topf steckt ein Holzstäbchen mit einem Namen: „Extraleben“.'),
            ...(c.state.flag('k3.da') ? [ME('„Die gehört bestimmt N3-CR0W.“'), HZ('„Er hat eine Pflanze, die EXTRALEBEN heißt! Und er GIESST sie!“', 'froh'), N('Hinten am Topf klebt noch ein Zettel in einer ganz anderen Schrift: „Ein Ableger von der Gerhilde. Gießen! Und reden! Sonst schmollt s’. F-RØ5CHI“.'), H1('„Dann redet er also doch mit jemandem.“', 'froh')] : [HZ('„Hallo, Extraleben!“', 'froh'), H1('„Wer einer Pflanze einen Namen gibt, der wohnt auch hier.“')]),
          );
        })),
      ],
    },
  },
  eggProp('flur', FEGG_BOX, FCK.egg, [{ x: 134, y: 30 }, { x: 118, y: 30 }], { x: FC.egg.x, y: FC.egg.y, z: 24 }),
  {
    id: 'band',
    box: box(FTAPE_BOX),
    texture: () => FCK.tape,
    interact: {
      name: 'Absperrband',
      points: [
        { x: 268, y: 30 },
        { x: 244, y: 30 },
        { x: 268, y: 66 },
        { x: 244, y: 66 },
      ],
      hotspot: { x: 256, y: 12, z: 26 },
      reach: 14,
      verbs: () => [
        look(async (c) => {
          await c.say(N('Ein altes Absperrband. In der Mitte ist es irgendwann gerissen, und niemand hat es wieder zusammengeknotet.'), H1('„Genau genommen sperrt es nichts mehr ab. Es weist nur noch darauf hin, dass es mal etwas abgesperrt hat.“'));
        }),
      ],
    },
  },
  {
    id: 'aushang',
    box: { x0: 110, y0: 0, z0: 34, x1: 124, y1: 1, z1: 62 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Aushang',
      points: [{ x: 114, y: 30 }, { x: 104, y: 34 }],
      hotspot: { x: 116, y: 0, z: 66 },
      reach: 14,
      verbs: () => [
        look(async (c) => {
          await c.say(
            N('Zwei Zettel. Auf dem ersten steht: „Flügel C ist vorübergehend geschlossen. Wir bitten um etwas Geduld.“'),
            N('Darunter hat jemand mit ruhiger Hand geschrieben: „Wie viel Geduld?“ Und unter das hat jemand anders geschrieben: „Etwas.“'),
            N('Der zweite Zettel ist viel neuer. Darauf steht nur: „Ich habe noch welche.“'),
          );
        }),
      ],
    },
  },
];

const solids = (s: GameState) => [
  rect(SOFA_BOX),
  rect(MACHINE_BOX),
  rect(FCRATES_BOX),
  rect(PLANT_BOX),
  { x0: FC.tape.x - 3, y0: FC.tape.y0 - 4, x1: FC.tape.x + 3, y1: FC.tape.y0 + 5 },
  { x0: FC.tape.x - 3, y0: FC.tape.y1 - 5, x1: FC.tape.x + 3, y1: FC.tape.y1 + 4 },
  ...(inside(s) ? [] : [{ x0: 0, y0: FC.door.y0, x1: 3, y1: FC.door.y1 }]),
];

export const fluegelc = k3Room({
  id: 'fluegelc',
  title: 'Flügel C',
  L: FC.L,
  W: FC.W,
  bg: FCK.bg,
  bgs: { abend: FCK.bgNight },
  lighting: FC_LIGHTING,
  // When it is evening in the hall, it is evening out here as well.
  lightingKey: (s) => (abend(s) ? 'abend' : inside(s) ? 'offen' : 'zu'),
  jobs: fluegelJobs,
  props,
  solids,
  arrivals: FC.arrivals,
  exits: [{ id: 'archiv', rect: { x0: 0, y0: 38, x1: 9, y1: 58 }, approach: { x: 5, y: 48 }, to: 'archiv', arrival: 'fromFluegel', active: inside }],
  doors: [
    {
      exit: 'archiv',
      name: 'Tür zum Archiv',
      box: [-1, FC.door.y0, 0, 1, FC.door.y1, FC.door.h],
      hotspot: { x: 0, y: 48, z: 46 },
      look: 'Die Tür steht offen. Das Schild BITTE KLOPFEN hängt noch daran.',
      label: 'Ins Archiv',
      enabled: inside,
    },
  ],
  ambience: () => 'hum',
  status: (s) => `FLÜGEL C · ${vorbei(s) ? 'OFFEN' : inside(s) ? 'VORÜBERGEHEND OFFEN' : 'VORÜBERGEHEND GESCHLOSSEN'}`,
  onEnter: async (c) => {
    if (!c.state.flag('k3.intro')) await intro(c);
  },
});
