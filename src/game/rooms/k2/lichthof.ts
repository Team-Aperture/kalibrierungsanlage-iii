/**
 * KAPITEL 2 · PLACE 4 – LICHTHOF (Ebene 2). A chandelier of lost things hangs crooked in
 * front of the last locked door of the house (Rätsel 4 and 5). Before anybody goes up to
 * the roof, H1 and HATZZ fetch R-3MI out of the lift, and then everybody wants to come
 * along on a platform for two (Rätsel 6).
 */

import Phaser from 'phaser';
import { LH } from '../../../content/rooms/k2.layout';
import { H1, HZ, L, ME, N, R, RM, SYS, VT, ZO } from '../../../content/k1/lines';
import { gunStage, GUN_TOPICS, REMI_TOPICS, remiStage, VTGM_TOPICS, vtgmStage, zottlStage, ZOTTL_TOPICS } from '../../../content/k2/talks';
import { ARROWS_BOX, CHANDELIER_BOX, dapples, LBENCH_BOX, LEAF_BOX, LH_LIGHTING, LHK, lichthofJobs, moonbeams, morningPanes, SUNBEAMS, WINCH_BOX } from '../../../art/rooms/k2/lichthof';
import { indicesToCanvas } from '../../../art/light';
import { PALETTE_U32 } from '../../../art/palette';
import type { GameState } from '../../../state/gameState';
import { welsHut } from '../../k2/hut';
import { talk, type Stage, type Topic } from '../../k1/talk';
import { openBuehne, openLeuchter, openSchloss } from '../../k2/panels';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { around, box, dawn, doorOpen, fly, gathered, hasLenses, hasSeal, k2Room, level, look, mangel, rect, remiOut, say, staged, troupe, upstairs, type K1RoomSpec } from './common';

type Spot = NonNullable<K1RoomSpec['cast']>[number];

const CH = LH.chandelier;
const RD = LH.round;
/** The chandelier hangs under the roof and is switched on. */
const raised = (s: GameState): boolean => s.flag('k2.leuchter');
/** Seal and lenses are in the door. */
const fitted = (s: GameState): boolean => s.flag('k2.linsen.drin') || doorOpen(s);
/** The round door has rolled aside. */
const through = (s: GameState): boolean => s.flag('k2.tuer');

const leafKey = (s: GameState): string => (fitted(s) ? LHK.leaf1 : LHK.leaf0);
const chandelierKey = (s: GameState): string => (raised(s) ? LHK.an : level(s) ? LHK.gerade : LHK.schief);

function placeLeaf(c: ScriptCtx, k: number): void {
  const d = (LH.leaf.open - RD.x) * k;
  const b = box(LEAF_BOX);
  c.scene.movePropTo('leaf', { ...b, x0: b.x0 + d, x1: b.x1 + d }, leafKey(c.state), { dx: Math.round(d), dy: Math.round(d / 2) });
}
function placeChandelier(c: ScriptCtx, k: number): void {
  const d = Math.round((CH.high - CH.low) * k);
  const b = box(CHANDELIER_BOX);
  c.scene.movePropTo('chandelier', { ...b, z0: b.z0 + d, z1: b.z1 + d }, chandelierKey(c.state), { dx: 0, dy: -d });
  // The winch swallows the chain from above, so it gets shorter at its lower end.
  const chain = c.scene.propImage('chain');
  if (chain) chain.setCrop(0, 0, chain.width, Math.max(0, chain.height - d));
}

// ---------------------------------------------------------------- arrival

async function arrival(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 40, y: 90, z: 60 }, rm ? 200 : 1500);
    await Promise.all([fly(c, 'hatzz', 34, 66, { face: 'nw' }), fly(c, 'h1', 58, 58, { face: 'nw' })]);
    await c.say(
      HZ('„Fenster! Da sind sie! Fenster mit Himmel dahinter! Ich hab es euch doch gesagt!“', 'froh'),
      N('Die Halle ist so hoch, dass das Mondlicht oben hereinfällt und bis zum Boden eine Weile braucht. Zum ersten Mal, seit du diese Anlage kennst, kannst du von drinnen nach draußen gucken.'),
      ME('„Da hinten ist die Haltestelle. Die Lampe brennt noch.“'),
      H1('„Hier haben wir abends oft gestanden. HATZZ hat die Sterne gezählt, und ich habe nachgezählt.“'),
      HZ('„Es hat kein einziges Mal gestimmt!“', 'froh'),
    );
    c.look('h1', CH);
    c.look('hatzz', CH);
    c.face('SE');
    await c.panTo({ x: 212, y: 84, z: 40 }, rm ? 200 : 1600);
    await c.say(
      N('Mitten in der Halle hängt ein Leuchter. Er hängt so tief, dass man ihn streicheln könnte, und so schief, dass man es lieber lässt.'),
      ME('„Ist das … eine Gießkanne?“'),
      H1('„Und ein Gummistiefel. Und ein Teekessel. Eigentlich sollte es Kristall werden. Aber Kristall war aus, und im Fundbüro war noch so viel übrig.“'),
      HZ('„Da ist eine BOWLINGKUGEL dran! Das ist der beste Leuchter, den ich kenne!“', 'froh'),
      H1('„Beim Vorab-Lauf hat HATZZ noch darunter durchgepasst. Seitdem ist der Leuchter weitergerutscht. Und leider ist dahinter die Tür.“', 'skeptisch'),
      N('Hinter dem Leuchter sieht man ein Stück von einer runden Tür. Ungefähr ein Drittel. Der Rest ist Gießkanne.'),
      ME('„Kann man ihn nicht einfach hochziehen?“'),
    );
    await c.panTo({ x: 280, y: 44, z: 26 }, rm ? 200 : 900);
    c.sfx('deny');
    await c.say(
      SYS('WINDE GESPERRT. GRUND: SCHIEFLAGE.', 'WINDE'),
      H1('„Da ist der Haken. Also, der andere Haken. Die Winde zieht nur, was gerade hängt. Und gerade hängt er erst, wenn auf beiden Seiten gleich viel zieht.“'),
      ME('„Dann hängen wir die Sachen eben um.“'),
      HZ('„JA! Wir dekorieren!“', 'froh'),
      H1('„Wir rechnen. … Und ein bisschen dekorieren wir auch.“', 'froh'),
      ...(hasSeal(c.state) && hasLenses(c.state) ? [] : [H1('„Das Praktische ist: Dafür brauchen wir weder ein Siegel noch Linsen. Das können wir jetzt schon machen.“')]),
    );
    c.setFlag('k2.lh');
    await c.followPlayer(rm ? 200 : 900);
  });
}

