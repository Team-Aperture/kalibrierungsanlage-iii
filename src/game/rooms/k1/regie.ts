/**
 * KAPITEL 1 · PLACE 8 – REGIE. The booth above the hall, on the other side of the
 * glass. Here the player builds the first test ("Dein erster Versuch"), receives the
 * first hint request from the visitor button below, gives the hint (HINWEIS GEBEN)
 * and watches the first live test. The chapter ends here, on a voluntary action.
 */

import { hallToRegie, RG } from '../../../content/rooms/k1.layout';
import { BEIDE, BRAD, H1, HZ, L, ME, N, R, RM, SYS, VT, ZO } from '../../../content/k1/lines';
import { GUN_TOPICS, gunRegie, ZOTTL_TOPICS, zottlRegie } from '../../../content/k1/talks';
import { talk } from '../../k1/talk';
import { frigo } from './hauspost';
import { DOCCAM_BOX, FLAP_BOX, PIT_BUTTON_BOX, PIT_VIEWERS_BOX, RG_DESK_BOX, RG_LIGHTING, RGK, regieJobs, SILL_BOX, SILL_SLOT } from '../../../art/rooms/k1/regie';
import type { HeadPiece } from '../../../art/actors/penguins';
import { NAMEPLATES } from '../../../state/k1';
import type { GameState } from '../../../state/gameState';
import { BELLIES, bellySet, HEAD_NAMES, headSet, hintLine, identify, type Head } from '../../puzzles/versuch';
import { h } from '../../../ui/dom';
import { placeBird, setHead, waddle, type WorldBird } from '../../k1/birds';
import { openBench, openHintCam, showPhoto } from '../../k1/panels';
import type { ScriptCtx } from '../../script';
import type { ExitDef, PropDef } from '../types';
import { benchDone, box, gunAt, hintSent, k1, k1Room, liveDone, look, rect, reiheDone, say, shiftDone, zottlAt } from './common';

const exits: ExitDef[] = [{ id: 'stairs', rect: { x0: 0, y0: RG.door.y0 + 2, x1: 8, y1: RG.door.y1 - 2 }, approach: { x: 5.5, y: 26 }, to: 'hauspost', arrival: 'fromRegie' }];

const GUN_SPOT = { x: 58, y: 40 };
const ZOTTL_SPOT = { x: 90, y: 22 };
const R3MI_PIT = hallToRegie(236, 46);
const VTGM_PIT = hallToRegie(266, 52);
/** Where the straight way from the button to their places by the bench (hall 104/236 and 138/236) leaves the drawn floor. */
const R3MI_OUT = { x: 106, y: RG.pitY };
const VTGM_OUT = { x: 140, y: RG.pitY };
const BUTTON_PIT = { x: (PIT_BUTTON_BOX[0] + PIT_BUTTON_BOX[3]) / 2, y: PIT_BUTTON_BOX[4] + 10 };
/**
 * Where the live test's bird ends up: on the desk top at the operator's edge. Everything nearer the glass is
 * hidden behind the display sill and the birds on it; here the whole bird shows above their heads.
 */
const DESK_PERCH = { x: 140, y: 36, z: 18 };

const EN: Record<'A' | 'B' | 'C', string> = { A: 'bell', B: 'cup', C: 'feather' };
const DE: Record<'A' | 'B' | 'C', string> = { A: 'Glocke', B: 'Tasse', C: 'Feder' };
const SAMPLE: Head[] = [2, 3, 1, 3, 1, 2];

const anim = { button: false, flap: false, plate: false };
let birds: WorldBird[] = [];

const rehearsed = (s: GameState) => s.flag('k1.rehearsal');
const build = (s: GameState) => k1(s).bench.slots as Head[];
const hostsInPit = (s: GameState) => !s.flag('k1.quiet');
const followedGraffiti = (s: GameState) => s.flag('k1.graffiti.1') || s.flag('k1.heart.done') || s.flag('k1.graffiti.3');

function spawnBirds(c: ScriptCtx, heads: Array<Head | 0>): void {
  for (const b of birds) b.img.destroy();
  birds = BELLIES.map((e, i) => {
    const p = SILL_SLOT(i);
    return placeBird(c.scene, 'sill', e, heads[i] as HeadPiece, p.x, p.y, p.z, 'se');
  });
}

function showHeads(c: ScriptCtx, heads: Array<Head | 0>): void {
  birds.forEach((b, i) => setHead(c.scene, b, heads[i] as HeadPiece));
}

