/**
 * The scenes in the archive hall: meeting N3-CR0W, the two breaks between the games, the
 * cabinet under its cloth, and the evening on which somebody answers. The rooms with the
 * games keep their own scenes to themselves.
 */

import { ARK } from '../../art/rooms/k3/archiv';
import { CR, H1, HZ, L, LUX, ME, N, R, RM, SYS, VT, ZO } from '../../content/k1/lines';
import { PAUSE_TOPICS } from '../../content/k3/talks';
import { ABSPANN, LICHTER } from '../../film/runde';
import type { Line } from '../../ui/dialogue';
import { ask } from '../k1/talk';
import { fly, staged, turn } from '../k2/crew';
import { openPasswort, openZuzweit } from './panels';
import { abschluss } from './rekord';
import { besuch, duoDone, gesendet, passwortDone, vtgmInHalle, zottlDa } from './story';
import { GUN_HUB, karteAbschicken, karteAmAbend, RM_HUB, VT_HUB, ZO_HUB } from './zwischen';
import type { ScriptCtx } from '../script';

const BOARD = { x: 26, y: 124 };
/** In front of the cabinet for two: you on the left, he on the right. */
export const SEAT1 = { x: 197, y: 157 };
export const SEAT2 = { x: 217, y: 157 };
const TV_AT = { x: 284, y: 42 };

/** The tokens: every game gives one, and the first one also gives the pocket to put them in. */
export async function marke(c: ScriptCtx, n: number): Promise<void> {
  if (!c.state.has('marken') && !c.state.flag('k3.tuch')) c.give('marken');
  else c.sfx('coin');
  c.toast(`Spielmarken: ${n} von 5`);
  await c.wait(c.settings.reducedMotion ? 100 : 500);
}

// ---------------------------------------------------------------- the meeting

export async function treffen(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const s = c.state;
  await staged(c, async () => {
    if (!c.actor('crow')) c.addActor({ id: 'crow', kind: 'crow', ...BOARD, facing: 'nw', radius: 6 });
    c.actor('crow')?.teleport(BOARD.x, BOARD.y, 'nw');
    void Promise.all([c.walkTo(122, 142), fly(c, 'h1', 134, 114, { face: 'sw', speed: 92 }), fly(c, 'hatzz', 116, 170, { face: 'nw', speed: 92 })]);
    void c.panTo({ x: 120, y: 100, z: 30 }, rm ? 200 : 2600);
    await c.say(
      N('Hinter der Tür ist eine Halle, so groß wie ein Bahnhof für sehr kleine Züge. Überall stehen Bildschirme, Regale und Kabel. Und nirgends liegt auch nur ein Körnchen Staub.'),
      N('Weiter hinten steht jemand in einer dunklen Kutte vor einer Tafel und schreibt in aller Ruhe ein Wort zu Ende.'),
    );
    await c.panTo({ x: 40, y: 124, z: 26 }, rm ? 200 : 1200);
    await c.say(CR('„So. Gespeichert.“'));
    await c.move('crow', 74, 132, 'se');
    await Promise.all([c.walkTo(122, 142), fly(c, 'h1', 134, 114, { face: 'sw' }), fly(c, 'hatzz', 116, 170, { face: 'nw' })]);
    void c.panTo({ x: 98, y: 136, z: 18 }, rm ? 200 : 900);
    c.faceActor('crow');
    turn(c, 'crow');
    await c.say(
      CR('„Guten Morgen. Ihr habt geklopft.“'),
      ME('„Da hing ein Schild.“'),
      CR('„Das hängt da schon sehr lange. Ihr seid die Ersten, die sich daran gehalten haben. Allerdings seid ihr auch die Ersten.“', 'trocken'),
      HZ('„Ein RABE!“', 'froh'),
      CR('„Krähe.“', 'trocken'),
      HZ('„Was ist denn da der Unterschied?“'),
      CR('„Raben sind groß, wohnen im Gebirge und kommen in Gedichten vor. Krähen sind etwas kleiner und kommen zurecht.“'),
      H1('„Entschuldigung, wir haben uns gar nicht vorgestellt. Ich bin H1, das ist HATZZ, und das ist die TESTPERSON.“'),
      H1('„Wir wollten fragen, ob jemand mitkommen möchte. Wir wissen nur noch nicht, wohin.“'),
    );
    void c.act('crow', 'verbeugen');
    await c.say(
      CR('„N3-CR0W. Archivar.“'),
      CR('„Und Totenbeschwörer. Das allerdings nur halbtags. Mehr Stunden waren für die Stelle nicht vorgesehen.“'),
      N('Einen Moment lang ist es so still, dass man irgendwo ein Netzteil brummen hört.'),
      ME('„… Totenbeschwörer?“'),
      CR('„Für Spiele. Es klingt dramatischer, als es ist. Die meiste Zeit puste ich in Dinge hinein.“', 'trocken'),
      HZ('„Und was machst du in der ANDEREN Hälfte vom Tag?“'),
      CR('„Das …“', 'staunen'),
      N('N3-CR0W denkt darüber nach. Er denkt so gründlich nach, dass HATZZ zweimal um ihn herumfliegt, bevor er fertig ist.'),
      CR('„Das hat mich noch nie jemand gefragt. Ich reiche die Antwort nach.“', 'zu'),
    );
    // The window.
    await c.say(ME('„Eigentlich sind wir wegen des Fensters hier. Heute früh hat es geblinkt. Bis zum Dach rüber.“'), CR('„Ah. Ja. Das war der Fernseher.“'));
    c.look('crow', TV_AT);
    c.look('h1', TV_AT);
    c.look('hatzz', TV_AT);
    await c.panTo({ x: 284, y: 14, z: 36 }, rm ? 200 : 1600);
    await c.say(
      N('Vor dem großen Fenster steht ein alter Fernseher mit zwei Drahtantennen und rauscht leise vor sich hin.'),
      CR('„Er ist nicht angeschlossen. Ich sage das gleich, weil es die erste Frage ist, die man stellen sollte.“'),
      CR('„Seit gestern Abend kommt darauf etwas an. Zweimal, Pause, dreimal, Pause, einmal. Dabei wird jedes Mal die halbe Halle hell. Und offenbar auch das halbe Tal.“'),
      ...(s.flag('k3.klopf.muster') ? [CR('„Und heute Vormittag klopft es dann in genau demselben Takt an meiner Tür. Mir ist die Tasse aus der Hand gefallen.“'), ME('„Entschuldigung.“'), CR('„Nicht doch. Es war ein schöner Schreck. Man hat so wenige.“', 'freude')] : []),
      H1('„Und du hast das nicht geschickt?“', 'skeptisch'),
      CR('„Nein. Ich habe es für einen Schummelcode gehalten. Ich habe ihn die ganze Nacht in alles eingegeben, was hier Knöpfe hat.“'),
      CR('„Bei einem Spiel hatte ich danach dreißig Leben. Das kann aber auch Zufall gewesen sein.“'),
      ME('„Es ist kein Code. Es ist Kanal 0. Bei mir kam es aus dem Küchenradio. Da war der Stecker auch nicht drin.“'),
      CR('„Kanal 0.“', 'ernst'),
      CR('„Dieses Gerät fängt bei Kanal 1 an. Ich habe nachgezählt.“', 'staunen'),
    );
    turn(c, 'crow');
    c.look('h1');
    c.look('hatzz');
    void c.panTo({ x: 98, y: 136, z: 18 }, rm ? 200 : 1300);
    await c.say(
      ME('„Kommt es wieder?“'),
      CR('„Es kommt, wenn es dunkel ist. Tagsüber rauscht er nur. Bis heute Abend sind es noch ungefähr acht Stunden.“'),
      HZ('„ACHT STUNDEN! Was soll man denn acht Stunden lang in einem ARCHIV machen?“', 'traurig'),
      N('N3-CR0W sagt nichts. Er dreht nur ganz langsam den Kopf.'),
    );
    await c.panTo({ x: 53, y: 0, z: 40 }, rm ? 200 : 1100);
    await c.panTo({ x: 150, y: 0, z: 40 }, rm ? 200 : 1300);
    await c.panTo({ x: 0, y: 120, z: 46 }, rm ? 200 : 1500);
    await c.say(
      N('Fünf Bögen. Fünf Nummern. Fünf Lichter. Und hinter dem ersten piept etwas.'),
      HZ('„H1. H1! Das sind SPIELE! Das ist alles voller SPIELE!“', 'erstaunt'),
    );
    void c.act('hatzz', 'freude');
    void c.panTo({ x: 98, y: 136, z: 18 }, rm ? 200 : 900);
    await c.say(
      CR('„Fünf Räume, fünf Generationen. Von ‚vier Farben‘ bis ‚viel zu viele‘. Das ist die Sammlung.“'),
      CR('„Sie hat im Moment nur einen Haken. Als in der Anlage der Strom weg war, sind alle Spiele stehen geblieben. Jedes genau an der Stelle, an der zuletzt jemand gespielt hat.“', 'ernst'),
      CR('„Der Strom ist wieder da. Aber die Spiele hängen immer noch. Ich habe sie umgestöpselt, durchgepustet und ihnen gut zugeredet.“'),
      H1('„Und wenn man sie einfach zu Ende spielt?“'),
      CR('„Dann würden sie wieder laufen.“'),
      ME('„Und warum hast du das nicht gemacht?“'),
      N('Er zögert. Nur einen Augenblick, aber einen zu lang.'),
      CR('„Archivare spielen nicht. Archivare bewahren auf.“', 'zu'),
      HZ('„WIR sind aber keine Archivare!“', 'froh'),
      CR('„Das ist mir aufgefallen. Archivare fliegen selten zweimal um jemanden herum, bevor sie eine Frage stellen.“', 'trocken'),
    );
    const pick = await c.choose(
      [
        { id: 'opfer', label: '„Acht Stunden spielen? Na gut. Ich opfere mich.“' },
        { id: 'schlecht', label: '„Ich bin aber gar nicht so gut in Spielen.“' },
        { id: 'tuch', label: '„Was ist denn das unter dem roten Tuch?“' },
      ],
      { who: 'crow', text: '„Ihr müsst natürlich nicht. Man kann auch acht Stunden lang warten. Ich habe Bücher.“' },
    );
    if (pick === 'opfer') await c.say(CR('„Ich vermerke es in der Akte als Einsatz.“', 'trocken'), HZ('„Ich opfere mich AUCH!“', 'froh'), H1('„So schnell hat HATZZ sich noch nie geopfert.“'));
    else if (pick === 'schlecht')
      await c.say(CR('„Umso besser. Wer zu gut ist, rennt durch und verpasst alles. Wer hängen bleibt, sieht sich wenigstens um.“'), H1('„Das hätte ich gern schriftlich.“', 'erstaunt'), CR('„Steht im Regal. Dritte Reihe, unter ‚H‘ wie ‚Hängenbleiben‘.“', 'trocken'));
    else
      await c.say(
        N('Mitten in der Halle steht etwas Großes unter einem roten Tuch. N3-CR0W guckt nicht hin. Er guckt sogar auffallend gründlich nicht hin.'),
        CR('„Das ist ein Automat. Er steht seit elf Jahren so da. Er kann also gut noch einen Tag warten.“', 'zu'),
        ME('„Kann man den auch spielen?“'),
        CR('„Man kann ihn abstauben. Das mache ich jeden Morgen, und sonst habe ich mit ihm nichts vor.“'),
        HZ('„Das war keine Antwort!“'),
        CR('„Doch, das war eine Antwort. Sie gehört bloß zu einer anderen Frage. Auf deine möchte ich heute nicht antworten.“', 'zu'),
      );
    await c.say(
      CR('„Dann hört zu. Die Räume 1 und 2 sind offen. Mehr Strom gibt es gerade nicht.“'),
      CR('„Aber jedes Spiel, das wieder läuft, speist die Halle mit. Wenn zwei wach sind, reicht es für die nächsten Türen.“'),
      CR('„Und für jedes gerettete Spiel gibt es eine Spielmarke. Das ist nicht nötig. Aber es gehört sich.“'),
      CR('„Ich komme mit und erkläre alles. Aber ich komme als Archivar mit. Das heißt: Ich fasse nichts an, was Punkte gibt.“'),
      HZ('„Und wir kommen auch mit! Wir sind WEGBEGLEITUNG! Das steht auf einem SCHILD!“', 'froh'),
    );
    c.setFlag('k3.da');
    await c.followPlayer(rm ? 200 : 700);
  });
  void c.move('crow', CROW_HUB.x, CROW_HUB.y, CROW_HUB.facing);
}
export const CROW_HUB = { x: 244, y: 126, facing: 'sw' as const };

