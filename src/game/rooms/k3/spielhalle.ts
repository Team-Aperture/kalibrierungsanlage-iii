/**
 * KAPITEL 3 · PLACE 5 – RAUM 3, SPIELHALLE. Neon, a carpet with comets, a list of records on
 * which one name stands suspiciously often. The third cabinet is Rätsel 3, "Springinsfeld".
 * In the corner, on a chain: DUNKELPROTOKOLL, which nobody has to play.
 */

import { SP } from '../../../content/rooms/k3.layout';
import { CR, H1, HZ, ME, N, RM, VOX, VT } from '../../../content/k1/lines';
import { remiStage3, remiTopics3, vtgmStage3, vtgmTopics3 } from '../../../content/k3/talks';
import { cabBox, CHANGER_BOX, CLAW_BOX, DUNKEL_BOX, HOCKEY_BOX, PRIZE_BOX, SCOUNTER_BOX, SEGG_BOX, spielJobs, SPK, SP_LIGHTING } from '../../../art/rooms/k3/spielhalle';
import type { GameState } from '../../../state/gameState';
import { openDunkel, openSpring } from '../../k3/panels';
import { marke } from '../../k3/szenen';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { anzahl, around, box, crowSpot, eggProp, fly, front, fuenfOffen, gameVerbs, k3Room, look, rect, right, say, spielmarken, springDone, staged, turn, vierOffen, visitorSpot, vtgmInHalle, withEgg } from './common';

const CROW = { x: 192, y: 62, facing: 'sw' as const };
const VTGM = { x: 56, y: 44, facing: 'sw' as const };
/** R-3MI, once the chain is off: as far from the dark cabinet as one can stand and still see it. */
const REMI = { x: 44, y: 88, facing: 'ne' as const };
const AT_CAB = { x: 169, y: 40 };
/** The chain is off. */
const offen = (s: GameState): boolean => s.flag('k3.dunkel.auf');