/** A draw from the concealed selector (persisted by the caller before any animation). */
function draw(except: number | null): number {
  const options = [0, 1, 2, 3, 4, 5].filter((i) => i !== except);
  return options[Math.floor(Math.random() * options.length)];
}

// ---------------------------------------------------------------- scenes

async function firstVisit(c: ScriptCtx): Promise<void> {
  c.setFlag('k1.rg.seen');
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    await c.panTo({ x: 150, y: 70, z: -10 }, rm ? 200 : 900);
    await c.say(
      c.state.flag('k1.rg.early')
        ? N('Jetzt sitzen auf dem Fensterbrett die sechs Postpinguine, jeder in seinem Fach. Die Schiene hat sie in der alten Reihenfolge gebracht.')
        : N('Die Regie. Ein schmaler Raum über der Halle, eine lange Scheibe, darunter der Vorführboden. Auf dem Fensterbrett stehen die sechs Postpinguine in ihren Fächern.'),
      N('Unten in der Halle stehen R-3MI und V-TGM, mit dem Rücken zur Scheibe.'),
    );
    await c.act('vtgm', 'fold');
    await c.say(N('V-TGM klappt den kleinen Vorschaumonitor zu. Mit Absicht.'), VT('“No peeking.”', 'Nicht spicken.', 'deadpan'));
    await c.followPlayer(rm ? 200 : 600);
    await c.say(
      L('„Das ist die Regie! Hier sitzt man, wenn man einen Test baut.“'),
      R('„Und hierhin kommt die Frage, wenn unten jemand nicht weiterweiß.“'),
      L('„Also, so geht dein Test: Wir ziehen heimlich einen von den sechs Vögeln. R-3MI sieht davon nur den Kopf.“'),
      R('„Und V-TGM nur den Bauch. Dann reden sie miteinander und sagen dir, welcher Vogel es ist.“'),
      BEIDE('„Und das muss bei jedem der sechs klappen. Ohne Raten.“'),
    );
    await sampleGag(c);
  });
}

/** Before the birds: the booth has its window and its desk, and nothing to do yet. */
async function earlyVisit(c: ScriptCtx): Promise<void> {
  c.setFlag('k1.rg.early');
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    await c.panTo({ x: 150, y: 70, z: -10 }, rm ? 200 : 900);
    await c.say(
      N('Die Regie. Ein schmaler Raum über der Halle, eine lange Scheibe, darunter der Vorführboden.'),
      N('Das Pult steht schon an seinem Platz. Auf dem Fensterbrett warten sechs leere Fächer, dahinter endet die Postschiene aus der Hauspost.'),
      N('Unten stehen R-3MI und V-TGM am Besucherknopf. Von hier oben sieht die Halle kleiner aus. Und näher.'),
    );
    await c.followPlayer(rm ? 200 : 600);
  });
}

async function sampleGag(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  showHeads(c, SAMPLE);
  await c.say(ZO('„Die Fabrik hat schon ein Muster gebaut. Mit Kopfteilen. Guck.“'), ZO('„Ich hab deinen Pinguin gefunden.“'));
  const a = birds[2];
  const b = birds[4];
  await waddle(c.scene, a, a.x, a.y - 2, a.z, rm ? 0 : 400, rm);
  await c.say(N('Einer rollt nach vorn.'), ZO('„Und deinen Pinguin hab ich auch gefunden.“'));
  await waddle(c.scene, b, b.x, b.y - 2, b.z, rm ? 0 : 400, rm);
  await c.say(N('Ein zweiter rollt nach vorn. Beide tragen eine Mütze, beide eine Feder. Beide winken.'), R('„Das ist derselbe Pinguin.“'), L('„Das sind zwei Pinguine.“'), R('„Die keiner auseinanderhalten kann.“'), ZO('„Dann bau du einen besseren.“', 'grin'));
  await waddle(c.scene, a, SILL_SLOT(2).x, SILL_SLOT(2).y, SILL_SLOT(2).z, rm ? 0 : 300, rm);
  await waddle(c.scene, b, SILL_SLOT(4).x, SILL_SLOT(4).y, SILL_SLOT(4).z, rm ? 0 : 300, rm);
  showHeads(c, k1(c.state).bench.slots as Array<Head | 0>);
  c.sfx('tink', { volume: 0.5 });
  await c.say(N('Z0TTL-77 nimmt alle Kopfteile wieder ab und legt sie auf die Werkbank am Pult: zwei Mützen, zwei Trichter, zwei Propeller.'));
  c.setFlag('k1.sample');
}