// ---------------------------------------------------------------- first break: visitors

export async function zweiSzene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const da = besuch(c.state);
  await staged(c, async () => {
    c.actor('crow')?.teleport(152, 128, 'sw');
    if (da) {
      c.actor('r3mi')?.teleport(166, 174, 'nw');
      c.actor('vtgm')?.teleport(188, 168, 'nw');
      // V-TGM leaves for the arcade once its shutter is up, but not before the scene is over.
      c.scene.keepActor('vtgm');
    }
    await Promise.all([c.walkTo(134, 146), fly(c, 'h1', 106, 136, { face: 'se' }), fly(c, 'hatzz', 104, 156, { face: 'ne' })]);
    void c.panTo({ x: 152, y: 138, z: 18 }, rm ? 200 : 800);
    c.faceActor('crow');
    turn(c, 'crow');
    await c.say(
      CR('„Zwei. Das ist genau doppelt so viel, wie ich mir erhofft hatte. Und die Eins war schon optimistisch.“', 'freude'),
      HZ('„Ich hab nur ZWEIMAL reingeredet!“', 'froh'),
      H1('„Pro Minute.“'),
    );
    if (!da) await ankunft(c);
    for (const id of ['r3mi', 'vtgm']) turn(c, id);
    c.faceActor('r3mi');
    await c.say(
      ME('„Woher habt ihr eigentlich gewusst, wo wir sind?“'),
      RM('„Von L-UX! Das ist der aus Sektor 3, der immer alles SIEHT! Seit heute früh geht die Leitung wieder! Und wir hatten doch versprochen, dass er als Erstes seinen Satz zu Ende sagen darf!“', 'happy'),
      VT('“The system muted him in the middle of it. He has been waiting for months.”', 'Das System hat ihn mittendrin stumm geschaltet. Er wartet seit Monaten.', 'neutral'),
      CR('„Und wie ging er weiter?“', 'staunen'),
      RM('„Also! Damals hat er gesagt: ‚Die Kanäle werden umgeleitet. Nicht von …‘ Und dann war Stille! Und heute früh macht es ‚klack‘, und er sagt: ‚… mir.‘“', 'happy'),
      N('Alle warten, ob da noch etwas kommt.'),
      VT('“That was the whole sentence. He was very relieved.”', 'Das war der ganze Satz. Er war sehr erleichtert.', 'deadpan'),
      RM('„Und dann hab ich ihn gefragt, ob er euch gesehen hat! Und er sagt: ‚Drei. Wiese. Flügel C.‘ Das ist für seine Verhältnisse ein ROMAN!“', 'happy'),
      RM('„Und ich sag: In Flügel C ist doch seit Jahren keiner mehr! Und er sagt: ‚Doch. Da brennt Licht.‘“', 'nervous'),
      N('N3-CR0W lässt ganz langsam die Flügel sinken.'),
      CR('„Da hat jemand gesehen, dass hier Licht brennt?“', 'staunen'),
      VT('“Every evening. He writes it down. It is always the same word: On.”', 'Jeden Abend. Er schreibt es auf. Es ist immer dasselbe Wort: An.', 'soft'),
      RM('„Ich hab ihn gefragt, warum er denn NIE was gesagt hat! Und er sagt: ‚Hat keiner gefragt.‘“', 'nervous'),
      CR('„Dann war ich die ganzen Jahre gar nicht unbemerkt.“', 'ernst'),
      CR('„Ich war bloß unkommentiert. Das ist ein großer Unterschied. Ich muss mich erst daran gewöhnen.“', 'trocken'),
    );
    await c.say(
      da
        ? RM('„Und NOCH was! Ich hab mir vorhin das Regal da angesehen! Da liegen Sachen von UNS drin! Du bist ja das ARCHIV!“', 'nervous')
        : RM('„Und wer … oh. OH! Du bist das Archiv!“', 'nervous'),
      CR('„Der Archivar. Das Archiv ist das drum herum.“', 'trocken'),
      RM('„Wir schicken dir seit Jahren Sachen! Mit der Rohrpost! Und es kam nie eine Antwort! Kommt das überhaupt an?“', 'nervous'),
      CR('„Alles. Vierhundertzwölf Formulare, neunzehn Kisten Kabel und ein belegtes Brot.“'),
      RM('„MEIN BROT! Ich hab das ÜBERALL gesucht!“', 'happy'),
      CR('„Es ist jetzt archiviert. Unter B wie Brot, Zugang ohne Datum.“', 'trocken'),
      RM('„… Will ich wissen, wie es aussieht?“', 'nervous'),
      CR('„Nein. Es hat inzwischen eine eigene Signatur. Und ein wenig Fell.“'),
      RM('„Und warum hast du nie GEANTWORTET?“', 'nervous'),
      CR('„Auf den Formularen war kein Feld dafür.“'),
      N('R-3MI geht im Kopf vierhundertzwölf Formulare durch. Es dauert einen Moment.'),
      RM('„… Da war WIRKLICH kein Feld dafür!“', 'soft'),
      VT('“You kept everything?”', 'Du hast alles aufgehoben?', 'neutral'),
      CR('„Aufheben ist der ganze Beruf. Wegwerfen kann jeder.“'),
      VT('“Also the cabinet.”', 'Auch den Automaten.', 'deadpan'),
      N('Es ist keine Frage. N3-CR0W nickt ganz langsam.'),
      CR('„Auch den.“', 'ernst'),
      RM('„Was denn für einen Autom… Oh nein. Oh nein, oh nein.“', 'nervous'),
    );
    await c.say(
      HZ('„WAS? Was denn? Was für ein Automat?“', 'erstaunt'),
      RM('„Also. Wir haben da mal ein Spiel gebaut. V-TGM und ich. Es war für den Pausenraum gedacht! Es sollte lustig werden!“', 'nervous'),
      VT('“It did not become funny. It became a horror game.”', 'Es wurde nicht lustig. Es wurde ein Gruselspiel.', 'deadpan'),
      RM('„Es ging um ein Formular, das man in einem Gang sucht! Was soll daran denn gruselig sein? Und dann hat V-TGM das Licht ausgemacht!“', 'nervous'),
      VT('“For atmosphere. It worked too well.”', 'Für die Stimmung. Es hat leider zu gut funktioniert.', 'soft'),
      RM('„Ich hab drei Wochen lang mit Lampe geschlafen! Und ich hab ein eingebautes LEUCHTDISPLAY!“', 'nervous'),
      CR('„Auf dem Begleitzettel stand: ‚Bitte unauffällig verschwinden lassen.‘ Ich habe ihn ins Archiv gestellt. Das ist fast dasselbe.“', 'trocken'),
      CR('„Er steht in Raum 3, hinten links. An der Kette.“'),
      VT('“I should look after it.”', 'Ich sollte mal nach ihm sehen.', 'soft'),
      RM('„Ich sollte hierbleiben! Ganz weit weg! Hier ist es doch auch schön!“', 'nervous'),
    );
    await c.say(
      RM('„Und was steht da an der Tafel? Ist das eine LISTE? Ich LIEBE Listen!“', 'happy'),
      CR('„Sogar zwei. Links steht, was ich ändern kann. Rechts steht, was ich nicht ändern kann. Es spart sehr viel Ärger, wenn man die beiden nicht verwechselt.“'),
      ME('„Und warum steht ganz unten rechts HATZZ?“'),
      CR('„Das habe ich vorhin ergänzt.“', 'trocken'),
      N('HATZZ fliegt hin und liest es nach. Es ist unterstrichen. Zweimal.'),
      HZ('„ICH STEHE AUF DER TAFEL!“', 'froh'),
      CR('„Und das hier ist die Seite des Tages.“'),
    );
    // He reads with the book in his wing for as long as the sentence lasts, and puts it away after it.
    void c.act('crow', 'vorlesen', true);
    await c.say(CR('„‚Wer durch die Tür kommt, kannst du dir nicht aussuchen. Ob du einen Stuhl anbietest, schon.‘“', 'ernst'));
    void c.act('crow', 'idle');
    await c.say(
      N('Alle gucken sich in der Halle um. Es gibt genau einen Sessel.'),
      CR('„Daran hätte ich früher denken können.“', 'staunen'),
      RM('„Ich steh gern! Wirklich! Sitzen ist bei mir gar nicht vorgesehen!“', 'happy'),
      VT('“I brought rusks.”', 'Ich habe Zwieback mitgebracht.', 'deadpan'),
      CR('„Dann seid ihr auf Besuch deutlich besser vorbereitet als ich.“', 'freude'),
    );
    void c.panTo({ x: 193, y: 0, z: 34 }, rm ? 200 : 900);
    await c.wait(rm ? 200 : 700);
    c.sfx('gate', { volume: 0.7 });
    c.setFlag('k3.zwei');
    await c.wait(rm ? 200 : 900);
    await c.panTo({ x: 0, y: 63, z: 34 }, rm ? 200 : 1200);
    c.sfx('gate', { volume: 0.6, rate: 0.9 });
    await c.say(
      N('Mit einem Rasseln fahren zwei Rollos nach oben. Hinter dem einen Bogen flackert Neonlicht. Hinter dem anderen riecht es nach Sägespänen und nach frischer Farbe.'),
      CR('„Raum 3 und Raum 4. Einmal sehr laut, einmal sehr gemalt. Die Reihenfolge ist egal.“'),
      H1('„Hast du da gerade erst gestrichen?“'),
      CR('„Nein. Seit Jahren nicht mehr.“', 'staunen'),
      N('N3-CR0W schnuppert noch einmal. Dann schreibt er etwas auf.'),
    );
    await c.followPlayer(rm ? 200 : 800);
  });
  void c.move('crow', CROW_HUB.x, CROW_HUB.y, CROW_HUB.facing);
  void c.move('r3mi', RM_HUB.x, RM_HUB.y, RM_HUB.facing);
  void c.move('vtgm', 193, 16, 'ne').then(() => c.removeActor('vtgm'));
  c.refresh();
}