async function intro(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 130, y: 70, z: 40 }, rm ? 200 : 1600);
    await Promise.all([c.walkTo(116, 80), fly(c, 'h1', 92, 88, { face: 'ne' }), fly(c, 'hatzz', 92, 48, { face: 'ne', speed: 110 })]);
    c.faceActor('crow');
    turn(c, 'crow');
    await c.say(
      N('Es klingelt, es piept, es rattert, und auf dem Teppich fliegen Kometen. An der Wand steht in Leuchtschrift: NOCH EINE RUNDE.'),
      HZ('„Das ist der schönste Ort der WELT!“', 'froh'),
      H1('„Das ist der lauteste Ort der Welt.“', 'erstaunt'),
      HZ('„JA!“', 'froh'),
      CR('„Ich mag es trotzdem. Es ist die Sorte laut, bei der keiner etwas von einem will.“', 'freude'),
    );
    await c.panTo({ x: 58, y: 0, z: 66 }, rm ? 200 : 1100);
    c.face('N');
    await c.say(
      HZ('„Und GUCKT mal! Die Rekorde! Platz sechs! HZZ! Das bin ICH!“', 'froh'),
      H1('„Wir sind doch eben erst reingekommen.“', 'skeptisch'),
      HZ('„Ich war kurz VOR! Es war ein sehr kurzes Spiel!“', 'froh'),
      ME('„Und wer ist N3C? Der steht auf allen anderen Plätzen.“'),
    );
    await c.panTo({ x: 160, y: 60, z: 20 }, rm ? 200 : 1000);
    c.faceActor('crow');
    c.look('h1', CROW);
    c.look('hatzz', CROW);
    c.actor('crow')?.face('ne');
    await c.say(
      N('Alle gucken N3-CR0W an. N3-CR0W guckt an die Decke.'),
      CR('„Das ist eine sehr verbreitete Abkürzung.“', 'zu'),
      H1('„Wofür denn?“', 'skeptisch'),
      CR('„Für Verschiedenes. ‚Nicht Ernsthaft Chancenlos‘ zum Beispiel. Oder für jemanden, der zufällig genauso anfängt wie ich.“', 'zu'),
      ME('„Ich dachte, Archivare spielen nicht.“'),
      CR('„Das war, bevor ich Archivar war.“', 'trocken'),
      N('Er wischt mit dem Ärmel über den nächsten Automaten. Da ist kein Staub. Da ist vermutlich seit Jahren kein Staub mehr gewesen.'),
    );
    turn(c, 'crow');
    void c.panTo({ x: 172, y: 24, z: 34 }, rm ? 200 : 900);
    await c.say(
      CR('„Der hier ist es.“'),
      H1('„Auf dem Schild steht SPRING. Fehlt da hinten nicht etwas?“', 'skeptisch'),
      CR('„Auf so ein Leuchtschild passen sechs Buchstaben. Die Spiele hießen trotzdem, wie sie wollten. Der hier heißt SPRINGINSFELD.“', 'trocken'),
      HZ('„Und WELS 2 passt GENAU drauf! Sogar mit Leerzeichen!“', 'froh'),
      CR('„Ja. Er lässt es einen auch spüren.“', 'zu'),
      CR('„Springinsfeld läuft immer nur geradeaus, und er kann nicht stehen bleiben.“'),
      ME('„Und wie lenkt man ihn?“'),
      CR('„Gar nicht. Man kann nur die Welt so hinstellen, dass er ankommt.“', 'ernst'),
      CR('„Beim Stromausfall sind ihm die ganzen Teile herausgefallen. Trampoline, Schilder, Bretter. Sie lagen am Morgen alle unten im Münzfach.“'),
      CR('„Seitdem läuft er ins Leere, kommt oben wieder rein und läuft weiter.“'),
      H1('„Das ist ja schrecklich.“', 'traurig'),
      CR('„Ich habe lange darüber nachgedacht, ob es das ist. Ich bin zu keinem Ergebnis gekommen. Er lächelt nämlich die ganze Zeit.“', 'trocken'),
    );
    void c.panTo({ x: 40, y: 36, z: 28 }, rm ? 200 : 1200);
    turn(c, 'vtgm');
    await c.say(
      VT('“It is still here.”', 'Er ist noch da.', 'soft'),
      N('Ganz hinten in der Ecke steht V-TGM vor einem Automaten ohne Farbe und ohne Lampe. Er hängt an einer Kette. Daran klebt ein Zettel: DEFEKT.'),
      ME('„Ist das der, über den R-3MI nicht reden will?“'),
      VT('“We do not talk about it.”', 'Wir reden nicht darüber.', 'deadpan'),
      N('V-TGM macht eine kleine Pause.'),
      VT('“It has excellent lighting.”', 'Er hat eine hervorragende Beleuchtung.', 'soft'),
      H1('„Und ein Vorhängeschloss!“', 'froh'),
      CR('„Den müsst ihr nicht spielen. Er gehört nicht zu den fünf. Er gehört, wenn man ehrlich ist, zu gar nichts.“'),
    );
    c.setFlag('k3.halle');
    await c.followPlayer(rm ? 200 : 900);
  });
}

