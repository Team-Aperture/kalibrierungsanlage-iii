/**
 * KAPITEL 4, the end: a picture that is new and old at once, a line that turns out to be a
 * circle, and a verdict. The scenes say plainly what is strange. Why it is so stays open.
 */

import { CR, H1, HZ, L, ME, N, PR, R, RM, VT, ZO } from '../../content/k1/lines';
import { FUER_WEN_TEXT, OFFEN } from '../../content/k4/antrag';
import { MITTERNACHT, RUNDHERUM } from '../../film/wenden';
import type { FuerWen } from '../../state/k4';
import type { Line } from '../../ui/dialogue';
import { fly, staged } from '../k2/crew';
import type { ScriptCtx } from '../script';
import { openLeine, zeigeFoto, zeigePaar } from './panels';
import { abschluss } from './rekord';
import { LEUTE } from './posten';
import { geurteilt } from './story';
import { aufPosten, hinaus } from './szenen1';

// ---------------------------------------------------------------- 1 · red light

export async function dunkel(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 102, y: 56, z: 16 }, rm ? 200 : 1500);
    await c.walkTo(84, 76);
    c.scene.player.faceTowards(100, 26);
    await c.say(
      N('Die Dunkelkammer. Es gibt hier genau eine Farbe, und die ist Rot.'),
      HZ('„H1! Du bist ROT! Ich bin AUCH rot! Wir sehen GLEICH aus!“', 'froh'),
      H1('„Das haben wir seit unserer Herstellung nicht mehr geschafft.“', 'froh'),
      PR('„Bitte nur flüstern. Fotos mögen es ruhig.“', 'PSST!'),
      HZ('„STIMMT DAS?“', 'erstaunt'),
      PR('„Nein. Aber mir ist es lieber.“', 'DANKE!'),
    );
    c.sfx('splash', { volume: 0.5 });
    c.actor('pruefer')?.face('ne');
    await c.say(
      N('SDBH-R legt ein weißes Blatt in die erste Schale. Es ist vollkommen leer.'),
      RM('„Da ist ja gar nichts DRAUF!“', 'nervous'),
      PR('„Doch. Man sieht es nur noch nicht. Es kommt ganz von allein, man darf bloß nicht umrühren.“', 'GLEICH'),
      N('Alle beugen sich über die Schale. Es gluckst leise.'),
      N('Zuerst kommt ein Strich. Dann ist es eine Leiter. Und dann steht jemand darauf.'),
      RM('„Das bin ICH!“', 'happy'),
      N('Danach kommen die Bretter, das Schild, der Spiegel und V-TGM am Mikrofon. Und ganz zum Schluss, unten in der Ecke, etwas Gelbes. Etwas Verschwommenes.'),
      ME('„Oh nein. Ich hatte den Ärmel vor der Linse.“'),
      N('Es dauert einen Augenblick, bis du merkst, was du da gerade gesagt hast.'),
      N('SDBH-R hängt das nasse Foto an die Leine. Du holst das alte heraus und hältst es daneben. Niemand hat dich darum gebeten. Du musst es einfach sehen.'),
    );
    await zeigePaar(c);
    await c.say(
      N('Es flüstert keiner mehr. Es redet nämlich überhaupt keiner.'),
      H1('„Derselbe Tropfen. Dieselbe Schleife. Derselbe Ärmel.“', 'erstaunt'),
      RM('„Und ich hab GEZWINKERT! Da! Und DA auch! Ich hab auf BEIDEN genau gleich gezwinkert!“', 'nervous'),
      PR('„Ich finde keinen Unterschied.“', 'STIMMT'),
      HZ('„Dann ist das neue Foto genau wie das ALTE! Nur NEUER!“', 'froh'),
      H1('„Nein. Warte, HATZZ. Ich glaube, es ist andersherum.“', 'skeptisch'),
      H1('„Das neue sieht nicht nur so aus wie das alte. Das neue IST das alte. Es ist nur noch nicht alt.“', 'erstaunt'),
      HZ('„… HÄ?“', 'erstaunt'),
      N('Man hört, wie sechs kleine Klappen anfangen zu rattern und dann mittendrin stehen bleiben.'),
      RM('„AAAH! Jetzt hab ich’s!“', 'happy'),
      RM('„DESHALB konnte ich mich nicht erinnern! An die Leiter und an die Lampe und an alles! Ich hab das gar nicht VERGESSEN!“', 'happy'),
      RM('„Es war bloß noch nicht PASSIERT!“', 'happy'),
      N('Es ist das Klügste, was heute jemand gesagt hat. R-3MI merkt es nicht einmal. Er freut sich nur, dass er nichts vergessen hat.'),
      PR('„Dann ist das Foto auch kein Fehler.“', 'SCHÖN.'),
      RM('„Nein! Es ist nur ein bisschen zu FRÜH!“', 'happy'),
    );
    await c.say(
      ME('„Aber wie kommt denn ein Foto von heute Abend in Ihre Tasche? Und zwar schon vor Jahren?“'),
      PR('„Ich habe die Stelle mit Tasche übernommen. Das Foto war schon drin. Ich habe damals gefragt, von wem es ist.“', 'WARUM?'),
      ME('„Und?“'),
      PR('„Es kam keine Antwort. Ich habe das beanstandet. Darauf kam auch keine.“', 'NEIN.'),
      H1('„Und was ist mit dem Kleinen? An der Latte hängt doch noch eins, so groß wie eine Briefmarke. Auf beiden Fotos.“', 'skeptisch'),
      PR('„Auf dem neuen ist es das Foto von gestern Abend. Das habe ich vorhin selbst dort hingehängt.“', 'STIMMT'),
      H1('„Und auf dem alten?“', 'skeptisch'),
      N('SDBH-R hält sich das alte Foto ganz nah an die Klappen.'),
      PR('„Das habe ich mich nie gefragt. Es war immer so klein.“', 'OHA...'),
      PR('„Dann hängen wir am besten alle auf, der Reihe nach, und sehen sie uns groß an. Auf jedem meiner Fotos hängt irgendwo das Foto davor.“', 'IMMER'),
      RM('„Wie viele HABEN Sie denn noch?“', 'happy'),
      PR('„Von hier? Noch vier. Alle ohne Rückseite. Ab da waren Sie ja selbst schon hinten.“', 'SCHÖN.'),
      RM('„Und sind Sie da auch überall DRAUF?“', 'happy'),
      PR('„Ja. Sie dürfen gern suchen.“', 'FREUDE'),
    );

    // Four pictures everybody has been in, and one who has never been noticed.
    await zeigeFoto(c, 'haltestelle', true);
    await c.say(
      ME('„Die Haltestelle! Das bin ja ich! Da bin ich mit dem letzten Bus angekommen, am allerersten Abend!“'),
      ME('„Und Sie sind … das zweite Haltestellenschild.“'),
      PR('„Der Bus hält dann jedes Mal. Es ist mir sehr unangenehm.“', 'HALT'),
    );
    await zeigeFoto(c, 'regie', true);
    await c.say(
      RM('„Die REGIE! Da sind wir ja ALLE! Und das Signal am Rand, das hatte ich ganz VERGESSEN! Das hat immer so nett GENICKT!“', 'happy'),
      PR('„Ich war oft Ihrer Meinung.“', 'SIGNAL'),
    );
    await zeigeFoto(c, 'fundbuero', true);
    await c.say(
      HZ('„Das FUNDBÜRO! Da sind WIR! H1! Da bist DU! Und da bin ICH!“', 'froh'),
      H1('„Und da ist diese Uhr. Ich habe mich die ganze Nacht gewundert, warum sie dreizehn Stunden hat.“', 'skeptisch'),
      PR('„Ich hatte mich verzählt.“', 'UHR'),
      H1('„Wegen Ihnen war es in der Nacht zweimal Mitternacht: einmal um zwölf und einmal um dreizehn.“'),
    );
    await zeigeFoto(c, 'halle', true);
    await c.say(
      RM('„Und das ist GESTERN! Wir ALLE vor dem Fernseher! Und der MOND! Der war gestern so SCHÖN!“', 'happy'),
      PR('„Vielen Dank.“', 'MOND'),
      HZ('„Der MOND hat einen STIEL!“', 'erstaunt'),
      PR('„Ich habe mich sehr ruhig verhalten.“', 'MOND'),
      RM('„Dann waren Sie ja die ganze ZEIT bei uns! Warum haben Sie denn nie was GESAGT?“', 'soft'),
      PR('„Es war jedes Mal so nett. Ich wollte nicht stören.“', 'NERVÖS'),
      H1('„Sie stören nicht.“', 'froh'),
      HZ('„HATZZ stört! H1 stört MANCHMAL! Du störst NICHT!“', 'froh'),
      N('Auf seiner Anzeige steht eine ganze Weile lang DANKE! Er selbst sagt nichts dazu. Er sucht sehr gründlich nach den Wäscheklammern.'),
      PR('„Also. Suchen Sie auf jedem Foto das kleine. Es zeigt, welches Foto davor kam. Dann hängen wir sie auf, von links nach rechts.“', 'DANKE!'),
    );
    c.setFlag('k4.dunkel');
    await aufPosten(c, 'dunkelkammer', ['pruefer']);
    await c.followPlayer(rm ? 200 : 700);
  });
  await leine(c);
}