/** In a game from before they followed you into the crypt, the two only turn up here. */
async function ankunft(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  c.addActor({ id: 'r3mi', kind: 'r3mi', x: 336, y: 158, facing: 'nw', radius: 6, guest: true });
  c.addActor({ id: 'vtgm', kind: 'vtgm', x: 338, y: 172, facing: 'nw', radius: 6, guest: true });
  c.actor('r3mi')?.setVisible(false);
  c.actor('vtgm')?.setVisible(false);
  await c.say(
    RM('„Hallo? Haaallo! Hier hängt Absperrband! Darf man da durch? V-TGM, darf man da durch?“', 'nervous'),
    VT('“You are already through.”', 'Du bist schon durch.', 'deadpan'),
    CR('„Noch mehr Besuch. Ich muss die Tafel anpassen.“', 'staunen'),
  );
  c.actor('r3mi')?.setVisible(true);
  c.actor('vtgm')?.setVisible(true);
  void c.panTo({ x: 200, y: 134, z: 18 }, rm ? 200 : 1300);
  c.faceActor('r3mi');
  await Promise.all([c.move('r3mi', 166, 174, 'nw'), c.move('vtgm', 188, 168, 'nw')]);
  void c.panTo({ x: 156, y: 140, z: 18 }, rm ? 200 : 900);
  for (const id of ['h1', 'hatzz', 'crow']) c.look(id, { x: 166, y: 174 });
  await c.say(RM('„Da seid ihr ja! Ihr wart auf einmal weg vom Frühstück! Ich hab mir Sorgen gemacht!“', 'nervous'));
}

// ---------------------------------------------------------------- second break: the bulge