async function nachher(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 166, y: 34, z: 26 }, rm ? 200 : 700);
    const vt = !!c.actor('vtgm');
    await Promise.all([
      c.walkTo(AT_CAB.x, AT_CAB.y),
      c.move('crow', 206, 54, 'nw'),
      fly(c, 'h1', 146, 46, { face: 'ne' }),
      fly(c, 'hatzz', 162, 84, { face: 'ne' }),
      ...(vt ? [c.move('vtgm', 112, 66, 'ne')] : []),
    ]);
    c.face('N');
    c.sfx('win8');
    await c.say(
      N('Springinsfeld hüpft auf die Flagge zu, fasst sie an und bleibt stehen.'),
      N('Er bleibt einfach stehen.'),
      HZ('„Er STEHT!“', 'erstaunt'),
    );
    // Everybody turns away from the screen, so that one can see their faces.
    for (const id of ['h1', 'hatzz', 'crow', 'vtgm']) turn(c, id);
    await c.say(
      CR('„Ich wusste nicht, dass er das kann.“', 'staunen'),
      VOX('LÜFTUNG', '„Hast du das GESEHEN? Er STEHT!“'),
      VOX('LÜFTUNG, LEISER', '„Ich habe es gesehen. Und wir sind nicht da.“'),
      N('Alle gucken zum Lüftungsgitter hinauf. Das Lüftungsgitter tut so, als wäre nichts.'),
      CR('„Sie hat zwei Stufen. Stufe eins ist laut. Stufe zwei ist höflich.“', 'trocken'),
      N('Die kleine Figur auf dem Bildschirm dreht sich um und winkt. Dann setzt sie sich neben die Flagge und lässt die Beine baumeln.'),
      CR('„Früher habe ich ihn bestimmt vierhundertmal bis hierher gebracht. Bis ins vorletzte Bild. Das hier ist das letzte. Ich kannte das letzte gar nicht.“', 'staunen'),
      ME('„Du hast vierhundertmal gespielt und nie das Ende gesehen?“'),
      CR('„Ich habe immer kurz vorher aufgehört.“', 'zu'),
      H1('„Warum das denn?“'),
      CR('„Aus Höflichkeit. Ich wollte es nicht beenden, solange es mir noch gefällt.“', 'zu'),
      ...(vt
        ? [
            VT('“Towards whom?”', 'Wem gegenüber?', 'neutral'),
            N('N3-CR0W macht den Schnabel auf. Und dann wieder zu.'),
            VT('“Somebody drew that last picture. Then they waited for the first person to see it.”', 'Jemand hat dieses letzte Bild gemalt. Und dann darauf gewartet, dass es zum ersten Mal einer sieht.', 'soft'),
            CR('„So habe ich das noch nie betrachtet. Ich schreibe es mir auf.“', 'ernst'),
          ]
        : [
            H1('„Wem gegenüber?“', 'skeptisch'),
            N('N3-CR0W macht den Schnabel auf. Und dann wieder zu.'),
            CR('„Das ist eine sehr gute Frage. Ich schreibe sie mir auf.“', 'ernst'),
          ]),
      N('Er tut es wirklich, auf den Rand der Seite des Tages. Danach drückt er dir eine Marke in die Hand.'),
    );
    await marke(c, anzahl(c.state));
    c.setFlag('k3.luft');
    c.setFlag('k3.m3');
    await c.followPlayer(rm ? 200 : 600);
  });
  void c.move('crow', CROW.x, CROW.y, CROW.facing);
  void c.move('vtgm', VTGM.x, VTGM.y, VTGM.facing);
}

// ---------------------------------------------------------------- the cabinet nobody has to play

/** V-TGM never lets anybody open this one alone. */
async function vtgmDazu(c: ScriptCtx): Promise<void> {
  if (c.actor('vtgm')) return;
  c.addActor({ id: 'vtgm', kind: 'vtgm', x: 14, y: 138, facing: 'ne', radius: 6, guest: true });
  await c.move('vtgm', VTGM.x, VTGM.y, VTGM.facing);
}