async function useBench(c: ScriptCtx): Promise<void> {
  const fair = await openBench(c);
  showHeads(c, k1(c.state).bench.slots as Array<Head | 0>);
  if (!fair) return;
  await c.cutscene(async () => {
    await c.say(L('„Er ist fair!“', 'beide_froh'), R('„Ich hab jeden Vogel durchprobiert. Jedes Mal genau einer.“'), ZO('„Er braucht noch einen Namen. Tests haben Namen.“'));
    await chooseNameplate(c);
    await rehearsal(c);
  });
}

async function chooseNameplate(c: ScriptCtx): Promise<void> {
  const photo = k1(c.state).photo.taken;
  const options = NAMEPLATES.filter((n) => n !== 'Amtlich unrund' || photo);
  const pick = await c.choose(options.map((n) => ({ id: n, label: `„${n}“` })), 'Namensschild für deinen Test:');
  k1(c.state).bench.plate = pick;
  c.persist();
  c.sfx('tink');
  const heart = /i/i.test(pick) ? 'Der i-Punkt ist ein kleines Herz.' : 'Mit Herz auf dem i, auch wenn es kein i gibt.';
  await c.say(N(`Z0TTL-77 beschriftet ein kleines Messingschild: „${pick}“. ${heart}`));
}

async function rehearsal(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const k = k1(c.state);
  if (k.hint.target === null) {
    k.hint.target = draw(null);
    c.persist();
  }
  await c.say(ZO('„Bevor es ernst wird: eine Probe. Mit einem Vogel. Nur zum Üben.“'), R('„Unten lassen sie es klingeln, wenn sie Hilfe wollen.“'), L('„Auch wenn sie keine brauchen.“'));
  await c.panTo({ x: R3MI_PIT.x, y: R3MI_PIT.y, z: R3MI_PIT.z }, rm ? 200 : 900);
  await c.say(RM('„Ich glaub, ich weiß schon, welcher es ist.“'), VT('“You just want to press it.”', 'Du willst nur auf den Knopf drücken.', 'deadpan'), RM('„Ja.“', 'happy'));
  await c.move('r3mi', BUTTON_PIT.x, BUTTON_PIT.y, 'ne');
  await c.act('r3mi', 'press');
  c.sfx('click');
  anim.button = true;
  anim.flap = true;
  c.refresh();
  await c.wait(rm ? 100 : 350);
  c.sfx('bell', { volume: 0.9 });
  await c.panTo({ x: RG_DESK_BOX[0] + 24, y: RG_DESK_BOX[1] + 8, z: 20 }, rm ? 200 : 700);
  await c.say(N('Klick. Auf deinem Pult antwortet die Glocke. In der Stille schiebt sich ein schmaler Papierstreifen heraus.'));
  c.sfx('paper');
  await c.app.openReader('LOCHSTREIFEN', ['#.##. .#..# ##.#. ..###', '', '~Dasselbe Muster wie auf T-07.', '~Die Signatur dieser Art von Ruf: ein neuer, hiesiger Ruf. Die gespeicherte Aufnahme liegt unberührt, wo sie war.'], true);
  anim.button = false;
  c.refresh();
  void c.move('r3mi', R3MI_PIT.x, R3MI_PIT.y, 'sw');
  c.setFlag('k1.rehearsal');
  c.app.ui.chapterTitle('HINWEIS ANGEFORDERT', '[ HINWEIS GEBEN ]', 3600);
  c.app.ui.setStatus('SEKTOR 1 · REGIE · HINWEIS ANGEFORDERT');
  await c.wait(rm ? 400 : 1600);
  await c.say(ZO('„Die Kamera ist an. Du entscheidest, was sie sehen.“'), R('„Nicht die Antwort.“'), L('„Etwas, womit man sie findet.“'));
  await c.followPlayer(rm ? 200 : 700);
}