export async function vierSzene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    // HATZZ is not behind you. HATZZ is under the cloth.
    c.actor('hatzz')?.setVisible(false);
    c.actor('crow')?.teleport(152, 128, 'sw');
    if (!c.actor('vtgm')) c.addActor({ id: 'vtgm', kind: 'vtgm', ...VT_HUB, radius: 6, guest: true });
    c.actor('r3mi')?.teleport(166, 174, 'nw');
    c.actor('vtgm')?.teleport(112, 158, 'ne');
    c.actor('zottl')?.teleport(216, 174, 'nw');
    await Promise.all([c.walkTo(134, 146), fly(c, 'h1', 106, 136, { face: 'se' })]);
    void c.panTo({ x: 152, y: 138, z: 18 }, rm ? 200 : 800);
    c.faceActor('crow');
    turn(c, 'crow');
    await c.say(
      CR('„Vier. Ich habe Kaffee gemacht. Es gibt allerdings nur eine Tasse.“', 'freude'),
      RM('„Wir können ja reihum trinken! Ich fang nicht an, ich bekomm davon immer Fehlermeldungen!“', 'happy'),
      VT('“I brought cups.”', 'Ich habe Tassen mitgebracht.', 'deadpan'),
      CR('„Woher wusstest du, dass ich nur eine habe?“', 'staunen'),
      VT('“You have one armchair. Whoever owns one armchair owns one cup.”', 'Du hast einen einzigen Sessel. Wer nur einen Sessel hat, hat auch nur eine Tasse.', 'neutral'),
      CR('„Das ist eine faire Schlussfolgerung.“', 'trocken'),
      ...(c.actor('zottl') ? [ZO('„Und ICH hab sie beschriftet! Damit keiner aus der falschen trinkt!“', 'grin'), N('Auf jeder Tasse steht in schönen gelben Buchstaben: TASSE.')] : []),
      H1('„Wo ist eigentlich HATZZ?“', 'skeptisch'),
    );
    await c.panTo({ x: 206, y: 130, z: 30 }, rm ? 200 : 1000);
    c.sfx('bump', { volume: 0.5 });
    if (!rm) c.scene.cameras.main.shake(120, 0.001);
    for (const id of ['h1', 'crow', 'r3mi', 'vtgm', 'zottl']) c.look(id, { x: 206, y: 130 });
    c.scene.player.faceTowards(206, 130);
    await c.say(
      N('Das rote Tuch mitten in der Halle hat eine Beule. Die Beule bewegt sich.'),
      H1('„HATZZ.“', 'skeptisch'),
      HZ('„Hier ist niemand!“'),
      H1('„HATZZ, komm bitte da raus.“', 'skeptisch'),
      ...(c.actor('zottl') ? [ZO('„Da stand ja auch nirgends ‚Bitte nicht drunterkriechen‘! Das hätte man mir ruhig SAGEN können!“', 'sorry')] : []),
    );
    const a = c.actor('hatzz');
    if (a) {
      a.teleport(196, 154, 'nw');
      a.setVisible(true);
    }
    c.sfx('paper', { volume: 0.7 });
    await fly(c, 'hatzz', 190, 168, { face: 'nw', speed: 120 });
    void c.panTo({ x: 156, y: 140, z: 18 }, rm ? 200 : 900);
    await c.say(
      HZ('„Ich hab nur GANZ kurz geguckt! Da sind zwei Knüppel dran! ZWEI! Und zweimal Knöpfe! Das ist ein Spiel für ZWEI!“', 'froh'),
      N('N3-CR0W stellt die Tasse ab. Sehr vorsichtig, als könnte sie sonst etwas sagen.'),
      CR('„Ja.“', 'ernst'),
      RM('„Und? Hängt der auch?“'),
      CR('„Nein. Das ist der einzige hier, der nicht hängt. Er wartet nur.“', 'ernst'),
      ME('„Auf wen denn?“'),
      N('Er antwortet nicht gleich. HATZZ antwortet auch nicht, und das will etwas heißen.'),
    );
    await ask(c, PAUSE_TOPICS, '„Schon gut. Du musst das nicht erzählen.“');
    await c.say(
      CR('„Der Automat nimmt nur Spielmarken. Fünf Stück. Es fehlt noch eine, und damit fehlt auch noch ein bisschen Zeit. Mir ist das gerade ganz recht.“', 'zu'),
      H1('„Dann holen wir jetzt erst mal die fünfte. Und den Rest sehen wir danach.“'),
      CR('„Du würdest einen guten Archivar abgeben.“', 'freude'),
      H1('„Ich zähle auch gern Dinge.“', 'froh'),
    );
    void c.panTo({ x: 0, y: 185, z: 34 }, rm ? 200 : 1300);
    await c.wait(rm ? 200 : 700);
    c.sfx('gate', { volume: 0.8 });
    c.setFlag('k3.vier');
    await c.wait(rm ? 200 : 800);
    await c.say(
      N('Das letzte Rollo fährt hoch. Rotes Licht fällt in die Halle, es klingelt, es scheppert, und dazwischen quietscht etwas.'),
      L('„SCHNELLER!“'),
      R('„Ich bin schon schnell. Ich bin nur nicht so laut dabei.“'),
      ME('„Moment. Das sind doch …“'),
      CR('„GUN1-BANDE. Die beiden kommen durch die Lüftung. Schon seit Jahren. Sie nennen mich Onkel.“', 'trocken'),
      ...(c.state.flag('k3.luft')
        ? [H1('„Moment. Dann war die Lüftung die ganze Zeit …“', 'erstaunt'), CR('„Stufe eins und Stufe zwei.“', 'trocken'), L('„STUFE EINS! Das bin ICH!“')]
        : []),
      H1('„Und das stört dich nicht?“'),
      CR('„Es steht auf der rechten Seite der Tafel.“', 'freude'),
    );
    await c.followPlayer(rm ? 200 : 800);
  });
  void c.move('crow', CROW_HUB.x, CROW_HUB.y, CROW_HUB.facing);
  void c.move('r3mi', RM_HUB.x, RM_HUB.y, RM_HUB.facing);
  if (vtgmInHalle(c.state)) void c.move('vtgm', VT_HUB.x, VT_HUB.y, VT_HUB.facing);
  else void c.move('vtgm', 193, 16, 'ne').then(() => c.removeActor('vtgm'));
  if (c.actor('zottl')) void c.move('zottl', ZO_HUB.x, ZO_HUB.y, ZO_HUB.facing);
}

// ---------------------------------------------------------------- the cloth

