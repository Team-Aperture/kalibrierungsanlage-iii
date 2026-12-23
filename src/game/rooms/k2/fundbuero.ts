/**
 * KAPITEL 2 · PLACE 3 – FUNDBÜRO (Ebene 1). Z0TTL-77 is standing in at the lost-property
 * office and has locked the four lenses away so well that the keys to the lockers lie in
 * the lockers (Rätsel 3). V-TGM is here to report R-3MI as lost, on a schedule. GUN1-BANDE
 * handed themselves in.
 */

import { FB } from '../../../content/rooms/k2.layout';
import { BEIDE, H1, HZ, L, ME, N, R, SYS, VT, ZO } from '../../../content/k1/lines';
import { FUND, REGAL_LEER } from '../../../content/k2/hut';
import { gunStage, GUN_FUND_TOPICS, vtgmStage, VTGM_TOPICS, zottlStage, ZOTTL_FUND_TOPICS } from '../../../content/k2/talks';
import { BACK_BOX, CHAIRS_BOX, COUNTER_BOX, DISPLAY_BOX, FB_LIGHTING, FBK, fundJobs, HEAP_BOX, LOCKERS_BOX, MACHINE_BOX, SHELF_BOX, UMBRELLA_BOX } from '../../../art/rooms/k2/fundbuero';
import type { GameState } from '../../../state/gameState';
import { talk } from '../../k1/talk';
import { hutGefunden } from '../../k2/hut';
import { klacken } from '../../k2/hutVerbs';
import { openFach } from '../../k2/panels';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { awake, box, fly, gathered, hasLenses, hasSeal, k2Room, look, mangel, rect, remiOut, say, staged, troupe } from './common';

/** In front of the counter, and behind the yellow line. */
const TALK = { x: 76, y: 124 };
const LINE = { x: 100, y: 124 };
const GUN = { x: 244, y: 8, z: 29 };
/** Everybody is still here until R-3MI has got off the lift. */
const open = (s: GameState): boolean => !remiOut(s);

// ---------------------------------------------------------------- arrival

