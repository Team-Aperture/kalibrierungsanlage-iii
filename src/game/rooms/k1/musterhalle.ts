/**
 * KAPITEL 1 · PLACE 2 – MUSTERHALLE. The central test floor seen from the staff
 * entrance: the empty booth behind thick glass, its single round window, the
 * visitor’s hint button, both wings and – at the very end – the same floor from
 * the other side.
 */

import { MH } from '../../../content/rooms/k1.layout';
import { L, ME, N, R, RM, VT, ZO } from '../../../content/k1/lines';
import { GUN_HALL, hostStage, REMI_TOPICS, VTGM_TOPICS } from '../../../content/k1/talks';
import { talk } from '../../k1/talk';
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
import { benchDone, bothWings, box, eastDone, gunAt, k1, k1Room, liveDone, look, met, offered, rect, reiheDone, say, top, westDone } from './common';

const anim = { shutter: null as number | null, button: false, flag: false, light: null as string | null, heart: false };

const shutterFrame = (s: GameState) => anim.shutter ?? (westDone(s) ? SHUTTER_FRAMES : 0);
const boothState = (s: GameState) => (reiheDone(s) ? 'birds' : eastDone(s) ? 'desk' : 'empty');
const flagNote = (s: GameState) => liveDone(s) && (s.flag('k1.button') || s.flag('k1.button.gun'));
/** Where the bell answers from: the charging contacts in the east bay, or behind the glass. */
const bellFrom = (s: GameState) => (eastDone(s) ? 'glass' : 'east');

const R3MI_SPOT = { x: 236, y: 46 };
const VTGM_SPOT = { x: 266, y: 52 };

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
      // The very first press: there was no earlier Ding to compare it with.
      N(from === 'east' ? 'Ganz leise, von weit her aus dem Osten: ein kleines, mechanisches Ding.' : 'Ein Ding, gleich hinter der Scheibe.'),
      N('Hinter dem runden Fenster hebt sich eine Messingfahne.'),
    );
  } else {
    await c.say(N(from === 'east' ? 'Ding. Von Osten. Die Messingfahne hebt sich.' : 'Ding. Hinter der Scheibe. Die Messingfahne hebt sich.'));
  }
  await c.wait(300);
  c.sfx('tink', { volume: 0.4 });
  anim.flag = false;
  c.refresh();
  // Once the birds are upstairs the booth is not empty any more (see the look at the booth).
  if (first) await c.say(N(`Eine kleine Feder klappt die Fahne wieder herunter. ${reiheDone(s) ? 'Auf der Fensterbank winkt ein Pinguin.' : 'Die Kabine bleibt leer.'}`));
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

/** By the warm radiator next to the entrance, where the two cups stand. */
const REMI_WAIT = { x: 24, y: 192 };
const VTGM_WAIT = { x: 26, y: 166 };
const PLAYER_MEET = { x: 74, y: 196 };