export async function tuchSzene(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    if (!c.actor('vtgm')) c.addActor({ id: 'vtgm', kind: 'vtgm', x: 193, y: 16, facing: 'sw', radius: 6, guest: true });
    void c.panTo({ x: 200, y: 142, z: 24 }, rm ? 200 : 900);
    await Promise.all([
      c.walkTo(193, 163),
      c.move('crow', 224, 160, 'nw'),
      fly(c, 'h1', 163, 157, { face: 'se' }),
      fly(c, 'hatzz', 209, 203, { face: 'ne' }),
      c.move('r3mi', 146, 186, 'ne'),
      c.move('vtgm', 140, 162, 'se'),
      ...(c.actor('gun') ? [c.move('gun', 254, 148, 'nw')] : []),
      ...(c.actor('zottl') ? [c.move('zottl', 230, 196, 'ne')] : []),
    ]);
    c.faceActor('crow');
    turn(c, 'crow');
    await c.say(
      N('Fünf Marken. Zusammen sind sie erstaunlich schwer.'),
      ME('„Das sind alle.“'),
      CR('„Das sind alle.“', 'ernst'),
      CR('„Ich habe nie damit gerechnet, dass jemand fünf Stück bringt. Nein, das stimmt nicht. Ich habe damit gerechnet, dass niemand fünf Stück bringt. Das klingt gleich, ist aber etwas anderes.“'),
      ME('„Was ist der Unterschied?“'),
      CR('„Beim Zweiten hat man sich eingerichtet.“', 'trocken'),
      N('Er legt eine Flügelspitze auf das rote Tuch. Er zieht nicht daran.'),
      CR('„Er heißt ZU ZWEIT. Fünf Bilder. Weiter als bis zum Ende vom zweiten war ich nie.“', 'ernst'),
      RM('„War das dritte denn so schwer?“'),
      CR('„Das weiß ich nicht. An dem Abend, an dem ich dort angekommen bin, hat man den Flügel geschlossen. Vorübergehend.“'),
      CR('„Und da habe ich mir gedacht: Wenn ich es zu Ende spiele, ist es vorbei. Wenn ich es nicht zu Ende spiele, ist es nur unterbrochen.“', 'ernst'),
      CR('„Seitdem ist es unterbrochen. Ich staube es jeden Morgen ab.“', 'zu'),
      N('Niemand sagt etwas. R-3MI guckt auf den Boden. V-TGM guckt R-3MI an.'),
    );
    c.look('h1', { x: 224, y: 160 });
    await c.say(
      H1('„Darf ich dir etwas erzählen?“'),
      CR('„Bitte.“'),
      H1('„HATZZ und ich haben fünf Monate lang an einer Platte gehangen. Wir sollten auf eine Abnahme warten. Und ich habe gedacht: Solange sie nicht da ist, ist auch nichts vorbei.“', 'traurig'),
      CR('„Und? Stimmte das?“'),
      H1('„Ja. Vorbei war nichts. Es ist nur auch nichts passiert.“'),
      HZ('„Außer ROST!“'),
      H1('„Und gestern hat jemand die Schrauben gelöst. Noch in derselben Nacht standen wir auf einem Dach und haben zugesehen, wie es hell wird.“', 'froh'),
      N('N3-CR0W guckt H1 an. Dann das Tuch. Dann dich. Bei dir dauert es am längsten.'),
      CR('„Das steht so in keinem meiner Bücher.“', 'staunen'),
      H1('„Es ist auch keine Weisheit. Es ist nur so gewesen.“'),
      CR('„Das sind bei Büchern auch die besseren Seiten.“', 'ernst'),
    );
    await c.say(
      CR('„HATZZ. Du hast mich heute früh etwas gefragt.“'),
      HZ('„Was der Unterschied zwischen einem Raben und einer Krähe ist?“'),
      CR('„Das auch. Und was ich in der anderen Hälfte vom Tag mache.“'),
      HZ('„JA! Und? Weißt du’s jetzt?“', 'froh'),
      CR('„Ja.“', 'freude'),
      N('Er dreht sich zu dir um. Er steht dabei sehr gerade.'),
      CR('„Ich habe gerade frei. Und ich bräuchte jemanden für den linken Knüppel.“', 'freude'),
      ...(c.actor('gun')
        ? [
            L('„LINKS! Das bin ICH!“'),
            R('„Er meint die Seite. Nicht dich.“'),
            L('„Aber ich BIN die Seite!“'),
            N('Links guckt den Knüppel an. Dann N3-CR0W. Dann dich. Man kann richtig dabei zusehen, wie es ankommt.'),
            L('„… Na gut. Aber ich guck GANZ nah zu!“'),
          ]
        : []),
      ME('„Ich dachte, Archivare spielen nicht.“'),
      CR('„Archivare spielen auch nicht. Ich habe mir für heute Abend freigenommen.“', 'trocken'),
    );
    // Off it comes.
    c.sfx('paper', { volume: 1, rate: 0.7 });
    void c.act('crow', 'beschwoeren');
    await c.wait(rm ? 200 : 700);
    c.setFlag('k3.tuch');
    c.sfx('coin');
    if (!rm && c.settings.flicker) c.scene.cameras.main.flash(160, 90, 20, 24);
    await c.wait(rm ? 200 : 700);
    await c.say(
      N('Das Tuch rutscht herunter. Darunter steht ein Automat, doppelt so breit wie alle anderen, knallrot, mit zwei Knüppeln und zweimal drei Knöpfen. Man könnte sich darin spiegeln.'),
      RM('„Oh. Der ist ja wunderschön.“', 'soft'),
      VT('“It is very red.”', 'Er ist sehr rot.', 'soft'),
      HZ('„Ich hab ihn ZUERST gesehen! Von INNEN!“', 'froh'),
      ...(c.actor('zottl') ? [ZO('„Und die Schrift ist von HAND! Da hat einer beim zweiten Strich die Luft angehalten!“', 'grin'), CR('„Das war ich.“', 'freude')] : []),
    );
    for (let i = 0; i < 5; i++) {
      c.sfx('coin', { rate: 0.9 + i * 0.06 });
      await c.wait(rm ? 60 : 260);
    }
    c.take('marken');
    await c.say(
      N('Eine nach der anderen fallen die fünf Marken in den Schlitz. Tief unten im Automaten räuspert sich etwas.'),
      SYS('ZU ZWEIT. SPIELER 1: BEREIT. SPIELER 2: … WIRKLICH?', 'ZU ZWEIT'),
      CR('„Er fragt jedes Mal nach, ob es wirklich einen zweiten Spieler gibt. Elf Jahre lang hatte er damit recht.“', 'trocken'),
      SYS('ALTER SPIELSTAND GEFUNDEN. BITTE PASSWORT EINGEBEN.', 'ZU ZWEIT'),
      ME('„Er will ein Passwort.“'),
      CR('„So hat man damals gespeichert. Das Spiel sagt dir ein Wort, und du schreibst es auf. Und zwar ordentlich, sonst ist alles weg.“'),
      N('Er zieht ein Schulheft aus der Kutte. Es ist an allen vier Ecken rund.'),
      CR('„Letzte Seite, ganz unten. Da steht es. Da stand es. Da ist jetzt … Tee.“', 'staunen'),
      ME('„Da ist nur noch ein runder Fleck.“'),
      CR('„Es war ein sehr guter Tee. Das ist allerdings das Einzige, was man dem Fleck noch entnehmen kann.“', 'zu'),
      H1('„Aber die anderen Passwörter kann man alle noch lesen. Dann müsste man doch herausfinden können, nach welcher Regel sie gemacht sind.“'),
      CR('„Auf die Idee bin ich nie gekommen. Ich habe immer nur den Fleck angeguckt.“', 'staunen'),
      H1('„Dafür hat man ja Begleitung.“', 'froh'),
    );
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- the password

export async function passwortAuf(c: ScriptCtx): Promise<void> {
  if (!passwortDone(c.state) && !(await openPasswort(c))) return;
  await passwortEnde(c);
}

export async function passwortEnde(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 204, y: 144, z: 26 }, rm ? 200 : 800);
    const gun = !!c.actor('gun');
    await Promise.all([c.walkTo(SEAT1.x, SEAT1.y), c.move('crow', SEAT2.x, SEAT2.y, 'ne'), fly(c, 'h1', 168, 152, { face: 'se' }), fly(c, 'hatzz', 246, 164, { face: 'nw' }), ...(gun ? [c.move('gun', 226, 194, 'ne')] : [])]);
    c.face('N');
    c.sfx('win8');
    c.refresh();
    await c.say(
      SYS('PASSWORT RICHTIG. WILLKOMMEN ZURÜCK, SPIELER 2.', 'ZU ZWEIT'),
      // The saved game the notebook has just asked for (last page of puzzles/k3/passwort.ts): one heart, five feathers.
      N('Auf dem Bildschirm steht eine kleine Krähe in einer Tür. Genau da, wo sie vor sehr langer Zeit stehen geblieben ist. Sie hat fünf Federn und ein einziges Herz, und sie wippt mit dem Fuß.'),
      CR('„Da bin ich ja.“', 'staunen'),
      N('Er stellt sich rechts hin, ohne darüber nachzudenken.'),
      CR('„Ich war immer rechts.“'),
      ME('„Dann bin ich links.“'),
      HZ('„Und ICH bin Schiedsrichter! Wer gewinnt, wenn beide gewinnen?“', 'froh'),
      CR('„Beide. Das ist der ganze Trick an dem Spiel.“', 'freude'),
      ...(gun ? [L('„Und was sind WIR?“'), R('„Publikum.“'), L('„WIR SIND PUBLIKUM!“')] : []),
      RM('„Ich will auch Publikum sein! Wo muss man sich da ANMELDEN?“', 'happy'),
      VT('“You just stand there.”', 'Man steht einfach da.', 'deadpan'),
      RM('„Das MACH ich ja schon!“', 'happy'),
      ...(c.actor('zottl') ? [ZO('„Und ich mal dir ein Schild dazu! ‚PUBLIKUM‘! Mit Rahmen!“', 'grin'), RM('„Mit RAHMEN!“', 'happy')] : []),
      CR('„Können wir trotzdem beim ersten Bild anfangen? Ich weiß, wir haben gerade ein Passwort dafür gesucht, dass wir das nicht müssen.“', 'zu'),
      ME('„Klar. Aber warum?“'),
      CR('„Weil ich mich erst daran gewöhnen möchte, dass da jemand steht.“', 'ernst'),
    );
    c.setFlag('k3.platz');
    await c.followPlayer(rm ? 200 : 500);
  });
}

// ---------------------------------------------------------------- playing together