async function kette(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const s = c.state;
  const blank = s.slot(2)?.inventory.includes('rohling') ?? false;
  await staged(c, async () => {
    void c.panTo({ x: 36, y: 40, z: 26 }, rm ? 200 : 900);
    await Promise.all([c.walkTo(30, 52), fly(c, 'h1', 50, 26, { face: 'sw' }), fly(c, 'hatzz', 62, 66, { face: 'nw' }), c.move('crow', 80, 58, 'nw'), vtgmDazu(c)]);
    c.face('N');
    c.look('vtgm', { x: 30, y: 52 });
    if (!s.flag('k3.dunkel.gefragt')) {
      await c.say(
        ME('„Da steht DEFEKT.“'),
        VT('“That is a lie. It works perfectly. That is the problem.”', 'Das ist gelogen. Er funktioniert einwandfrei. Das ist ja das Problem.', 'deadpan'),
        CR('„Ich wollte ‚zu gruselig‘ schreiben. Aber der Zettel war zu klein.“', 'trocken'),
        VT('“You do not have to. It is dark in there, it rains, and somebody is looking for you.”', 'Du musst nicht. Da drin ist es dunkel, es regnet, und jemand sucht dich.', 'soft'),
        ME('„Und wenn es mich findet?“'),
        VT('“If your papers are complete, it signs them. If they are not, it files you. There is a noise.”', 'Wenn deine Papiere vollständig sind, unterschreibt es sie. Wenn nicht, heftet es dich ab. Es gibt dabei ein Geräusch.', 'deadpan'),
        CR('„Das Geräusch ist der Grund für die Kette.“', 'trocken'),
      );
      c.setFlag('k3.dunkel.gefragt');
    }
    const pick = await c.choose(
      [
        { id: 'auf', label: '„Machen wir ihn auf.“' },
        { id: 'zu', label: '„Lieber nicht.“' },
      ],
      'Der Automat ist freiwillig. Er ist düster, und wer sich darin erwischen lässt, bekommt einen kurzen Schreck. Von der Geschichte verpasst man hier nichts.',
    );
    if (pick !== 'auf') {
      await c.say(VT('“That is a perfectly good answer.”', 'Das ist eine völlig richtige Antwort.', 'soft'));
      await c.followPlayer(rm ? 200 : 600);
      return;
    }
    if (blank)
      await c.say(
        H1('„Ein Vorhängeschloss. Und wir haben … Moment mal. Du hast doch noch den Rohling aus der Werkstatt!“', 'erstaunt'),
        N('Du greifst in die Pullovertasche. Er ist noch da. H1 peilt mit einem Auge, HATZZ hält ausnahmsweise still, und du feilst dreimal, genau da, wo die beiden hinzeigen.'),
        H1('„Bei einem Rohling weiß man nie vorher, wo er hingehört. Das ist ja gerade das Schöne an ihm.“', 'froh'),
        HZ('„Er gehört HIERHER! Er wusste es nur noch nicht!“', 'froh'),
      );
    else
      await c.say(
        H1('„Und wo ist der Schlüssel?“', 'froh'),
        N('N3-CR0W schlägt sein Buch auf. Zwischen zwei Seiten liegt ein kleiner schwarzer Schlüssel.'),
        CR('„Das ist mein Lesezeichen. Seite zweihundertdreizehn. ‚Meistens hat man mehr Angst vor der Tür als vor dem Zimmer.‘“', 'ernst'),
        H1('„Ein Schlüssel als Lesezeichen. Das ist entweder eine Kränkung oder eine Ehre.“', 'skeptisch'),
        CR('„Eine Ehre. Er hatte seit Jahren nichts vor, und so liegt er wenigstens zwischen guten Sätzen.“', 'trocken'),
      );
    c.sfx('cap', { volume: 0.8 });
    await c.wait(rm ? 150 : 500);
    c.sfx('clank', { volume: 0.7 });
    // From this flag on R-3MI belongs to the room. He is to come in by the arch, though, and not to
    // appear at his place: so he is already there when the flag is set, unseen, until his cue.
    c.addActor({ id: 'r3mi', kind: 'r3mi', x: 14, y: 138, facing: 'ne', radius: 6, guest: true });
    c.actor('r3mi')?.setVisible(false);
    c.setFlag('k3.dunkel.auf');
    c.scene.overrideLight = 'dunkel';
    c.refresh();
    await c.say(
      N('Die Kette fällt herunter. Der Bildschirm geht an, und zwar so, wie woanders etwas ausgeht. In der ganzen Spielhalle wird es dunkler.'),
      RM('„Ich hab’s GEHÖRT! Ich hab die KETTE gehört!“', 'nervous'),
    );
    c.actor('r3mi')?.setVisible(true);
    await c.move('r3mi', REMI.x, REMI.y, REMI.facing);
    await c.say(
      RM('„Ihr habt es AUFGEMACHT! Warum macht ihr denn so was AUF?“', 'nervous'),
      VT('“You designed the corridor.”', 'Du hast den Gang entworfen.', 'deadpan'),
      RM('„Und DU hast das AUGE entworfen!“', 'nervous'),
      VT('“It only wants a form signed.”', 'Es will doch nur ein Formular unterschrieben haben.', 'soft'),
      RM('„Das SIEHT man ihm aber nicht AN!“', 'nervous'),
      N('Einen Moment lang gucken alle auf den schwarzen Bildschirm. Es regnet darin.'),
    );
    c.scene.overrideLight = null;
    c.refresh();
    await c.followPlayer(rm ? 200 : 600);
  });
}