// ---------------------------------------------------------------- the chandelier

/** What is still missing for the round door, from where the three stand now. */
function next(s: GameState) {
  if (hasSeal(s) && hasLenses(s)) return [H1('„Und die Tür ist frei. Das Siegel haben wir, die Linsen haben wir. Ich glaube, jetzt sind wir dran.“', 'froh'), HZ('„TÜR! TÜR! TÜR!“', 'froh')];
  if (hasSeal(s)) return [H1('„Und die Tür ist frei. Es fehlen nur noch die vier Linsen, und die liegen im Fundbüro. Eine Ebene tiefer.“'), HZ('„Wir kommen gleich wieder, Leuchter! Bleib so!“', 'froh')];
  if (hasLenses(s)) return [H1('„Und die Tür ist frei. Es fehlt nur noch das Prüfsiegel. Dafür müssen wir auf die Prüfstrecke, Ebene null.“'), HZ('„Wir kommen gleich wieder, Leuchter! Bleib so!“', 'froh')];
  return [H1('„Und die Tür ist frei. Für die brauchen wir jetzt noch das Prüfsiegel von Ebene null und die Linsen aus dem Fundbüro, Ebene eins.“'), HZ('„Wir kommen gleich wieder, Leuchter! Bleib so!“', 'froh')];
}

async function hang(c: ScriptCtx): Promise<void> {
  if (await openLeuchter(c)) await raise(c);
}

async function raise(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    void c.panTo({ x: 232, y: 80, z: 60 }, rm ? 200 : 1000);
    await Promise.all([c.walkTo(196, 108), fly(c, 'h1', 166, 104, { face: 'se' }), fly(c, 'hatzz', 292, 56, { face: 'sw' })]);
    c.scene.player.faceTowards(CH.x, CH.y);
    c.sfx('beep');
    await c.say(
      SYS('SCHIEFLAGE BEHOBEN. WINDE FREI.', 'WINDE'),
      HZ('„An der Winde ist ein Hebel! Schon wieder ein Hebel! Zwei Hebel an EINEM Abend! Darf ich?“', 'froh'),
      H1('„Aber langsam, HATZZ. Das ist ein sehr großer Leuchter. Bitte ganz, ganz langsam.“', 'skeptisch'),
      HZ('„Ich mach ganz langsam!“', 'froh'),
      N('HATZZ macht es nicht langsam.'),
    );
    c.actor('hatzz')?.face('nw');
    void c.act('hatzz', 'druecken');
    c.sfx('switch');
    const steps = rm ? 1 : 40;
    for (let i = 1; i <= steps; i++) {
      const k = i / steps;
      placeChandelier(c, k * k * (3 - 2 * k));
      if (i % 4 === 1) c.sfx('ratchet', { volume: 0.55 });
      await c.wait(rm ? 100 : 45);
    }
    c.sfx('thud', { volume: 0.5 });
    if (!rm) c.scene.cameras.main.shake(180, 0.003);
    void c.panTo({ x: 206, y: 100, z: 66 }, rm ? 200 : 1200);
    await c.wait(rm ? 200 : 900);
    c.sfx('powerUp', { volume: 0.7 });
    c.setFlag('k2.leuchter');
    placeChandelier(c, 1);
    c.actor('hatzz')?.face('sw');
    await c.wait(rm ? 200 : 1100);
    await c.say(
      N('Oben unter dem Dach geht eine Lampe an, und dann noch eine. Das Licht fällt durch eine Gießkanne und durch einen Taucherhelm, und auf dem Boden liegen auf einmal hundert kleine helle Punkte.'),
      N('Einen Moment lang sagt niemand etwas. Nicht einmal HATZZ.'),
      H1('„Auf unserem Zettel stand: ‚Da hängt etwas sehr Großes sehr schief.‘ Und zurück kam: ‚Das ist so gewollt.‘“'),
      ME('„Und jetzt?“'),
      H1('„Jetzt ist es so gewollt.“', 'froh'),
      HZ('„Wir schreiben einen neuen Zettel! ‚Da hängt etwas sehr Großes sehr GERADE!‘“', 'froh'),
      ...next(c.state),
    );
    await c.followPlayer(rm ? 200 : 900);
  });
}

// ---------------------------------------------------------------- the round door

async function insert(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: RD.x, y: 14, z: 26 }, rm ? 200 : 900);
    await Promise.all([c.walkTo(RD.x, 32), fly(c, 'h1', RD.x - 30, 24, { face: 'se' }), fly(c, 'hatzz', RD.x + 30, 24, { face: 'sw' })]);
    c.face('N');
    await c.say(N('In der Tür sitzen vier leere Gucklöcher: links, rechts, oben und unten. Darunter ist eine flache Mulde. Sie ist genau so groß wie eure Plakette.'));
    c.sfx('relay');
    await c.wait(rm ? 200 : 500);
    await c.say(
      SYS('SIEGEL ERKANNT. ZUSTAND: GEHT NOCH. WEITERMACHEN.', 'RUNDE TÜR'),
      HZ('„‚Weitermachen‘! Habt ihr gehört? Die Tür glaubt an uns!“', 'froh'),
      H1('„Das sagt sie zu allen.“', 'skeptisch'),
      HZ('„Dann glaubt sie eben an alle!“', 'froh'),
    );
    for (let i = 0; i < 4; i++) {
      c.sfx('cap', { volume: 0.7 });
      await c.wait(rm ? 80 : 280);
    }
    c.state.take('siegel');
    c.state.take('linsen');
    c.setFlag('k2.linsen.drin');
    await c.say(
      N('Vier Linsen, viermal klack. Auf einmal hat die Tür einen Blick. Er ist nicht unfreundlich. Nur sehr rund.'),
      SYS('BITTE MIT VIER AUGEN HINEINSEHEN.', 'RUNDE TÜR'),
      ME('„Also: H1 guckt links rein und HATZZ rechts. Und ich?“'),
      H1('„Du nimmst oben und unten.“'),
      ME('„Gleichzeitig?“'),
      HZ('„Dafür hast du doch zwei Augen!“', 'froh'),
      ME('„Die sitzen aber nebeneinander!“'),
      H1('„Nacheinander ist auch erlaubt. Ich habe die Vorschrift gelesen. Beide Seiten.“', 'froh'),
      H1('„Hinter den Linsen stehen Stifte, kurze und lange. Ein langer Stift versteckt alle kürzeren, die hinter ihm stehen. Deshalb sieht man durch jedes Loch eine andere Anzahl.“'),
      ME('„Und daraus finden wir heraus, wo welcher Stift stehen muss.“'),
      HZ('„Ich seh schon was! Ich seh zwei! Und eine Fussel!“', 'froh'),
      H1('„Die Fussel zählen wir nicht mit.“'),
    );
    await c.followPlayer(rm ? 200 : 500);
  });
  await peep(c);
}

