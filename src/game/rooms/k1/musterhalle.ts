/**
 * KAPITEL 1 · PLACE 2 – MUSTERHALLE. The central test floor seen from the staff
 * entrance: the empty booth behind thick glass, its single round window, the
 * visitor’s hint button, both wings and – at the very end – the same floor from
 * the other side.
 */

import { MH } from '../../../content/rooms/k1.layout';
import { L, ME, N, R, RM, VT, ZO } from '../../../content/k1/lines';
import {
  BENCH_BOX,
  BOOTH_BOX,
  BUTTON_BOX,
  CRATES_BOX,
  CUBE_SPOTS,
  FLAG_BOX,
  GATE,
  HALL_CUBES,
  jobs,
  LIGHTING,
  MHK,
  RADIATOR_BOX,
  SHUTTER_BOX,
  SHUTTER_FRAMES,
} from '../../../art/rooms/k1/musterhalle';
import type { GameState } from '../../../state/gameState';
import type { Reply } from '../../../state/types';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef, Verb } from '../types';
import { benchDone, bothWings, box, eastDone, gunAt, hintSent, k1, k1Room, liveDone, look, met, offered, rect, reiheDone, say, top, westDone } from './common';

const anim = { shutter: null as number | null, button: false, flag: false, light: null as string | null };

const shutterFrame = (s: GameState) => anim.shutter ?? (westDone(s) ? SHUTTER_FRAMES : 0);
const boothState = (s: GameState) => (reiheDone(s) ? 'birds' : eastDone(s) ? 'desk' : 'empty');
const flagNote = (s: GameState) => liveDone(s) && (s.flag('k1.button') || s.flag('k1.button.gun'));
/** Where the bell answers from: the charging contacts in the east bay, or behind the glass. */
const bellFrom = (s: GameState) => (eastDone(s) ? 'glass' : 'east');

const R3MI_SPOT = { x: 236, y: 46 };
const VTGM_SPOT = { x: 290, y: 48 };

const exits: ExitDef[] = [
  { id: 'vor', rect: { x0: 0, y0: MH.doors.vor.y0 + 3, x1: 8, y1: MH.doors.vor.y1 - 3 }, approach: { x: 5.5, y: 219 }, to: 'vorraum', arrival: 'fromHall' },
  { id: 'mag', rect: { x0: 0, y0: MH.doors.mag.y0 + 3, x1: 8, y1: MH.doors.mag.y1 - 3 }, approach: { x: 5.5, y: 123 }, to: 'magazin', arrival: 'fromHall' },
  { id: 'latch', rect: { x0: 0, y0: MH.doors.latch.y0 + 2, x1: 8, y1: MH.doors.latch.y1 - 2 }, approach: { x: 5.5, y: 39 }, to: 'ruecksteg', arrival: 'fromHall', active: (s) => s.flag('k1.latch') },
  { id: 'lack', rect: { x0: MH.doors.lack.x0 + 2, y0: 0, x1: MH.doors.lack.x1 - 2, y1: 8 }, approach: { x: 36, y: 5.5 }, to: 'lacknische', arrival: 'fromHall' },
  { id: 'post', rect: { x0: MH.doors.post.x0 + 2, y0: 0, x1: MH.doors.post.x1 - 2, y1: 8 }, approach: { x: 319, y: 5.5 }, to: 'hauspost', arrival: 'fromHall' },
  { id: 'rangier', rect: { x0: MH.L - 8, y0: MH.gate.y0 + 4, x1: MH.L, y1: MH.gate.y1 - 4 }, approach: { x: MH.L - 5.5, y: 144 }, to: 'rangierboden', arrival: 'fromHall' },
];

// ---------------------------------------------------------------------------
// The visitor button
// ---------------------------------------------------------------------------