async function giveHint(c: ScriptCtx): Promise<void> {
  const res = await openHintCam(c);
  if (!res) return;
  const rm = c.settings.reducedMotion;
  const k = k1(c.state);
  const b = build(c.state);
  const t = k.hint.target!;
  await c.cutscene(async () => {
    // The request is answered: the brass flag goes down now, not only at the next visit (setup shows it down then).
    anim.flap = false;
    c.refresh();
    c.sfx('whir');
    await c.say(N('Die Kamera surrt. Unten flackern auf den Sichtgeräten deine zwei Beispiele auf, eines nach dem anderen.'), SYS(hintLine(b, t), 'HINWEIS'));
    await c.panTo({ x: R3MI_PIT.x + 20, y: R3MI_PIT.y, z: R3MI_PIT.z }, rm ? 200 : 800);
    await c.say(
      RM('„Zwei Vögel. Aber es kann doch nur einer sein?“', 'nervous'),
      VT('“Look again. The first one has your headpiece. The wrong belly, though.”', 'Schau noch mal. Der erste hat dein Kopfteil. Aber den falschen Bauch.'),
      RM('„Ah! Und beim zweiten stimmt dein Bauch, aber der Kopf ist falsch.“'),
      RM('„Dann suchen wir den, bei dem beides stimmt!“', 'happy'),
    );
    const bird = birds[t];
    await waddle(c.scene, bird, bird.x, bird.y - 2, bird.z, rm ? 0 : 300, rm);
    await c.say(VT('“Correct.”', 'Richtig.', 'soft'));
    await waddle(c.scene, bird, SILL_SLOT(t).x, SILL_SLOT(t).y, SILL_SLOT(t).z, rm ? 0 : 300, rm);
    await c.followPlayer(rm ? 200 : 600);
    await c.say(L('„Dein erster Hinweis!“', 'beide_froh'), R('„Du hast nichts verraten, und sie sind trotzdem draufgekommen.“'), R('„Jetzt in echt. Ein anderer Vogel, und keiner von uns weiß, welcher.“'));
  });
}

async function liveTest(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const k = k1(c.state);
  const b = build(c.state);
  // Persist the draw before anything moves.
  if (k.live.target === null) {
    k.live.target = draw(k.hint.target);
    c.persist();
  }
  const t = k.live.target;
  // Each tester works only from their own partial view.
  const rCands = headSet(b, t);
  const vCands = bellySet(t);
  const head = HEAD_NAMES[b[t]];
  const belly = BELLIES[t];
  await c.cutscene(async () => {
    c.sfx('whir');
    await c.say(N('Der verdeckte Wähler rattert. Im hohen Sichtgerät erscheint für R-3MI nur eine Kopfbedeckung, im niedrigen für V-TGM nur ein Bauchzeichen.'));
    await c.panTo({ x: R3MI_PIT.x + 20, y: R3MI_PIT.y, z: R3MI_PIT.z }, rm ? 200 : 800);
    // No quotation marks in the bubbles: the 3 × 5 pixel font has none and would print a question mark for each.
    c.callout('r3mi', `${head.nom}!`, 1600);
    await c.wait(rm ? 200 : 700);
    c.callout('vtgm', `${EN[belly]}.`, 1600);
    await c.wait(rm ? 200 : 900);
    await c.say(
      RM(`„Bei mir ${head.art === 'die' ? 'eine' : 'ein'} ${head.nom}. Das tragen zwei: Nummer ${rCands[0] + 1} und Nummer ${rCands[1] + 1}.“`),
      VT(`“Mine: the ${EN[belly]}. Two of those as well. Number ${vCands[0] + 1} and number ${vCands[1] + 1}.”`, `Bei mir die ${DE[belly]}. Davon gibt es auch zwei. Nummer ${vCands[0] + 1} und Nummer ${vCands[1] + 1}.`),
    );
    const both = rCands.filter((x) => vCands.includes(x));
    const pick = both.length === 1 ? both[0] : identify(b, t)[0];
    await c.say(RM('„Dann ist es der, der bei uns beiden vorkommt.“'), VT(`“Number ${pick + 1}.”`, `Nummer ${pick + 1}.`), RM(`„Nummer ${pick + 1}!“`, 'happy'));
    const bird = birds[pick];
    await waddle(c.scene, bird, bird.x, bird.y - 3, bird.z, rm ? 0 : 300, rm);
    await c.followPlayer(rm ? 200 : 600);
    c.sfx('tink', { volume: 0.5 });
    await waddle(c.scene, bird, DESK_PERCH.x, DESK_PERCH.y, DESK_PERCH.z, rm ? 0 : 900, rm);
    // The nameplate appears beside the bird (drawn as part of the desk).
    anim.plate = true;
    c.refresh();
    // The heads' little motif (L asks, R answers) resolves here, quietly, at the desk.
    c.sfx('motif', { volume: 0.7 });
    await c.say(N(`Nummer ${pick + 1} watschelt über das Fensterbrett zum Pult und stellt das Namensschild neben sich: „${k.bench.plate}“.`));
    await c.act('gun', 'cuddle', true);
    await c.say(N('Die zwei Köpfe von GUN1-BANDE lehnen sich leise aneinander.'));
    k.live.done = true;
    c.persist();
    c.refresh();
    await c.wait(rm ? 300 : 1200);
    // The quiet moment is over: the held pose ends here, or the heads would lean together for the rest of the visit.
    c.actor('gun')?.play('idle');
    await c.say(L('„Es hat funktioniert! Dein Test hat funktioniert!“', 'beide_froh'), R('„Geh ruhig runter. Ich glaube, R-3MI möchte dir etwas sagen.“'), L('„Wir passen solange auf das Pult auf.“'));
  });
}