/** What V-TGM says while you play. R-3MI watches too, for as long as he is in the room: nobody comments from next door. */
function kommentar(c: ScriptCtx): (what: 'start' | 'auge' | 'blatt' | 'erwischt' | 'alle') => string | null {
  const said: Record<string, number> = {};
  const lines: Record<string, string[]> = {
    start: ['V-TGM: “It is supposed to be dark.” (Das soll so dunkel sein.)'],
    auge: ['V-TGM: “There. That is my favourite part.” (Da. Das ist meine Lieblingsstelle.)', 'R-3MI: „Es GUCKT! Es GUCKT schon wieder!“', 'V-TGM: “It is only checking its post.” (Es sieht nur nach seiner Post.)'],
    blatt: ['V-TGM: “Good. It has been looking for that one.” (Gut. Danach hat es gesucht.)', 'R-3MI: „Ich guck nicht hin! Sag mir, wenn es vorbei ist!“'],
    erwischt: [
      'V-TGM: “It filed you. Under ‘incomplete’.” (Es hat dich abgeheftet. Unter „unvollständig“.)',
      'R-3MI: „Ich hab’s GESAGT! Ich hab gesagt, es GUCKT nicht nur!“',
      'V-TGM: “Strictly speaking, you are a document now. It suits you.” (Streng genommen bist du jetzt ein Dokument. Es steht dir.)',
      'V-TGM: “It walks half as fast as you do. I would use that.” (Es geht halb so schnell wie du. Ich würde das ausnutzen.)',
      'R-3MI: „Bei mir ging das immer viel schneller! Ich war immer SOFORT abgeheftet!“',
      'V-TGM: “It has a very large folder. Do not worry about space.” (Es hat einen sehr großen Ordner. Mach dir um den Platz keine Sorgen.)',
    ],
    alle: ['V-TGM: “Now you have everything it ever wanted. Go and see it.” (Jetzt hast du alles, was es je wollte. Geh zu ihm hin.)'],
  };
  return (what) => {
    const here = c.actor('r3mi') ? lines[what] : lines[what].filter((l) => !l.startsWith('R-3MI'));
    const n = (said[what] = (said[what] ?? -1) + 1);
    return here[n] ?? null;
  };
}

async function dunkelSpielen(c: ScriptCtx): Promise<void> {
  await vtgmDazu(c);
  // Once the game is won, V-TGM belongs in the hall, but not before the talk after it.
  c.scene.keepActor('vtgm');
  c.app.audio.music('none');
  c.app.ambience('rain');
  const done = await openDunkel(c, kommentar(c));
  c.app.ambience('none');
  c.app.audio.music('spiel');
  if (done) await dunkelEnde(c);
}

async function dunkelEnde(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  // Whoever wins the cabinet a second time is not thanked a second time: the talk about it is told once.
  if (!c.state.flag('k3.dunkel.ende')) await staged(c, async () => {
    void c.panTo({ x: 40, y: 48, z: 24 }, rm ? 200 : 700);
    await Promise.all([c.walkTo(30, 52), fly(c, 'h1', 50, 26, { face: 'sw' }), fly(c, 'hatzz', 62, 66, { face: 'nw' }), vtgmDazu(c)]);
    if (!c.actor('r3mi')) c.addActor({ id: 'r3mi', kind: 'r3mi', ...REMI, radius: 6, guest: true });
    await c.say(
      N('Der Bildschirm wird langsam hell. Es ist kein schönes Licht, aber es ist eins.'),
      RM('„Es … es hat sich bedankt.“', 'soft'),
      VT('“Nobody ever got this far.”', 'So weit ist noch nie jemand gekommen.', 'soft'),
      RM('„Ich hab immer schon an der ersten Ecke ausgemacht. Ich hab gar nicht gewusst, dass danach noch was kommt!“', 'soft'),
      CR('„Das kommt vor.“', 'zu'),
      RM('„Und es wollte wirklich nur eine Unterschrift? Die GANZE ZEIT?“', 'nervous'),
      VT('“I told you. Every single time.”', 'Ich habe es dir gesagt. Jedes einzelne Mal.', 'amused'),
      HZ('„Ich fand es SÜSS!“', 'froh'),
      H1('„Ich hatte das Auge zu. Also: das eine.“'),
      CR('„Soll ich den Zettel ändern? DEFEKT stimmt ja nun nicht mehr.“'),
      N('V-TGM denkt nach. R-3MI denkt auch nach. Und dann sagt R-3MI, was V-TGM sagen wollte.'),
      RM('„Schreib: ‚Bitte nicht erschrecken. Es erschrickt sonst auch.‘“', 'soft'),
      VT('“Yes.”', 'Ja.', 'soft'),
    );
    c.setFlag('k3.dunkel.ende');
    await c.followPlayer(rm ? 200 : 600);
  });
  const beide = vtgmInHalle(c.state) && !!c.actor('vtgm');
  const remi = !!c.actor('r3mi');
  await Promise.all([remi ? c.move('r3mi', 12, 138) : null, beide ? c.wait(500).then(() => c.move('vtgm', 12, 138)) : null]);
  if (remi) c.removeActor('r3mi');
  if (beide) c.removeActor('vtgm');
}

