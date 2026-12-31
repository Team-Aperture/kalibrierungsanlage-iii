/**
 * KAPITEL 2 · PLACE 5 – DACH. B-RADF1SH is already there, because there are stairs. The
 * lever in the workshop turns out to have been for the sign. The player finds the tin,
 * writes into the book, and everybody waits for the sun together. Then H1-HATZZ get to
 * read what has been behind them all the time.
 */

import Phaser from 'phaser';
import { h } from '../../../ui/dom';
import { DA } from '../../../content/rooms/k2.layout';
import { BF, H1, HZ, L, ME, N, R, RM, VT } from '../../../content/k1/lines';
import { ENTRIES, pageFor, TRADE_LABEL, TRADE_NAME } from '../../../content/k2/logbuch';
import { bradStage, BRAD_TOPICS, gunStage, GUN_TOPICS, REMI_TOPICS, remiStage, VTGM_TOPICS, vtgmStage, zottlStage, ZOTTL_TOPICS } from '../../../content/k2/talks';
import { dachJobs, DAK, DA_LIGHTING, DBENCH_BOX, HATCH_BOX, PLATTE_BOX, PLATTE_OFF, roofSky, SKY, STAIRS_BOX, TANK_BOX, TIN_BOX, WING_WINDOW } from '../../../art/rooms/k2/dach';
import { indicesToCanvas } from '../../../art/light';
import { C, PALETTE_U32, rgbNumber } from '../../../art/palette';
import { MORGEN } from '../../../film/umlauf';
import type { GameState } from '../../../state/gameState';
import { MAENGEL, TRADES } from '../../../state/k2';
import type { Trade } from '../../../state/types';
import { talk, type Offer, type Stage, type Topic } from '../../k1/talk';
import { welsHut } from '../../k2/hut';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { around, box, dawn, fly, k2Room, look, rect, say, signed, staged, type K1RoomSpec } from './common';

type Spot = NonNullable<K1RoomSpec['cast']>[number];

/** Everybody has heard about the stairs, and the search is on. */
const told = (s: GameState): boolean => s.flag('k2.da');
/** The book has a third entry and the tin is back in its place. */
const found = (s: GameState): boolean => s.flag('k2.dose');
const over = (s: GameState): boolean => s.flag('k2.schluss');
/** Three of them sit on the bench, and whoever taps on it hits one of them: so they all know what it is about. */
const waiting = (s: GameState): Offer | undefined => (found(s) && !dawn(s) ? { label: 'Mit auf die Sonne warten', run: sunrise } : undefined);

const VENT = DA.vents[0];
const BENCH = { x: (DA.bench[0] + DA.bench[3]) / 2, y: DA.bench[4] + 14 };

// ---------------------------------------------------------------- who stands where

interface Place {
  x: number;
  y: number;
  /** On the bench. */
  z?: number;
  facing: 'se' | 'sw' | 'ne' | 'nw';
}
const SEAT = { y: DA.bench[4] - 4, z: DA.bench[5] };
/** First scattered over the roof, then on and around the bench, in the morning at the stairs. */
const PLACES: Record<'brad' | 'r3mi' | 'vtgm' | 'zottl' | 'gun', [Place, Place, Place]> = {
  brad: [
    { x: 74, y: 76, facing: 'se' },
    { x: 112, y: 42, facing: 'sw' },
    { x: 66, y: 86, facing: 'se' },
  ],
  r3mi: [
    { x: 160, y: 88, facing: 'sw' },
    { x: 198, y: 44, facing: 'sw' },
    { x: 82, y: 64, facing: 'sw' },
  ],
  vtgm: [
    { x: 128, y: 80, facing: 'sw' },
    { x: 133, ...SEAT, facing: 'sw' },
    { x: 110, y: 74, facing: 'nw' },
  ],
  zottl: [
    { x: 196, y: 116, facing: 'nw' },
    { x: 150, ...SEAT, facing: 'sw' },
    { x: 96, y: 102, facing: 'nw' },
  ],
  gun: [
    { x: 172, y: 124, facing: 'nw' },
    { x: 171, ...SEAT, facing: 'sw' },
    { x: 60, y: 108, facing: 'ne' },
  ],
};
type Who = keyof typeof PLACES;
const phase = (s: GameState): 0 | 1 | 2 => (over(s) ? 2 : found(s) ? 1 : 0);

function spot(id: Who, name: string, stage: (s: GameState) => Stage, topics: Topic[] = []): Spot {
  return {
    id,
    kind: id,
    ...PLACES[id][0],
    when: () => true,
    at: (s) => PLACES[id][phase(s)],
    interact: {
      name,
      verbs: ({ state }) => [
        {
          id: 'talk',
          label: 'Reden',
          primary: true,
          run: async (c) => {
            c.look(id);
            c.faceActor(id);
            await talk(c, stage(c.state), topics, waiting(c.state));
          },
        },
        ...(waiting(state) ? [{ id: 'use', ...waiting(state)! }] : []),
      ],
    },
  };
}
/** One of them goes to where the next part of the night finds them; the small ones hop onto the bench. */
async function settleOne(c: ScriptCtx, id: Who, p: 0 | 1 | 2): Promise<void> {
  const to = PLACES[id][p];
  const front = DA.bench[4] + 13;
  if (c.actor(id)?.z) await c.hop(id, c.actor(id)!.x, front, 0);
  if (!to.z) return void (await c.move(id, to.x, to.y, to.facing));
  await c.move(id, to.x, front, 'ne');
  await c.hop(id, to.x, to.y, to.z, to.facing);
}
const settle = (c: ScriptCtx, p: 0 | 1 | 2): Promise<unknown> => Promise.all((Object.keys(PLACES) as Who[]).map((id) => settleOne(c, id, p)));

// ---------------------------------------------------------------- arrival