async function peep(c: ScriptCtx): Promise<void> {
  if (await openSchloss(c)) await rollAside(c);
}

/** What the door says as long as the seal or the lenses are missing. */
async function refuse(c: ScriptCtx): Promise<void> {
  const s = c.state;
  c.sfx('deny');
  await c.say(SYS(hasSeal(s) ? 'SIEGEL VORHANDEN. LINSEN FEHLEN.' : hasLenses(s) ? 'LINSEN VORHANDEN. PRÜFSIEGEL FEHLT.' : 'PRÜFSIEGEL FEHLT. LINSEN FEHLEN.', 'RUNDE TÜR'));
  await c.say(
    hasSeal(s)
      ? H1('„Die Linsen liegen im Fundbüro. Ebene eins, bei Z0TTL-77.“')
      : hasLenses(s)
        ? HZ('„Das Siegel! Wir müssen noch auf die Prüfstrecke! Ebene null!“', 'froh')
        : H1('„Das Prüfsiegel gibt es auf der Prüfstrecke, Ebene null. Und die Linsen im Fundbüro, Ebene eins. Die Reihenfolge ist egal.“'),
  );
}

async function rollAside(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const { lift } = troupe(c);
  await staged(c, async () => {
    void c.panTo({ x: RD.x - 10, y: 14, z: 26 }, rm ? 200 : 900);
    await Promise.all([c.walkTo(RD.x, 34), fly(c, 'h1', RD.x - 30, 26, { face: 'se' }), fly(c, 'hatzz', RD.x + 30, 26, { face: 'sw' })]);
    c.face('N');
    c.sfx('solved');
    await c.say(
      SYS('VIER AUGEN. GESEHEN. BITTE AUFSCHLIESSEN.', 'RUNDE TÜR'),
      N('Die Kupferscheibe in der Mitte klappt zur Seite. Darunter sind zwei Schlüssellöcher, so dicht nebeneinander, dass man sie für eins halten könnte.'),
      HZ('„H1. H1! Das ist für ZWEI! Das ist für UNS!“', 'froh'),
      H1('„Ich sehe es. Ich gucke nur noch einmal hin, weil es so schön ist.“', 'froh'),
      ME('„Soll ich drehen?“'),
      H1('„Das musst du sogar. Ein Schlüssel kann eine Menge, aber umdrehen kann er sich nicht allein. Dafür braucht man immer jemanden.“'),
      HZ('„Auf drei! Eins, zwei …“', 'froh'),
    );
    c.sfx('relay');
    void c.act('hatzz', 'freude');
    await c.wait(rm ? 200 : 450);
    await c.say(N('Klack.'), H1('„Du wolltest doch bis drei zählen.“', 'skeptisch'), HZ('„Hab ich! Innerlich!“', 'froh'));
    c.sfx('relay');
    await c.wait(rm ? 200 : 500);
    await c.say(N('Klack.'));
    c.sfx('rail', { volume: 0.7 });
    const steps = rm ? 1 : 44;
    for (let i = 1; i <= steps; i++) {
      const k = i / steps;
      placeLeaf(c, k * k * (3 - 2 * k));
      if (i % 11 === 5) c.sfx('slat', { volume: 0.5, rate: 0.5 });
      await c.wait(rm ? 100 : 48);
    }
    c.sfx('thud', { volume: 0.7 });
    if (!rm) c.scene.cameras.main.shake(160, 0.003);
    await c.wait(rm ? 200 : 600);
    c.look('h1', { x: RD.x, y: 0 });
    c.look('hatzz', { x: RD.x, y: 0 });
    await c.say(
      N('Die runde Tür rollt zur Seite wie eine sehr große Münze. Dahinter ist ein Schacht, und von oben kommt kalte Luft herunter. Sie riecht nach draußen.'),
      H1('„Das war die letzte, oder? Die letzte verschlossene Tür im ganzen Haus.“', 'traurig'),
      ME('„Ich glaube schon.“'),
      N('Eine Weile sagt niemand etwas. Irgendwo tropft es, aber leise, als wollte es nicht stören.'),
      HZ('„Dann war es aber eine schöne.“', 'froh'),
      H1('„… Ja. Das war sie.“', 'froh'),
    );
    c.look('h1', { x: 40, y: 0 });
    c.look('hatzz', { x: 40, y: 0 });
    c.face('W');
    await c.panTo({ x: 60, y: 16, z: 28 }, rm ? 200 : 1200);
    await lift?.passNow('DIESMAL WIRKLICH! … NEIN.');
    void c.panTo({ x: RD.x - 10, y: 18, z: 26 }, rm ? 200 : 1200);
    c.look('h1');
    c.look('hatzz');
    await c.say(
      ME('„Da geht es also aufs Dach.“'),
      H1('„Mit der Lastenbühne, ja. Aber warte bitte noch kurz.“'),
      H1('„R-3MI fährt jetzt seit vier Stunden im Kreis. Und immer, wenn er oben durch das Dunkle kommt, singt er. Ganz leise. Ich glaube nicht, dass man das macht, wenn es einem gut geht.“', 'traurig'),
      HZ('„Ich dachte, er singt, weil er so ein schönes Lied kennt!“', 'erstaunt'),
      H1('„Ich möchte nicht auf einem Dach stehen und ihn unter mir singen hören. Kommst du mit zum Aufzug? Ich habe nämlich eine Idee.“'),
      HZ('„H1 hat eine Idee! VOR mir!“', 'erstaunt'),
    );
    c.setFlag('k2.tuer');
    await c.followPlayer(rm ? 200 : 900);
  });
}

// ---------------------------------------------------------------- getting off