export async function spielen(c: ScriptCtx): Promise<void> {
  const s = c.state;
  if (!s.flag('k3.platz')) await passwortEnde(c);
  if (s.k3.zuzweit.round < 2) {
    if (!(await openZuzweit(c))) return;
  }
  if (!s.flag('k3.mitte')) await mitte(c);
  if (!duoDone(s) && !(await openZuzweit(c))) return;
  await ende(c);
}

async function mitte(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 206, y: 146, z: 26 }, rm ? 200 : 800);
    await Promise.all([c.walkTo(SEAT1.x, SEAT1.y), c.move('crow', SEAT2.x, SEAT2.y, 'ne')]);
    c.face('N');
    await c.say(
      N('Zwei Bilder. N3-CR0W ist hindurchgegangen, wie man nachts durch die eigene Wohnung geht: ohne hinzusehen.'),
      N('Jetzt steht die kleine Krähe in einer hellen Tür. Und er lässt den Knüppel los.'),
      CR('„Hier habe ich ausgeschaltet.“', 'ernst'),
      ME('„Hier ist doch nur eine Tür.“'),
      CR('„Ja. Ich habe mir oft ausgemalt, was dahinter ist. In neun von zehn Fällen war es ein Drache.“', 'trocken'),
      HZ('„Und im zehnten?“'),
      CR('„Auch ein Drache. Aber ein netter.“', 'freude'),
      ...(c.actor('gun') ? [L('„Ist er GROSS?“'), R('„Psst.“')] : []),
      N('Er lacht nicht dabei. Er guckt auf die Tür.'),
      CR('„Ab hier kenne ich den Weg nicht mehr.“', 'ernst'),
      RM('„Ich kenn den Weg fast NIE. Man gewöhnt sich dran.“', 'soft'),
    );
    const pick = await c.choose([
      { id: 'vor', label: '„Dann geh ich vor, und du kommst mir nach.“' },
      { id: 'halt', label: '„Wir können auch hier aufhören. Wenn du willst.“' },
      { id: 'drache', label: '„Ich glaub, diesmal ist es wirklich ein Drache.“' },
    ]);
    const answer: Record<string, Line[]> = {
      vor: [CR('„Genau denselben Weg?“'), ME('„Genau denselben Weg.“'), CR('„Das ist ungefähr das Gegenteil von dem, was ich sonst mache.“', 'staunen'), CR('„Gut.“', 'freude')],
      halt: [
        N('Er denkt darüber nach. Man sieht, dass er es wirklich tut und nicht nur so aussieht.'),
        CR('„Das ist sehr anständig von dir. Danke.“', 'ernst'),
        CR('„Aber hier war ich schon. Hier kenne ich jeden einzelnen Bildpunkt. Geh du vor. Ich komme nach.“', 'freude'),
      ],
      drache: [CR('„Dann habe ich ihn lange genug warten lassen.“', 'freude'), CR('„Geh du vor. Ich bleibe drei Schritte hinter dir. Das ist kein Mangel an Mut. Das ist Abstand.“', 'trocken'), H1('„Den Satz merke ich mir.“', 'froh')],
    };
    await c.say(...answer[pick]);
    c.setFlag('k3.mitte');
    await c.followPlayer(rm ? 200 : 400);
  });
}

/** The credits run while it gets dark outside. */
async function ende(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  if (!c.state.flag('k3.abend')) {
    await staged(c, async () => {
      void c.panTo({ x: 206, y: 146, z: 26 }, rm ? 200 : 600);
      await Promise.all([c.walkTo(SEAT1.x, SEAT1.y), c.move('crow', SEAT2.x, SEAT2.y, 'ne')]);
      c.face('N');
      await c.say(
        N('Die letzte Tür geht auf. Und diesmal kommt dahinter kein neues Bild.'),
        CR('„Kein Drache.“', 'staunen'),
        N('Auf dem Bildschirm gehen eine kleine TESTPERSON und eine kleine Krähe nebeneinander einen Hügel hinauf. Dann kommt Musik. Und dann kommen Namen.'),
      );
      const film = c.app.film('Abspann', ABSPANN);
      window.setTimeout(() => {
        if (c.alive) c.setFlag('k3.abend');
      }, 700);
      await c.hold(film);
      if (!c.state.flag('k3.abend')) c.setFlag('k3.abend');
    });
  }
  await danach(c);
}

// ---------------------------------------------------------------- over is not gone

export async function danach(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  c.app.audio.music('none');
  await staged(c, async () => {
    void c.panTo({ x: 204, y: 146, z: 26 }, rm ? 200 : 600);
    await Promise.all([
      c.walkTo(SEAT1.x, SEAT1.y),
      c.move('crow', SEAT2.x, SEAT2.y, 'ne'),
      fly(c, 'h1', 168, 150, { face: 'se' }),
      fly(c, 'hatzz', 246, 166, { face: 'nw' }),
      c.move('r3mi', 172, 178, 'ne'),
      c.move('vtgm', 150, 170, 'ne'),
    ]);
    c.face('N');
    await c.say(
      N('Der letzte Name läuft oben aus dem Bild. Dann steht da nur noch ein Wort: ENDE.'),
      N('Draußen ist es dunkel geworden. Niemand hat es gemerkt.'),
      CR('„Jetzt ist es vorbei.“', 'ernst'),
      N('Keiner sagt etwas. Sogar HATZZ sieht nach, ob das gerade ein Moment ist, in dem man nichts sagt. Es ist einer.'),
    );
    c.sfx('blip');
    await c.wait(rm ? 300 : 1300);
    c.sfx('blip', { rate: 1.3 });
    await c.say(
      N('HATZZ flüstert. Das kommt ungefähr einmal im Jahr vor.'),
      HZ('„Da steht noch was drunter.“'),
      SYS('NOCH EINE RUNDE?  JA / JA', 'ZU ZWEIT'),
    );
    // He laughs for as long as the laugh is told, and is done with it when he speaks.
    void c.act('crow', 'jubel', true);
    await c.say(N('Und da macht N3-CR0W etwas, das in dieser Halle schon sehr lange niemand mehr gehört hat. Er lacht. Es klingt wie ein altes Modem, das eine gute Nachricht bekommt.'));
    void c.act('crow', 'idle');
    await c.say(
      CR('„Es ist vorbei. Und es ist überhaupt nicht weg!“', 'staunen'),
      ME('„Dachtest du denn, es wäre dann weg?“'),
      CR('„Vorbei und weg. Ich habe beides immer in dieselbe Spalte geschrieben. Dabei sind das zwei ganz verschiedene Wörter.“', 'freude'),
      RM('„Bei uns war das doch GENAUSO! Wir haben dich damals gehen lassen, und ich dachte: Jetzt ist alles vorbei! Und dann warst du auf einmal wieder da!“', 'soft'),
      VT('“It was over. You were not gone.”', 'Es war vorbei. Du warst nur nicht weg.', 'soft'),
      H1('„Spalte ist ein gutes Stichwort. Die Tafel?“', 'froh'),
    );
    void c.panTo({ x: 40, y: 126, z: 30 }, rm ? 200 : 1700);
    await Promise.all([c.move('crow', BOARD.x + 4, BOARD.y, 'nw'), c.walkTo(66, 138), fly(c, 'h1', 60, 112, { face: 'nw' }), fly(c, 'hatzz', 56, 160, { face: 'nw' })]);
    c.face('W');
    c.sfx('paper', { volume: 0.6 });
    await c.say(
      N('N3-CR0W nimmt die Kreide. Rechts, bei den Dingen, die er nicht ändern kann, steht seit Jahren: „Dass etwas zu Ende geht“.'),
      CR('„Das bleibt da stehen. Da gehört es hin.“'),
      N('Und dann schreibt er links etwas dazu. Es ist die dritte Zeile auf der ganzen Seite, und er schreibt sie besonders ordentlich.'),
      ME('„‚Wer dabei neben mir sitzt.‘“'),
      CR('„Das hätte da schon die ganze Zeit stehen können.“', 'ernst'),
      HZ('„Und ich? Steh ich noch rechts?“'),
      CR('„Selbstverständlich.“'),
      HZ('„UNTERSTRICHEN?“'),
      CR('„Dreimal.“', 'freude'),
      HZ('„JA!“', 'froh'),
      ...karteAmAbend(c),
    );
    await karteAbschicken(c);
    c.setFlag('k3.post');
    turn(c, 'crow');
    // The others.
    if (!c.actor('gun')) c.addActor({ id: 'gun', kind: 'gun', x: 22, y: 186, facing: 'se', radius: 6, guest: true });
    if (!c.actor('zottl')) c.addActor({ id: 'zottl', kind: 'zottl', x: 336, y: 164, facing: 'nw', radius: 6, guest: true });
    void c.move('gun', GUN_HUB.x, GUN_HUB.y, GUN_HUB.facing);
    void c.move('zottl', ZO_HUB.x, ZO_HUB.y, ZO_HUB.facing);
    void c.panTo({ x: 150, y: 150, z: 20 }, rm ? 200 : 1600);
    await c.say(
      L('„Ist es fertig? Dürfen WIR jetzt?“'),
      R('„Bitte. Er meint: Dürfen wir bitte.“'),
      ...(zottlDa(c.state)
        ? [
            ZO('„Und ich mal gleich was an eure Außentür! Da steht immer noch ‚VORÜBERGEHEND GESCHLOSSEN‘! Das stimmt doch überhaupt nicht mehr!“', 'grin'),
            CR('„Das ‚Vorübergehend‘ stimmt noch.“', 'trocken'),
            ZO('„Das LASS ich auch stehen!“', 'grin'),
          ]
        : [
            ZO('„’n Abend zusammen! Ich hab gehört, hier ist seit heute eine Tür offen. Da braucht man doch ein neues Schild!“', 'grin'),
            CR('„Die Tür war schon immer offen.“', 'trocken'),
            ZO('„Aber es stand nicht dran.“', 'sorry'),
            N('N3-CR0W sieht Z0TTL-77 lange an.'),
            CR('„Ich glaube, das ist das Klügste, was heute jemand gesagt hat. Und heute war ein starker Tag.“', 'staunen'),
          ]),
    );
    c.setFlag('k3.danach');
    c.sfx('signal', { volume: 0.6 });
    c.scene.setPropBase('fernseher', ARK.tv1);
    if (!rm && c.settings.flicker) c.scene.cameras.main.flash(220, 120, 130, 140);
    for (const id of ['h1', 'hatzz', 'crow', 'gun', 'zottl', 'r3mi', 'vtgm']) c.look(id, TV_AT);
    c.scene.player.faceTowards(TV_AT.x, TV_AT.y);
    await c.panTo({ x: 284, y: 14, z: 36 }, rm ? 200 : 1500);
    await c.say(
      N('Hinten am Fenster wird es hell. Dann dunkel. Dann wieder hell. Zweimal, Pause, dreimal, Pause, einmal.'),
      CR('„Pünktlich wie gestern.“', 'ernst'),
      ME('„Kanal 0.“'),
    );
    await c.followPlayer(rm ? 200 : 900);
  });
  void c.move('crow', CROW_TV.x, CROW_TV.y, CROW_TV.facing);
  void c.move('r3mi', RM_TV.x, RM_TV.y, RM_TV.facing);
  void c.move('vtgm', VT_TV.x, VT_TV.y, VT_TV.facing);
  c.refresh();
}
/** In the evening these three wait beside the television. */
export const CROW_TV = { x: 236, y: 48, facing: 'se' as const };
export const RM_TV = { x: 222, y: 66, facing: 'se' as const };
export const VT_TV = { x: 212, y: 82, facing: 'se' as const };