async function closeShift(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await c.cutscene(async () => {
    if (!c.state.flag('k1.quiet')) {
      await c.panTo({ x: R3MI_PIT.x, y: R3MI_PIT.y, z: R3MI_PIT.z }, rm ? 200 : 800);
      await c.act('r3mi', 'hold', true);
      await c.say(RM('„Weißt du, was ich gut fand?“', 'soft'), N('Unten dreht R-3MI den kleinen Pinguin in den Händen.'), RM('„Dass du mir nicht einfach den richtigen gezeigt hast.“', 'soft'), VT('“We figured it out ourselves. That was the good part.”', 'Wir sind selbst draufgekommen. Das war das Schöne daran.', 'soft'));
      c.setFlag('k1.quiet');
      // Both hosts step away from the visitor button and walk towards the bench, where the hall finds them
      // afterwards. The camera sees them set off and is back in the booth before they reach the edge of what
      // is drawn of the hall below: from up here that edge is out of the picture, so nobody vanishes in view.
      const off = Promise.all([c.move('r3mi', R3MI_OUT.x, R3MI_OUT.y, 'sw'), c.move('vtgm', VTGM_OUT.x, VTGM_OUT.y, 'sw')]);
      await c.wait(rm ? 300 : 1400);
      await c.followPlayer(rm ? 200 : 600);
      await off;
      c.removeActor('r3mi');
      c.removeActor('vtgm');
    }
    await c.say(
      N('Unten ist der Vorführboden leer. Nur das warme Licht liegt noch quer darüber.'),
      // The reunion's „… Hiii.“ comes back as the note R-3MI rehearsed with.
      ...(k1(c.state).reply === 'hiii' ? [N('Auf dem Besucherknopf liegt ein kleiner Zettel, zweimal gefaltet.')] : []),
    );
    await c.wait(rm ? 300 : 1400);
    c.sfx('bell', { volume: 0.6, rate: 1.2 });
    await c.say(N('Ding.'), N('Am Pult leuchtet eine andere Lampe. Auf ihr steht: FERNLEITUNG.'));
    await c.choose([{ id: 'take', label: 'Annehmen' }]);
    c.sfx('call', { volume: 0.6 });
    await c.say(
      BRAD('„… zu fragen.“'),
      ME('„Bitte?“'),
      BRAD('„‚Mein Verschluss rastet ein, ohne mich zu fragen.‘ Den Satz hab ich im Sommer angefangen. Dann war die Leitung tot, mittendrin. Ich hab mir gemerkt, wo ich war.“'),
      ME('„B-RADF1SH? Aus der Werkstatt mit dem Vierfach-Schloss?“'),
      BRAD('„Genau der. Ich prüf hier unten die Verschlüsse. Also, inzwischen eher die Scharniere. Abgeschlossen ist ja nichts mehr.“'),
      BRAD('„Außer einem. Und deshalb ruf ich an.“'),
    );
    c.sfx('tink', { volume: 0.5, rate: 1.5 });
    await c.wait(rm ? 100 : 420);
    c.sfx('tink', { volume: 0.5, rate: 1.9 });
    await c.say(
      N('Im Hintergrund klimpert etwas aus Metall. Gleich darauf klimpert es noch einmal, ein kleines Stück höher.'),
      HZ('„Ist es dran? Ist es dran? Frag, ob es kommt!“'),
      H1('„Du liegst auf meinem Schaft.“'),
      BRAD('„Hast du kurz Zeit? Ich hab hier jemanden, der dir was zeigen will.“'),
      ME('„Jemanden? Das klang nach zweien.“'),
      BRAD('„Das ist eine längere Geschichte. Die beiden klemmen fest, seit dem Sommer schon. Nichts Schlimmes, sie haben viel geschlafen. Aber allein krieg ich sie nicht los.“'),
      BRAD('„Dafür braucht es vier Augen, das ist Vorschrift. Ich hab eins. Ich hab extra noch mal nachgezählt.“'),
      ME('„Ich hätte zwei.“'),
      BRAD('„Siehst du. Und das vierte drücken wir zu.“'),
      BRAD('„Nimm den Umlaufaufzug, gleich hinter der Regie. Er hält nicht an. Das ist kein Fehler, der ist so. Du steigst einfach ein, wenn ein Boden vorbeikommt.“'),
    );
    c.setFlag('k1.shift');
    c.persist();
  });
  await c.app.chapterComplete({ record: hintRecord(c.state), stay: true });
}