export async function leine(c: ScriptCtx): Promise<void> {
  if (await openLeine(c)) await ringSchluss(c);
}

// ---------------------------------------------------------------- 2 · no beginning, and no end

export async function ringSchluss(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    c.app.audio.music('ring');
    void c.panTo({ x: 102, y: 48, z: 20 }, rm ? 200 : 1300);
    await c.walkTo(108, 78);
    c.face('N');
    await c.say(
      N('Du hast die beiden Enden der Leine zusammengeknotet. Jetzt hängen die Fotos im Kreis.'),
      H1('„Langsam. Ich gehe einmal rückwärts. Auf dem Foto von gestern Abend hängt das vom Fundbüro. Im Fundbüro hängt die Regie. In der Regie die Haltestelle.“', 'skeptisch'),
      H1('„An der Haltestelle hängt das Foto aus KA-II. In KA-II hängt die Kammer 04. Das ist das älteste, das hatten Sie von Anfang an.“', 'skeptisch'),
      ME('„Und in der Kammer 04 …“'),
      H1('„… hängt gestern Abend.“', 'erstaunt'),
      N('Alle schauen auf die Leine. Sie dreht sich ganz langsam.'),
      PR('„Ich habe dieses Foto immer für das erste gehalten.“', 'MOMENT'),
      PR('„Es ist auch das letzte.“', 'RUND.'),
      HZ('„Und wo fängt es dann AN?“', 'erstaunt'),
      N('Man müsste jetzt nur auf eins der Fotos zeigen und „da“ sagen. Es zeigt aber niemand.'),
    );
    c.scene.zeigt('SCHLEI', 12);
    await c.wait(rm ? 200 : 900);
    await c.say(
      N('Auf seiner Anzeige rattert es. Das Wort ist zu lang, nach sechs Buchstaben ist Schluss. SCHLEI steht da.'),
      HZ('„SCHLEI! Das ist doch ein FISCH!“', 'froh'),
      H1('„Der Fisch heißt Schleie. Da fehlt hinten ein E.“', 'skeptisch'),
      HZ('„Da ist ja auch kein PLATZ mehr!“', 'froh'),
      PR('„Eigentlich sollte da SCHLEIFE stehen.“', 'SCHLEI'),
      RM('„Eine SCHLEIFE? So wie an meiner LAMPE?“', 'happy'),
      PR('„So ähnlich. Etwas, das am Ende wieder da ankommt, wo es angefangen hat.“', 'SCHLEI'),
      RM('„Aber dann ist es ja was GUTES! Rechts hat gesagt: Ohne Schleife ist es kein GESCHENK!“', 'happy'),
      N('Es wird sehr still in der Dunkelkammer. Dabei hat diesmal gar keiner „Psst“ gesagt.'),
      PR('„So habe ich das noch nie gesehen.“', 'SCHÖN.'),
      ME('„Darf ich mal durch den Vergrößerer schauen? Auf das ganz Kleine, auf dem alten Foto?“'),
      PR('„Gern. Der Knopf heißt GRÖSSER. Halten Sie sich am Tisch fest.“', 'MOMENT'),
    );
    await c.walkTo(158, 48);
    c.face('N');
    await c.hold(c.app.film('Rundherum', RUNDHERUM));
    await c.say(
      ME('„Ich glaube, mir ist ein bisschen schwindelig.“'),
      PR('„Das ist normal. Sie waren jetzt einmal herum.“', 'RUND.'),
      RM('„Ist das SCHLIMM? Ist irgendwas KAPUTT?“', 'nervous'),
      PR('„Nein. Kaputt ist nichts. Es geht nur rund.“', 'NEIN.'),
      H1('„Und haben wir das heute alles nur gebaut, weil es auf dem Foto war? Mussten wir?“', 'skeptisch'),
      PR('„Hier hat niemand etwas gemusst. Sie haben heute zusammen etwas Schönes gebaut. Und davon gibt es jetzt ein Foto. In dieser Reihenfolge.“', 'SCHÖN.'),
      N('H1 denkt darüber nach. Dann schwebt H1 ein kleines bisschen höher als vorher.'),
      HZ('„Und WARUM ist es rund?“', 'erstaunt'),
      N('SDBH-R überlegt. Inzwischen könnt ihr den Satz alle mitsprechen.'),
      PR('„Das ist eine andere Abteilung.“', 'WITZIG'),
      RM('„… Und wenn das irgendwann WIR sind? Die andere Abteilung?“', 'soft'),
    );
    c.scene.zeigt('AHA!', 6);
    await c.say(
      N('Niemand lacht. Aber für einen winzigen Moment steht auf der Anzeige: AHA!'),
      PR('„So. Hinten bin ich fertig. Jetzt schaue ich mir noch die Vorderseite an.“', 'VORN.'),
      RM('„VORN! Da müssen wir vorher noch AUFRÄUMEN! Und LÄCHELN! Los, LOS!“', 'nervous'),
      H1('„Kommen Sie nicht gleich mit?“'),
      PR('„Gehen Sie ruhig vor. Ich nehme einen anderen Weg.“', 'GLEICH'),
    );
    void hinaus(c, 'hatzz', 5, 101);
    void hinaus(c, 'h1', 5, 101);
    await hinaus(c, 'r3mi', 5, 101);
    await c.walkTo(70, 92);
    c.face('W');
    c.removeActor('pruefer');
    await c.say(N('An der Tür drehst du dich noch einmal um. Er ist nicht mehr da. Dabei hat dieser Raum nur eine einzige Tür, und in der stehst du.'));
    c.setFlag('k4.ring');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 3 · the verdict

/** Picks up wherever it was left: first field nine, then everything that comes after it. */
export async function urteil(c: ScriptCtx): Promise<void> {
  if (!geurteilt(c.state)) await feldNeun(c);
  await abschied(c);
}

const MEINE: Record<FuerWen, string> = { spieler3: '„Für SPIELER 3.“', naechste: '„Für den Nächsten.“', uns: '„Für uns.“' };
/** Whatever the player writes there is right, and everybody finds out why. */
const ANTWORT: Record<FuerWen, Line[]> = {
  spieler3: [
    HZ('„Weil er schon den ganzen TAG dran ist! Und gar nichts SAGT!“', 'froh'),
    CR('„Er hat auf unser ‚Wer bist du denn?‘ immer noch nichts geantwortet. Vielleicht traut er sich nicht. Dann sollte wenigstens die Tür offen sein.“', 'ruhig'),
    H1('„Dann weiß er, dass wir ihn gehört haben.“', 'froh'),
  ],
  naechste: [
    CR('„Für den Nächsten, der fragt.“', 'staunen'),
    L('„Und wenn der gar nicht weiß, wo er HINMUSS?“'),
    R('„Dann steht ja jemand an der Tür.“'),
    H1('„Das waren wir auch alle einmal. Der Nächste.“', 'froh'),
  ],
  uns: [
    RM('„Für UNS? Darf man DAS denn hinschreiben?“', 'nervous'),
    VT('“We live here.”', 'Wir wohnen hier.', 'soft'),
    R('„Und wenn es uns hier gefällt, dann gefällt es auch jemandem, der zu Besuch kommt.“'),
    H1('„Man macht ja zuerst sich selbst die Tür auf.“', 'froh'),
  ],
};

/** Everybody looks over there, but nobody shows us their back. */
function seht(c: ScriptCtx, x: number, y: number): void {
  for (const id of LEUTE) {
    c.look(id, { x, y });
    const a = c.actor(id);
    if (a?.facing === 'nw') a.face('sw');
    else if (a?.facing === 'ne') a.face('se');
  }
}

async function feldNeun(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    const pr = c.actor('pruefer');
    pr?.setVisible(false);
    // R-3MI's plinth is still empty.
    const ordner = c.scene.propImage('ausst.ordner');
    ordner?.setVisible(false);
    void c.panTo({ x: 167, y: 84, z: 30 }, rm ? 200 : 1800);
    await c.walkTo(167, 84);
    await c.say(
      N('Du gehst durch die gemalte Tür nach vorn. Und einen Moment lang glaubst du, du bist hinten.'),
      N('Alle Kulissen sind umgedreht. SÄULE, steht da. KAMIN. LÖWE. Alles in Bleistift, auf blankem Holz, mitten im Foyer.'),
      ZO('„Überraschung!“', 'grin'),
      ME('„Ihr habt alles umgedreht?“'),
      R('„Wir haben überlegt, was wir ihm vorn zeigen könnten. Etwas richtig Schönes.“'),
      L('„Und dann ist uns eingefallen: Er mag doch HINTEN!“'),
      VT('“So we moved hinten to the front.”', 'Also haben wir hinten nach vorn geholt.', 'amused'),
    );
    void c.panTo({ x: 214, y: 70, z: 20 }, rm ? 200 : 1300);
    await c.say(
      N('Zwischen den Kulissen stehen kleine Podeste, und auf jedem liegt etwas, das ihr alle schon kennt. Heute Mittag war es noch versteckt.'),
      N('Das Schild LINGS. Ein dünnes Schulheft. Ein gelber Griff mit einer Kerbe. Ein leerer Karton.'),
      CR('„Und eine Karteikarte, die ich nie jemandem gezeigt habe. Man darf sie sogar umdrehen.“', 'ernst'),
      N('Ein Podest ist leer.'),
      VT('“That one is yours, R-3MI. If you want. You do not have to.”', 'Das da ist deins, R-3MI. Wenn du willst. Du musst nicht.', 'soft'),
      N('R-3MI steht ganz still. Dann holt er hinter seinem Rücken einen roten Ordner hervor. Er hat ihn die ganze Zeit schon dabeigehabt.'),
    );
    await c.move('r3mi', 214, 92, 'ne');
    c.sfx('thud', { volume: 0.35 });
    ordner?.setVisible(true);
    await c.say(
      RM('„Nummer eins. Aufgeschlagen. Damit man auch das mit den vier MINUTEN lesen kann.“', 'soft'),
      N('Er rückt den Ordner gerade. Dann noch einmal. Dann lässt er ihn schief liegen, weil es so am besten aussieht.'),
      H1('„Und wo ist jetzt der Prüfer?“'),
      RM('„HINTEN! Er ist bestimmt wieder HINTEN! Wo ist denn jetzt HINTEN?!“', 'nervous'),
    );
    // For the first time he does it the other way round.
    c.sfx('bell');
    await c.wait(rm ? 200 : 900);
    for (const id of ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'crow'] as const) {
      c.actor(id)?.callout('!');
      c.look(id, { x: 8, y: 116 });
    }
    c.face('W');
    void c.panTo({ x: 62, y: 108, z: 24 }, rm ? 200 : 1500);
    await c.say(N('Es klingelt. Und zwar vorn.'));
    pr?.teleport(10, 116, 'se');
    c.sfx('door', { volume: 0.7 });
    pr?.setVisible(true);
    c.scene.zeigt('VORN.');
    await c.move('pruefer', 48, 118, 'se');
    await c.say(
      N('Die Glastür geht auf. SDBH-R kommt herein, putzt sich sehr gründlich die Schuhe ab und bleibt am Anfang vom Teppich stehen.'),
      PR('„Guten Abend. Ist hier schon geöffnet?“', 'VORN.'),
      N('Niemand bekommt ein Wort heraus. Dafür habt ihr alle einen ganzen Tag lang geübt.'),
      RM('„JA! Ja! Also: FAST! HERZLICH WILLKOMMEN! Sie sind der ALLERERSTE!“', 'happy'),
      ME('„Sie sind ja vorn hereingekommen.“'),
      PR('„Ich wollte wissen, wie das ist. Man wird begrüßt. Das wusste ich nicht.“', 'FREUDE'),
    );

    // He looks at everything. It takes a while.
    void c.panTo({ x: 160, y: 74, z: 22 }, rm ? 200 : 2200);
    await c.walkTo(150, 122);
    await c.move('pruefer', 112, 56, 'ne');
    void c.act('pruefer', 'nicken');
    c.sfx('sticker', { volume: 0.6 });
    await c.wait(rm ? 100 : 700);
    await c.move('pruefer', 224, 56, 'ne');
    c.sfx('sticker', { volume: 0.6 });
    c.state.preview('k4.kleber');
    c.refresh();
    await c.say(
      N('Er geht an jeder Kulisse vorbei. Er liest jedes Wort in Bleistift und jede Karte, vorn und hinten. Und auf jedes Podest klebt er einen Aufkleber. Es dauert ziemlich lange.'),
      N('Niemand sagt etwas. HATZZ hält sich mit beiden Händen die Klingel zu.'),
    );
    await c.move('pruefer', 170, 100, 'sw');
    c.faceActor('pruefer');
    seht(c, 176, 112);
    await c.say(
      PR('„Das ist alles von hinten.“', 'HINTEN'),
      H1('„Ja. Dann sieht man als Besucher gleich, wer das alles gemacht hat.“'),
      RM('„Herr Prüfer? Darf ICH mal was fragen?“', 'nervous'),
      PR('„Bitte.“', 'BITTE'),
      RM('„Ist es denn dann noch SCHÖN? Wenn man weiß, wie es GEMACHT ist?“', 'soft'),
      N('SDBH-R macht den Notizblock zu. Dann fangen die Klappen an zu rattern.'),
    );
    for (const w of ['DANN', 'ERST', 'RECHT.'] as const) {
      c.scene.zeigt(w, 6);
      await c.wait(rm ? 700 : 1500);
    }
    await c.say(
      ME('„‚Dann erst recht.‘“'),
      N('R-3MIs Antenne geht ganz langsam nach oben.'),
      PR('„Vorn sieht man, was es sein soll. Hinten sieht man, dass sich jemand Mühe gegeben hat.“', 'SCHÖN.'),
      PR('„Das Zweite finde ich schöner. Deshalb fange ich immer dort an.“', 'HINTEN'),
    );

    // Field nine.
    await Promise.all([c.move('pruefer', 226, 126, 'sw'), c.move('r3mi', 168, 102, 'se'), c.walkTo(196, 132)]);
    seht(c, 226, 126);
    c.faceActor('pruefer');
    void c.panTo({ x: 214, y: 116, z: 20 }, rm ? 200 : 1300);
    c.sfx('paper');
    await c.say(
      PR('„Dann fehlt nur noch Feld neun. ‚Für wen?‘“', 'FÜR...'),
      RM('„Da hab ich viermal RADIERT! Zuerst stand da: ‚Für alle.‘ Dann hab ich gedacht: Alle, das ist doch KEINER!“', 'nervous'),
      RM('„Und dann war das Papier so dünn, dass ich mich nicht mehr getraut hab, was hinzuschreiben.“', 'soft'),
      RM('„Kannst DU das machen? Von uns hat ja sonst noch keiner davorgestanden. Von DRAUSSEN.“', 'soft'),
      N('Er gibt dir den Stift. Alle rücken ein bisschen näher.'),
    );
    const wahl = (await c.choose(
      (['spieler3', 'naechste', 'uns'] as const).map((id) => ({ id, label: MEINE[id] })),
      N('Feld neun. FÜR WEN?'),
    )) as FuerWen;
    c.state.k4.fuerWen = wahl;
    c.persist();
    c.sfx('paper', { rate: 1.2 });
    await c.say(
      N(`Du schreibst es ganz langsam, damit das Papier hält: „${FUER_WEN_TEXT[wahl]}“`),
      ...ANTWORT[wahl],
      ME('„Reicht das denn? Es ist nur ein einziger kleiner Satz.“'),
      PR('„Die meisten schreiben: ‚Für die Öffentlichkeit.‘ Die habe ich noch nie getroffen.“', 'WITZIG'),
      PR('„Das hier reicht.“', 'PASST.'),
    );
    c.sfx('thud', { volume: 0.7 });
    await c.say(
      N('Er drückt einen Stempel auf das Formular. GENEHMIGT. Und klebt einen grünen Aufkleber daneben. UNBEANSTANDET.'),
      L('„GENEHMIGT! GENEHMIGT! Rechts, wir sind GENEHMIGT!“'),
      R('„Ich hatte uns ohnehin für zulässig gehalten.“'),
      HZ('„WIR SIND OFFEN! H1! WIR SIND OFFEN! FÜR IMMER!“', 'froh'),
    );
    c.sfx('klingel');
    c.setFlag('k4.urteil');
  });
}