const REMI: Spot = {
  id: 'r3mi',
  kind: 'r3mi',
  x: 78,
  y: 50,
  facing: 'sw',
  when: (s) => remiOut(s) && !upstairs(s),
  at: (s) => (gathered(s) ? { x: 276, y: 34, facing: 'sw' } : { x: 78, y: 50, facing: 'sw' }),
  interact: { name: 'R-3MI', verbs: () => [chat('r3mi', remiStage, REMI_TOPICS)] },
};
const VTGM: Spot = {
  id: 'vtgm',
  kind: 'vtgm',
  x: 46,
  y: 56,
  facing: 'se',
  when: (s) => remiOut(s) && !upstairs(s),
  at: (s) => (gathered(s) ? { x: 202, y: 46, facing: 'se' } : { x: 46, y: 56, facing: 'se' }),
  interact: { name: 'V-TGM', verbs: () => [chat('vtgm', vtgmStage, VTGM_TOPICS)] },
};
const ZOTTL: Spot = {
  id: 'zottl',
  kind: 'zottl',
  x: 282,
  y: 70,
  facing: 'sw',
  when: (s) => gathered(s) && !upstairs(s),
  interact: { name: 'Z0TTL-77', verbs: () => [chat('zottl', zottlStage, ZOTTL_TOPICS)] },
};
const GUN: Spot = {
  id: 'gun',
  kind: 'gun',
  x: 246,
  y: 82,
  facing: 'sw',
  when: (s) => gathered(s) && !upstairs(s),
  interact: { name: 'GUN1-BANDE', verbs: () => [chat('gun', gunStage, GUN_TOPICS)] },
};

function chat(id: string, stage: (s: GameState) => Stage, topics: Topic[] = []) {
  return {
    id: 'talk',
    label: 'Reden',
    primary: true,
    run: async (c: ScriptCtx) => {
      c.look(id);
      c.faceActor(id);
      await talk(c, stage(c.state), topics);
    },
  };
}

/** Puts somebody who has just come by lift onto the floor in front of it. */
function stepOff(c: ScriptCtx, spot: Spot, x: number, y = 11): void {
  const a = c.actor(spot.id) ?? c.addActor({ ...spot, x, y });
  a.setVisible(true);
  a.teleport(x, y, 'sw');
}

async function rescue(c: ScriptCtx): Promise<void> {
  const { lift } = troupe(c);
  if (!lift) return;
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 58, y: 24, z: 24 }, rm ? 200 : 900);
    await Promise.all([c.walkTo(62, 46), fly(c, 'h1', 34, 40, { face: 'se' }), fly(c, 'hatzz', 90, 38, { face: 'sw' })]);
    c.face('N');
    await lift.passNow('JETZT! … GLEICH!');
    await c.say(
      N('R-3MI hebt einen Fuß, hält ihn über die Kante und zieht ihn wieder zurück. Dann tut er so, als hätte er sich nur mal den Fuß ansehen wollen.'),
      HZ('„Fast! Das war doch fast ein Aussteigen!“', 'froh'),
      H1('„Das mit dem Fuß kenne ich. Das war ich.“', 'traurig'),
      ME('„Wie meinst du das?“'),
      H1('„Beim Vorab-Lauf, am allerersten Tag. HATZZ ist einfach hinausgehüpft, und ich war noch in der Kabine und habe überlegt. Und als ich mit dem Überlegen fertig war, war die Öffnung vorbei.“'),
      HZ('„Und dann kam H1 wieder vorbei! Und wieder! Und jedes Mal hat H1 gerufen: ‚Einen Moment noch!‘“'),
      ME('„Wie lange ging das so?“'),
      H1('„Sechs Runden. Und ich hatte die ganze Zeit recht! Man kann stolpern. Der Boden passt nur ganz kurz. Und wer ‚Weiterfahrt ungefährlich‘ an die Wand schreibt, hat selbst schon gezweifelt.“'),
      H1('„Das stimmt alles. Es hat mir nur überhaupt nicht geholfen.“', 'traurig'),
      ME('„Und wie bist du dann rausgekommen?“'),
      H1('„HATZZ ist wieder eingestiegen.“'),
      HZ('„Draußen war ja kein H1! Was soll ich denn draußen, wenn da kein H1 ist?“'),
      H1('„HATZZ hat mir nichts erklärt und hat mich auch nicht geschubst. HATZZ war einfach neben mir und hat gesagt: ‚Ich steig jetzt aus. Kommst du mit?‘“', 'froh'),
      N('H1 guckt zum Aufzug. Dann zu HATZZ. Dann noch einmal zum Aufzug.'),
      H1('„HATZZ? Denkst du gerade dasselbe wie ich?“'),
      HZ('„Nein! Überhaupt nicht! Aber ich komm mit!“', 'froh'),
    );
    await Promise.all([fly(c, 'h1', 25, 9, { face: 'ne' }), fly(c, 'hatzz', 36, 9, { face: 'ne' })]);
    await lift.board(0, [{ kind: 'h1', dx: -7, anim: 'idle_se' }, { kind: 'hatzz', dx: 7 }]);
    await c.wait(rm ? 300 : 1500);
    await c.say(N('Eine leere Kabine kommt vorbei. Dann noch eine. Du bist zum ersten Mal seit Stunden ganz allein und merkst, dass du das gar nicht mehr gewohnt bist.'));
    lift.shout('HALLO! IST HIER NOCH FREI?', 0, () => 60, 2600);
    await c.wait(rm ? 400 : 1800);
    await c.say(N('Das kam von ziemlich weit oben. Im Schacht klingt HATZZ wie drei HATZZ.'));
    // Down on the other side: three in a cabin for two.
    c.scene.player.faceTowards(66, 0);
    let said = 0;
    let z = 80;
    await lift.bring(
      1,
      [{ kind: 'h1', dx: -10, anim: 'idle_se' }, { kind: 'r3mi' }, { kind: 'hatzz', dx: 10 }],
      (at) => {
        z = at;
        if (said === 0 && z < 56) {
          said = 1;
          lift.shout('EINS!', 1, () => z, 900);
        } else if (said === 1 && z < 30) {
          said = 2;
          lift.shout('ZWEI!', 1, () => z, 900);
        } else if (said === 2 && z < 20) {
          // HATZZ does not wait for three.
          said = 3;
          lift.jump('hatzz');
          const h = c.actor('hatzz');
          h?.setVisible(true);
          h?.teleport(78, 12, 'sw');
          void fly(c, 'hatzz', 98, 32, { face: 'nw', speed: 110 });
        }
      },
      20,
    );
    for (const id of ['h1', 'hatzz']) c.actor(id)?.setVisible(true);
    c.actor('h1')?.teleport(56, 11, 'sw');
    if (rm) c.actor('hatzz')?.teleport(98, 32, 'nw');
    stepOff(c, REMI, 67);
    c.callout('h1', 'DREI!', 1300);
    c.sfx('step');
    await Promise.all([fly(c, 'h1', 38, 32, { face: 'se', speed: 60 }), c.move('r3mi', 68, 28, 'sw')]);
    c.sfx('step');
    await c.wait(rm ? 200 : 800);
    await c.say(
      RM('„Ich bin draußen.“', 'nervous'),
      RM('„Bin ich draußen? Der Boden bewegt sich gar nicht. Ist das richtig so?“', 'nervous'),
      ME('„Das ist richtig so. Das ist ein Fußboden. Du bist draußen, R-3MI.“'),
      RM('„Ich bin draußen. Ich bin DRAUSSEN!“', 'happy'),
      N('R-3MI umarmt zuerst dich, dann HATZZ, dann H1, dann ein Stück Wand und danach noch einmal dich.'),
      RM('„Vier Stunden! Und jedes Mal hab ich bis drei gezählt! Und bei drei hab ich dann gedacht: Zähl lieber noch mal nach, sicher ist sicher!“'),
      HZ('„Deshalb hüpf ich immer schon bei zwei!“', 'froh'),
      H1('„Zum Aussteigen muss man nicht mutig sein. Es reicht, wenn jemand mitkommt.“', 'froh'),
      N('H1 hört dem eigenen Satz noch einen Moment nach. Als hätte ihn gerade jemand anderes gesagt.'),
    );
    await lift.bring(0, [{ kind: 'vtgm' }]);
    stepOff(c, VTGM, 30);
    c.sfx('step');
    await c.move('vtgm', 86, 54, 'nw');
    c.look('r3mi', { x: 86, y: 54 });
    c.look('h1', { x: 86, y: 54 });
    c.look('hatzz', { x: 86, y: 54 });
    c.faceActor('vtgm');
    await c.say(
      VT('“You got off.”', 'Du bist ausgestiegen.', 'soft'),
      RM('„Ich bin ausgestiegen! Also, wir sind ausgestiegen, zu dritt. Aber einer davon war ich!“', 'happy'),
      VT('“I had just reached page four.”', 'Ich war gerade bei Seite vier.', 'deadpan'),
      RM('„Seite vier von was?“'),
      VT('“Lost property. One R-3MI.”', 'Verlustmeldung. Ein R-3MI.', 'deadpan'),
      RM('„Du hast mich als verloren gemeldet? Ich war doch die ganze Zeit da!“', 'nervous'),
      VT('“Every four minutes.”', 'Alle vier Minuten.', 'soft'),
      N('R-3MI nimmt das Formular. Bei „Wert“ war das Feld offenbar zu klein. Es geht am Rand weiter, einmal um das ganze Blatt herum.'),
      RM('„… Oh.“', 'soft'),
      VT('“It is only a form.”', 'Es ist nur ein Formular.', 'deadpan'),
      RM('„Darf ich das behalten?“', 'soft'),
      VT('“It is in triplicate.”', 'Es gibt drei Durchschläge.', 'amused'),
      HZ('„Und jetzt: DACH! Die Lastenbühne ist gleich hinter der runden Tür!“', 'froh'),
    );
    c.setFlag('k2.remi');
    void c.move('r3mi', REMI.x, REMI.y, 'sw');
    void c.move('vtgm', VTGM.x, VTGM.y, 'se');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- everybody