/** A tiny record of the first given hint for the ending screen. */
function hintRecord(s: GameState): HTMLElement {
  const k = k1(s);
  const b = build(s);
  const t = k.hint.target ?? 0;
  return h(
    'div',
    { class: 'k1-record' },
    h('div', { class: 'k1-record-label', text: 'ERSTER GEGEBENER HINWEIS' }),
    h('div', { class: 'k1-record-plate', text: `„${k.bench.plate ?? 'Nach dir'}“` }),
    h('div', { class: 'k1-record-line', text: hintLine(b, t) }),
    h('div', { class: 'k1-record-build', text: `Aufbau: ${b.map((x) => HEAD_NAMES[x]?.nom ?? '–').join(' · ')}` }),
  );
}

// ---------------------------------------------------------------- the desk

async function deskLook(c: ScriptCtx): Promise<void> {
  const s = c.state;
  const k = k1(s);
  const lines = ['Das alte Hinweispult, jetzt an seinem Platz. Volles Herz nach rechts, Glocke obenauf, Mikrofon am Schwanenhals.'];
  if (!reiheDone(s)) lines.push('Der Testaufbau braucht Vögel. Die sitzen noch in der Hauspost.');
  // After the live test the plate stands where the picture shows it: beside the bird.
  if (k.bench.plate) lines.push(liveDone(s) && k.live.target !== null ? `Auf dem Pult steht Nummer ${k.live.target + 1}, daneben das Namensschild: „${k.bench.plate}“.` : `Vorn an der Kante das Namensschild: „${k.bench.plate}“.`);
  lines.push(k.photo.taken ? 'In einer Klammer am Rand steckt das Foto aus der Lacknische.' : 'Am Rand sitzt eine kleine, leere Bilderklammer. Als hätte jemand hier etwas fest eingeplant.');
  if (liveDone(s) && followedGraffiti(s)) lines.push('Auf der Bedienseite, genau da, wo eine ruhende Hand liegen würde, ist ein winziges Herz gemalt. Man sieht es nur, wenn man die Hand wegnimmt.');
  await c.say(...lines);
}

function deskVerbs(s: GameState) {
  const verbs = [];
  if (!reiheDone(s)) {
    // The birds are still in the Hauspost: look only.
  } else if (!s.flag('k1.sample')) verbs.push({ id: 'use', label: 'Werkbank', primary: true, run: async (c: ScriptCtx) => c.cutscene(() => sampleGag(c)) });
  else if (!benchDone(s)) verbs.push({ id: 'use', label: 'Test bauen', primary: true, run: useBench });
  else if (!rehearsed(s)) verbs.push({ id: 'use', label: 'Probe starten', primary: true, run: (c: ScriptCtx) => c.cutscene(() => rehearsal(c)) });
  else if (!hintSent(s)) verbs.push({ id: 'use', label: 'HINWEIS GEBEN', primary: true, run: giveHint });
  else if (!liveDone(s)) verbs.push({ id: 'use', label: 'Live-Test starten', primary: true, run: liveTest });
  else if (!shiftDone(s)) verbs.push({ id: 'use', label: 'Schicht abschließen', primary: true, run: closeShift });
  verbs.push(look(deskLook, verbs.length === 0));
  if (k1(s).photo.taken) verbs.push({ id: 'photo', label: 'Foto ansehen', primary: false, run: (c: ScriptCtx) => showPhoto(c, 'Das Foto aus der Lacknische, in seiner Klammer am Pult.') });
  if (benchDone(s)) verbs.push({ id: 'rename', label: 'Namensschild ändern', primary: false, run: chooseNameplate });
  return verbs;
}