// ---------------------------------------------------------------- props

/** What the lit signs say, and what the games are really called: a sign holds six letters. */
const CABS = [
  {
    name: 'KRÄHENFLUG',
    text: [
      'KRÄHENFLUG. Auf so ein Leuchtschild passen sechs Buchstaben, deshalb steht dort oben KRÄHEN.',
      'Man fliegt immer weiter nach rechts und weicht Schornsteinen aus. Rekord: N3C. Am Steuerknüppel ist der Lack ab.',
    ],
  },
  {
    name: 'BLITZ',
    text: [
      'BLITZ. Ein Blitz rennt durch ein Kabel und darf nirgends anecken. Auf dem Automaten klebt ein Schild: „Nichts für Ungeduldige.“',
      'Daneben klebt ein zweites, mit Filzstift geschrieben: „Das ist HATZZ!“',
    ],
  },
  null,
  {
    name: 'WELS 2',
    text: [
      'WELS 2. Der einzige lange Name in der Halle, der genau auf sein Schild passt. Man sieht dem Automaten an, dass er das weiß.',
      'Man schwimmt im Kreis und bleibt gelassen. Es gibt keinen Gegner, kein Ziel und keine Zeit. Angeblich war noch nie jemand schlecht darin. Der erste Teil steht als Kassette im Archiv. Er war für einen Automaten zu ruhig.',
    ],
  },
  {
    name: 'STAPELN',
    text: [
      'STAPELN. Auf dem Schild steht STAPEL, das N hat nicht mehr draufgepasst.',
      'Von oben fallen Kisten, und man muss sie ordentlich hinstellen. Wer eine Reihe voll hat, bekommt zur Belohnung mehr Kisten. H1 findet das unerträglich spannend.',
    ],
  },
];