async function everybody(c: ScriptCtx): Promise<void> {
  const { lift } = troupe(c);
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: RD.x, y: 34, z: 20 }, rm ? 200 : 900);
    const remi = c.move('r3mi', 276, 34, 'nw');
    const vtgm = c.move('vtgm', 202, 46, 'ne');
    await Promise.all([c.walkTo(RD.x, 38), fly(c, 'h1', RD.x - 18, 24, { face: 'se' }), fly(c, 'hatzz', RD.x + 18, 24, { face: 'sw' })]);
    c.face('N');
    await c.say(
      N('Hinter der Tür steht die Lastenbühne: ein Brett mit Geländer, eine Kurbel und ein roter Knopf. Darüber ist nur noch Schacht, und ganz oben im Schacht sind Sterne.'),
      HZ('„Alle da? Dann können wir ja lo…“', 'froh'),
    );
    lift?.shout('HALT!', 0, () => 30, 1800);
    c.look('h1', { x: 40, y: 20 });
    c.look('hatzz', { x: 40, y: 20 });
    c.face('W');
    await c.panTo({ x: 66, y: 24, z: 24 }, rm ? 200 : 900);
    await lift?.bring(0, [{ kind: 'zottl', dx: -8 }, { kind: 'gun', dx: 7 }]);
    stepOff(c, ZOTTL, 24);
    stepOff(c, GUN, 38);
    c.sfx('step');
    c.callout('gun', 'NICHT OHNE UNS!', 1800);
    const a = c.actor('gun');
    const b = c.actor('zottl');
    const pace = [a?.speed ?? 42, b?.speed ?? 42];
    if (a) a.speed = 70;
    if (b) b.speed = 70;
    void c.panTo({ x: RD.x, y: 50, z: 20 }, rm ? 200 : 2600);
    await Promise.all([c.move('gun', GUN.x, GUN.y, 'ne'), c.move('zottl', ZOTTL.x, ZOTTL.y, 'nw'), remi, vtgm]);
    if (a) a.speed = pace[0];
    if (b) b.speed = pace[1];
    c.face('S');
    for (const id of ['h1', 'hatzz', 'r3mi', 'vtgm']) c.look(id, GUN);
    c.actor('gun')?.face('sw');
    c.actor('zottl')?.face('sw');
    await c.say(
      L('„Halt! Stopp! Nicht ohne uns!“'),
      R('„Wir sind gerannt. Also, gewatschelt. Aber in einem sehr hohen Tempo.“'),
      ZO('„Wir haben zugemacht! Das ganze Fundbüro! Es ist nämlich alles abgeholt!“', 'grin'),
      ME('„Alles? Auch die einzelnen Handschuhe?“'),
      ZO('„Die hab ich mitgenommen. Allein lassen wollte ich sie nicht.“', 'grin'),
      L('„Und uns hat auch jemand abgeholt!“'),
      R('„Das waren wir. Es ging sehr schnell. Wir kannten uns ja schon.“'),
      HZ('„Dann kommen ALLE mit aufs Dach! ALLE! H1, wir machen einen AUSFLUG!“', 'froh'),
      RM('„Aufs Dach? Was gibt es denn auf dem Dach?“', 'nervous'),
      HZ('„Eine DOSE!“', 'froh'),
      N('Es wird kurz still. Man merkt, dass „eine Dose“ bei den anderen noch nicht ganz dasselbe auslöst wie bei HATZZ.'),
      H1('„Wir haben sie am letzten Abend vom Vorab-Lauf da oben versteckt. Seitdem wartet sie darauf, dass jemand sie findet. Es hat nur noch niemand gesucht, weil niemand wusste, dass es sie gibt.“'),
      RM('„… Jetzt will ich sie auch sehen.“', 'soft'),
      VT('“Seven people. Two places.”', 'Sieben Leute. Zwei Plätze.', 'deadpan'),
      R('„Acht. Links und ich sind zwei.“'),
      VT('“You weigh one.”', 'Ihr wiegt eins.', 'deadpan'),
      L('„HA! Wir sind LEICHT!“'),
      HZ('„Dann fahren wir eben öfter! Ich fahr zuerst! Allein! Mit dem roten Knopf!“', 'froh'),
      VT('“What does the red button do?”', 'Was macht der rote Knopf?', 'neutral'),
      HZ('„Das will ich ja rausfinden!“', 'froh'),
      VT('“I see.”', 'Verstehe.', 'deadpan'),
      L('„Dürfen wir mit H1 fahren? H1 glänzt so schön!“'),
      R('„Wir haben zufällig einen Beutel dabei.“'),
      H1('„Nein, danke.“', 'erstaunt'),
      RM('„Ich fahr mit HATZZ! HATZZ hat bestimmt eine gute Idee!“', 'happy'),
      HZ('„Ich hab SIEBEN!“', 'froh'),
      VT('“No.”', 'Nein.', 'deadpan'),
      ZO('„Und GUN1-BANDE und ich machen die Bühne unterwegs ein bisschen schöner!“', 'grin'),
      L('„MIT GLITZER!“'),
      VT('“Also no.”', 'Auch nein.', 'deadpan'),
      ME('„Ich glaube, das müssen wir planen.“'),
      VT('“You and I can turn the crank. The others have no patience. Or no hands.”', 'Kurbeln können nur wir beide. Den anderen fehlt die Geduld. Oder die Hände.', 'amused'),
    );
    c.setFlag('k2.alle');
    c.actor('gun')?.face('ne');
    c.actor('zottl')?.face('nw');
    await c.followPlayer(rm ? 200 : 700);
  });
}