async function pressButton(c: ScriptCtx): Promise<void> {
  const s = c.state;
  anim.button = true;
  c.refresh();
  c.sfx('click');
  await c.wait(260);
  const from = bellFrom(s);
  c.sfx('bell', { volume: from === 'east' ? 0.18 : 0.32, rate: 1 });
  anim.flag = true;
  c.refresh();
  await c.wait(700);
  anim.button = false;
  c.refresh();
  const first = !s.flag('k1.button');
  c.setFlag('k1.button');
  if (first) {
    await c.say(
      N(from === 'east' ? 'Ganz leise, von weit her aus dem Osten: ein kleines, mechanisches Ding.' : 'Ein Ding. Diesmal nicht von weit her, sondern von hinter der Scheibe.'),
      N('Hinter dem runden Fenster hebt sich eine Messingfahne.'),
    );
  } else {
    await c.say(N(from === 'east' ? 'Ding. Von Osten. Die Messingfahne hebt sich.' : 'Ding. Hinter der Scheibe. Die Messingfahne hebt sich.'));
  }
  await c.wait(300);
  c.sfx('tink', { volume: 0.4 });
  anim.flag = false;
  c.refresh();
  if (first) await c.say(N('Eine kleine Feder klappt die Fahne wieder herunter. Die Kabine bleibt leer.'));
}

function buttonLook(s: GameState): string {
  const base = 'Der Besucherknopf. Auf dem Schild steht HILFE. Die rote Kappe hat eine Delle, ziemlich genau so groß wie ein Daumen.';
  const label = benchDone(s) ? ' Hinten am Gehäuse klebt ein Papieretikett: BITTE NICHT SO FEST. Die Delle geht mitten durch das BITTE.' : '';
  // „… Hiii.“ at the reunion: R-3MI leaves the rehearsed note at the button when the shift ends.
  const note = s.flag('k1.shift') && k1(s).reply === 'hiii' ? ' Auf der Kappe liegt ein Zettel, zweimal gefaltet. Innen steht nur: HIII.' : '';
  return base + label + note;
}

// ---------------------------------------------------------------------------
// The reunion
// ---------------------------------------------------------------------------

async function reunion(c: ScriptCtx): Promise<void> {
  const s = c.state;
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    await c.wait(400);
    await c.say(N('Eine Halle, so hoch, dass oben das Tageslicht dünn wird. Hinter dicker Scheibe eine leere Kabine mit einem einzigen runden Fenster.'));
    c.move('vtgm', 52, 232, 'nw');
    await c.move('r3mi', 46, 214, 'nw');
    c.look('r3mi');
    c.look('vtgm');
    await c.act('r3mi', 'note', true);
    await c.say(N('R-3MI hält einen Zettel. Darauf steht nur: HIII. Er faltet ihn einmal. Dann noch einmal.'));
    await c.say(RM('„Hiii.“', 'nervous'), VT('“He had a whole speech.”', 'Er hatte eine ganze Rede vorbereitet.', 'deadpan'), RM('„Ich bin noch bei der Überschrift.“', 'nervous'));
    const reply = (await c.choose([
      { id: 'hiii', label: '„… Hiii.“' },
      { id: 'tuer', label: '„Bleibt die Tür offen?“' },
      { id: 'verschwiegen', label: '„Was habt ihr mir damals verschwiegen?“' },
    ])) as Reply;
    k1(s).reply = reply;
    c.persist();
    if (reply === 'hiii') {
      await c.act('r3mi', 'wave');
      await c.say(RM('„Hiii!“', 'happy'), VT('“So that was the whole speech.”', 'Das war dann wohl die ganze Rede.', 'amused'), RM('„Die Überschrift war das Beste daran.“', 'happy'));
    } else if (reply === 'tuer') {
      await c.say(RM('„Oh. Ja. Natürlich. Moment.“'));
      await c.move('r3mi', 12, 219);
      c.actor('r3mi')?.setVisible(false);
      await c.wait(rm ? 200 : 900);
      c.sfx('thud', { volume: 0.5 });
      await c.wait(rm ? 100 : 500);
      c.actor('r3mi')?.setVisible(true);
      await c.move('r3mi', 40, 204, 'se');
      c.look('r3mi');
      await c.say(N('R-3MI kommt zurück und tritt zur Seite, damit der Weg zur Tür frei bleibt.'), RM('„Ein Keil. Die bleibt offen.“'), VT('“In every version of this conversation.”', 'In jeder Version dieses Gesprächs.', 'soft'));
    } else {
      await c.say(RM('„Direkt zur Sache.“', 'nervous'), VT('“Fair question.”', 'Berechtigte Frage.'));
    }
    await c.say(
      RM('„Wir haben dir damals ziemlich genau erklärt, was du für uns reparierst.“'),
      RM('„Wer danach hier das Sagen hat, haben wir weggelassen.“', 'nervous'),
      VT('“We got the keys. You should have known that before you helped us.”', 'Wir haben die Schlüssel bekommen. Das hättest du wissen müssen, bevor du uns geholfen hast.'),
    );
    await c.wait(rm ? 400 : 1500);
    await c.say(N('Eine Weile sagt niemand etwas. Irgendwo hinten zählt der große Lüfter die Sekunden.'));
    await c.say(RM('„Wir hätten da eine Bitte. Wegen der nächsten Testkammer.“'), ME('„Ich soll da durch?“'), VT('“We are.”', 'Wir gehen da durch.'), RM('„Wenn du uns eine baust.“', 'soft'));
    c.setFlag('k1.reunion');
    // The workshop crew comes in from the entrance.
    c.addActor({ id: 'gun', kind: 'gun', x: 12, y: 222, facing: 'se' });
    c.addActor({ id: 'zottl', kind: 'zottl', x: 12, y: 212, facing: 'se', solid: false });
    c.move('zottl', 30, 196, 'se');
    await c.move('gun', 34, 236, 'ne');
    await c.say(
      L('„Werkstatt ist offen!“'),
      R('„Halb offen.“'),
      ZO('„Das Kabinenfenster ist zu. Und das Pult steht unten im Osten.“'),
      L('„Im Westen, gleich da drüben: das Schrägmagazin. Da lagert der Rollladen fürs Fenster.“'),
      R('„Im Osten, durchs große Tor: der Rangierboden. Da steht das Pult. Es ist sehr lang.“'),
      ZO('„Und sehr empfindlich.“'),
      RM('„Wir warten auf der Besucherseite. Wir fassen nichts an.“'),
      VT('“He will touch the button.”', 'Er wird den Knopf anfassen.', 'deadpan'),
      RM('„Nur einmal.“'),
    );
    c.setFlag('k1.offer');
    c.persist();
    c.move('r3mi', R3MI_SPOT.x, R3MI_SPOT.y, 'sw');
    c.move('vtgm', VTGM_SPOT.x, VTGM_SPOT.y, 'sw');
    c.move('gun', 6, 123).then(() => c.removeActor('gun'));
    await c.move('zottl', 6, 128);
    c.removeActor('zottl');
    c.app.ui.setStatus(musterhalle.status(s));
  });
}