async function abschied(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const wahl = c.state.k4.fuerWen ?? 'naechste';
  await staged(c, async () => {
    c.actor('pruefer')?.setVisible(true);
    void c.panTo({ x: 172, y: 114, z: 22 }, rm ? 200 : 1200);
    await Promise.all([c.move('pruefer', 176, 116, 'sw'), c.walkTo(150, 126), c.move('r3mi', 202, 104, 'sw')]);
    c.faceActor('pruefer');
    // Who checks the inspector?
    await c.say(
      N('SDBH-R rollt den Rest von seinen Aufklebern zusammen. Einer ist noch übrig.'),
      L('„Und wer prüft DICH?“'),
      N('Es ist eine ganz einfache Frage. Aber die Klappen bleiben auf der Stelle stehen.'),
      PR('„Das hat noch nie jemand gefragt.“', 'WARUM?'),
      R('„Dann fragen wir es hiermit offiziell.“'),
      H1('„Umdrehen, bitte.“', 'froh'),
    );
    const pr = c.actor('pruefer');
    if (pr) pr.keepsBack = true;
    pr?.face('ne');
    c.sfx('tink', { volume: 0.6, rate: 1.4 });
    await c.say(
      N('Er dreht sich um. Du hältst ihm den Spiegel so hin, dass er sich selbst von hinten sehen kann.'),
      PR('„Da steht ja etwas.“', 'MOMENT'),
      ME('„‚b. w.‘ Bitte wenden.“'),
      HZ('„Das steht da schon den ganzen TAG!“', 'froh'),
      PR('„Ich sehe mir seit Jahren alles von hinten an. Mich selbst habe ich dabei vergessen.“', 'OHA...'),
      VT('“It is very neatly written.”', 'Es ist sehr ordentlich geschrieben.', 'soft'),
      ZO('„Und kein einziger Fehler! Ich hab nachgeguckt!“', 'grin'),
    );
    await c.move('r3mi', 190, 108, 'sw');
    c.sfx('sticker');
    await c.act('r3mi', 'press');
    await c.say(
      N('R-3MI nimmt den letzten Aufkleber von der Rolle, stellt sich auf die Zehenspitzen und klebt ihn ihm auf den Rücken. Ganz gerade.'),
      RM('„UNBEANSTANDET!“', 'happy'),
    );
    if (pr) pr.keepsBack = false;
    pr?.face('sw');
    c.scene.zeigt('', 9);
    c.sfx('klappen', { volume: 0.8 });
    await c.wait(rm ? 300 : 1600);
    await c.say(
      N('Als er sich wieder umdreht, rattern die Klappen. Sie rattern lange. Dann bleiben sie stehen, und es steht nichts da. Alle sechs sind weiß.'),
      ME('„Alles in Ordnung?“'),
      PR('„Ja. Ich finde gerade nur Wörter mit mehr als sechs Buchstaben.“', ''),
      CR('„Dann nehmen Sie ein kleines. Wir merken schon, dass ein großes gemeint ist.“', 'freude'),
    );
    c.scene.zeigt('DANKE!', 9);
    await c.wait(rm ? 300 : 1200);

    // One present is left after all.
    await c.move('gun', 198, 142, 'sw');
    await c.say(
      L('„Und JETZT! Dein GESCHENK!“'),
      R('„Wir hatten ja nicht gewusst, dass Sie kommen. Deshalb haben wir es vorhin selbst gemacht. Man sieht es ein bisschen.“'),
      N('Es ist ein kleiner runder Spiegel an einem gebogenen Draht. Um den Draht ist eine Schleife gebunden.'),
      RM('„Für dein RADL! Damit du siehst, was HINTER dir ist!“', 'happy'),
      PR('„Ein Rückspiegel.“', 'RÜCKSP'),
      N('Er dreht ihn sofort um und schaut nach, was hinten draufsteht. „Von allen“, steht da.'),
      PR('„Der kommt heute noch dran.“', 'FREUDE'),
      HZ('„JETZT weiß ich, was SDBH-R heißt! ‚Sehr Dankbar! Bekam Heute: Rückspiegel!‘“', 'froh'),
      PR('„Fast.“', 'BESSER'),
    );

    // And one photo.
    await c.say(
      ME('„Einen Moment noch. Haben Sie eigentlich ein einziges Foto, auf dem Sie sich nicht verstecken?“'),
      N('SDBH-R sieht in seiner Tasche nach. Er sieht sehr gründlich nach.'),
      PR('„Nein.“', 'NEIN.'),
      L('„Dann machen wir EINS!“'),
      PR('„Und wo soll ich mich hinstellen? Hinter die Palme?“', 'NERVÖS'),
      L('„GAR NICHT!“'),
      R('„Bitte in die Mitte.“'),
      RM('„Und der GARDEROBENSTÄNDER kommt auch mit drauf! Der hat heute die beste HALTUNG gehabt!“', 'happy'),
    );
    c.sfx('feet', { volume: 0.6 });
    void c.panTo({ x: 167, y: 92, z: 26 }, rm ? 200 : 1300);
    await Promise.all([
      c.move('pruefer', 167, 78, 'sw'),
      c.move('crow', 112, 80, 'se'),
      c.move('gun', 180, 98, 'sw'),
      c.move('vtgm', 128, 98, 'se'),
      c.move('zottl', 204, 94, 'sw'),
      fly(c, 'h1', 120, 60, { face: 'se' }),
      fly(c, 'hatzz', 186, 62, { face: 'sw' }),
      c.walkTo(226, 84),
      c.move('r3mi', 100, 130, 'ne'),
    ]);
    c.face('SW');
    await c.say(
      N('R-3MI drückt auf den Selbstauslöser. Zwölf Sekunden. Elf davon braucht er, um sich zwischen zwei Podesten zu entscheiden.'),
      RM('„STILLSTEHEN! Alle ganz STILLSTEHEN!“', 'nervous'),
    );
    void c.move('r3mi', 152, 100, 'se');
    await c.wait(rm ? 100 : 800);
    c.sfx('foto');
    if (!rm && c.settings.flicker) c.scene.cameras.main.flash(420, 244, 241, 234);
    await c.wait(rm ? 200 : 700);
    await c.say(N('Klick. Diesmal ist es eins von der Sorte, die sofort fertig ist. Man muss nur ein bisschen damit wedeln. HATZZ wedelt.'));
    await zeigeFoto(c, 'gruppe');
    await c.say(
      RM('„Ich bin ja ganz VERWACKELT!“', 'nervous'),
      VT('“It looks exactly like you.”', 'Du bist genau getroffen.', 'amused'),
      L('„Und jetzt der RAHMEN! Ich hab doch GESAGT, dass da noch was REINKOMMT!“'),
      N('Du schiebst das Foto in den Rahmen, den sie dir geschenkt haben. Es passt, als hätte jemand Maß genommen.'),
      PR('„Darf ich davon auch eins haben?“', 'BITTE'),
      N('Er bekommt eins. Er steckt es nicht zu den anderen. Er steckt es ganz nach vorn.'),
    );

    // What stands on the border.
    void c.panTo({ x: 172, y: 104, z: 22 }, rm ? 200 : 1200);
    await Promise.all([
      c.move('pruefer', 178, 104, 'sw'),
      c.walkTo(150, 118),
      c.move('r3mi', 112, 120, 'se'),
      c.move('vtgm', 134, 126, 'se'),
      c.move('crow', 100, 84, 'se'),
      c.move('gun', 197, 99, 'sw'),
      c.move('zottl', 222, 98, 'sw'),
      fly(c, 'h1', 149, 99, { face: 'se' }),
      fly(c, 'hatzz', 191, 85, { face: 'sw' }),
    ]);
    c.faceActor('pruefer');
    await c.say(
      N('Zum Schluss holt er das neue Foto von Kammer 04 heraus. Es ist inzwischen trocken. Er spitzt seinen Bleistift und schreibt etwas auf den weißen Rand, so wie auf jedes.'),
      ME('„‚MORGEN‘? Aber es ist doch gleich Mitternacht.“'),
      PR('„Die Genehmigung gilt erst ab morgen. Heute ist Kammer 04 noch eine Kulisse. Morgen ist sie offen. Also schreibe ich: MORGEN.“', 'MORGEN'),
      N('Er schaut auf das Wort. Dann hört er auf, sich zu bewegen.'),
      N('Du ziehst ganz langsam das alte Foto heraus und hältst es daneben.'),
    );
    await zeigePaar(c, 'MORGEN');
    await c.say(
      H1('„Das ist dieselbe Schrift.“', 'erstaunt'),
      PR('„Das ist meine Schrift.“', 'WARUM?'),
      N('Es ist so still, dass man die Farbe trocknen hört.'),
      PR('„Ich habe es all die Jahre für eine Tageszeit gehalten. Ich dachte immer, das Licht stimmt nicht.“', 'MORGEN'),
      PR('„Es ist keine Uhrzeit. Es ist ein Datum.“', 'AHA!'),
      RM('„Und was ist denn MORGEN?“', 'nervous'),
      PR('„Morgen wird geöffnet. Mehr steht hier nicht.“', 'MORGEN'),
      N('Du willst ihm das alte Foto zurückgeben. Er schüttelt den Kopf und steckt das neue in die Tasche.'),
      PR('„Behalten Sie es bitte. Es hat genug erlebt. Ich nehme das neue, das hat noch alle vier Ecken.“', 'SCHÖN.'),
      PR('„Und wenn ich die Tasche einmal weitergebe, lasse ich es drin. Dann hat der Nächste auch etwas zum Grübeln.“', 'WITZIG'),
      ME('„Dann werden die Ecken aber irgendwann rund.“'),
      PR('„Davon gehe ich aus.“', 'RUND.'),
      ME('„Aber den Spiegel wollen Sie bestimmt wiederhaben.“'),
      PR('„Den behalten Sie bitte auch. Ich habe einen Ersatzspiegel.“', 'IMMER'),
      ME('„Und einen für den Ersatzspiegel.“'),
      PR('„Sie haben zugehört.“', 'FREUDE'),
    );
    await c.say(
      ME('„Verraten Sie mir wenigstens noch, wofür SDBH-R steht?“'),
      PR('„Was glauben Sie denn?“', 'HM...'),
      ME('„‚Sucht Dahinter. Bleibt Höflich. Radelt.‘“'),
      N('Die Klappen rattern los, bleiben stehen, rattern noch einmal.'),
      PR('„Fast.“', 'BESSER'),
    );
    void c.panTo({ x: 84, y: 112, z: 22 }, rm ? 200 : 1700);
    void c.walkTo(92, 126);
    await c.move('pruefer', 40, 116, 'se');
    for (const id of ['r3mi', 'vtgm', 'gun', 'zottl', 'h1', 'hatzz', 'crow'] as const) c.look(id, { x: 40, y: 116 });
    await c.say(
      N('An der Glastür bleibt er noch einmal stehen und dreht sich um. Er sieht euch alle an, einen nach dem anderen, von links nach rechts.'),
      PR('„Das habt ihr schön gemacht.“', 'SCHÖN.'),
      N('Ihr. Er hat „ihr“ gesagt.'),
      RM('„Kommst du WIEDER?“', 'soft'),
      PR('„Ich war nie weg. Achtet einfach auf die Schilder.“', 'SERVUS'),
    );
    c.sfx('door', { volume: 0.7 });
    await c.move('pruefer', 8, 116);
    c.removeActor('pruefer');
    await c.wait(rm ? 200 : 700);
    c.sfx('klingel', { volume: 0.5 });
    seht(c, 40, 116);
    await c.say(
      N('Draußen klingelt es noch einmal. Hinter der Hecke fährt ein sehr runder, sehr weißer Mond davon. Er hat jetzt einen Rückspiegel.'),
      R('„Er ist vorn hinausgegangen.“'),
      L('„Und wir haben ihn GESEHEN! Die GANZE Zeit!“'),
    );

    // The sign on the door, and good night.
    await c.move('zottl', 30, 104, 'sw');
    c.sfx('hiss', { volume: 0.3, rate: 1.5 });
    void c.act('zottl', 'draw');
    await c.wait(rm ? 100 : 900);
    await c.say(
      ZO('„So! Und jetzt kommt endlich was auf die leere Seite!“', 'grin'),
      N(`Z0TTL-77 dreht das Schild an der Glastür um. Auf der einen Seite steht GESCHLOSSEN. Auf der anderen, noch ganz nass: ${OFFEN[wahl]}`),
      HZ('„Und DIE Seite bleibt jetzt VORN!“', 'froh'),
      ZO('„Klar! Und auf die andere mal ich einen Fisch!“', 'grin'),
    );
    await c.move('crow', 56, 98, 'sw');
    await c.say(
      CR('„Z0TTL-77? Du hattest gesagt, du hast nach der Prüfung noch nichts vor.“', 'ernst'),
      ZO('„Ich hab sogar schon die Hände gewaschen!“', 'grin'),
      CR('„Ich habe nämlich ein zweites Kissen.“', 'freude'),
      N('So stolz hat vermutlich noch nie jemand „Kissen“ gesagt.'),
      H1('„Und wir üben noch ein bisschen Offenstehen.“', 'froh'),
      VT('“R-3MI. It is almost midnight. Lights out.”', 'R-3MI. Es ist gleich Mitternacht. Licht aus.', 'neutral'),
      RM('„Ja! Ich mach ÜBERALL aus! Nur in Kammer 04 nicht. Da lass ich es an.“', 'soft'),
      VT('“Nobody comes at midnight.”', 'Um Mitternacht kommt niemand.', 'neutral'),
      RM('„Ich weiß.“', 'soft'),
      N('V-TGM sieht ihn eine Weile an.'),
      VT('“Leave it on.”', 'Lass es an.', 'soft'),
    );
    // After the last film comes the ending card, and the room's music stays out.
    const film = c.app.film('Mitternacht', MITTERNACHT, undefined, { music: 'none' });
    window.setTimeout(() => {
      if (c.alive) c.setFlag('k4.schluss');
    }, 700);
    await c.hold(film);
    if (!c.state.flag('k4.schluss')) c.setFlag('k4.schluss');
    c.scene.player.teleport(150, 118);
  });
  await abschluss(c);
}