async function arrival(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const s = c.state;
  const trips = s.k2.buehne.trips.length;
  await staged(c, async () => {
    void c.panTo({ x: 130, y: 96, z: 30 }, rm ? 200 : 1600);
    await Promise.all([fly(c, 'hatzz', 142, 126, { face: 'sw' }), fly(c, 'h1', 118, 134, { face: 'se' })]);
    await c.say(
      HZ('„DACH!“', 'froh'),
      N('Es ist kalt hier oben und sehr, sehr weit. Unter euch liegt der Wald, und mittendrin brennt eine einzelne Laterne. Das ist die Haltestelle. Da bist du gestern Abend ausgestiegen.'),
      RM('„Wir sind oben! Und ich bin dabei kein einziges Mal im Kreis gefahren!“', 'happy'),
    );
    await c.panTo({ x: 64, y: 62, z: 24 }, rm ? 200 : 1100);
    c.faceActor('brad');
    c.look('h1', PLACES.brad[0]);
    c.look('hatzz', PLACES.brad[0]);
    for (const id of ['r3mi', 'vtgm', 'gun', 'zottl']) c.look(id, PLACES.brad[0]);
    await c.say(
      N('Neben einem kleinen Häuschen steht schon jemand. Rund, gelb, mit einer Thermoskanne.'),
      BF('„Ach. Da seid ihr ja.“'),
      H1('„B-RADF1SH? Du wolltest doch noch etwas ölen. Wie bist du denn vor uns hier hochgekommen?“', 'erstaunt'),
      BF('„Treppe.“'),
      H1('„Welche Treppe?“', 'skeptisch'),
      BF('„Die hinter der Tür. In der Werkstatt.“'),
      N('Das Häuschen hat eine ganz normale Tür. Darüber brennt eine Lampe, und neben der Lampe steht ein einziges Wort: TREPPE.'),
      RM('„Es gibt eine Treppe.“', 'nervous'),
      N('R-3MI sagt das sehr ruhig. Es ist die Sorte ruhig, bei der man besser einen Schritt zur Seite geht.'),
      RM('„Es gibt eine TREPPE! Ich bin VIER STUNDEN Aufzug gefahren! Ich hab im Dunkeln GESUNGEN!“', 'nervous'),
      BF('„Hat ja keiner gefragt.“', 'schmunzeln'),
      ...(s.flag('k2.treppe')
        ? [ME('„Doch! Ich! Ich hab dich gefragt, wohin die Tür geht!“'), BF('„Stimmt. Und ich hab gesagt: nach oben.“'), H1('„Das ist leider eine vollständige Auskunft.“', 'skeptisch')]
        : []),
      VT('“How many steps?”', 'Wie viele Stufen?', 'deadpan'),
      BF('„Achtundneunzig. Mit einer Pause.“'),
      trips ? VT(`“We took the platform. ${trips} times.”`, `Wir haben die Bühne genommen. ${trips}-mal.`, 'deadpan') : VT('“We took the platform.”', 'Wir haben die Bühne genommen.', 'deadpan'),
      BF('„Das ist doch auch schön.“', 'schmunzeln'),
      ...(s.k2.maengel.includes('pfeil')
        ? [
            H1('„Moment. Der Wegweiser im Lichthof. Der Pfeil zum Dach, der nach unten zeigt.“', 'erstaunt'),
            BF('„Runter in die Werkstatt, und dann die Treppe rauf. Den hab ich angeschraubt.“'),
            H1('„Mit vier Schrauben.“'),
            BF('„Damit er hält.“'),
            H1('„Das ist der einzige Wegweiser im ganzen Haus, der stimmt. Und ausgerechnet den haben wir gemeldet.“', 'traurig'),
          ]
        : []),
    );
    await c.panTo({ x: 176, y: 10, z: 34 }, rm ? 200 : 1500);
    c.face('NE');
    c.look('h1', { x: 176, y: 0 });
    c.look('hatzz', { x: 176, y: 0 });
    await c.say(
      N('Und dann ist da noch das Licht. Am Rand vom Dach steht eine Reihe Buchstaben, jeder so groß wie ein Kleiderschrank, und alle leuchten gelb. Von hier hinten liest man sie rückwärts.'),
      HZ('„Da steht EGAL! Ganz am Anfang! Das ist das freundlichste Schild, das ich je gesehen hab!“', 'froh'),
      H1('„Da steht KALIBRIERUNGSANLAGE. Aber von der anderen Seite.“'),
      HZ('„Auf UNSERER Seite steht EGAL!“', 'froh'),
      BF('„Es war schon an, als ich hochkam. Dabei war es noch nie an. Nicht ein einziges Mal, in all den Jahren.“', 'offen'),
      H1('„Am letzten Abend vom Vorab-Lauf hing an der runden Tür ein Zettel: ‚Oben wird etwas sehr Großes angeschlossen.‘ Was, stand nicht dabei. Nur noch: ‚Das merkt ihr dann schon.‘“'),
      N('H1 macht das Auge zu und denkt nach. Man kann fast dabei zusehen.'),
      H1('„Ein Summen. Ganz weit oben, ganz kurz. Unten in der Werkstatt, als HATZZ …“', 'erstaunt'),
      HZ('„… Der HEBEL!“', 'erstaunt'),
      HZ('„Der Hebel war für das SCHILD! Ich hab gesagt, vielleicht braucht er einen Moment! Und er hat einen Moment GEBRAUCHT!“', 'froh'),
      BF('„Dann war es wohl doch nicht der Aufzug.“', 'schmunzeln'),
      ...(s.k2.hebel === 'nein'
        ? [ME('„Und ich hab auch noch gesagt: ‚Lieber nicht.‘“'), HZ('„Und ich hab mich nur angelehnt! Sehr vernünftig angelehnt!“', 'froh'), H1('„Ich sage nie wieder etwas gegen Anlehnen.“', 'froh')]
        : [H1('„Ich war dagegen. Das nehme ich hiermit zurück. Das kann auch gern ins Protokoll.“', 'froh'), BF('„Wir haben kein Protokoll.“'), H1('„Dann merkt es euch bitte alle.“', 'froh')]),
    );
    void c.panTo({ x: 120, y: 126, z: 20 }, rm ? 200 : 1200);
    c.look('h1');
    c.look('hatzz');
    c.face('E');
    await c.say(
      H1('„So. Und jetzt kommt das, worauf wir seit dem Sommer warten.“', 'froh'),
      HZ('„DIE DOSE! Sie ist hier irgendwo, und du musst sie suchen! Wir verraten nichts! Ich sag KEIN WORT!“', 'froh'),
      H1('„HATZZ darf ‚warm‘ und ‚kalt‘ sagen. Mehr nicht. Darauf haben wir uns geeinigt, und es hat drei Tage gedauert.“'),
      HZ('„EISKALT!“', 'froh'),
      ME('„Ich hab mich noch gar nicht bewegt.“'),
      HZ('„Ja! Genau deshalb!“', 'froh'),
    );
    c.setFlag('k2.da');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- the tin

const AT_TIN = { x: DA.tin.x, y: DA.tin.y + 17 };

async function openTin(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const s = c.state;
  const { log } = s.k2;
  await staged(c, async () => {
    void c.panTo({ x: 232, y: 80, z: 14 }, rm ? 200 : 900);
    await Promise.all([c.walkTo(AT_TIN.x, AT_TIN.y), fly(c, 'h1', AT_TIN.x - 26, AT_TIN.y + 2, { face: 'se' }), fly(c, 'hatzz', AT_TIN.x + 24, AT_TIN.y + 4, { face: 'sw' })]);
    c.face('N');
    if (!s.flag('k2.dose.auf')) {
      await c.say(N('Ganz unten am Lüftungsschacht ist ein Ziegel locker. Dahinter kommt warme Luft hervor. Du ziehst daran, und er rutscht dir fast von allein in die Hand.'));
      c.sfx('slat', { volume: 0.5, rate: 0.7 });
      c.scene.setPropBase('tin', DAK.tin1);
      c.callout('hatzz', 'HEISS! HEISS! HEISS!', 2000);
      void c.act('hatzz', 'freude');
      await c.wait(rm ? 300 : 1100);
      await c.say(
        N('In der Lücke steht eine rote Blechdose. Auf dem Deckel klebt ein Zettel in sehr ordentlicher Schrift: „Bitte nicht wegwerfen. Gehört jemandem, den wir noch nicht kennen.“'),
        ME('„Bin ich damit gemeint?“'),
        H1('„Ja. Wir wussten nur noch nicht, dass du es bist.“', 'froh'),
        HZ('„Mach auf! Mach auf, mach auf, mach auf!“', 'froh'),
      );
      c.sfx('cap');
      c.scene.setPropBase('tin', DAK.tin2);
      await c.wait(rm ? 100 : 400);
      await c.say(N('Drinnen liegen ein kleines Buch und ein Bleistift, der erst ein einziges Mal angespitzt worden ist. Auf der ersten Seite stehen zwei Einträge.'));
      c.setFlag('k2.dose.auf');
    }
    if (log.entry === null) {
      c.sfx('paper');
      await c.hold(c.app.openReader('LOGBUCH', pageFor(log), true));
      const pick = await c.choose(
        ENTRIES.map((text, i) => ({ id: String(i), label: `„${text}“` })),
        'Darunter ist noch viel Platz. Was schreibst du?',
      );
      log.entry = Math.max(0, Math.min(ENTRIES.length - 1, Number(pick) || 0));
      c.persist();
      c.sfx('paper');
      await c.say(...WRITTEN[log.entry]);
    }
    if (log.trade === null) {
      const pick = await c.choose(
        TRADES.map((t) => ({ id: t, label: `${TRADE_LABEL[t][0].toUpperCase()}${TRADE_LABEL[t].slice(1)}` })),
        'Auf dem Boden der Dose klebt noch ein Zettel: „Wer mag, legt etwas dazu. Für den Nächsten.“ Was legst du dazu?',
      );
      log.trade = (TRADES.includes(pick as Trade) ? pick : 'fahrschein') as Trade;
      c.persist();
      await c.say(...GIVEN[log.trade]);
    }
    if (s.has('rohling'))
      await c.say(
        HZ('„Und der Rohling? Legst du den auch rein?“'),
        ME('„Nein. Den behalte ich. Vielleicht passt er ja irgendwann irgendwohin.“'),
        H1('„Das tut er bestimmt. Man weiß bei Rohlingen nur nie vorher, wo. Das ist das Schöne an ihnen.“', 'froh'),
      );
    c.sfx('cap');
    c.scene.setPropBase('tin', DAK.tin1);
    await c.wait(rm ? 100 : 500);
    c.sfx('slat', { volume: 0.5, rate: 0.6 });
    c.scene.setPropBase('tin', DAK.tin0);
    await c.say(
      N('Du machst den Deckel zu, stellst die Dose in die Lücke und schiebst den Ziegel davor. Alles genau so, wie es war. Nur dass jetzt jemand mehr drinsteht.'),
      H1('„Jetzt ist es nicht mehr unsere Dose.“', 'froh'),
      ME('„Wieso denn nicht?“'),
      H1('„Weil jemand drinsteht, der nicht wir ist. Ab heute gehört sie allen, die sie finden.“', 'froh'),
      HZ('„Wer kommt als Nächstes? Wann kommt der Nächste? Wollen wir so lange hier warten?“', 'froh'),
      H1('„Wir warten jetzt erst mal auf die Sonne. Das haben wir damals auch gemacht. Es ist der zweite Teil vom Verstecken.“'),
    );
    c.setFlag('k2.dose');
    c.scene.player.faceTowards(BENCH.x, BENCH.y);
    await Promise.all([settle(c, 1), c.panTo({ x: BENCH.x, y: BENCH.y, z: 14 }, rm ? 200 : 1100)]);
    await c.say(BF('„Auf der Bank ist noch Platz. Also, eigentlich nicht. Aber wir rücken.“', 'schmunzeln'));
    await c.followPlayer(rm ? 200 : 800);
  });
}

const WRITTEN = [
  [H1('„Fund, Dank, Punkt. Das ist ein sehr ordentlicher Eintrag. Mir fällt nichts ein, was fehlt.“', 'froh'), HZ('„Mir schon! Ausrufezeichen!“', 'froh'), H1('„Davon hast du für alle mitgeschrieben.“')],
  [N('H1 liest den Satz zweimal. HATZZ liest ihn fünfmal, und jedes Mal ein bisschen lauter.'), HZ('„Die Hilfe sind WIR! H1! Wir stehen in einem EINTRAG! Und wir haben ihn nicht mal selbst geschrieben!“', 'froh'), H1('„Ich habe gerade etwas im Auge. Ich habe nur eins, das ist sehr unpraktisch.“', 'froh')],
  [H1('„Dreimal warst du hier, und erst beim dritten Mal hat dir jemand das Dach gezeigt?“', 'erstaunt'), ME('„Vorher war ich immer mit den Räumen beschäftigt.“'), HZ('„Das geht allen so! Deshalb liegt die Dose ja OBEN!“', 'froh')],
  [HZ('„FAST nichts! Da steht es! Schwarz auf weiß!“', 'froh'), H1('„Genauer hat in diesem Buch noch niemand geschrieben.“', 'froh'), HZ('„Es haben ja auch erst drei Leute reingeschrieben!“'), H1('„Trotzdem.“')],
];
const GIVEN: Record<Trade, ReturnType<typeof N>[]> = {
  fahrschein: [
    N('Du ziehst den Fahrschein aus der Pullovertasche. 20 Uhr 40, einfache Fahrt. Er ist ein bisschen zerknittert, wie alles, was mit im Umlaufaufzug war.'),
    H1('„Einfache Fahrt? Und wie wolltest du wieder nach Hause kommen?“', 'erstaunt'),
    ME('„Darüber hab ich ehrlich gesagt nicht nachgedacht.“'),
    HZ('„So muss man irgendwo hinfahren! Genau SO!“', 'froh'),
  ],
  schraube: [
    H1('„Nimm eine von meinen. Nicht die. Die da auch nicht. … Die. Die lag am ersten Tag vom Vorab-Lauf vor der allerersten Tür.“'),
    ME('„Und wo hat sie gefehlt?“'),
    H1('„Nirgends. Ich habe überall nachgesehen. Sie war einfach übrig.“', 'froh'),
    HZ('„Eine Schraube, die nirgends fehlt! Die hat Urlaub!“', 'froh'),
  ],
  tannenzapfen: [
    N('Neben dem Schacht liegt ein Tannenzapfen. Der nächste Baum steht ungefähr vierzig Meter weiter unten.'),
    H1('„Wie ist der denn hier heraufgekommen?“', 'skeptisch'),
    HZ('„Geflogen! Der Wind hat ihn gebracht! Oder er wollte auch mal gucken!“', 'froh'),
    BF('„Treppe.“', 'schmunzeln'),
  ],
};

// ---------------------------------------------------------------- the sun

async function sunrise(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: BENCH.x - 6, y: BENCH.y, z: 16 }, rm ? 200 : 900);
    await gather(c);
    await c.say(
      N('Auf die Bank passen drei Leute. Ihr seid neun, wenn man Links und Rechts einzeln zählt, und darauf bestehen die beiden. Also sitzen die drei Kleinsten, und der Rest lehnt sich irgendwo an.'),
      RM('„Moment mal. Die Sonne geht doch da hinten auf, hinter den Buchstaben! Die Bank steht ja falsch herum!“', 'nervous'),
      BF('„Nein. Wenn man in die Sonne guckt, sieht man nur die Sonne. So herum sieht man, was sie macht.“'),
      RM('„Und was machen wir, bis es so weit ist?“'),
      VT('“Nothing.”', 'Nichts.', 'deadpan'),
      RM('„Und wie lange?“'),
      VT('“Until it is light.”', 'Bis es hell ist.', 'soft'),
      RM('„… Das kann ich.“', 'soft'),
      L('„Ich kann das LÄNGER!“'),
      R('„Das stimmt leider. Links hat mal einen ganzen Nachmittag lang nichts gemacht. Ich war dabei.“'),
      N('Die Thermoskanne geht einmal herum. Dann noch einmal, in die andere Richtung. Und irgendwann merkst du, dass man die Bäume wieder einzeln sehen kann.'),
    );
    // The film starts the roof's piece, and it simply plays on into the morning.
    const film = c.app.film('Sonnenaufgang', MORGEN, undefined, { music: 'dach' });
    // The light changes while nobody is looking at the roof.
    window.setTimeout(() => {
      if (c.alive) c.setFlag('k2.morgen');
    }, 700);
    await c.hold(film);
    if (!dawn(c.state)) c.setFlag('k2.morgen');
  });
  await morning(c);
}