const props: PropDef[] = [
  ...CABS.map(
    (cab, i): PropDef => ({
      id: cab ? `automat${i}` : 'spiel',
      box: box(cabBox(i)),
      texture: () => SPK.cab(i),
      interact: {
        name: cab ? cab.name : 'SPRINGINSFELD',
        points: front(cabBox(i), 10),
        hotspot: { x: (cabBox(i)[0] + cabBox(i)[3]) / 2, y: 20, z: 62 },
        reach: 13,
        verbs: cab
          ? () => [look(async (c) => (c.sfx('blip'), c.say(...cab.text)))]
          : gameVerbs({
              label: 'Springinsfeld spielen',
              done: springDone,
              open: openSpring,
              after: nachher,
              again: async (c) => c.say('Springinsfeld sitzt an der Flagge und lässt die Beine baumeln. Unten blinkt: „ER IST DA.“'),
              look: 'SPRINGINSFELD. Auf dem Leuchtschild hat es für SPRING gereicht. Eine kleine Figur mit rotem Hut läuft fröhlich ins Leere, fällt unten aus dem Bild und kommt oben wieder herein.',
              lookDone: 'SPRINGINSFELD. Auf dem Leuchtschild hat es für SPRING gereicht. Die kleine Figur mit dem roten Hut sitzt an der Flagge und lässt die Beine baumeln.',
            }),
      },
    }),
  ),
  {
    id: 'dunkel',
    box: box(DUNKEL_BOX),
    texture: (s) => (offen(s) ? SPK.dunkel1 : SPK.dunkel0),
    interact: {
      name: 'DUNKELPROTOKOLL',
      points: [...front(DUNKEL_BOX, 12), ...right(DUNKEL_BOX, 10)],
      hotspot: { x: 23, y: 26, z: 62 },
      reach: 15,
      verbs: ({ state: s }) =>
        offen(s)
          ? [
              { id: 'use', label: s.k3.dunkel.solved ? 'Noch einmal spielen' : 'Spielen (freiwillig)', primary: true, run: dunkelSpielen },
              look(async (c) => c.say(c.state.k3.dunkel.solved ? 'Auf dem Bildschirm ist ein Gang mit Licht. Ein rotes Auge sitzt an einem kleinen Tisch und stempelt sehr zufrieden.' : 'Ein schwarzer Automat, auf dessen Bildschirm es regnet. Darunter klebt ein Aufkleber: „Für den Pausenraum“.'), false),
            ]
          : [
              { id: 'use', label: 'Nach der Kette sehen', primary: true, run: kette },
              look(async (c) => c.say('Ein Automat ganz ohne Farbe. Auf dem Schild steht DUNKEL, und mehr möchte man im Grunde auch nicht wissen.', 'Eine Kette, ein Vorhängeschloss und ein Zettel: DEFEKT. Der Bildschirm ist fast aus. Fast.'), false),
            ],
    },
  },
  {
    id: 'wechsler',
    box: box(CHANGER_BOX),
    texture: () => SPK.changer,
    interact: {
      name: 'Geldwechsler',
      points: [{ x: 22, y: 96 }],
      hotspot: { x: 8, y: 96, z: 54 },
      reach: 14,
      verbs: () => [look(async (c) => c.say(N('WECHSEL. Man steckt einen Schein hinein und bekommt Marken heraus. Du steckst die Haltestellenquittung hinein. Der Automat gibt sie dir zurück und behält die Falten.'), H1('„Das ist ein sehr fairer Automat.“', 'froh')))],
    },
  },
  {
    id: 'hockey',
    box: box(HOCKEY_BOX),
    texture: () => SPK.hockey,
    interact: {
      name: 'Air-Hockey',
      points: around(HOCKEY_BOX, 10),
      hotspot: { x: 132, y: 118, z: 26 },
      reach: 14,
      verbs: () => [
        look(async (c) => {
          c.sfx('bump');
          await c.say(N('Du stupst den Puck an. Er gleitet hinüber, prallt ab und kommt zurück. Es steht 0:0, und dabei bleibt es auch.'), CR('„Seit sechs Jahren unentschieden. Ich spiele hier manchmal gegen die Lüftung.“', 'trocken'));
          if (!fuenfOffen(c.state))
            await c.say(
              VOX('LÜFTUNG', '„Wir FÜHREN!“'),
              VOX('LÜFTUNG, LEISER', '„Es steht null zu null.“'),
              CR('„Sie schummelt auch noch. Kein anderes Gerät im Haus streitet so gern über den Spielstand.“', 'trocken'),
            );
        }),
      ],
    },
  },
  { id: 'theke', box: box(SCOUNTER_BOX), texture: () => SPK.counter, interact: { name: 'Theke', points: [{ x: 204, y: 138 }, { x: 222, y: 180 }], hotspot: { x: 223, y: 138, z: 34 }, reach: 13, verbs: () => [say('Unter der Glasplatte liegen die kleinen Preise: Radiergummis, Flummis und eine einzelne Socke mit dem Schild „999 Marken“.')] } },
  {
    id: 'preise',
    box: box(PRIZE_BOX),
    texture: () => SPK.prizes,
    // One of the two places to stand is behind the shelf: whoever stands there shows through it as an outline.
    tall: true,
    interact: {
      name: 'Hauptgewinne',
      points: [{ x: 241, y: 138 }, { x: 259, y: 186 }],
      hotspot: { x: 259, y: 138, z: 48 },
      reach: 13,
      verbs: () => [look(async (c) => c.say(N('Sieben Plüschwelse, eine Teekanne und eine gestrickte Krähe. Auf der Krähe klebt: „Unverkäuflich. Hat jemand mal für mich gewonnen.“'), HZ('„Wer denn?“'), CR('„Jemand, der gerade da war.“', 'freude')))],
    },
  },
  { id: 'greifer', box: box(CLAW_BOX), texture: () => SPK.claw, interact: { name: 'Greifautomat', points: [{ x: 282, y: 52 }, { x: 254, y: 26 }], hotspot: { x: 282, y: 25, z: 66 }, reach: 14, verbs: () => [withEgg('spielhalle', say('GREIFER. Drinnen liegen lauter Plüschtiere, und alle gucken dich an. An der Seite ist eine Klappe. Sie ist nicht abgeschlossen. Das hat offenbar noch niemand probiert.'))] } },
  eggProp('spielhalle', SEGG_BOX, SPK.egg, [{ x: 282, y: 52 }, { x: 254, y: 26 }], { x: SP.egg.x, y: SP.egg.y, z: 34 }),
  {
    id: 'rekorde',
    box: { x0: 40, y0: 0, z0: 34, x1: 76, y1: 1, z1: 98 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Rekordtafel',
      points: [{ x: 62, y: 18 }, { x: 76, y: 20 }],
      hotspot: { x: 58, y: 0, z: 100 },
      reach: 15,
      verbs: () => [say('REKORDE. Platz eins bis fünf: N3C. Platz sechs: HZZ, in Rot und noch feucht. Platz sieben: N3C, mit genau einem Punkt. Den hat er nie gelöscht.')],
    },
  },
];