async function arrival(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const back = () => c.panTo({ x: 62, y: 122, z: 24 }, rm ? 200 : 900);
  await staged(c, async () => {
    void c.panTo({ x: 96, y: 112, z: 20 }, rm ? 200 : 1200);
    await c.say(N('Es riecht nach Regenmantel und nach kaltem Kakao. Überall liegen Dinge, die irgendjemandem fehlen: Hüte, Schirme, ein Taucherhelm, ein Pokal für den zweiten Platz.'));
    c.callout('zottl', 'HALT!', 1400);
    await c.say(ZO('„Halt! Bitte hinter der gelben Linie warten, bis du aufgerufen wirst!“'));
    await Promise.all([c.walkTo(LINE.x, LINE.y), fly(c, 'h1', LINE.x + 23, LINE.y, { face: 'nw' }), fly(c, 'hatzz', LINE.x + 48, LINE.y, { face: 'nw' })]);
    c.face('W');
    await c.say(N('Du wartest hinter der gelben Linie. H1 und HATZZ warten hinter dir. Vor dir ist niemand.'));
    await c.wait(rm ? 300 : 900);
    c.sfx('bell', { volume: 0.7 });
    await c.say(ZO('„Der Nächste, bitte!“', 'grin'));
    await Promise.all([c.walkTo(TALK.x, TALK.y), fly(c, 'h1', TALK.x + 22, TALK.y - 20, { face: 'nw' }), fly(c, 'hatzz', TALK.x + 25, TALK.y + 3, { face: 'nw' })]);
    c.face('W');
    await c.say(
      ME('„Z0TTL-77? Du arbeitest hier?“'),
      ZO('„Seit heute Abend! Und es läuft richtig gut. Seit ich da bin, ist nichts verloren gegangen, was nicht vorher schon weg war.“', 'grin'),
      ZO('„So, und jetzt noch mal ordentlich: Willkommen im Fundbüro! Hast du etwas verloren, oder wurdest du gefunden?“'),
      ME('„Weder noch. Wir … Moment. Ist das da drüben V-TGM?“'),
      ZO('„Ja, eine Verlustmeldung. Das Formular hat neun Seiten. V-TGM ist jetzt bei ‚Name‘.“'),
    );
    void c.panTo({ x: 172, y: 156, z: 14 }, rm ? 200 : 900);
    c.face('SE');
    await c.say(
      VT('“Good evening. I have lost something.”', 'Guten Abend. Ich habe etwas verloren.', 'deadpan'),
      ME('„Oh nein. Was denn?“'),
      VT('“R-3MI.”', 'R-3MI.', 'deadpan'),
      ME('„Aber der fährt doch Aufzug! Ich hab ihn vorhin noch gesehen!“'),
      VT('“I know where he is. I know it every four minutes. One moment.”', 'Ich weiß, wo er ist. Ich weiß es sogar alle vier Minuten. Einen Moment.', 'neutral'),
    );
    c.face('NE');
    await c.panTo({ x: 60, y: 18, z: 24 }, rm ? 200 : 700);
    await troupe(c).lift?.passNow('NUR NOCH DIESE RUNDE!');
    void c.panTo({ x: 172, y: 156, z: 14 }, rm ? 200 : 700);
    c.face('SE');
    await c.say(
      VT('“There.”', 'Da.', 'deadpan'),
      ME('„Dann ist er doch gar nicht verloren.“'),
      VT('“He is. He is just lost on a schedule.”', 'Doch. Nur eben nach Fahrplan.', 'deadpan'),
      H1('„Er fährt im Kreis? Schon den ganzen Abend?“', 'erstaunt'),
      VT('“He wanted to follow you down. Getting in was easy.”', 'Er wollte dir nach unten hinterher. Das Einsteigen war leicht.', 'soft'),
      H1('„Ja. Das Einsteigen ist nie das Problem.“', 'traurig'),
    );
    await back();
    c.face('W');
    await c.say(
      ZO('„Und was sucht ihr?“'),
      H1('„Vier Linsen. Sie gehören in die runde Tür oben im Lichthof.“'),
      ZO('„Linsen. Zum Essen oder zum Durchgucken?“'),
      H1('„Zum Durchgucken.“'),
      ZO('„Ein Glück. Die zum Essen hat nämlich schon GUN1-BANDE gefunden.“', 'grin'),
    );
    await c.panTo({ x: 240, y: 14, z: 34 }, rm ? 200 : 900);
    c.face('E');
    await c.say(
      L('„Die waren kalt!“'),
      R('„Wir haben trotzdem ‚lecker‘ gesagt. Das gehört sich so.“'),
      ME('„Was macht ihr denn im Regal?“'),
      BEIDE('„Wohnen!“', 'beide_froh'),
    );
    await back();
    c.face('W');
    await c.say(
      ZO('„Eure Linsen sind aber noch da, alle vier! Ich hab sie in die Schließfächer gelegt. Da sind sie so sicher, da komm ich nicht mal mehr selbst ran.“'),
      ME('„Wie meinst du das?“'),
      ZO('„Also: Zu jedem Fach gehört ein Schlüssel. Und als ich mit dem Aufräumen fertig war, lagen da noch zwölf Schlüssel herum. Die hab ich dann auch noch aufgeräumt.“'),
      H1('„Wohin?“', 'skeptisch'),
      ZO('„In die Fächer.“', 'sorry'),
      N('H1 macht das Auge zu. Dann wieder auf. Es hat nichts geholfen, es ist immer noch so.'),
      HZ('„Moment! Moment, Moment, Moment! H1! WIR sind doch Schlüssel!“', 'froh'),
      H1('„Das ist mir bekannt, HATZZ.“'),
      HZ('„Nein, ich mein: Wir schließen einfach eins auf! Da liegt dann ein Schlüssel drin! Und der passt zum nächsten Fach, und da liegt wieder einer drin, und immer so weiter!“', 'froh'),
      H1('„… Das ist sogar eine richtig gute Idee.“', 'erstaunt'),
      H1('„Aber jeder von uns schafft genau ein Schloss. Nach fünf Monaten an der Wand ist da nicht mehr so viel Schwung drin.“'),
      HZ('„Eins von dir und eins von mir! Das sind schon zwei!“', 'froh'),
      H1('„Dann müssen es die richtigen zwei sein. Bei den falschen ist nach drei Fächern Schluss, und wir stehen da und haben einen Handschuh.“', 'skeptisch'),
      ZO('„Der Handschuh ist aber sehr nett.“', 'grin'),
      ZO('„An jedem Fach klebt ein Zettel, auf dem steht, was drin ist. Und wenn ihr erst mal üben wollt: Ich hab da noch einen kleinen Schrank, da sind wirklich nur Handschuhe drin.“'),
    );
    c.setFlag('k2.fb');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- the lockers

async function allOpen(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    void c.panTo({ x: 144, y: 20, z: 30 }, rm ? 200 : 700);
    await Promise.all([c.walkTo(144, 44), fly(c, 'h1', 118, 30, { face: 'se' }), fly(c, 'hatzz', 172, 36, { face: 'sw' })]);
    c.face('N');
    for (let i = 0; i < (rm ? 1 : 7); i++) {
      c.sfx('cap', { volume: 0.45 + i * 0.06 });
      await c.wait(rm ? 100 : 130 - i * 8);
    }
    void c.act('hatzz', 'freude');
    await c.say(
      N('Eine Tür nach der anderen springt auf, bis alle zwölf offen stehen. Es klingt wie ein kleiner Applaus aus Blech.'),
      HZ('„Das war ich! Das allererste Klack, das war ich!“', 'froh'),
      H1('„Das allererste war ich. Du warst das lauteste.“'),
      HZ('„Sag ich doch!“', 'froh'),
      N('In vier der Fächer liegt je eine Linse. Als du die letzte herausnimmst, hast du das Gefühl, dass sie zurückguckt.'),
      ZO('„Siehst du? So gucken die immer!“', 'sorry'),
    );
    c.give('linsen');
    c.sfx('bell', { volume: 0.7 });
    await c.wait(rm ? 200 : 600);
    void c.panTo({ x: 150, y: 150, z: 20 }, rm ? 200 : 900);
    c.face('S');
    await c.say(
      SYS('JETZT DRAN: NUMMER 48.', 'ANZEIGE'),
      VT('“That is me.”', 'Das bin ich.', 'neutral'),
      ZO('„Ich frag lieber noch mal nach: Was genau ist verloren gegangen? Manchmal taucht es ja in der Zwischenzeit wieder auf.“'),
      N('V-TGM guckt zum Aufzug. In der linken Öffnung kommt eine Kabine hoch. Sie ist leer.'),
      VT('“Not yet.”', 'Noch nicht.', 'soft'),
    );
    c.look('h1', { x: FB.vtgm.x, y: FB.vtgm.y });
    await c.say(
      H1('„Ich glaube, ich weiß, wie es R-3MI da drin geht.“', 'traurig'),
      ME('„Woher denn?“'),
      H1('„Das erzähle ich dir oben im Lichthof. Da kommt er auch immer vorbei.“'),
    );
    c.setFlag('k2.linsen');
    await c.say(
      ...(hasSeal(c.state)
        ? [H1('„Siegel und Linsen, beides da. Ich darf auf meiner Liste zwei Haken machen. Zwei!“', 'froh'), HZ('„Und jetzt der Lichthof! Eine Ebene höher! Und dann die Tür! Und dann das Dach!“', 'froh')]
        : [H1('„Die Linsen haben wir. Jetzt fehlt nur noch das Prüfsiegel. Die Prüfstrecke ist eine Ebene tiefer, auf Ebene null.“'), HZ('„Wer zuerst am Aufzug ist! … Ich! Ich war zuerst!“', 'froh')]),
    );
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- three hats

/** The shelf has something on its top board for everybody who looks closely. */
async function hats(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const here = open(c.state);
  const hat = (id: 'h1' | 'hatzz') => c.actor(id)?.hat ?? null;
  await staged(c, async () => {
    void c.panTo({ x: 218, y: 28, z: 56 }, rm ? 200 : 800);
    await Promise.all([c.walkTo(212, 30), fly(c, 'h1', 186, 40, { face: 'ne' }), fly(c, 'hatzz', 254, 36, { face: 'nw' })]);
    c.face('N');
    void c.act('hatzz', 'freude');
    await c.say(...FUND.entdeckt(here));
    c.sfx('slat', { volume: 0.35, rate: 1.4 });
    c.scene.setPropBase('shelf', FBK.shelfLeer);
    c.face('SE');
    c.actor('hatzz')?.face('sw');
    c.actor('h1')?.face('se');
    hat('hatzz')?.stage(0);
    c.sfx('paper', { volume: 0.5 });
    await c.wait(rm ? 150 : 500);
    await c.say(...FUND.flach);
    c.callout('hatzz', 'KNOPF!', 900);
    c.sfx('switch', { volume: 0.7 });
    await klacken(c, true, (k) => hat('hatzz')?.stage(k));
    c.sfx('boing', { volume: 0.8 });
    await c.wait(rm ? 200 : 700);
    await c.say(...FUND.hoch);
    hat('h1')?.stage(0);
    c.sfx('paper', { volume: 0.5 });
    await c.wait(rm ? 150 : 500);
    await c.say(...FUND.vorsicht);
    await klacken(c, true, (k) => hat('h1')?.stage(k));
    c.sfx('boing', { volume: 0.8, rate: 0.8 });
    await c.wait(rm ? 200 : 900);
    // From here on they are wearing them, whatever happens next.
    c.setFlag('k2.hut');
    c.refresh();
    for (const id of ['h1', 'hatzz'] as const) hat(id)?.stage(null);
    await c.say(...FUND.schief);
    if (here) {
      void c.panTo({ x: 176, y: 110, z: 30 }, rm ? 200 : 1000);
      c.face('S');
      await c.say(...FUND.wortspiel);
      c.setFlag('k2.hut.wort');
      void c.panTo({ x: 218, y: 28, z: 56 }, rm ? 200 : 900);
      c.face('SE');
    }
    await c.say(...FUND.dritter(here));
    c.toast('H1 und HATZZ tragen jetzt Hüte');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- small things

let rings = 0;
async function ring(c: ScriptCtx): Promise<void> {
  c.sfx('bell', { volume: 0.8 });
  await c.wait(350);
  if (!open(c.state)) return void (await c.say('Pling. Niemand kommt. Auf dem Tresen steht ein Kärtchen: BIN GLEICH ZURÜCK. Darunter, etwas kleiner: ODER MORGEN.'));
  const n = rings++ % 3;
  if (n === 0) await c.say(ZO('„Ja, bitte?“'), ME('„Ich wollte nur mal klingeln.“'), ZO('„Das wollen alle. Deshalb steht sie ja da.“', 'grin'));
  else if (n === 1) await c.say(ZO('„Ja, bitte?“'), N('Z0TTL-77 steht immer noch genau an derselben Stelle.'), ZO('„Ich nehm das sehr ernst.“', 'grin'));
  else {
    await c.say(HZ('„Darf ich auch mal? Darf ich? Darf ich? Darf ich?“'));
    for (const v of [0.8, 0.7, 0.9, 0.6]) {
      c.sfx('bell', { volume: v });
      await c.wait(160);
    }
    await c.say(ZO('„Ja, bitte, ja, bitte, ja, bitte, ja, bitte?“', 'grin'), H1('„Es tut mir leid. Ich hätte die Klingel zuerst sehen müssen.“', 'skeptisch'));
  }
}

let drawn = 0;
async function takeNumber(c: ScriptCtx): Promise<void> {
  c.sfx('ratchet', { volume: 0.6 });
  await c.wait(300);
  const n = drawn++;
  if (!open(c.state)) return void (await c.say('Der Automat gibt dir einen Zettel. ALLE, steht darauf. Du bist also dran. Wie alle.'));
  if (n === 0) await c.say('Du ziehst eine Nummer: 49. Auf der Anzeige wird gerade eine andere aufgerufen. Du kennst das von irgendwoher.');
  else if (n === 1) await c.say(N('Du ziehst noch eine: 50. Jetzt hast du zwei Nummern und kannst dich theoretisch selbst vorlassen.'), H1('„Bitte nicht. So hat es bei V-TGM auch angefangen.“', 'skeptisch'));
  else if (n === 2) await c.say(HZ('„Ich will auch eine! … 51! H1, ich bin 51! Ist das viel?“', 'froh'), H1('„Das ist eine Nummer, keine Note.“'), HZ('„Es ist bestimmt viel!“', 'froh'));
  else await c.say('Der Automat summt nur noch. Er findet, dass du für heute genug Nummern hast.');
}

const props: PropDef[] = [
  {
    id: 'lockers',
    box: box(LOCKERS_BOX),
    texture: (s) => (hasLenses(s) ? FBK.lockers : null),
    interact: {
      name: 'Schließfächer',
      points: [
        { x: 144, y: 22 },
        { x: 120, y: 22 },
        { x: 168, y: 22 },
      ],
      hotspot: { x: 144, y: 0, z: 78 },
      reach: 16,
      verbs: (ctx) =>
        hasLenses(ctx.state)
          ? [say('Zwölf offene Fächer. Alle sind leer, bis auf eins. Darin liegt ein Zettel in Z0TTL-77s Schrift: „Hier war mal was Schönes drin.“')]
          : [
              {
                id: 'use',
                label: 'Schließfächer öffnen',
                primary: true,
                run: async (c) => {
                  if (await openFach(c)) await allOpen(c);
                },
              },
              look(async (c) => c.say('Zwölf grüne Schließfächer mit kleinen Fenstern. In jedem Fenster klebt ein Zettel, auf dem steht, welche Schlüssel darin liegen. Es ist wirklich sehr ordentlich. Es hilft nur nicht sofort.'), false),
            ],
    },
  },
  {
    id: 'display',
    box: box(DISPLAY_BOX),
    texture: (s) => (remiOut(s) ? FBK.alle : hasLenses(s) ? FBK.nr48 : FBK.nr47),
  },
  {
    id: 'shelf',
    box: box(SHELF_BOX),
    texture: (s) => (hutGefunden(s) ? FBK.shelfLeer : FBK.shelf),
    tall: true,
    interact: {
      name: 'Fundregal',
      points: [
        { x: 212, y: 24 },
        { x: 268, y: 24 },
      ],
      hotspot: { x: 214, y: 10, z: 82 },
      reach: 12,
      verbs: () => [
        look(async (c) => {
          const found = hutGefunden(c.state);
          await c.say(
            'Über dem Regal steht: NACH TRAURIGKEIT SORTIERT. Ganz unten liegen ein einzelner Stiefel und eine Bowlingkugel. In der Mitte steht ein Taucherhelm.',
            'Ganz oben, bei den glücklichen Sachen, steht ein Pokal: ZWEITER PLATZ. Er sieht sehr zufrieden aus. Wahrscheinlich waren es viele.',
            found ? REGAL_LEER : 'Und gleich daneben liegen drei Hüte.',
          );
          if (!found && awake(c.state)) await hats(c);
        }),
      ],
    },
  },
  {
    id: 'gun',
    box: { x0: 234, y0: 0, z0: 27, x1: 254, y1: 16, z1: 54 },
    texture: null,
    embedded: true,
    interact: {
      name: 'GUN1-BANDE',
      points: [{ x: 244, y: 26 }],
      hotspot: { x: 244, y: 8, z: 58 },
      reach: 14,
      enabled: open,
      verbs: () => [
        {
          id: 'talk',
          label: 'Reden',
          primary: true,
          run: async (c) => {
            c.faceActor('gun');
            await talk(c, gunStage(c.state), GUN_FUND_TOPICS);
          },
        },
        look(async (c) => c.say('GUN1-BANDE sitzt im Fundregal, mittleres Brett, einen Flügel um beide gelegt. Daneben hängt ein Zettel mit einer Nummer. Er ist vollständig ausgefüllt, nur bei „Verloren von“ steht: „Niemandem!“'), false),
      ],
    },
  },
  {
    id: 'counter',
    box: box(COUNTER_BOX),
    texture: () => FBK.counter,
    interact: {
      name: 'Tresen',
      points: [
        { x: 71, y: 108 },
        { x: 52, y: 88 },
      ],
      hotspot: { x: FB.bell.x, y: FB.bell.y, z: 34 },
      verbs: () => [
        { id: 'use', label: 'Klingeln', primary: true, run: ring },
        look(async (c) => c.say('Ein Holztresen mit Stempelkissen, Formularen und einer Klingel. In die Kante hat jemand eine Strichliste geritzt: „Wie oft gefragt wurde, ob man auch Regenschirme hat.“ Es waren viele.'), false),
      ],
    },
  },
  {
    id: 'zottl',
    box: { x0: 24, y0: 112, z0: 14, x1: 46, y1: 138, z1: 48 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Z0TTL-77',
      points: [
        { x: 71, y: 126 },
        { x: 71, y: 138 },
      ],
      hotspot: { x: FB.zottl.x, y: FB.zottl.y, z: 50 },
      reach: 13,
      enabled: open,
      verbs: () => [
        {
          id: 'talk',
          label: 'Reden',
          primary: true,
          run: async (c) => {
            c.faceActor('zottl');
            await talk(c, zottlStage(c.state), ZOTTL_FUND_TOPICS);
          },
        },
        look(async (c) => c.say('Z0TTL-77 steht hinter dem Tresen und schreibt Schilder für Sachen, die noch gar niemand verloren hat. Der Stapel ist schon ziemlich hoch.'), false),
      ],
    },
  },
  {
    id: 'machine',
    box: box(MACHINE_BOX),
    texture: () => FBK.machine,
    interact: {
      name: 'Nummernautomat',
      points: [
        { x: 94, y: 82 },
        { x: 78, y: 98 },
        { x: 78, y: 66 },
      ],
      hotspot: { x: 78, y: 82, z: 36 },
      verbs: () => [
        { id: 'use', label: 'Nummer ziehen', primary: true, run: takeNumber },
        look(async (c) => c.say('Ein roter Automat, der Nummern ausgibt. Auf einem Aufkleber steht: BITTE NUR EINE. Jemand hat das ‚bitte‘ unterstrichen und dann noch einmal das ‚nur‘.'), false),
      ],
    },
  },
  {
    id: 'chairs',
    box: box(CHAIRS_BOX),
    texture: () => FBK.chairs,
    interact: {
      name: 'Wartestühle',
      points: [
        { x: 147, y: 174 },
        { x: 118, y: 158 },
      ],
      hotspot: { x: 147, y: 157, z: 28 },
      verbs: () => [
        look(async (c) =>
          c.say(open(c.state) ? 'Vier Schalensitze. Der dritte ist aus einer anderen Reihe, aber die anderen haben ihn aufgenommen.' : 'Vier leere Schalensitze. Auf dem dritten liegt noch eine Zeitschrift: „Geduld heute“. Sie ist von vorletztem Jahr.'),
        ),
      ],
    },
  },
  {
    id: 'vtgm',
    box: { x0: 164, y0: 150, z0: 11, x1: 188, y1: 168, z1: 38 },
    texture: null,
    embedded: true,
    interact: {
      name: 'V-TGM',
      points: [
        { x: 178, y: 176 },
        { x: 192, y: 176 },
        { x: 216, y: 158 },
      ],
      hotspot: { x: FB.vtgm.x, y: FB.vtgm.y, z: 40 },
      reach: 13,
      enabled: open,
      verbs: () => [
        {
          id: 'talk',
          label: 'Reden',
          primary: true,
          run: async (c) => {
            c.faceActor('vtgm');
            await talk(c, vtgmStage(c.state), VTGM_TOPICS);
          },
        },
        look(async (c) => c.say('V-TGM sitzt auf einem der Wartestühle und hält die Nummer achtundvierzig in der Hand. Alle vier Minuten wandert das Auge kurz zum Aufzug und wieder zurück.'), false),
      ],
    },
  },
  {
    id: 'drawers',
    box: box(BACK_BOX),
    texture: () => FBK.drawers,
    tall: true,
    interact: {
      name: 'Schubladenschrank',
      points: [{ x: 22, y: 87 }],
      hotspot: { x: 8, y: 108, z: 62 },
      reach: 13,
      verbs: () => [
        say(
          'Vier Reihen Schubladen: SEHR TRAURIG, TRAURIG, GEHT SO, WIEDER GUT.',
          'Du ziehst vorsichtig eine auf, Reihe GEHT SO. Darin liegen siebzehn Kugelschreiberkappen. Dann schiebst du sie ganz leise wieder zu.',
        ),
      ],
    },
  },
  {
    id: 'umbrellas',
    box: box(UMBRELLA_BOX),
    texture: () => FBK.umbrellas,
    interact: {
      name: 'Regenschirme',
      points: [
        { x: 238, y: 118 },
        { x: 220, y: 100 },
      ],
      hotspot: { x: 238, y: 100, z: 44 },
      verbs: () => [say('Vierzehn Regenschirme. In der Anlage regnet es nie. Trotzdem hat vierzehnmal jemand gedacht: Man weiß ja nicht.')],
    },
  },
  {
    id: 'heap',
    box: box(HEAP_BOX),
    texture: () => FBK.heap,
    interact: {
      name: 'Unsortiertes',
      points: [
        { x: 234, y: 147 },
        { x: 262, y: 176 },
      ],
      hotspot: { x: 262, y: 147, z: 42 },
      verbs: () => [say('Koffer, ein Fass, ein Hocker und ein Kasten mit einem Herz darauf. Auf einem Schild steht: NOCH NICHT GEFRAGT, WIE TRAURIG.')],
    },
  },
  {
    id: 'clock',
    box: box([-2, FB.clock.y - FB.clock.r, FB.clock.z - FB.clock.r, 0, FB.clock.y + FB.clock.r, FB.clock.z + FB.clock.r]),
    texture: null,
    embedded: true,
    interact: { name: 'Wanduhr', points: [{ x: 16, y: 64 }], hotspot: { x: 0, y: FB.clock.y, z: 88 }, reach: 14, verbs: () => [look((c) => mangel(c, 'uhr'))] },
  },
  {
    id: 'sign',
    box: box([-2, FB.sign.y0, FB.sign.z0, 0, FB.sign.y1, FB.sign.z1]),
    texture: null,
    embedded: true,
    interact: { name: 'Schild', points: [{ x: 72, y: 156 }], hotspot: { x: 0, y: 126, z: 102 }, reach: 13, verbs: () => [look((c) => mangel(c, 'schild'))] },
  },
  {
    id: 'tile',
    box: { x0: 180, y0: 101, z0: 0, x1: 200, y1: 121, z1: 1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Gelbe Fliese',
      points: [
        { x: 190, y: 111 },
        { x: 176, y: 111 },
      ],
      hotspot: { x: 190, y: 111, z: 8 },
      verbs: () => [say('Eine einzige gelbe Fliese zwischen lauter blauen. Am Rand klebt ein winziger Zettel: AUCH NUR GEFUNDEN.')],
    },
  },
];

export const fundbuero = k2Room({
  id: 'fundbuero',
  title: 'Fundbüro',
  L: FB.L,
  W: FB.W,
  bg: FBK.bg,
  lighting: FB_LIGHTING,
  jobs: fundJobs,
  props,
  solids: () => [rect(COUNTER_BOX), rect(MACHINE_BOX), rect(CHAIRS_BOX), rect(SHELF_BOX), rect(BACK_BOX), rect(UMBRELLA_BOX), rect(HEAP_BOX), { x0: FB.zottl.x - 9, y0: FB.zottl.y - 10, x1: FB.zottl.x + 9, y1: FB.zottl.y + 10 }],
  arrivals: FB.arrivals,
  exits: [],
  status: (s) => `EBENE 1 · FUNDBÜRO · LINSEN: ${hasLenses(s) ? 'ABGEHOLT' : '4 EINGELAGERT'}`,
  cast: [
    // Behind the counter, on a shelf and on a chair: they are talked to through their props.
    { id: 'zottl', kind: 'zottl', ...FB.zottl, facing: 'se', solid: false, when: open },
    { id: 'gun', kind: 'gun', ...GUN, facing: 'sw', solid: false, radius: 5, height: 22, when: open },
    { id: 'vtgm', kind: 'vtgm', ...FB.vtgm, facing: 'sw', solid: false, radius: 6, height: 20, when: open },
  ],
  onEnter: async (c) => {
    const s = c.state;
    if (gathered(s) || remiOut(s)) return;
    if (!s.flag('k2.fb') && !hasLenses(s)) await arrival(c);
    else if (hasLenses(s) && !s.flag('k2.linsen')) await allOpen(c);
  },
});