// ---------------------------------------------------------------------------
// Hosts' conversations
// ---------------------------------------------------------------------------

async function talkHosts(c: ScriptCtx, who: 'r3mi' | 'vtgm'): Promise<void> {
  const s = c.state;
  const kk = k1(s);
  c.look(who);
  if (s.flag('k1.shift')) {
    await c.say(
      RM('„Morgen ist die nächste Kammer dran. Heute sitzen wir nur.“', 'soft'),
      VT('“Sitting is underrated.”', 'Sitzen wird unterschätzt.', 'amused'),
      RM('„Rück mal.“', 'happy'),
    );
    return;
  }
  if (liveDone(s)) {
    await c.say(RM('„Ich hab ihn mir geliehen. Den Pinguin. Nur bis morgen.“', 'soft'), VT('“He has a name for it already.”', 'Er hat schon einen Namen für ihn.', 'amused'), RM('„Noch nicht laut.“'));
    return;
  }
  if (hintSent(s)) {
    await c.say(RM('„Wir sind bereit. Glaube ich.“'), VT('“Send the test. We’ll do the rest.”', 'Schick den Test los. Den Rest machen wir.'));
    return;
  }
  if (reiheDone(s)) {
    await c.say(
      RM('„Wir drehen uns um. Ehrenwort.“'),
      VT('“I folded the monitor. Don’t make me unfold it.”', 'Ich habe den Monitor zugeklappt. Lass mich ihn nicht wieder aufklappen.', 'deadpan'),
    );
    return;
  }
  if (bothWings(s)) {
    await c.say(VT('“They’re calling you. Hauspost, back wall, the door on the right.”', 'Sie rufen nach dir. Hauspost, hintere Wand, die rechte Tür.'), RM('„Da kommen die Kleinen her. Die mit den Schlüsseln zum Aufziehen.“', 'happy'));
    return;
  }
  if (westDone(s) && !eastDone(s)) {
    await c.say(RM('„Das Licht! Es ist warm. Wusstest du, dass Licht warm sein kann?“', 'happy'), VT('“It’s afternoon somewhere.”', 'Irgendwo ist Nachmittag.'), RM('„Jetzt fehlt da oben nur noch was zum Hinsetzen.“'));
    return;
  }
  if (eastDone(s) && !westDone(s)) {
    await c.say(RM('„Da oben steht jetzt ein Pult! Man sieht es nur ganz schlecht. Hinter den Lamellen.“'), VT('“You can hear it, though. Press the button. Once.”', 'Hören kann man es aber. Drück den Knopf. Einmal.', 'amused'));
    return;
  }
  const choice = await c.choose([
    { id: 'more', label: '„Erzählt mir mehr.“' },
    { id: 'where', label: '„Wo soll ich anfangen?“' },
    { id: 'bye', label: '„Später.“' },
  ]);
  if (choice === 'more') {
    await c.say(
      RM('„Nach dem Signal haben wir die Schlüssel bekommen. Für alles hier.“'),
      VT('“Nobody tells you how heavy keys are.”', 'Niemand sagt einem, wie schwer Schlüssel sind.'),
      RM('„Ich trag sie in der Tasche. Sie klimpern, wenn ich gehe. Das beruhigt mich.“', 'soft'),
      VT('“We could build the tests ourselves. We’d only build tests we can pass.”', 'Wir könnten die Tests selbst bauen. Wir würden nur Tests bauen, die wir bestehen.'),
      RM('„Deshalb du.“'),
    );
    if (kk.reply === 'verschwiegen') await c.say(RM('„Und danke, dass du gefragt hast. Damals hätte ich nicht gewusst, was ich sagen soll.“', 'soft'));
  } else if (choice === 'where') {
    await c.say(VT('“West: the shutter. East: the desk. Either order.”', 'Westen: der Rollladen. Osten: das Pult. Egal in welcher Reihenfolge.'), RM('„Beides braucht die Kabine. Fenster und Pult.“'));
  }
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

const cubeShown = (id: string) => (s: GameState): string | null => {
  const both = bothWings(s);
  const one = westDone(s) !== eastDone(s);
  if (id === 'smile') return !both ? MHK.cube('smile') : null;
  if (id === 'smileNear') return both ? MHK.cube('smileNear') : null;
  if (id === 'heart') return one && !s.flag('k1.heart.done') ? MHK.cube('heartHalf') : both || s.flag('k1.heart.done') ? MHK.cube('heart') : null;
  return null;
};

async function heartCube(c: ScriptCtx): Promise<void> {
  const s = c.state;
  s.setFlag('k1.graffiti.2');
  if (bothWings(s) || s.flag('k1.heart.done')) {
    await c.say(bothWings(s) ? 'Zwei Würfel, eng aneinandergeschoben. Auf dem einen ein Herz, auf dem anderen das schiefe Lächeln. Sie sehen zufrieden aus.' : 'Ein frisch gemaltes Herz auf einem Werkswürfel. Fertig.');
    return;
  }
  await c.say(N('Ein Herz, halb gemalt. Die Linie hört mitten im Bogen auf, als wäre jemand gerade weggerufen worden.'));
  if (s.flag('k1.kappe.offered')) return;
  c.setFlag('k1.kappe.offered');
  await c.cutscene(async () => {
    const z = c.addActor({ id: 'zottl.visit', kind: 'zottl', x: 330, y: 200, facing: 'sw', solid: false });
    await c.move('zottl.visit', 306, 252, 'nw');
    void z;
    await c.say(ZO('„Oh. Das bin ich gerade.“', 'sorry'));
    await c.act('zottl.visit', 'draw');
    c.setFlag('k1.heart.done');
    c.sfx('tink', { volume: 0.4 });
    await c.act('zottl.visit', 'offer', true);
    await c.say(ZO('„Willst du auch mal?“'), N('Z0TTL-77 hält dir feierlich etwas hin. Es ist die Kappe. Nur die Kappe.'));
    c.give('kappe');
    await c.say(ZO('„Den Rest brauch ich noch.“', 'grin'));
    await c.move('zottl.visit', 340, 200);
    c.removeActor('zottl.visit');
  });
}

const looks: Array<{ id: string; name: string; b: [number, number, number, number, number, number]; at: { x: number; y: number }; text: (s: GameState) => string }> = [
  {
    id: 'hook',
    name: 'Garderobenhaken',
    b: [-2, MH.hook.y - 4, MH.hook.z - 4, 0, MH.hook.y + 4, MH.hook.z + 4],
    at: { x: 12, y: 176 },
    text: () => 'Ein Garderobenhaken, montiert in gut drei Metern Höhe. Darunter ein Schild: GARDEROBE. Daran hängt nichts. Vermutlich hat noch niemand hinaufgereicht.',
  },
  {
    id: 'windows',
    name: 'Hohe Fenster',
    b: [MH.highWindows.x0, -2, MH.highWindows.z0, MH.highWindows.x1, 0, MH.highWindows.z1],
    at: { x: 66, y: 40 },
    text: () => 'Ganz oben ein Streifen Fenster. Tageslicht fällt herein und malt einen hellen Balken in den Staub.',
  },
  {
    id: 'demo',
    name: 'Vorführboden',
    b: [MH.demo.x0, MH.demo.y0, 0, MH.demo.x1, MH.demo.y1, 1],
    at: { x: 192, y: 226 },
    text: (s) =>
      westDone(s)
        ? 'Der alte Vorführboden, jetzt in einem langen, warmen Lichtstreifen. Man sieht jede Fliese. Und jeden Sprung darin.'
        : 'Der alte Vorführboden. Blasse Kammerfliesen, ein verblasster Zielkreis. Hier haben Besucher zugesehen, bevor irgendwer getestet wurde.',
  },
  {
    id: 'rail',
    name: 'Posthängebahn',
    b: [MH.rail.x0, 0, MH.rail.z - 3, MH.rail.x1, 6, MH.rail.z + 3],
    at: { x: 276, y: 30 },
    text: (s) => (bothWings(s) ? 'Die Hängebahn unter der Decke. Ein Wagen fährt summend vorbei. Auf der Schiene glänzen kleine Lichtpunkte.' : 'Eine Hängebahn unter der Decke, Richtung Hauspost. Sie steht still. Staub auf der Schiene.'),
  },
];

const props: PropDef[] = [
  { id: 'shutter', box: box(SHUTTER_BOX), texture: (s) => MHK.shutter(shutterFrame(s)), tall: true },
  {
    id: 'booth',
    box: box(BOOTH_BOX),
    texture: (s) => MHK.booth(boothState(s)),
    interact: {
      name: 'Kabine',
      points: [{ x: 176, y: 40 }],
      hotspot: { x: 176, y: 0, z: 116 },
      verbs: () => [
        look(async (c) => {
          const s = c.state;
          if (!westDone(s)) return c.say('Das Kabinenfenster ist von innen mit Lamellen verschlossen. Durch einen Spalt sieht man nur Dunkel.');
          if (reiheDone(s)) return c.say('Hinter der Scheibe: das Pult, und auf der Fensterbank sechs kleine Pinguine in einer Reihe. Einer winkt. Vermutlich ein Federwerk.');
          if (eastDone(s)) return c.say('Hinter der Scheibe steht jetzt das Pult. Auf ihm eine kleine Messingglocke. Der Platz dahinter ist leer. Noch.');
          return c.say('Warmes Licht fällt durch die Scheibe. Dahinter: eine leere Montageschiene, wo ein Pult hingehört. Die Kabine wartet.');
        }),
      ],
    },
  },
  {
    id: 'flag',
    box: box(FLAG_BOX),
    texture: (s) => MHK.flag(anim.flag, flagNote(s)),
    interact: {
      name: 'Rundes Fenster',
      points: [{ x: 262, y: 40 }],
      hotspot: { x: MH.round.x, y: 0, z: MH.round.z + 12 },
      verbs: () => [
        look(async (c) =>
          c.say(
            flagNote(c.state)
              ? 'An der Messingfahne hinter dem runden Fenster klebt jetzt ein Zettel: „DANKE FÜRS AUSPROBIEREN! – L & R“. Das R ist spiegelverkehrt.'
              : 'Ein einzelnes rundes Fenster neben der großen Scheibe. Dahinter eine kleine Messingfahne an einer Feder.',
          ),
        ),
      ],
    },
  },
  {
    id: 'button',
    box: box(BUTTON_BOX),
    texture: () => MHK.button(anim.button),
    interact: {
      name: 'Besucherknopf',
      points: [{ x: 262, y: 38 }],
      hotspot: top(BUTTON_BOX, 6),
      verbs: (): Verb[] => [
        { id: 'use', label: 'Drücken', primary: true, run: (c) => pressButton(c) },
        look(async (c) => c.say(buttonLook(c.state)), false),
      ],
    },
  },
  {
    id: 'viewerHi',
    box: box(MH.viewerHigh),
    texture: () => MHK.viewer(true),
    interact: {
      name: 'Hohes Sichtgerät',
      points: [{ x: 227, y: 40 }],
      hotspot: top(MH.viewerHigh),
      verbs: () => [say('Ein Sichtgerät auf einem langen Hals. Hoch genug für jemanden mit sehr langem Hals. Oder Antenne.')],
    },
  },
  {
    id: 'viewerLo',
    box: box(MH.viewerLow),
    texture: () => MHK.viewer(false),
    interact: {
      name: 'Niedriges Sichtgerät',
      points: [{ x: 291, y: 42 }],
      hotspot: top(MH.viewerLow),
      verbs: () => [say('Ein zweites Sichtgerät, viel niedriger. Der Bildschirm ist nach unten geklappt. Darauf ein roter Fingerabdruck. Rund.')],
    },
  },
  {
    id: 'radiator',
    box: box(RADIATOR_BOX),
    texture: () => MHK.radiator,
    interact: {
      name: 'Heizkörper',
      points: [{ x: 24, y: 178 }],
      hotspot: top(RADIATOR_BOX),
      verbs: () => [say('Ein warmer Heizkörper. Darauf zwei Tassen: eine mit grünem Rand, eine mit rotem. Beide halb voll. Beide warm.')],
    },
  },
  {
    id: 'crates',
    box: box(CRATES_BOX),
    texture: () => MHK.crates,
    interact: {
      name: 'Kisten',
      points: [{ x: 272, y: 250 }],
      hotspot: top(CRATES_BOX),
      verbs: () => [say('Kisten mit der Aufschrift MUSTER · NICHT STAPELN. Sie sind gestapelt.')],
    },
  },
  {
    id: 'bench',
    box: box(BENCH_BOX),
    texture: () => MHK.bench,
    interact: {
      name: 'Bank',
      points: [{ x: 120, y: 238 }],
      hotspot: top(BENCH_BOX),
      verbs: () => [
        {
          id: 'use',
          label: 'Hinsetzen',
          primary: true,
          run: async (c) => {
            await c.walkTo(120, 238);
            await c.wait(c.settings.reducedMotion ? 200 : 1600);
            await c.say(westDone(c.state) ? 'Du sitzt einen Moment im warmen Licht. Niemand will etwas von dir.' : 'Du sitzt einen Moment. Die Halle summt. Niemand will etwas von dir.');
          },
        },
        say('Eine Besucherbank. Die Sitzfläche ist blank gewetzt.'),
      ],
    },
  },
  {
    id: 'cube.smile',
    box: box(CUBE_SPOTS.smile),
    texture: cubeShown('smile'),
    interact: {
      name: 'Werkswürfel',
      points: [{ x: 44, y: 174 }],
      hotspot: top(CUBE_SPOTS.smile),
      enabled: (s) => !bothWings(s),
      verbs: () => [look(async (c) => (c.state.setFlag('k1.graffiti.3'), c.say('Noch ein Werkswürfel mit einem schiefen Lächeln. Dieselben drei Striche oben rechts. Eine Serie.')))],
    },
  },
  {
    id: 'cube.heart',
    box: box(CUBE_SPOTS.heart),
    texture: cubeShown('heart'),
    interact: {
      name: 'Werkswürfel',
      points: [{ x: 308, y: 252 }],
      hotspot: top(CUBE_SPOTS.heart),
      enabled: (s) => westDone(s) || eastDone(s),
      verbs: () => [look(heartCube)],
    },
  },
  { id: 'cube.smileNear', box: box(CUBE_SPOTS.smileNear), texture: cubeShown('smileNear') },
  ...looks.map(
    (l): PropDef => ({
      id: `look.${l.id}`,
      box: box(l.b),
      texture: null,
      embedded: true,
      interact: { name: l.name, points: [l.at], hotspot: top(l.b, 2), verbs: () => [look(async (c) => c.say(l.text(c.state)))] },
    }),
  ),
  { id: 'postA', box: box(GATE.postA), texture: () => MHK.postA },
  { id: 'postB', box: box(GATE.postB), texture: () => MHK.postB },
  { id: 'lintel', box: box(GATE.lintel), texture: () => MHK.lintel },
];
void HALL_CUBES;

// ---------------------------------------------------------------------------
// Events on entering
// ---------------------------------------------------------------------------

async function shutterRise(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    await c.panTo({ x: 176, y: 0, z: 88 }, rm ? 300 : 1000);
    for (let k = 1; k <= SHUTTER_FRAMES; k++) {
      anim.shutter = k;
      c.refresh();
      c.sfx('slat', { volume: 0.6, rate: 1 + k * 0.04 });
      await c.wait(rm ? 80 : 300);
    }
    anim.shutter = null;
    c.scene.overrideLight = null;
    c.setFlag('k1.shutter.seen');
    c.refresh();
    await c.wait(rm ? 200 : 700);
    await c.say(
      eastDone(c.state)
        ? N('Die Lamellen sind oben. Ein langer, warmer Lichtstreifen legt sich quer über den Vorführboden. In ihm blitzt kurz etwas Kleines, Messingfarbenes auf: die Glocke auf dem Pult.')
        : N('Die Lamellen sind oben. Ein langer, warmer Lichtstreifen legt sich quer über den Vorführboden. Hinter der Scheibe: eine leere Montageschiene.'),
    );
    if (gunAt(c.state) === 'musterhalle') await c.say(L('„Guck mal! Warm!“'), R('„Das ist Licht.“'), L('„Warmes Licht.“'), R('„… ja. Okay. Warmes Licht.“'));
    await c.followPlayer(rm ? 200 : 700);
  });
}