export const spielhalle = k3Room({
  id: 'spielhalle',
  title: 'Spielhalle',
  L: SP.L,
  W: SP.W,
  bg: SPK.bg,
  lighting: SP_LIGHTING,
  jobs: spielJobs,
  props,
  solids: () => [...[0, 1, 2, 3, 4].map((i) => rect(cabBox(i))), rect(DUNKEL_BOX), rect(CHANGER_BOX), rect(HOCKEY_BOX), rect(SCOUNTER_BOX), rect(PRIZE_BOX), rect(CLAW_BOX)],
  arrivals: SP.arrivals,
  exits: [{ id: 'archiv', rect: { x0: 0, y0: 126, x1: 8, y1: 150 }, approach: { x: 4, y: 138 }, to: 'archiv', arrival: 'fromSpielhalle' }],
  doors: [{ exit: 'archiv', name: 'Zurück ins Archiv', box: [-1, SP.door.y0, 0, 1, SP.door.y1, SP.door.h], hotspot: { x: 0, y: 138, z: 46 }, look: 'Hinter dem Bogen ist es still. Man merkt erst hier, wie sehr.' }],
  ambience: () => 'none',
  status: (s) => `RAUM 3 · ${springDone(s) ? 'ER IST DA' : 'ER LÄUFT UND LÄUFT'} · ${spielmarken(s)}`,
  cast: [
    crowSpot(CROW),
    // Until the chain is off, V-TGM keeps the cabinet company; afterwards there is more to see in the hall.
    visitorSpot('vtgm', VTGM, (s) => vierOffen(s) && !vtgmInHalle(s), vtgmStage3, vtgmTopics3),
    // Once the chain is off R-3MI cannot keep away, until somebody has won the thing: then he walks out with the others.
    visitorSpot('r3mi', REMI, (s) => offen(s) && !s.k3.dunkel.solved, remiStage3, remiTopics3),
  ],
  onEnter: async (c) => {
    c.app.audio.music('spiel');
    const s = c.state;
    if (!s.flag('k3.halle')) return intro(c);
    if (springDone(s) && !s.flag('k3.m3')) return nachher(c);
    if (s.k3.dunkel.solved && !s.flag('k3.dunkel.ende')) return dunkelEnde(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
spielhalle.guests = ['vtgm', 'r3mi'];