// ---------------------------------------------------------------- knocking back

export async function antworten(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const s = c.state;
  if (!gesendet(s))
    await staged(c, async () => {
      // Three behind the armchair, facing us, the others in front with their backs to us:
      // nobody stands behind the lamp, and nobody in front of the screen.
      void c.panTo({ x: 274, y: 50, z: 8 }, rm ? 200 : 1000);
      await Promise.all([
        c.walkTo(312, 68),
        c.move('crow', CROW_TV.x, CROW_TV.y, CROW_TV.facing),
        fly(c, 'h1', 328, 100, { face: 'nw' }),
        fly(c, 'hatzz', 250, 140, { face: 'ne' }),
        c.move('r3mi', RM_TV.x, RM_TV.y, RM_TV.facing),
        c.move('vtgm', VT_TV.x, VT_TV.y, VT_TV.facing),
        c.move('gun', 268, 146, 'ne'),
        c.move('zottl', 336, 68, 'nw'),
      ]);
      c.scene.player.faceTowards(284, 14);
      await c.say(
        N('Der alte Fernseher rauscht. Mitten im Rauschen stehen sechs helle Punkte: zwei, dann drei, dann einer.'),
        RM('„Das ist es! Das ist das Muster von unserem Terminal! Ich krieg schon wieder Gänsehaut, und ich hab nicht mal Haut!“', 'nervous'),
        VT('“Channel zero. It should not exist.”', 'Kanal null. Den dürfte es gar nicht geben.', 'neutral'),
        L('„Es blinkt schön!“'),
        R('„Es blinkt höflich.“'),
        ME('„Im Radio klang es genau wie der HINWEIS-Knopf. Da drückt jemand und drückt, und keiner kommt.“'),
        CR('„Ich habe die ganze Nacht versucht herauszufinden, was ich mit diesem Code gewinnen kann.“', 'ernst'),
        CR('„Ich habe mich kein einziges Mal gefragt, wer da drückt.“', 'zu'),
        N('Einen Moment lang hört man nur das Rauschen.'),
        H1('„Kann man zurückklopfen?“'),
        ME('„Was?“'),
        H1('„Wir haben heute früh an eine Tür geklopft, und dann hat jemand zurückgeklopft. Das war mit Abstand das Schönste am ganzen Vormittag.“', 'froh'),
      );
      await c.say(
        CR('„Die Konsole da unten hat ein Antennenkabel. Sie schickt damit Bilder an den Fernseher. Aber wenn man das Kabel umdreht …“', 'staunen'),
        VT('“… the television sends.”', '… dann sendet der Fernseher.', 'neutral'),
        CR('„Das steht in keiner Anleitung.“'),
        VT('“It does. Page eighty-eight. I wrote it.”', 'Doch. Seite achtundachtzig. Die habe ich geschrieben.', 'deadpan'),
        N('V-TGM dreht das Kabel um. Es sind anderthalb Handgriffe.'),
        ZO('„Moment, Moment!“', 'grin'),
        N('Z0TTL-77 klebt ein kleines Schild unter den großen Knopf der Konsole. Darauf steht: SENDEN.'),
        ZO('„Jetzt.“', 'grin'),
        RM('„Und was schicken wir? Eine Begrüßung? Ein Formular? Bitte kein Formular!“', 'nervous'),
      );
      const pick = await c.choose(
        [
          { id: 'gleich', label: 'Genau dasselbe Muster zurück' },
          { id: 'mehr', label: 'Dasselbe Muster, und am Ende einmal mehr' },
          { id: 'hatzz', label: 'HATZZ fragen' },
        ],
        'Alle gucken dich an. Was sendest du?',
      );
      if (pick === 'gleich') await c.say(ME('„Einfach dasselbe zurück. Damit klar ist: Es ist angekommen.“'), CR('„Nicht mehr sagen, als man weiß. Das gefällt mir.“', 'ernst'));
      else if (pick === 'mehr') await c.say(ME('„Dasselbe zurück, und am Ende einmal mehr. Damit klar ist: Hier ist jemand. Und der hat noch Zeit.“'), CR('„Noch einmal mehr. Ja.“', 'freude'));
      else
        await c.say(
          ME('„HATZZ, was würdest du schicken?“'),
          HZ('„ICH?“', 'erstaunt'),
          N('HATZZ überlegt. Man kann es sehen. Es sieht aus, als würde jemand versuchen, sehr leise eine Schublade zuzumachen.'),
          HZ('„Das, was der andere sagt. Und dann ‚ich auch‘.“', 'froh'),
          H1('„HATZZ. Das ist …“', 'erstaunt'),
          HZ('„War das falsch?“', 'traurig'),
          H1('„Nein. Überhaupt nicht.“', 'froh'),
        );
      await c.say(N('Du legst den Finger auf SENDEN.'));
      const beat = [330, 900, 300, 300, 900, ...(pick === 'gleich' ? [500] : [700, 500])];
      // The screen blinks the beat back, but not for whoever has switched blinking off: then the sound carries it alone.
      const calm = rm || !c.settings.flicker;
      for (const g of beat) {
        c.sfx('signal', { volume: 0.28, rate: 1.5 });
        c.scene.setPropBase('fernseher', ARK.tv1);
        await c.wait(rm ? Math.min(g, 260) : g * 0.6);
        if (!calm) c.scene.setPropBase('fernseher', ARK.tv0);
        await c.wait(rm ? 60 : g * 0.4);
      }
      c.scene.setPropBase('fernseher', ARK.tv2);
      c.sfx('relay', { volume: 0.5 });
      await c.wait(rm ? 400 : 1500);
      await c.say(
        N('Das Rauschen hört auf. Der Bildschirm ist schwarz. Man sieht nur noch euch darin, alle neun, ein bisschen verbogen.'),
        HZ('„Und jetzt?“'),
        CR('„Jetzt warten wir. Das kann ich sehr gut.“', 'trocken'),
      );
      c.actor('crow')?.sit();
      await c.say(
        N('Aber diesmal setzt er sich nicht in den Sessel. Er setzt sich zu euch auf den Boden.'),
        RM('„Und wenn keiner antwortet?“', 'nervous'),
        CR('„Dann haben wir trotzdem geklopft. Das ist der Teil, der auf der linken Seite steht.“', 'ernst'),
        N('Der Zwieback geht einmal herum. Links isst ihn zuerst. Rechts isst ihn richtig.'),
      );
      await c.wait(rm ? 500 : 2200);
      c.sfx('blip', { rate: 0.8 });
      c.scene.setPropBase('fernseher', ARK.tv3);
      if (!rm && c.settings.flicker) c.scene.cameras.main.flash(260, 30, 120, 90);
      c.setFlag('k3.gesendet');
      await c.wait(rm ? 300 : 1200);
      await c.say(
        SYS('SPIELER 3 …', 'KANAL 0'),
        N('Niemand bewegt sich.'),
        RM('„Da steht … SPIELER 3.“', 'nervous'),
        VT('“Somebody pressed a button.”', 'Da hat jemand einen Knopf gedrückt.', 'soft'),
        ZO('„Und sich ganz allein ein Schild gemalt. Ohne dass es ihm einer gesagt hat.“', 'grin'),
        HZ('„Zu DRITT! Zu dritt geht doch AUCH!“', 'froh'),
        CR('„Der Automat hat aber nur zwei Knüppel.“'),
        HZ('„Dann bauen wir eben einen DRITTEN!“', 'froh'),
        N('N3-CR0W guckt quer durch die ganze Halle zu seiner Tafel.'),
        CR('„… Das steht links.“', 'freude'),
      );
      await c.say(
        ME('„Hallo? Wer bist du denn?“'),
        N('Das Bild antwortet nicht. Aber die drei Punkte bleiben stehen. Es sieht aus, als würde irgendwo jemand sitzen und überlegen, was er schreiben soll.'),
        H1('„Das ist kein Hilferuf mehr. Jetzt hört da jemand zu.“', 'froh'),
      );
      c.sfx('call', { volume: 0.7 });
      await c.say(
        LUX('„Gesehen. Von hier auch.“'),
        RM('„L-UX! Das waren VIER WÖRTER! Und keiner hat GEFRAGT!“', 'happy'),
        VT('“It is late. He gets talkative.”', 'Es ist spät. Da wird er gesprächig.', 'amused'),
        CR('„Sag ihm … sag ihm, das Licht bleibt an.“', 'ernst'),
        LUX('„Gut.“'),
      );
    });
  await schluss(c);
}