async function quietSuccess(c: ScriptCtx): Promise<void> {
  await c.cutscene(async () => {
    // R-3MI comes over to wherever the player came in, and stops a step away.
    const r = c.actor('r3mi');
    const p = c.scene.player;
    if (r) {
      const dx = r.x - p.x;
      const dy = r.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 16) await c.move('r3mi', p.x + (dx / d) * 12, p.y + (dy / d) * 12);
    }
    c.faceActor('r3mi');
    c.look('r3mi');
    await c.act('r3mi', 'hold', true);
    await c.say(RM('„Weißt du, was ich gut fand?“', 'soft'), N('Er dreht den kleinen Pinguin in den Händen.'), RM('„Dass du mir nicht einfach den richtigen gezeigt hast.“', 'soft'));
    c.setFlag('k1.quiet');
  });
  // Then both step away from the glass and sit down by the bench; the spot by the button is free.
  void c.move('r3mi', 104, 236, 'se');
  void c.move('vtgm', 138, 236, 'sw');
}

export const musterhalle = k1Room({
  id: 'musterhalle',
  title: 'Musterhalle',
  L: MH.L,
  W: MH.W,
  bg: MHK.bg,
  lighting: LIGHTING,
  jobs,
  props,
  solids: (s) => [
    rect(RADIATOR_BOX),
    rect(CRATES_BOX),
    rect(BENCH_BOX),
    rect(BUTTON_BOX),
    rect(MH.viewerHigh),
    rect(MH.viewerLow),
    rect(GATE.postA),
    rect(GATE.postB),
    ...(cubeShown('smile')(s) ? [rect(CUBE_SPOTS.smile)] : []),
    ...(cubeShown('heart')(s) ? [rect(CUBE_SPOTS.heart)] : []),
    ...(cubeShown('smileNear')(s) ? [rect(CUBE_SPOTS.smileNear)] : []),
  ],
  arrivals: MH.arrivals,
  exits,
  doors: [
    { exit: 'vor', name: 'Vorraum', box: [-2, MH.doors.vor.y0, 0, 0, MH.doors.vor.y1, MH.doors.vor.h], hotspot: { x: 0, y: 219, z: 58 }, look: 'Der Weg zurück zum Vorraum und zur Schleuse.' },
    { exit: 'mag', name: 'Schrägmagazin', box: [-2, MH.doors.mag.y0, 0, 0, MH.doors.mag.y1, MH.doors.mag.h], hotspot: { x: 0, y: 123, z: 62 }, look: (s) => (westDone(s) ? 'Das Schrägmagazin. Das Regal darin ist jetzt leer.' : 'SCHRÄGMAGAZIN. Dort lagert der Rollladen fürs Kabinenfenster.') },
    {
      exit: 'latch',
      name: 'Wandklappe',
      box: [-2, MH.doors.latch.y0, 0, 0, MH.doors.latch.y1, MH.doors.latch.h],
      hotspot: { x: 0, y: 39, z: 46 },
      look: (s) => (s.flag('k1.latch') ? 'Die Klappe zum Rücksteg steht offen. Eine Abkürzung.' : 'Eine Klappe in der Wand. NUR VON INNEN. Von hier aus kein Griff, nur ein Schlitz.'),
      closed: () => 'Kein Griff auf dieser Seite. Die Klappe öffnet sich nur von innen.',
    },
    { exit: 'lack', name: 'Lacknische 77', box: [MH.doors.lack.x0, -2, 0, MH.doors.lack.x1, 0, MH.doors.lack.h], hotspot: { x: 36, y: 0, z: 50 }, look: 'LACKNISCHE 77. Aus dem Türspalt riecht es nach Lösungsmittel und guter Laune.' },
    { exit: 'post', name: 'Hauspost', box: [MH.doors.post.x0, -2, 0, MH.doors.post.x1, 0, MH.doors.post.h], hotspot: { x: 319, y: 0, z: 54 }, look: (s) => (bothWings(s) ? 'HAUSPOST. Dahinter rattert die Hängebahn.' : 'HAUSPOST. Dahinter ist es still.') },
    { exit: 'rangier', name: 'Rangierboden', box: [MH.L - 4, MH.gate.y0, 0, MH.L, MH.gate.y1, MH.gate.h], hotspot: { x: MH.L, y: 144, z: 76 }, look: (s) => (eastDone(s) ? 'Das große Tor zum Rangierboden. Der Lastenaufzug ist oben.' : 'Das große Tor zum Rangierboden. Von dort kam das Ding.') },
  ],
  status: (s) => `SEKTOR 1 · MUSTERHALLE · FENSTER: ${westDone(s) ? 'OFFEN' : 'ZU'} · PULT: ${eastDone(s) ? 'IN DER KABINE' : 'FEHLT'}`,
  lightingKey: (s) => anim.light ?? (westDone(s) && (s.flag('k1.shutter.seen') || anim.shutter === null) ? 'open' : 'closed'),
  ambience: () => 'hallQuiet',
  pad: { top: 40, bottom: 10 },
  cast: [
    {
      id: 'r3mi',
      kind: 'r3mi',
      x: R3MI_SPOT.x,
      y: R3MI_SPOT.y,
      facing: 'sw',
      when: () => true,
      // Once the first test is done and said, they step away from the glass and sit by the bench.
      at: (s) => (s.flag('k1.shift') || s.flag('k1.quiet') ? { x: 104, y: 236, facing: 'se' } : null),
      interact: { name: 'R-3MI', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: (c) => talkHosts(c, 'r3mi') }] },
    },
    {
      id: 'vtgm',
      kind: 'vtgm',
      x: VTGM_SPOT.x,
      y: VTGM_SPOT.y,
      facing: 'sw',
      when: () => true,
      at: (s) => (s.flag('k1.shift') || s.flag('k1.quiet') ? { x: 138, y: 236, facing: 'sw' } : null),
      interact: { name: 'V-TGM', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: (c) => talkHosts(c, 'vtgm') }] },
    },
    {
      id: 'gun',
      kind: 'gun',
      x: 176,
      y: 150,
      facing: 'ne',
      when: (s) => gunAt(s) === 'musterhalle',
      interact: {
        name: 'GUN1-BANDE',
        verbs: () => [
          {
            id: 'talk',
            label: 'Ansprechen',
            primary: true,
            run: async (c) => {
              await c.act('gun', 'cuddle');
              await c.say(L('„Wir sonnen uns.“'), R('„Wir kalibrieren unsere Temperaturfühler.“'), L('„Wir sonnen uns.“'), R('„… ja.“'), BEIDE_HINT());
            },
          },
        ],
      },
    },
  ],
  setup: (c) => {
    anim.shutter = null;
    anim.button = false;
    anim.flag = false;
    anim.light = null;
    if (westDone(c.state) && !c.state.flag('k1.shutter.seen')) {
      anim.shutter = 0;
      c.scene.overrideLight = 'closed';
    }
    return {};
  },
  onEnter: async (c) => {
    const s = c.state;
    if (!met(s)) {
      // Re-entry during a reload of the reunion: the hosts wait by the entrance.
      await reunion(c);
      return;
    }
    if (!offered(s)) c.setFlag('k1.offer');
    if (westDone(s) && !s.flag('k1.shutter.seen')) await shutterRise(c);
    if (liveDone(s) && !s.flag('k1.quiet')) {
      await c.wait(c.settings.reducedMotion ? 100 : 500);
      await quietSuccess(c);
    }
  },
});

function BEIDE_HINT() {
  return R('„Der Osten wartet übrigens noch. Das Pult ist sehr allein da unten.“');
}