const props: PropDef[] = [
  {
    id: 'desk',
    box: box(RG_DESK_BOX),
    texture: (s) => RGK.desk(k1(s).photo.taken, liveDone(s) || anim.plate),
    interact: {
      name: 'Hinweispult',
      points: [{ x: 136, y: 24 }],
      hotspot: { x: 136, y: 42, z: 30 },
      verbs: (ctx) => deskVerbs(ctx.state),
    },
  },
  {
    id: 'sill',
    box: box(SILL_BOX),
    texture: () => RGK.sill,
    interact: {
      name: 'Fensterbrett',
      points: [{ x: 110, y: 30 }],
      hotspot: { x: 140, y: 55, z: 26 },
      verbs: (ctx) => [
        say(
          reiheDone(ctx.state)
            ? 'Das Fensterbrett mit sechs nummerierten Fächern. Von unten sieht man die Vögel in voller Größe. Von hier oben sieht man vor allem ihre Hinterköpfe.'
            : 'Das Fensterbrett mit sechs nummerierten Fächern, alle leer. In jedem liegt ein kleines Kissen, schon etwas platt gesessen.',
        ),
      ],
    },
  },
  {
    id: 'doccam',
    box: box(DOCCAM_BOX),
    texture: () => RGK.doccam,
    interact: {
      name: 'Dokumentenkamera',
      points: [{ x: 182, y: 44 }],
      hotspot: { x: 182, y: 25, z: 36 },
      verbs: (ctx) => [
        rehearsed(ctx.state) && !hintSent(ctx.state) ? { id: 'use', label: 'HINWEIS GEBEN', primary: true, run: giveHint } : say('Eine kleine Dokumentenkamera mit drei runden Ständern. Der mittlere ist grün und trägt einen Zettel: NIE DEN RICHTIGEN.'),
      ],
    },
  },
  {
    id: 'flap',
    box: box(FLAP_BOX),
    texture: () => RGK.flap(anim.flap),
    interact: {
      name: 'Messingfahne',
      points: [{ x: 222, y: 40 }],
      hotspot: { x: 222, y: 52, z: 36 },
      verbs: () => [say('Die Rückseite des runden Fensters. Die kleine Messingfahne an ihrer Feder. Von hier sieht man, wer unten drückt.')],
    },
  },
  {
    id: 'button',
    box: box(PIT_BUTTON_BOX),
    texture: () => RGK.button(anim.button),
    interact: {
      name: 'Besucherknopf (unten)',
      points: [{ x: 226, y: 48 }, { x: 226, y: 42 }, { x: 212, y: 46 }],
      hotspot: { x: (PIT_BUTTON_BOX[0] + PIT_BUTTON_BOX[3]) / 2, y: (PIT_BUTTON_BOX[1] + PIT_BUTTON_BOX[4]) / 2, z: PIT_BUTTON_BOX[5] + 4 },
      verbs: () => [say('Unten, auf der anderen Seite der Scheibe: der Besucherknopf mit seiner Delle. Von hier oben sieht er klein aus. Wichtig, aber klein.')],
    },
  },
  { id: 'viewers', box: box(PIT_VIEWERS_BOX), texture: () => RGK.viewers },
  {
    id: 'monitors',
    // The three monitors as they are painted into the back wall (x 20…65, z 40…51).
    box: box([20, -2, 40, 65, 0, 51]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Monitore',
      points: [{ x: 42, y: 14 }],
      hotspot: { x: 42, y: 0, z: 46 },
      verbs: (ctx) => [
        say(
          hintSent(ctx.state)
            ? 'Drei Monitore. Auf dem mittleren steht: HINWEISE GEGEBEN: 1. HINWEISE ERHALTEN: — Das zweite Feld bleibt leer. So soll es sein.'
            : 'Drei Monitore. Links ein Bild der Halle, rechts eine Liste, in der Mitte ein blinkender Cursor hinter dem Wort HINWEIS.',
        ),
      ],
    },
  },
];