async function plan(c: ScriptCtx): Promise<void> {
  if (!(await openBuehne(c))) return;
  const n = c.state.k2.buehne.trips.length;
  await staged(c, async () => {
    c.refresh();
    troupe(c).crew?.setVisible(false);
    c.sfx('ratchet');
    // The last ride has taken you up as well, and the crank is on the platform.
    await c.say(N(`Nach ${n} Fahrten ist unten niemand mehr. Der rote Knopf ist noch heil, H1 ist noch da, und am Geländer klebt genau ein sehr kleines Herz.`));
    await c.changeRoom('dach', 'fromStage');
  });
}

// ---------------------------------------------------------------- props

/** What is going on outside, window by window. */
function outside(s: GameState): [string, string, string] {
  const wer = welsHut(s) ? 'ein sehr hoher Hut' : 'etwas sehr Großes';
  if (dawn(s))
    return [
      `Draußen liegt der Teich in der Morgensonne. Mitten darin zieht ${wer} einen sehr langsamen Kreis. Andere frühstücken um diese Zeit.`,
      // As the sunrise film told it: he stopped, switched the engine off and flashed his lights twice.
      'An der Haltestelle ist die Lampe ausgegangen. Der erste Bus ist schon weiter. Vorhin hat er dort gehalten, den Motor ausgemacht und zweimal mit dem Fernlicht geblinkt.',
      'Die Sterne sind weg. Auf dem Fensterbrett liegt noch der Zettel: „41“ und „NEIN, MEHR!!!“. Darunter steht jetzt: „1. Aber sehr nah.“',
    ];
  return [
    welsHut(s)
      ? 'Draußen liegt der Teich. Mitten darin zieht ein sehr hoher Hut einen sehr langsamen Kreis. Als er an der Mondspiegelung vorbeikommt, nickt er ihr kurz zu.'
      : 'Draußen liegt der Teich. Mitten darin zieht etwas sehr Großes einen sehr langsamen Kreis. Als es an der Mondspiegelung vorbeikommt, schwimmt es höflich außen herum.',
    'Zwischen den Bäumen brennt eine einzelne Lampe: die Haltestelle. Der letzte Bus ist schon lange weg, und der erste kommt morgen früh.',
    'Sterne. Du zählst bis dreiundzwanzig, dann kommst du durcheinander. Auf dem Fensterbrett liegt ein Zettel in zwei Handschriften: „41“ und „NEIN, MEHR!!!“',
  ];
}

const windows: PropDef[] = LH.windows.map((w, i) => ({
  id: `window${i}`,
  box: box([-2, w.y0, LH.windowZ.z0, 0, w.y1, LH.windowZ.z1]),
  texture: null,
  embedded: true,
  interact: {
    name: 'Fenster',
    points: [{ x: 14, y: (w.y0 + w.y1) / 2 - (i === 1 ? 14 : 0) }],
    hotspot: { x: 0, y: (w.y0 + w.y1) / 2, z: 74 },
    reach: 14,
    verbs: ({ state: s }) => [say(outside(s)[i])],
  },
}));