/** You, H1 and HATZZ in front of the bench. */
const gather = (c: ScriptCtx): Promise<unknown> =>
  Promise.all([
    // Whoever was talking to you just now turns back to the forest.
    ...(Object.keys(PLACES) as Who[]).map(async (id) => c.actor(id)?.face(PLACES[id][phase(c.state)].facing)),
    c.walkTo(122, 86).then(() => c.face('S')),
    fly(c, 'h1', 102, 94, { face: 'sw' }),
    fly(c, 'hatzz', 168, 92, { face: 'sw' }),
  ]);

const ZAHL = ['', 'einen', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben'];

async function morning(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const s = c.state;
  const n = s.k2.maengel.length;
  c.app.audio.music('dach');
  await staged(c, async () => {
    void c.panTo({ x: BENCH.x - 6, y: BENCH.y, z: 18 }, rm ? 200 : 700);
    await gather(c);
    await c.say(
      N('Die Sonne steht jetzt genau hinter den Buchstaben, und vor der Bank liegt ein Schatten. Er ist neunzehn Buchstaben lang. Und von hier aus steht er richtig herum.'),
      ME('„KALIBRIERUNGSANLAGE.“'),
      RM('„Die Bank steht gar nicht falsch herum.“', 'soft'),
      BF('„Hm.“', 'schmunzeln'),
    );
    void c.act('hatzz', 'freude');
    await c.say(
      HZ('„Und der BUS hat geblinkt! Unten auf der Straße! Er hat uns gemeint!“', 'froh'),
      ME('„Gestern Abend hat der Fahrer noch gesagt, hier ist seit Monaten alles dunkel.“'),
      HZ('„Das stimmt ja jetzt nicht mehr! Das müssen wir ihm sagen!“', 'froh'),
      H1('„Ich glaube, das hat er gesehen, HATZZ. Das haben vermutlich alle gesehen. Bis ins übernächste Dorf.“', 'froh'),
    );
    c.look('r3mi');
    c.look('vtgm');
    await c.say(
      RM('„Ähm. Wir hätten da übrigens auch noch etwas. V-TGM, hast du es dabei?“', 'nervous'),
      VT('“I have had it with me for months.”', 'Ich habe es seit Monaten dabei.', 'deadpan'),
      RM('„Also, H1, HATZZ, das ist uns ein bisschen unangenehm. Beim Vorab-Lauf gab es ja diese Abzeichen. Und als ihr dann alle hattet, da haben wir uns noch eins ausgedacht. Eins für ganz am Ende.“', 'nervous'),
      RM('„Nur dass ihr da eben schon am Ende vorbei wart. Und dann hat keiner mehr dran gedacht. Und das tut mir leid.“', 'soft'),
      VT('“You were finished before there was an ending. We owe you this.”', 'Ihr wart fertig, bevor es ein Ende gab. Das hier schulden wir euch noch.', 'soft'),
      N('V-TGM hält den beiden ein kleines rundes Blechabzeichen hin. Darauf steht nichts außer: ???'),
      HZ('„DREI FRAGEZEICHEN! Das ist das schönste Abzeichen der Welt! Was heißt das?“', 'froh'),
      VT('“We never decided.”', 'Das haben wir nie festgelegt.', 'deadpan'),
      HZ('„Dann ist es für jeden eins! Eins für H1, eins für mich …“', 'froh'),
      H1('„Und das dritte?“'),
      N('HATZZ guckt dich an. H1 guckt dich auch an.'),
      HZ('„Na, wir waren doch zu dritt!“', 'froh'),
    );
    // The plate.
    void c.panTo({ x: 88, y: 48, z: 26 }, rm ? 200 : 1200);
    await Promise.all([c.move('brad', 118, 50, 'sw'), c.walkTo(80, 86), fly(c, 'h1', 104, 84, { face: 'ne' }), fly(c, 'hatzz', 136, 88, { face: 'nw' })]);
    c.face('N');
    await c.say(
      BF('„Ich hab auch noch was. Deshalb hat das mit der Treppe so lange gedauert. Es ist schwerer, als es aussieht.“'),
      N('B-RADF1SH fasst die Blechplatte an, die da schon die ganze Nacht mit dem Gesicht zur Wand lehnt, und dreht sie um.'),
    );
    c.actor('brad')?.face('nw');
    void c.act('brad', 'hook');
    c.sfx('clank', { volume: 0.7 });
    await c.wait(rm ? 200 : 600);
    c.sfx('thud', { volume: 0.4 });
    c.scene.setPropBase('platte', DAK.platte1);
    await c.wait(rm ? 200 : 900);
    c.actor('brad')?.face('sw');
    await c.say(
      N('Es ist die Ruheplatte aus der Werkstatt. Genau da, wo die beiden die ganze Zeit gehangen haben, steht: H1-HATZZ. Und darunter, in Rot: WEGBEGLEITUNG.'),
      ...(s.flag('k2.gelesen') ? [ME('„Das wollte ich euch schon in der Werkstatt sagen! Aber da habt ihr gerade übers Schnarchen geredet.“'), HZ('„Das war ja auch wichtig!“')] : []),
      H1('„Hing das etwa die ganze Zeit da?“', 'erstaunt'),
      BF('„Fünf Monate.“'),
      H1('„Und wir?“'),
      BF('„Ihr hingt davor. Lesen konnte man es nur, wenn ihr nicht da wart. Und wenn ihr nicht da wart, hat es nicht gestimmt.“', 'schmunzeln'),
      N('H1 sagt lange nichts.'),
      H1('„Ich dachte, wir sind zum Aufschließen da. Ich habe die ganze Nacht gedacht: Wenn die runde Tür erst offen ist, dann ist alles offen. Und dann braucht uns keiner mehr.“', 'traurig'),
      BF('„Aufschließen ist das, was ihr gemacht habt. Das da ist, wofür ihr da seid.“', 'ernst'),
      RM('„Also, bei mir habt ihr überhaupt nichts aufgeschlossen. Ihr seid nur mitgefahren. Und jetzt steh ich auf einem Dach.“', 'soft'),
      ME('„Und ich hätte ohne euch nicht mal gewusst, dass es hier ein Dach gibt.“'),
      HZ('„Wir haben die ganze Nacht WEGBEGLEITET! Und wir haben es nicht mal GEMERKT!“', 'erstaunt'),
      N('H1 liest das Schild noch einmal, ganz langsam, Buchstabe für Buchstabe. So liest man etwas, wenn man einen Fehler sucht und dabei hofft, dass keiner drin ist.'),
      H1('„Da ist kein Fehler drin.“', 'froh'),
      ...(n === MAENGEL.length
        ? [
            H1('„Und dann ist da noch die Mängelliste.“'),
            N('H1 hält dir ein Blatt hin. Sieben Punkte, sauber nummeriert, alle abgehakt. Ganz unten steht seit dem Vorab-Lauf: „Geprüft von: H1, HATZZ“. Und dahinter steht jetzt, mit Bleistift: „und du“.'),
            HZ('„Du warst beim Vorab-Lauf dabei! Rückwirkend!“', 'froh'),
          ]
        : n
          ? [H1(`„Auf der Mängelliste ${n === 1 ? 'haben wir jetzt einen' : `haben wir jetzt ${ZAHL[n]}`} von sieben. Den Rest heben wir uns auf.“`), HZ('„Dann müssen wir ja noch mal durch das ganze Haus! Das ist ja SUPER!“', 'froh')]
          : []),
      BF('„Unten gibt es Frühstück. Also, es gibt Zwieback. Aber viel.“', 'schmunzeln'),
      RM('„Fahren wir dann … oder gehen wir …“', 'nervous'),
      BF('„Treppe.“'),
      RM('„Ich LIEBE diese Treppe!“', 'happy'),
      L('„Achtundneunzig Stufen! Ich nehm immer zwei auf einmal!“'),
      R('„Dann nehme ich die dazwischen.“'),
    );
    c.sfx('door', { volume: 0.6 });
    c.scene.setPropBase('stairs', DAK.stairs1);
    void settle(c, 2);
    // The three of them at the edge.
    const blink = blinkers.get(c);
    void c.panTo({ x: 250, y: 40, z: 10 }, rm ? 200 : 2200);
    await Promise.all([c.walkTo(269, 34), fly(c, 'h1', 249, 32, { face: 'ne', speed: 60 }), fly(c, 'hatzz', 287, 30, { face: 'ne', speed: 60 })]);
    c.face('NE');
    await c.say(
      N('Die anderen stehen schon an der Treppe und diskutieren, wer zuerst darf. Ihr drei bleibt noch kurz am Rand stehen. Nur um zu gucken.'),
      N(`Unten im Teich dreht der Wels eine Runde durch das Spiegelbild der gelben Buchstaben. ${welsHut(c.state) ? 'Als er am K vorbeikommt, sieht es kurz so aus, als würde er den Hut ziehen.' : 'Gemütszustand: gelassen. Das ist er immer, aber heute ganz besonders.'}`),
    );
    c.app.audio.music('none');
    await c.panTo({ x: 206, y: -70, z: 0 }, rm ? 200 : 1800);
    blink?.(true);
    c.sfx('signal', { volume: 0.5 });
    await c.wait(rm ? 1200 : 5200);
    c.actor('h1')?.face('se');
    c.actor('hatzz')?.face('sw');
    await c.say(
      HZ('„Da drüben blinkt was.“'),
      H1('„Das ist Flügel C. Da blinkt nichts. Der ist zu, seit ich denken kann.“', 'skeptisch'),
      HZ('„Da blinkt aber was.“'),
      N('In dem langen, dunklen Gebäude weiter unten am Hang ist ein Fenster hell. Dann dunkel. Dann wieder hell. Zweimal, Pause, dreimal, Pause, einmal.'),
      ME('„Das kenne ich. Das ist das Muster von gestern Abend. Aus meinem Küchenradio.“'),
      H1('„Dann kam das von da drüben?“', 'erstaunt'),
      ME('„Ich weiß es nicht. Es ist nur dasselbe Muster.“'),
      N('Ihr guckt alle drei hinüber. Das Fenster bleibt eine Weile dunkel. Dann fängt es wieder von vorn an.'),
      H1('„Dann ist da jedenfalls jemand. Hinter einer Tür, die zu ist.“', 'erstaunt'),
      HZ('„H1.“'),
      H1('„Ja?“'),
      HZ('„H1! Da ist was ZU!“', 'froh'),
      H1('„… Ja.“', 'froh'),
      N('So glücklich hat wahrscheinlich noch nie jemand eine verschlossene Tür angesehen.'),
      H1('„Aber wir klopfen vorher an. Und wer auch immer da drin ist: Wir fragen erst mal, ob jemand mitkommen möchte.“', 'froh'),
      HZ('„Und davor: ZWIEBACK!“', 'froh'),
    );
    c.setFlag('k2.schluss');
    blink?.(false);
  });
  await finish(c);
}

async function finish(c: ScriptCtx): Promise<void> {
  await c.app.chapterComplete({ record: record(c.state), stay: true });
}

/** The third entry of the book, for the ending screen. */
function record(s: GameState): HTMLElement {
  const { entry, trade } = s.k2.log;
  return h(
    'div',
    { class: 'k1-record' },
    h('div', { class: 'k1-record-label', text: 'DRITTER EINTRAG IM LOGBUCH' }),
    h('div', { class: 'k1-record-plate', text: `„${ENTRIES[entry ?? 0]}“` }),
    h('div', { class: 'k1-record-line', text: `Dabeigelegt: ${TRADE_NAME[trade ?? 'fahrschein']}.` }),
    h('div', { class: 'k1-record-build', text: s.k2.maengel.length === MAENGEL.length ? 'Geprüft von: H1, HATZZ und du' : 'Wegbegleitung: H1-HATZZ' }),
  );
}

// ---------------------------------------------------------------- props

const props: PropDef[] = [
  {
    id: 'stairs',
    box: box(STAIRS_BOX),
    texture: (s) => (over(s) ? DAK.stairs1 : DAK.stairs0),
    tall: true,
    interact: {
      name: 'Treppe',
      points: [
        { x: 58, y: 46 },
        { x: 58, y: 58 },
      ],
      hotspot: { x: 46, y: 46, z: 54 },
      reach: 13,
      verbs: ({ state: s }) =>
        over(s)
          ? [
              { id: 'use', label: 'Mit hinuntergehen', primary: true, run: finish },
              look(async (c) => c.say('Die Tür steht offen. Von unten hört man jemanden Stufen zählen, und jemand anderen die dazwischen.'), false),
            ]
          : [say('Eine ganz normale Tür. Dahinter ist eine ganz normale Treppe mit achtundneunzig Stufen. Keine einzige davon bewegt sich.')],
    },
  },
  {
    id: 'platte',
    box: box(PLATTE_BOX),
    texture: (s) => (over(s) ? DAK.platte1 : DAK.platte0),
    interact: {
      name: 'Blechplatte',
      points: [
        { x: 82, y: 44 },
        { x: 96, y: 44 },
      ],
      hotspot: { x: 81, y: 32, z: 52 },
      reach: 13,
      verbs: ({ state: s }) => [
        look(async (c) => {
          if (over(s)) return c.say('H1-HATZZ · WEGBEGLEITUNG. Jemand hat unten in die Ecke noch etwas dazugeschrieben, winzig klein: „Geprüft. Stimmt. H1“.');
          c.look('brad');
          await c.say(
            N('Eine schwere Blechplatte lehnt mit dem Gesicht am Häuschen. Hinten steht mit Kreide: RÜCKSEITE.'),
            ME('„Was ist das?“'),
            BF('„Die Rückseite.“'),
            ME('„Und was ist auf der Vorderseite?“'),
            BF('„Nachher.“', 'schmunzeln'),
          );
        }),
      ],
    },
  },
  {
    id: 'hatch',
    box: box(HATCH_BOX),
    texture: () => DAK.hatch,
    interact: {
      name: 'Lastenbühne',
      points: [
        { x: 94, y: 150 },
        { x: 52, y: 112 },
      ],
      hotspot: { x: 52, y: 150, z: 12 },
      reach: 12,
      verbs: ({ state: s }) => [
        // Not while everybody is waiting to read the sign.
        ...(dawn(s) && !over(s) ? [] : [{ id: 'use', label: 'Noch mal hinunterfahren', primary: false, run: (c: ScriptCtx) => c.changeRoom('lichthof', 'fromRoof') }]),
        dawn(s)
          ? say('Die Lastenbühne. Der rote Knopf ist noch immer heil. HATZZ hat ihn dreimal besucht.')
          : look(async (c) => c.say('Die Klappe der Lastenbühne. Sie passt genau in den Boden, und in einer Ecke klebt ein sehr kleines Herz.')),
      ],
    },
  },
  {
    id: 'vent0',
    box: box(VENT),
    texture: () => `${DAK.vent}0`,
    interact: {
      name: 'Lüftungsschacht',
      points: [
        { x: 219, y: 51 },
        { x: 262, y: 51 },
      ],
      hotspot: { x: 240, y: 51, z: 32 },
      reach: 12,
      verbs: ({ state: s }) => [
        say(
          found(s)
            ? 'Der große Lüftungsschacht. Wenn man es weiß, sieht man sofort, welcher Ziegel locker ist. Du guckst extra woandershin.'
            : 'Aus dem großen Lüftungsschacht kommt warme Luft. Oben sowieso. Aber komischerweise auch unten, an deinen Füßen.',
        ),
      ],
    },
  },
  {
    id: 'vent1',
    box: box(DA.vents[1]),
    texture: () => `${DAK.vent}1`,
    interact: { name: 'Kleiner Lüftungsschacht', points: around(DA.vents[1], 9), hotspot: { x: 279, y: 104, z: 24 }, verbs: () => [say('Dieser Schacht pustet auch, aber kalt. Es klingt, als würde er sich trotzdem Mühe geben.')] },
  },
  {
    id: 'tin',
    box: box(TIN_BOX),
    texture: (s) => (s.flag('k2.dose.auf') && !found(s) ? DAK.tin2 : DAK.tin0),
    interact: {
      name: 'Loser Ziegel',
      points: [
        AT_TIN,
        { x: DA.tin.x - 16, y: DA.tin.y + 8 },
        { x: DA.tin.x + 16, y: DA.tin.y + 8 },
      ],
      hotspot: { x: DA.tin.x, y: DA.tin.y, z: 14 },
      reach: 12,
      enabled: told,
      verbs: ({ state: s }) =>
        found(s)
          ? [
              {
                id: 'use',
                label: 'Logbuch lesen',
                primary: true,
                run: async (c) => {
                  c.sfx('paper');
                  await c.hold(c.app.openReader('LOGBUCH', pageFor(c.state.k2.log), true));
                },
              },
              { ...say('Der lose Ziegel. Dahinter liegt die Dose, und in der Dose liegt das Logbuch, und im Logbuch stehst jetzt auch du.'), primary: false },
            ]
          : [
              { id: 'use', label: signed(s) || s.flag('k2.dose.auf') ? 'Dose öffnen' : 'Ziegel herausziehen', primary: true, run: openTin },
              { ...say('Ein Ziegel im großen Lüftungsschacht, der ein kleines Stück weiter vorsteht als alle anderen. Der Mörtel drumherum fehlt. Jemand hat ihn sehr sauber herausgekratzt.'), primary: false },
            ],
    },
  },
  {
    id: 'tank',
    box: box(TANK_BOX),
    texture: () => DAK.tank,
    interact: {
      name: 'Wassertank',
      points: [
        { x: 234, y: 176 },
        { x: 262, y: 148 },
      ],
      hotspot: { x: 262, y: 176, z: 60 },
      reach: 12,
      verbs: () => [say('Ein alter Holztank auf vier Beinen. An der Seite klebt ein Zettel: „Nur Wasser. Geprüft. H1“. Und darunter: „LEIDER! HATZZ“.')],
    },
  },
  {
    id: 'bench',
    box: box(DBENCH_BOX),
    texture: () => DAK.bench,
    interact: {
      name: 'Bank',
      points: [
        { x: BENCH.x, y: BENCH.y },
        { x: BENCH.x + 16, y: BENCH.y },
        { x: BENCH.x - 16, y: BENCH.y },
      ],
      hotspot: { x: BENCH.x, y: 40, z: 28 },
      verbs: ({ state: s }) =>
        found(s) && !dawn(s)
          ? [{ id: 'use', primary: true, ...waiting(s)! }, { ...say('Eine Bank, auf dem Dach, mit dem Rücken zum Schild. Sie ist für drei Personen gebaut. Das wird heute knapp.'), primary: false }]
          : [say(dawn(s) ? 'Die Bank ist noch warm. Auf der Lehne steht jetzt mit Kreide: „MAX. 3 PERSONEN. ES WAREN 9.“' : 'Eine Bank, auf dem Dach, mit dem Rücken zum Schild. Wer hier sitzt, hat die ganze Nacht vor sich. Vielleicht steht sie auch einfach falsch herum.')],
    },
  },
  {
    id: 'sign',
    box: { x0: DA.sign.x0, y0: -6, z0: 14, x1: DA.sign.x1, y1: 2, z1: DA.sign.z1 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Leuchtschild',
      points: [
        { x: 196, y: 24 },
        { x: 256, y: 24 },
        { x: 112, y: 24 },
      ],
      hotspot: { x: 200, y: 0, z: 56 },
      reach: 15,
      verbs: () => [say('Von hier hinten steht da: EGALNASGNUREIRBILAK. Das klingt wie ein Ort, an dem man mal Urlaub machen möchte.', 'Die Buchstaben summen leise. Wenn man die Hand davorhält, ist es, als würde man eine sehr große Katze streicheln.')],
    },
  },
  {
    id: 'mast',
    box: { x0: DA.mast.x - 3, y0: DA.mast.y - 3, z0: 0, x1: DA.mast.x + 3, y1: DA.mast.y + 3, z1: 60 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Antenne',
      points: [{ x: DA.mast.x - 13, y: DA.mast.y + 8 }],
      hotspot: { x: DA.mast.x, y: DA.mast.y, z: 64 },
      reach: 9,
      verbs: () => [say('Eine hohe Antenne mit einer roten Lampe obendrauf. Die ist dafür da, dass keine Flugzeuge dagegenfliegen. Und wahrscheinlich auch keine sehr großen Fische.')],
    },
  },
  {
    id: 'view',
    box: { x0: 0, y0: 82, z0: 0, x1: 6, y1: 116, z1: 14 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Aussicht',
      points: [{ x: 20, y: 100 }],
      hotspot: { x: 4, y: 99, z: 20 },
      reach: 12,
      verbs: ({ state: s }) => [
        say(
          dawn(s)
            ? `Der Teich ist jetzt nicht mehr schwarz, sondern orange. Der Wels ist einfach mitorange geworden.${welsHut(s) ? ' Nur sein Hut ist schwarz geblieben. Der hat da seinen eigenen Kopf.' : ''}`
            : welsHut(s)
              ? 'Unten liegt der Teich, und darin zieht ein sehr hoher Hut einen sehr langsamen Kreis. Von hier oben sieht es aus, als würde jemand mit einem dicken Filzstift auf die Welt malen.'
              : 'Unten liegt der Teich, und darin zieht etwas sehr Großes einen sehr langsamen Kreis. Von hier oben sieht es aus, als würde jemand mit dem Finger auf die Welt malen.',
        ),
      ],
    },
  },
];

// ---------------------------------------------------------------- the live parts

const blinkers = new WeakMap<ScriptCtx, (on: boolean) => void>();
/** The pattern from the kitchen radio, in seconds; it is six seconds long. */
const PULSES = [0, 0.5, 1.5, 2, 2.25, 3.5];
const WARMTH = ['EISKALT!', 'KALT!', 'WÄRMER!', 'WARM!', 'HEISS!'];

/**
 * The texture of one of the two skies. The picture takes a quarter of a second to compute, so that
 * is done once and never while somebody is watching.
 */
function skyKey(c: ScriptCtx, day: 0 | 1): string {
  const key = `da.sky.${day}`;
  if (!c.scene.textures.exists(key)) {
    const o = roofSky(day);
    c.scene.textures.addCanvas(key, indicesToCanvas(o.idx, o.w, o.h, PALETTE_U32))!.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return key;
}

function sky(c: ScriptCtx, day: 0 | 1): Phaser.GameObjects.Image {
  return c.scene.addOverlay(skyKey(c, day), SKY.ox, SKY.oy).setDepth(-1);
}

export const dach = k2Room({
  id: 'dach',
  title: 'Dach',
  L: DA.L,
  W: DA.W,
  bounds: { x0: DA.parapet, y0: DA.parapet, x1: DA.L - DA.parapet, y1: DA.W - DA.parapet },
  bg: DAK.bg,
  lighting: DA_LIGHTING,
  lightingKey: (s) => (dawn(s) ? 'morgen' : 'nacht'),
  jobs: dachJobs,
  pad: { top: 56, bottom: 0 },
  lift: false,
  offer: waiting,
  props,
  solids: () => [rect(STAIRS_BOX), rect(PLATTE_BOX), rect(TANK_BOX), rect(DBENCH_BOX), rect(TIN_BOX), ...DA.vents.map((b) => rect(b)), { x0: DA.mast.x - 4, y0: DA.mast.y - 4, x1: DA.mast.x + 4, y1: DA.mast.y + 4 }],
  arrivals: DA.arrivals,
  exits: [],
  ambience: () => 'wind',
  status: (s) => `DACH · ${over(s) ? 'ALLES OFFEN' : dawn(s) ? 'SONNE: AUF' : found(s) ? 'SONNE: GLEICH' : 'SCHILD: AN'}`,
  cast: [
    spot('brad', 'B-RADF1SH', bradStage, BRAD_TOPICS),
    spot('r3mi', 'R-3MI', remiStage, REMI_TOPICS),
    spot('vtgm', 'V-TGM', vtgmStage, VTGM_TOPICS),
    spot('zottl', 'Z0TTL-77', zottlStage, ZOTTL_TOPICS),
    spot('gun', 'GUN1-BANDE', gunStage, GUN_TOPICS),
  ],
  setup: (c) => {
    c.scene.movePropTo('platte', box(PLATTE_BOX), over(c.state) ? DAK.platte1 : DAK.platte0, PLATTE_OFF);
    let day: 0 | 1 = dawn(c.state) ? 1 : 0;
    let img = sky(c, day);
    // The morning comes in the middle of a film: its sky is ready before, so that the film only has to swap a picture.
    if (!day) skyKey(c, 1);
    // Down in the pond somebody is wearing a hat.
    if (welsHut(c.state)) for (const [x, y, w, h] of [[-181, 17, 8, 1], [-179, 5, 4, 12]]) c.scene.add.rectangle(x, y, w, h, rgbNumber(C.S1)).setOrigin(0, 0).setDepth(1);
    // The window in Flügel C.
    const window_ = c.scene.add.rectangle(WING_WINDOW.x, WING_WINDOW.y, 3, 4, rgbNumber(C.AMBER)).setOrigin(0, 0).setDepth(1).setVisible(false);
    let blinking = false;
    let bt = 0;
    blinkers.set(c, (on) => {
      blinking = on;
      bt = -0.5;
      if (!on) window_.setVisible(false);
    });
    // Warm air above the big vent.
    const puffs = Array.from({ length: 9 }, (_v, i) => ({ i, t: i / 9, o: c.scene.add.rectangle(0, 0, i % 3 ? 1 : 2, 1, rgbNumber(i % 2 ? C.S7 : C.S6)).setOrigin(0, 0).setDepth(8000).setVisible(false) }));
    let warm = -1;
    let gap = 0;
    return {
      refresh: () => {
        const want = dawn(c.state) ? 1 : 0;
        if (want === day) return;
        day = want;
        img.destroy();
        img = sky(c, day);
      },
      update: (dt) => {
        if (blinking) {
          bt = (bt + dt) % 6;
          const on = !c.settings.flicker || PULSES.some((p) => bt >= p && bt < p + 0.19);
          window_.setVisible(on);
        }
        if (!c.settings.reducedMotion)
          for (const p of puffs) {
            p.t = (p.t + dt * 0.22) % 1;
            const sx = VENT[0] + 12 - (VENT[1] + 11) + ((p.i * 7) % 15) - 7 + Math.sin((p.t * 2 + p.i) * 3) * 3 + p.t * 8;
            const sy = (VENT[0] + 12 + VENT[1] + 11) / 2 - VENT[5] - 2 - p.t * 30;
            // They thin out as they rise.
            p.o.setPosition(Math.round(sx), Math.round(sy)).setVisible(p.t < 0.6 || Math.floor(p.t * 40 + p.i) % 2 === 0);
          }
        // HATZZ says nothing, except warm and cold.
        gap -= dt;
        if (!told(c.state) || found(c.state) || c.scene.inputLocked || c.app.ui.blocking || gap > 0) return;
        const p = c.scene.player;
        const d = Math.hypot(p.x - DA.tin.x, p.y - DA.tin.y);
        const now = d > 118 ? 0 : d > 86 ? 1 : d > 56 ? 2 : d > 32 ? 3 : 4;
        if (now === warm) return;
        const colder = now < warm;
        warm = now;
        gap = 1.3;
        c.callout('hatzz', colder && now > 0 ? 'KÄLTER!' : WARMTH[now], 1500);
      },
      // The roof's theme stays on the roof: it goes neither down the hatch nor into the menu or another chapter.
      destroy: () => c.app.audio.music('none'),
    };
  },
  onEnter: async (c) => {
    const s = c.state;
    if (!told(s)) return arrival(c);
    if (dawn(s) && !over(s)) return morning(c);
    if (over(s)) c.app.audio.music('dach');
  },
});