export const regie = k1Room({
  id: 'regie',
  title: 'Regie',
  L: RG.L,
  W: RG.W,
  bg: RGK.bg,
  lighting: RG_LIGHTING,
  jobs: regieJobs,
  props,
  pad: { top: 30, bottom: 10 },
  // The two hosts down in the hall belong in the picture, also on an upright phone.
  frameDown: 36,
  solids: () => [rect(RG_DESK_BOX), rect(SILL_BOX), rect(DOCCAM_BOX), rect(FLAP_BOX), { x0: 0, y0: RG.W - 4, x1: RG.L, y1: RG.W }],
  bounds: { x0: 0, y0: 0, x1: RG.L, y1: RG.W },
  arrivals: RG.arrivals,
  exits,
  doors: [{ exit: 'stairs', name: 'Treppe zur Hauspost', box: [-2, RG.door.y0, 0, 0, RG.door.y1, RG.door.h], hotspot: { x: 0, y: 26, z: 40 }, look: 'Die schmale Treppe hinunter zur Hauspost.' }],
  status: (s) =>
    `SEKTOR 1 · REGIE · ${shiftDone(s) ? 'SCHICHT ABGESCHLOSSEN' : liveDone(s) ? 'ERSTER TEST: BESTANDEN' : hintSent(s) ? 'HINWEIS GEGEBEN' : rehearsed(s) ? 'HINWEIS ANGEFORDERT' : benchDone(s) ? 'TEST: FAIR' : reiheDone(s) ? 'TEST: IM BAU' : 'FÄCHER: LEER'}`,
  cast: [
    {
      id: 'gun',
      kind: 'gun',
      x: GUN_SPOT.x,
      y: GUN_SPOT.y,
      facing: 'se',
      when: (s) => reiheDone(s) && gunAt(s) === 'regie',
      interact: {
        name: 'GUN1-BANDE',
        verbs: () => [
          {
            id: 'talk',
            label: 'Ansprechen',
            primary: true,
            run: async (c) => {
              c.faceActor('gun');
              if (c.state.flag('k1.frigo') && !c.state.flag('k1.frigo.told')) return frigo(c);
              await talk(c, gunRegie(c.state), GUN_TOPICS);
            },
          },
        ],
      },
    },
    {
      id: 'zottl',
      kind: 'zottl',
      x: ZOTTL_SPOT.x,
      y: ZOTTL_SPOT.y,
      facing: 'se',
      when: (s) => reiheDone(s) && zottlAt(s) === 'regie',
      interact: {
        name: 'Z0TTL-77',
        verbs: () => [
          {
            id: 'talk',
            label: 'Ansprechen',
            primary: true,
            run: async (c) => {
              c.faceActor('zottl');
              await talk(c, zottlRegie(c.state), ZOTTL_TOPICS);
            },
          },
        ],
      },
    },
    { id: 'r3mi', kind: 'r3mi', x: R3MI_PIT.x, y: R3MI_PIT.y, z: R3MI_PIT.z, facing: 'sw', solid: false, when: hostsInPit },
    { id: 'vtgm', kind: 'vtgm', x: VTGM_PIT.x, y: VTGM_PIT.y, z: VTGM_PIT.z, facing: 'sw', solid: false, when: hostsInPit },
  ],
  setup: (c) => {
    anim.button = false;
    anim.flap = rehearsed(c.state) && !hintSent(c.state);
    anim.plate = false;
    birds = [];
    if (reiheDone(c.state)) spawnBirds(c, c.state.flag('k1.sample') ? (k1(c.state).bench.slots as Array<Head | 0>) : [0, 0, 0, 0, 0, 0]);
    // The live test's bird stays on the desk, beside the nameplate.
    const t = k1(c.state).live.target;
    if (liveDone(c.state) && t !== null) {
      const b = birds[t];
      b.img.destroy();
      birds[t] = placeBird(c.scene, 'desk', BELLIES[t], (k1(c.state).bench.slots[t] ?? 0) as HeadPiece, DESK_PERCH.x, DESK_PERCH.y, DESK_PERCH.z, 'se');
    }
    return {
      destroy: () => {
        for (const b of birds) b.img.destroy();
        birds = [];
      },
    };
  },
  onEnter: async (c) => {
    if (reiheDone(c.state) && !c.state.flag('k1.rg.seen')) await firstVisit(c);
    else if (!reiheDone(c.state) && !c.state.flag('k1.rg.early')) await earlyVisit(c);
  },
});