const planters: PropDef[] = LH.planters.map((b, i) => ({
  id: `planter${i}`,
  box: box(b),
  texture: () => LHK.planter + i,
  interact: {
    name: 'Farn',
    points: around(b, 9),
    hotspot: { x: (b[0] + b[3]) / 2, y: (b[1] + b[4]) / 2, z: 44 },
    verbs: () => [
      say(
        [
          'Ein Farn, der offenbar noch nie von Pflege gehört hat und trotzdem wächst. Im Topf steckt ein Blechschildchen: GEPRÜFT. ZUSTAND: GEHT NOCH.',
          'Noch ein Farn. In der Erde steckt eine kleine Gabel. Auf dem Stiel steht: „Falls jemand umrühren möchte. HATZZ“.',
          'Dieser Farn wächst schief in Richtung Fenster. Du drehst den Topf ein Stück herum, damit er auch mal etwas anderes sieht.',
        ][i],
      ),
    ],
  },
}));

const props: PropDef[] = [
  ...windows,
  ...planters,
  {
    id: 'leaf',
    box: box(LEAF_BOX),
    texture: leafKey,
    tall: true,
    interact: {
      name: 'Runde Tür',
      points: [
        { x: RD.x, y: 20 },
        { x: RD.x - 22, y: 20 },
        { x: RD.x + 22, y: 20 },
      ],
      hotspot: { x: RD.x, y: 0, z: 66 },
      reach: 14,
      enabled: (s) => raised(s) && !through(s),
      verbs: ({ state: s }) => {
        const see = look(async (c) => c.say('Eine runde Stahltür, größer als du, mit vier Gucklöchern und einer Kupferscheibe. Unten steht: NUR MIT VIER AUGEN. Von Hand ergänzt: „Zwei reichen nicht. Haben wir probiert. H1“.'), !(hasSeal(s) && hasLenses(s)));
        if (fitted(s)) return [{ id: 'use', label: 'Durch die Gucklöcher sehen', primary: true, run: peep }, see];
        if (hasSeal(s) && hasLenses(s)) return [{ id: 'use', label: 'Siegel und Linsen einsetzen', primary: true, run: insert }, see];
        return [{ id: 'use', label: 'Öffnen', primary: true, run: refuse }, { ...see, primary: false }];
      },
      // The lenses say themselves where they belong: taking them (or the seal) out of the bag and to the door does what the door's own verb does.
      accepts: (s, item) => (item === 'siegel' || item === 'linsen') && !fitted(s),
      onItem: async (c, item) => {
        if ((item !== 'siegel' && item !== 'linsen') || fitted(c.state)) return false;
        if (hasSeal(c.state) && hasLenses(c.state)) await insert(c);
        else await refuse(c);
        return true;
      },
    },
  },
  {
    id: 'chandelier',
    box: box(CHANDELIER_BOX),
    texture: chandelierKey,
    interact: {
      name: 'Leuchter',
      points: [
        { x: 222, y: 100 },
        { x: 186, y: 100 },
        { x: 258, y: 100 },
      ],
      hotspot: { x: CH.x, y: CH.y, z: 84 },
      reach: 16,
      enabled: (s) => !level(s),
      verbs: () => [
        { id: 'use', label: 'Dinge umhängen', primary: true, run: hang },
        look(async (c) => c.say('Ein Taucherhelm, ein Regenschirm, ein Teekessel, eine Bowlingkugel, eine Gießkanne, ein Gummistiefel und eine ganz normale Glühbirne. An jedem Ding hängt ein Zettel mit seinem Gewicht.'), false),
      ],
    },
  },
  {
    id: 'chain',
    box: { x0: CH.x - 3, y0: CH.y - 3, z0: CH.low + CH.h, x1: CH.x + 3, y1: CH.y + 3, z1: LH.H },
    texture: () => LHK.chain,
  },
  {
    id: 'winch',
    box: box(WINCH_BOX),
    texture: (s) => (level(s) ? LHK.winch1 : LHK.winch0),
    interact: {
      name: 'Winde',
      points: [
        { x: 306, y: 57 },
        { x: 290, y: 36 },
      ],
      hotspot: { x: 306, y: 36, z: 40 },
      reach: 12,
      verbs: ({ state: s }) => [
        level(s)
          ? say('Die Winde hält den Leuchter oben fest. Auf der Anzeige steht: GERADE. Das Lämpchen daneben ist grün und wirkt ein bisschen stolz.')
          : look(async (c) => {
              c.sfx('deny');
              await c.say(SYS('WINDE GESPERRT. GRUND: SCHIEFLAGE.', 'WINDE'), N('Die Winde lässt sich nicht bewegen. Erst muss der Leuchter gerade hängen.'));
            }),
      ],
    },
  },
  {
    id: 'stage',
    box: { x0: 204, y0: -20, z0: 0, x1: 260, y1: 0, z1: 62 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Lastenbühne',
      points: [
        { x: RD.x, y: 18 },
        { x: RD.x - 18, y: 18 },
        { x: RD.x + 18, y: 18 },
      ],
      hotspot: { x: RD.x, y: 0, z: 60 },
      reach: 14,
      enabled: through,
      verbs: ({ state: s }) => {
        const see = look(async (c) => c.say('Ein Brett mit Geländer, eine Kurbel, ein roter Knopf. Auf einem Schild steht: LASTENBÜHNE. MAX. 2 PERSONEN. KLAVIERE NUR SITZEND.'), false);
        if (upstairs(s)) return [{ id: 'use', label: 'Nach oben fahren', primary: true, run: (c) => c.changeRoom('dach', 'fromStage') }, see];
        if (gathered(s)) return [{ id: 'use', label: 'Fahrten planen', primary: true, run: plan }, see];
        return [
          {
            id: 'use',
            label: 'Nach oben fahren',
            primary: true,
            run: async (c) => {
              if (remiOut(c.state)) return everybody(c);
              await c.say(H1('„Gleich. Zuerst holen wir R-3MI. Stell dich mit uns an den Aufzug, dann zeige ich dir, was ich meine.“'));
            },
          },
          see,
        ];
      },
    },
  },
  {
    id: 'arrows',
    box: box(ARROWS_BOX),
    texture: () => LHK.arrows,
    interact: { name: 'Wegweiser', points: around(ARROWS_BOX, 10), hotspot: { x: 232, y: 154, z: 60 }, verbs: () => [look((c) => mangel(c, 'pfeil'))] },
  },
  {
    id: 'fake',
    box: box([LH.fake.x0, -2, LH.fake.z0, LH.fake.x1, 0, LH.fake.z1]),
    texture: null,
    embedded: true,
    interact: { name: 'Fenster mit Sonne', points: [{ x: 120, y: 15 }], hotspot: { x: 120, y: 0, z: 90 }, reach: 14, verbs: () => [look((c) => mangel(c, 'fenster'))] },
  },
  {
    id: 'step',
    box: { x0: LH.step.x0, y0: LH.step.y - 5, z0: 0, x1: LH.step.x1, y1: LH.step.y + 5, z1: 1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Vorsicht Stufe',
      points: [
        { x: 80, y: 100 },
        { x: 80, y: 76 },
      ],
      hotspot: { x: 80, y: 88, z: 8 },
      verbs: () => [look((c) => mangel(c, 'stufe'))],
    },
  },
  {
    id: 'bench',
    box: box(LBENCH_BOX),
    texture: () => LHK.bench,
    interact: {
      name: 'Bank',
      points: [{ x: 90, y: 196 }],
      hotspot: { x: 90, y: 212, z: 20 },
      verbs: () => [say('Eine Holzbank mit Blick auf die Fenster. In die Sitzfläche ist etwas eingeritzt, sehr ordentlich: „Hier haben wir gewartet. H1“. Und darunter, quer: „ICH NICHT! HATZZ“.')],
    },
  },
  {
    id: 'medallion',
    box: { x0: LH.medallion.x - 9, y0: LH.medallion.y - 9, z0: 0, x1: LH.medallion.x + 9, y1: LH.medallion.y + 9, z1: 1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Bodenkompass',
      points: [{ x: LH.medallion.x, y: LH.medallion.y }],
      hotspot: { x: LH.medallion.x, y: LH.medallion.y, z: 8 },
      verbs: () => [say('Ein Kompass aus Messing, in den Boden eingelassen. Am Nordpfeil steht mit Bleistift: „Stimmt. H1“. Am Südpfeil: „Stimmt auch. H1“. Am Ostpfeil: „HÜBSCH! HATZZ“.')],
    },
  },
  {
    id: 'lean',
    // Around the two lines of lettering, which stand between the front window and the end of the wall.
    box: box([-2, 184, 58, 0, 232, 86]),
    texture: null,
    embedded: true,
    interact: {
      name: 'Schild',
      points: [{ x: 13, y: 186 }],
      hotspot: { x: 0, y: 207, z: 88 },
      reach: 14,
      verbs: () => [say('BITTE NICHT ANLEHNEN.', 'Du lehnst dich an. Die Wand ist angenehm warm und genau im richtigen Winkel. Jetzt verstehst du das Schild.')],
    },
  },
];