async function reunion(c: ScriptCtx): Promise<void> {
  const s = c.state;
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    // They are already here, warming up by the radiator, and have not noticed the visitor yet.
    c.look('r3mi', VTGM_WAIT);
    c.look('vtgm', { x: REMI_WAIT.x + 20, y: REMI_WAIT.y + 20 });
    await c.panTo({ x: 44, y: 188, z: 14 }, rm ? 200 : 900);
    await c.say(N('Eine Halle, so hoch, dass oben das Licht dünn wird. Gleich neben dem Eingang läuft ein Heizkörper. Davor stehen zwei, die du kennst. Sie haben dich noch nicht bemerkt.'));
    await c.act('r3mi', 'note', true);
    await c.say(
      RM('„Also, noch mal von vorn. ‚Willkommen zurück, bitte nicht rennen.‘ … Nein. Das klingt wie ein Türschild.“', 'nervous'),
      VT('“It is a door sign. You copied it from the door.”', 'Es ist ein Türschild. Du hast es von der Tür abgeschrieben.', 'deadpan'),
      RM('„Dann eben nur ‚Hiii‘. Das hat beim ersten Mal doch auch funktioniert. Oder ist das zu wenig? Nach allem, was war?“', 'nervous'),
      VT('“R-3MI. Turn around.”', 'R-3MI. Dreh dich um.', 'soft'),
    );
    await c.walkTo(PLAYER_MEET.x, PLAYER_MEET.y);
    c.look('r3mi');
    c.look('vtgm');
    c.faceActor('r3mi');
    await c.wait(rm ? 200 : 600);
    await c.say(
      RM('„… Hiii.“', 'nervous'),
      N('R-3MI hält einen Zettel in der Hand. Darauf steht nur ein Wort: HIII. Er faltet ihn einmal zusammen, dann noch einmal.'),
    );
    // Folded twice and put away: the pose with the note, held since the rehearsal, ends here.
    c.actor('r3mi')?.play('idle');
    await c.say(
      VT('“He had a whole speech.”', 'Er hatte eine ganze Rede vorbereitet.', 'amused'),
      RM('„Ich bin noch bei der Überschrift.“', 'nervous'),
    );
    const reply = (await c.choose([
      { id: 'hiii', label: '„… Hiii.“' },
      { id: 'tuer', label: '„Bleibt die Tür offen?“' },
      { id: 'verschwiegen', label: '„Was habt ihr mir damals verschwiegen?“' },
    ])) as Reply;
    k1(s).reply = reply;
    c.persist();
    if (reply === 'hiii') {
      await c.act('r3mi', 'wave');
      await c.say(
        RM('„Hiii! Okay. Das war gut. Das war viel besser als die Rede.“', 'happy'),
        VT('“That was the speech.”', 'Das war die Rede.', 'deadpan'),
        RM('„Ich freu mich wirklich, dass du da bist.“', 'soft'),
      );
    } else if (reply === 'tuer') {
      await c.say(RM('„Oh. Ja! Natürlich. Moment, ich mach das gleich richtig.“'));
      await c.move('r3mi', 12, 219);
      c.actor('r3mi')?.setVisible(false);
      await c.wait(rm ? 200 : 900);
      c.sfx('thud', { volume: 0.5 });
      await c.wait(rm ? 100 : 500);
      c.actor('r3mi')?.setVisible(true);
      await c.move('r3mi', REMI_WAIT.x, REMI_WAIT.y);
      c.look('r3mi');
      await c.say(
        RM('„Ein Keil. Die bleibt offen. Du kannst jederzeit gehen, ohne uns zu fragen.“', 'soft'),
        VT('“Same as last time. We never locked it after you.”', 'Wie beim letzten Mal. Wir haben hinter dir nie abgeschlossen.', 'soft'),
        RM('„Und wir haben gehofft, dass jemand von der anderen Seite reinkommt.“', 'soft'),
      );
    } else {
      await c.say(
        RM('„Direkt zur Sache. Gut. Das ist mir lieber, als wenn es die ganze Zeit zwischen uns steht.“', 'nervous'),
        VT('“Fair question. You will get a straight answer.”', 'Berechtigte Frage. Du bekommst eine klare Antwort.'),
      );
    }
    // Why the visitor is here at all.
    await c.say(
      RM('„Darf ich dich mal was fragen? Woher wusstest du, dass du kommen sollst? Wir haben dich nicht gerufen. Diesmal wirklich nicht.“', 'nervous'),
      ME('„In meiner Küche ging das Radio an. Das ist seit dem Sommer nicht mehr eingesteckt.“'),
      VT('“Six seconds. A pattern, but no voice.”', 'Sechs Sekunden. Ein Muster, aber keine Stimme.'),
      ME('„Ja. Es klang genau wie der Hinweisknopf. Und niemand hat geantwortet.“'),
      RM('„Dann hast du es auch gehört! Bei uns kam es aus dem Lautsprecher über der Tür. V-TGM hat sofort nachgesehen, aber da war niemand.“', 'nervous'),
      RM('„Und du bist einfach losgefahren? Nachts, im Regen, weil vielleicht jemand Hilfe braucht?“', 'soft'),
      ME('„Mir hat damals auch jedes Mal jemand geantwortet.“'),
      N('Darauf fällt R-3MI erst einmal nichts ein. Es ist aber kein schlechtes Schweigen.'),
    );
    // What happened in KA-II, in plain words.
    await c.say(
      ...(reply === 'verschwiegen' ? [] : [RM('„Bevor wir irgendwas anderes sagen, müssen wir dir noch etwas erklären. Das sind wir dir schuldig.“', 'nervous')]),
      RM('„Als hier alles abgeschaltet war, konnten V-TGM und ich nichts mehr machen. Unsere Freigabe war weg. Deine nicht. Deshalb haben wir dich gerufen.“'),
      RM('„Wir haben dir ziemlich genau erklärt, was du für uns reparierst. Aber nicht, was danach passiert: dass die Anlage dann uns beiden gehört.“', 'nervous'),
      VT('“We got the keys. You should have known that before you helped us.”', 'Wir haben die Schlüssel bekommen. Das hättest du wissen müssen, bevor du uns geholfen hast.'),
      RM('„Wir haben dich gehen lassen, weil du fertig warst. Aber gesagt haben wir es dir erst ganz am Schluss. Das war nicht in Ordnung, und es tut mir leid.“', 'soft'),
    );
    await c.wait(rm ? 400 : 1500);
    await c.say(N('Eine Weile sagt niemand etwas. Der Heizkörper knackt.'));
    const react = await c.choose([
      { id: 'thanks', label: '„Danke, dass ihr es mir sagt.“' },
      { id: 'trust', label: '„Ich weiß noch nicht, ob ich euch vertraue.“' },
      { id: 'why', label: '„Warum erzählt ihr mir das jetzt?“' },
    ]);
    c.setFlag(`k1.react.${react}`);
    if (react === 'thanks')
      await c.say(RM('„Danke, dass du zuhörst. Ich hab das zwölfmal geübt, und keinmal ist jemand stehen geblieben.“', 'soft'), VT('“He practiced on a coat rack.”', 'Er hat an einem Garderobenständer geübt.', 'amused'));
    else if (react === 'trust')
      await c.say(RM('„Das versteh ich. Das musst du heute auch nicht wissen.“', 'soft'), VT('“Watch what we do. Then decide.”', 'Schau dir an, was wir tun. Dann entscheide.', 'soft'));
    else await c.say(VT('“Because we want to ask you for something. And this time you should know everything first.”', 'Weil wir dich um etwas bitten wollen. Und diesmal sollst du vorher alles wissen.'), RM('„Genau. Erst die Wahrheit, dann die Bitte. Das war V-TGMs Idee. Eine gute.“'));
    // The offer.
    await c.say(
      ...(react === 'why' ? [] : [RM('„Und jetzt … wir hätten da eine Bitte. Diesmal sagen wir vorher, worum es geht.“')]),
      RM('„Wir möchten die Prüfkammern wieder aufmachen. Für alle, die selbst Lust darauf haben. Es geht um die erste Testkammer.“'),
      ME('„Ich soll da durch?“'),
      VT('“No. We are.”', 'Nein. Wir gehen da durch.', 'amused'),
      RM('„Wenn du uns eine baust.“', 'soft'),
      RM('„Du sitzt oben in der Kabine und denkst dir den Test aus. Wir stehen hier unten und müssen ihn lösen. Und wenn wir nicht weiterwissen, gibst du uns einen Hinweis.“'),
    );
    const ask = await c.choose([
      { id: 'ok', label: '„Einverstanden. Was brauche ich dafür?“' },
      { id: 'me', label: '„Warum gerade ich?“' },
      { id: 'sure', label: '„Ihr wollt euch freiwillig testen lassen?“' },
    ]);
    if (ask === 'me')
      await c.say(
        VT('“Because you know what a bad test feels like.”', 'Weil du weißt, wie sich ein schlechter Test anfühlt.'),
        RM('„Und weil wir selbst nur Tests bauen würden, die wir bestehen.“'),
      );
    else if (ask === 'sure')
      await c.say(
        RM('„Ja. Wir haben immer nur zugesehen. Ich möchte wissen, wie das ist, wenn man da unten steht und nicht weiterweiß.“'),
        VT('“He packed sandwiches.”', 'Er hat Brote eingepackt.', 'deadpan'),
        RM('„Drei. Eins ist für dich.“', 'happy'),
      );
    else await c.say(RM('„Wirklich? Oh, das ist … V-TGM, es hat geklappt!“', 'happy'), VT('“I heard.”', 'Ich habe es gehört.', 'soft'));
    c.setFlag('k1.reunion');
    // The workshop crew comes in from the entrance and explains the two jobs.
    c.addActor({ id: 'gun', kind: 'gun', x: 12, y: 222, facing: 'se' });
    c.addActor({ id: 'zottl', kind: 'zottl', x: 12, y: 212, facing: 'se', solid: false });
    c.move('zottl', 58, 228, 'ne');
    await c.move('gun', 36, 224, 'se');
    await c.say(
      L('„Hat jemand Kabine gesagt? Die Werkstatt ist da!“'),
      R('„Der Kabine fehlen noch zwei Dinge. Ein offenes Fenster und ein Pult.“'),
      L('„Das Fenster ist im Westen! Also, der Rollladen dafür. Er hängt im Schrägmagazin fest, gleich die Tür da drüben. Wir helfen dir!“'),
      ZO('„Und das Pult steht im Osten, durch das große Tor, auf dem Rangierboden. Es muss nur auf den Lift.“'),
      ZO('„Es ist sehr lang. Und ein bisschen empfindlich.“', 'sorry'),
      R('„Womit du anfängst, ist egal. Wir brauchen beides.“'),
      RM('„V-TGM und ich warten drüben am Besucherknopf. Wir fassen nichts an.“'),
      VT('“He will touch the button.”', 'Er wird den Knopf anfassen.', 'deadpan'),
      RM('„Ich fass ihn nur EINMAL an! Und nur ganz kurz! Und nur, um zu gucken, ob er noch GEHT!“'),
    );
    c.setFlag('k1.offer');
    c.persist();
    void c.move('r3mi', R3MI_SPOT.x, R3MI_SPOT.y, 'sw');
    void c.move('vtgm', VTGM_SPOT.x, VTGM_SPOT.y, 'sw');
    const gunOff = c.move('gun', 6, 123).then(() => c.removeActor('gun'));
    await c.move('zottl', 6, 128);
    c.removeActor('zottl');
    // The scene ends only when both are through the door: its end takes away whoever the story has moved on.
    await gunOff;
    c.app.ui.setStatus(musterhalle.status(s));
    await c.followPlayer(rm ? 200 : 600);
  });
}