/** Eleven years of letters from the other archive, and tonight one more. */
async function antwortpost(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  void c.panTo({ x: 96, y: 22, z: 34 }, rm ? 200 : 1300);
  c.sfx('whir', { volume: 0.8 });
  await c.wait(rm ? 200 : 1100);
  c.sfx('thud', { volume: 0.5 });
  c.scene.setPropBase('rohrpost', ARK.post1);
  const los = c.actor('gun') ? c.move('gun', 96, 26, 'ne') : Promise.resolve(true);
  await c.say(
    N('In der Wand pfeift es. Dann macht es „plopp“, und die Klappe der Rohrpost springt auf.'),
    L('„POST! Onkel Krähe, du hast POST!“'),
    R('„Wir bringen sie dir. Ich trage. Links würde sie unterwegs vorlesen.“'),
  );
  await los;
  c.sfx('paper', { volume: 0.6 });
  c.scene.setPropBase('rohrpost', ARK.post0);
  void c.panTo({ x: 260, y: 52, z: 20 }, rm ? 200 : 1700);
  await (c.actor('gun') ? c.move('gun', 252, 84, 'ne') : Promise.resolve(true));
  turn(c, 'crow');
  await c.say(
    N('Es ist seine eigene Karteikarte. Unter dem Kreuz steht jetzt etwas, in sehr kleiner und sehr ordentlicher Schrift.'),
    CR('„‚Servus. Ein Kreuz. Interessant. Ist vollständig.‘“', 'staunen'),
    CR('„‚Und noch etwas, weil es offenbar nie dabeistand: Fertig ist fertig. Fertig ist nicht weg. AGN-H3R.‘“', 'ernst'),
    N('N3-CR0W liest die Karte zweimal. Dann steckt er sie in die Tasche ganz vorn, dahin, wo sonst nur das kleine Buch wohnt.'),
    VT('“Eleven years for one cross.”', 'Elf Jahre für ein Kreuz.', 'deadpan'),
    CR('„Der Dienstweg war kurz. Nur der Anlauf war lang.“', 'freude'),
  );
}

export async function schluss(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  const s = c.state;
  await staged(c, async () => {
    void c.panTo({ x: 272, y: 48, z: 20 }, rm ? 200 : 900);
    await c.say(
      H1('„Ach, fast hätten wir es vergessen. Wir wollten doch heute früh etwas fragen. Ob jemand mitkommen möchte.“'),
      CR('„Und wisst ihr inzwischen, wohin?“'),
      HZ('„NEIN!“', 'froh'),
      CR('„Dann komme ich gern mit. Aber heute noch nicht. Heute bleibe ich hier und passe auf, ob da noch etwas kommt.“', 'freude'),
      CR('„Nur eins könnt ihr für mich tun, wenn ihr geht.“'),
      ME('„Die Tür zumachen?“'),
      CR('„Die Tür offen lassen.“', 'ernst'),
      H1('„Das ist der schönste Auftrag, den wir je bekommen haben. Und wir sind Schlüssel.“', 'froh'),
      ME('„Und das Schild? BITTE KLOPFEN?“'),
      CR('„Das bleibt hängen. Ich habe heute gelernt, dass ich das Geräusch mag.“', 'freude'),
      ZO('„Ich mal unten drunter: ‚WIRKLICH‘! Damit sich auch alle trauen!“', 'grin'),
    );
    if (s.flag('k3.post')) await antwortpost(c);
    await c.say(
      ...(s.k3.gabe ? [N('Auf dem Weg nach draußen machst du beim Zwischenspeicher kurz halt. Die Klappe steht einen Spalt offen. Es liegt noch etwas Neues darin: ein Zettel, auf dem nur „Danke“ steht.')] : []),
      ...(besuch(s)
        ? [
            N('V-TGM räuspert sich.'),
            VT('“Feierabend.”', 'Feierabend.', 'soft'),
            RM('„Das war ja NOCH eins! Du hast gesagt: EIN Wort!“', 'happy'),
            VT('“I learned it today.”', 'Das habe ich heute gelernt.', 'amused'),
            CR('„Es ist das einzige Wort für ‚Schluss‘, das ich kenne, in dem eine Feier steckt.“', 'freude'),
          ]
        : []),
      L('„Onkel Krähe! Kommst du jetzt? Ich bin schon Spieler 1!“'),
      R('„Und ich bin Spieler eins Komma fünf.“'),
      CR('„Noch eine Runde.“', 'freude'),
      N('Und dann geht er spielen.'),
    );
    void Promise.all([c.move('crow', SEAT2.x, SEAT2.y, 'ne'), c.move('gun', SEAT1.x, SEAT1.y, 'ne')]);
    await c.wait(rm ? 200 : 1200);
    const film = c.app.film('Lichter', LICHTER);
    window.setTimeout(() => {
      if (c.alive) c.setFlag('k3.schluss');
    }, 700);
    await c.hold(film);
    if (!c.state.flag('k3.schluss')) c.setFlag('k3.schluss');
  });
  await abschluss(c);
}