/** Where the pictures below lie over the room. Their textures outlive the room, and so does this. */
const placed = new Map<string, { ox: number; oy: number }>();

/**
 * Paints an index picture once and puts it over the room. `make` is only asked while the texture is
 * missing: the beams alone cost a few dozen milliseconds, and the room is entered many times.
 */
function overlay(c: ScriptCtx, key: string, make: () => { idx: Uint8Array; w: number; h: number; ox: number; oy: number }, depth: number): Phaser.GameObjects.Image {
  const { textures } = c.scene;
  let at = placed.get(key);
  if (!at || !textures.exists(key)) {
    const o = make();
    if (!textures.exists(key)) textures.addCanvas(key, indicesToCanvas(o.idx, o.w, o.h, PALETTE_U32))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
    at = { ox: o.ox, oy: o.oy };
    placed.set(key, at);
  }
  return c.scene.addOverlay(key, at.ox, at.oy).setDepth(depth);
}

export const lichthof = k2Room({
  id: 'lichthof',
  title: 'Lichthof',
  L: LH.L,
  W: LH.W,
  bg: LHK.bg,
  lighting: LH_LIGHTING,
  lightingKey: (s) => (raised(s) ? 'lit' : 'dim'),
  jobs: lichthofJobs,
  props,
  solids: (s) => [
    rect(WINCH_BOX),
    rect(ARROWS_BOX),
    rect(LBENCH_BOX),
    ...LH.planters.map((b) => rect(b)),
    // Nobody squeezes past a crooked bowling ball.
    ...(raised(s) ? [] : [{ x0: 158, y0: 0, x1: 288, y1: 88 }]),
  ],
  arrivals: LH.arrivals,
  exits: [],
  ambience: () => 'hallQuiet',
  status: (s) => `EBENE 2 · LICHTHOF · ${through(s) ? 'RUNDE TÜR: OFFEN' : raised(s) ? 'LEUCHTER: GERADE' : 'LEUCHTER: SCHIEF'}`,
  cast: [REMI, VTGM, ZOTTL, GUN],
  zones: [
    { id: 'lift', rect: { x0: 10, y0: 0, x1: 104, y1: 62 }, active: (s) => through(s) && !remiOut(s), enter: rescue, triggerOnSpawn: true },
    { id: 'platform', rect: { x0: 196, y0: 0, x1: 268, y1: 46 }, active: (s) => through(s) && remiOut(s) && !gathered(s), enter: everybody },
  ],
  setup: (c) => {
    if (through(c.state)) placeLeaf(c, 1);
    if (raised(c.state)) placeChandelier(c, 1);
    const dim = overlay(c, 'lh.beams.dim', () => moonbeams(0.5), 8800);
    let lit: Phaser.GameObjects.Image | null = null;
    let spots: Phaser.GameObjects.Image[] = [];
    let t = 0;
    let shown = -1;
    const follow = (): void => {
      const on = raised(c.state);
      dim.setVisible(!on);
      if (!on || lit) return;
      const day = dawn(c.state);
      if (day) overlay(c, 'lh.panes', morningPanes, 1);
      lit = overlay(c, day ? 'lh.beams.day' : 'lh.beams.lit', () => (day ? moonbeams(0.24, SUNBEAMS) : moonbeams(0.3)), 8800);
      spots = ([0, 1, 2] as const).map((p) => overlay(c, `lh.dapples.${p}`, () => dapples(p), 4).setVisible(false));
    };
    follow();
    return {
      refresh: follow,
      update: (dt) => {
        if (!spots.length) return;
        t += dt;
        const k = c.settings.reducedMotion ? 0 : Math.floor(t / 0.9) % 3;
        if (k === shown) return;
        shown = k;
        spots.forEach((o, i) => o.setVisible(i === k));
      },
    };
  },
  onEnter: async (c) => {
    const s = c.state;
    if (!s.flag('k2.lh') && !level(s)) await arrival(c);
    if (level(s) && !raised(s)) await raise(c);
    if (doorOpen(s) && !through(s)) await rollAside(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
lichthof.guests = ['r3mi', 'vtgm', 'zottl', 'gun'];