// ---------------------------------------------------------------------------
// Hosts' conversations
// ---------------------------------------------------------------------------

async function talkHosts(c: ScriptCtx, who: 'r3mi' | 'vtgm'): Promise<void> {
  c.look(who);
  await talk(c, hostStage(c.state), who === 'r3mi' ? REMI_TOPICS : VTGM_TOPICS);
}

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

const cubeShown = (id: string) => (s: GameState): string | null => {
  const both = bothWings(s);
  const one = westDone(s) !== eastDone(s);
  // `anim.heart`: finished before the player's eyes, a moment before it is saved (see heartCube).
  const painted = s.flag('k1.heart.done') || anim.heart;
  if (id === 'smile') return !both ? MHK.cube('smile') : null;
  if (id === 'smileNear') return both ? MHK.cube('smileNear') : null;
  if (id === 'heart') return one && !painted ? MHK.cube('heartHalf') : both || painted ? MHK.cube('heart') : null;
  return null;
};

/** Where one stands to look at the heart, and where Z0TTL-77 stops beside the cube: 18 wu apart. */
const HEART_POINT = { x: 308, y: 252 };
const HEART_VISIT = { x: 326, y: 252 };
/** Z0TTL-77 comes and goes through the gate to the Rangierboden. */
const EAST_GATE = { x: MH.L - 6, y: 144 };

async function heartCube(c: ScriptCtx): Promise<void> {
  const s = c.state;
  s.setFlag('k1.graffiti.2');
  if (bothWings(s)) {
    await c.say('Zwei Würfel, eng aneinandergeschoben. Auf dem einen ein Herz, auf dem anderen das schiefe Lächeln. Sie sehen zufrieden aus.');
    return;
  }
  const painted = s.flag('k1.heart.done');
  await c.say(painted ? 'Ein frisch gemaltes Herz auf einem Werkswürfel. Fertig.' : N('Ein Herz, halb gemalt. Die Linie hört mitten im Bogen auf, als wäre jemand gerade weggerufen worden.'));
  // Z0TTL-77's visit is over once the cap has changed hands, and only then is anything of it saved: a game
  // closed in the middle of it (and an older save that lost the cap that way) gets the visit again.
  if (s.has('kappe')) return;
  await c.cutscene(async () => {
    // Exactly onto the spot in front of the heart, so that Z0TTL-77 never ends up standing inside the player.
    await c.walkTo(HEART_POINT.x, HEART_POINT.y);
    c.scene.player.faceTowards(HEART_POINT.x, CUBE_SPOTS.heart[4]);
    c.addActor({ id: 'zottl.visit', kind: 'zottl', x: EAST_GATE.x, y: EAST_GATE.y, facing: 'sw', solid: false });
    await c.move('zottl.visit', HEART_VISIT.x, HEART_VISIT.y, 'nw');
    if (!painted) {
      await c.say(ZO('„Oh. Das bin ich gerade.“', 'sorry'));
      await c.act('zottl.visit', 'draw');
      // The finished heart shows at once; it is saved together with the cap.
      anim.heart = true;
      c.refresh();
      c.sfx('tink', { volume: 0.4 });
    }
    await c.act('zottl.visit', 'offer', true);
    await c.say(ZO('„Willst du auch mal?“'), N('Z0TTL-77 hält dir feierlich etwas hin. Es ist die Kappe. Nur die Kappe.'));
    s.setFlag('k1.heart.done');
    s.setFlag('k1.kappe.offered');
    c.give('kappe');
    // The cap has changed hands: the held-out arm goes down again.
    c.actor('zottl.visit')?.play('idle');
    await c.say(ZO('„Den Rest brauch ich noch.“', 'grin'));
    await c.move('zottl.visit', EAST_GATE.x, EAST_GATE.y);
    c.removeActor('zottl.visit');
  });
}

type B6 = [number, number, number, number, number, number];
const looks: Array<{ id: string; name: string; b: B6; /** A smaller volume to point at (default: all of `b`). */ pick?: B6; at: { x: number; y: number }; text: (s: GameState) => string }> = [
  {
    id: 'hook',
    name: 'Garderobenhaken',
    b: [-2, MH.hook.y - 4, MH.hook.z - 4, 0, MH.hook.y + 4, MH.hook.z + 4],
    at: { x: 24, y: 174 },
    text: () => 'Ein Garderobenhaken, montiert in gut drei Metern Höhe. Darunter ein Schild: GARDEROBE. Daran hängt nichts. Vermutlich hat noch niemand hinaufgereicht.',
  },
  {
    id: 'windows',
    name: 'Hohe Fenster',
    b: [MH.highWindows.x0, -2, MH.highWindows.z0, MH.highWindows.x1, 0, MH.highWindows.z1],
    at: { x: 66, y: 40 },
    // Kapitel 1 plays on a November night: what comes in up there is lamp light, and nobody can look out yet.
    text: () => 'Ganz oben ein Streifen Fenster, zu hoch zum Hinaussehen. Draußen ist Nacht. Nur eine Lampe scheint herein und malt einen hellen Balken in den Staub.',
  },
  {
    id: 'demo',
    name: 'Vorführboden',
    b: [MH.demo.x0, MH.demo.y0, 0, MH.demo.x1, MH.demo.y1, 1],
    // Only a piece of its southern border answers, next to where one stands to look at it: the tiles
    // themselves are floor to walk on (a third of the hall used to mean "look at the floor").
    pick: [168, MH.demo.y1 - 7, 0, 216, MH.demo.y1 + 3, 1],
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
          if (reiheDone(s)) return c.say(liveDone(s) ? 'Hinter der Scheibe: das Pult, auf der Fensterbank fünf kleine Pinguine in einer Reihe, und der sechste oben auf dem Pult. Er winkt. Vermutlich ein Federwerk.' : 'Hinter der Scheibe: das Pult, und auf der Fensterbank sechs kleine Pinguine in einer Reihe. Einer winkt. Vermutlich ein Federwerk.');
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
      points: [{ x: 291, y: 42 }, { x: 304, y: 30 }, { x: 302, y: 38 }],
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
      name: 'Kiste',
      points: [{ x: 272, y: 250 }],
      hotspot: top(CRATES_BOX),
      // One crate, as the picture shows it, with the lettering that is painted on it.
      verbs: () => [say('Eine Holzkiste mit der Aufschrift ANLIEFERUNG. Angeliefert ist sie. Abgeholt hat sie nie jemand.')],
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
        look(async (c) => c.say('Eine Besucherbank. Die Sitzfläche ist blank gewetzt.'), false),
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
      interact: { name: l.name, points: [l.at], hotspot: top(l.pick ?? l.b, 2), pick: l.pick && box(l.pick), verbs: () => [look(async (c) => c.say(l.text(c.state)))] },
    }),
  ),
  // The gate frame stands in front of whoever walks through it: `tall` shows the player's outline there.
  { id: 'postA', box: box(GATE.postA), texture: () => MHK.postA, tall: true },
  { id: 'postB', box: box(GATE.postB), texture: () => MHK.postB, tall: true },
  { id: 'lintel', box: box(GATE.lintel), texture: () => MHK.lintel, tall: true },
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
    c.look('vtgm');
    await c.say(
      RM('„Ich stand hier unten und wusste nicht weiter. Und dann hat jemand geantwortet.“', 'soft'),
      VT('“That is what the button is for.”', 'Dafür ist der Knopf da.', 'soft'),
      RM('„Ja. Aber jetzt weiß ich es auch von dieser Seite.“', 'soft'),
    );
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
    {
      exit: 'rangier',
      name: 'Rangierboden',
      box: [MH.L - 4, MH.gate.y0, 0, MH.L, MH.gate.y1, MH.gate.h],
      hotspot: { x: MH.L, y: 144, z: 76 },
      // "Das Ding" only for whoever has pressed the button while the bell still stood over there.
      look: (s) => (eastDone(s) ? 'Das große Tor zum Rangierboden. Das Pult ist oben angekommen.' : s.flag('k1.button') ? 'Das große Tor zum Rangierboden. Von dort kam das Ding.' : 'Das große Tor zum Rangierboden. Dahinter brummt der Boden.'),
    },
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
      // Before the reunion they wait by the radiator; after the first test they sit by the bench.
      at: (s) => (!met(s) ? { ...REMI_WAIT, facing: 'se' } : s.flag('k1.shift') || s.flag('k1.quiet') ? { x: 104, y: 236, facing: 'se' } : null),
      interact: { name: 'R-3MI', verbs: () => [{ id: 'talk', label: 'Ansprechen', primary: true, run: (c) => talkHosts(c, 'r3mi') }] },
    },
    {
      id: 'vtgm',
      kind: 'vtgm',
      x: VTGM_SPOT.x,
      y: VTGM_SPOT.y,
      facing: 'sw',
      when: () => true,
      at: (s) => (!met(s) ? { ...VTGM_WAIT, facing: 'se' } : s.flag('k1.shift') || s.flag('k1.quiet') ? { x: 138, y: 236, facing: 'sw' } : null),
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
              await talk(c, GUN_HALL);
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
    anim.heart = false;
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


/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
musterhalle.guests = ['gun', 'zottl'];
