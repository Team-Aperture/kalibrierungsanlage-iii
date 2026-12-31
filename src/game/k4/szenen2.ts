/**
 * KAPITEL 4, the second half: Kammer 04 is built again, exactly as on the photo. The ladder comes
 * out of a room nobody was meant to see, the headline out of an archive, the test beam out of a
 * cardboard box with a ribbon. And the longer everybody works, the more often the photo is right.
 */

import { BUK } from '../../art/rooms/k4/buehne';
import { BEIDE, CR, H1, HZ, L, ME, N, PR, R, RM, VOX, VT, ZO } from '../../content/k1/lines';
import { BU, SE } from '../../content/rooms/k4.layout';
import { PREMIERE } from '../../film/wenden';
import { fly, staged, turn } from '../k2/crew';
import { hutAuf } from '../k2/hut';
import type { ScriptCtx } from '../script';
import { openBremsweg, openKreuz, openStandpunkt, openZwei, zeigeFoto } from './panels';
import { AUF_LEITER, AUF_TURM } from './posten';
import { gebaut } from './story';
import { aufPosten, hinaus } from './szenen1';

// ---------------------------------------------------------------- 1 · the old sector, from inside

export async function sektorAnkunft(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    const pr = c.actor('pruefer');
    pr?.setVisible(false);
    void c.panTo({ x: 124, y: 96, z: 26 }, rm ? 200 : 1800);
    await c.walkTo(56, 146);
    await c.say(
      N('Hinter der Stahltür liegt der alte Wartungssektor. Du kennst diesen Raum: das Pult, das Fass, sogar das Rohr mit dem roten Rad.'),
      ME('„Hier hat KA-II angefangen! Mein zweiter Test. Genau hier hat es damals KLONK gemacht, und dann standen R-3MI und V-TGM vor mir.“'),
      N('Nur hast du ihn von der anderen Seite in Erinnerung. Von vorn, flach und mit einem Kasten voll Text am unteren Rand. Der Kasten liegt übrigens da drüben. Er ist aus Sperrholz.'),
    );
    void c.panTo({ x: 196, y: 70, z: 22 }, rm ? 200 : 1200);
    await c.walkTo(180, 92);
    c.faceActor('r3mi');
    turn(c, 'r3mi');
    c.actor('r3mi')?.callout('!');
    await c.say(
      RM('„Oh! HALLO! Hier ist gar NICHTS! Und eine Trittleiter gibt es hier AUCH nicht!“', 'nervous'),
      N('Drüben an der Wand steht eine Trittleiter. Sie ist zwei Meter hoch und frisch geputzt.'),
      RM('„Die war eben noch nicht DA!“', 'nervous'),
      ME('„R-3MI? Unter dem Tuch da hinter dir, ist das der Haufen aus dem Gang?“'),
      RM('„NEIN! Das ist ein ganz ANDERER Haufen! Der hat nur zufällig dasselbe TUCH!“', 'nervous'),
    );
    pr?.teleport(105, 112, 'se');
    pr?.setVisible(true);
    c.scene.zeigt('SERVUS');
    await c.say(PR('„Grüß Gott.“', 'SERVUS'));
    c.look('r3mi', { x: 105, y: 112 });
    c.actor('r3mi')?.callout('!!');
    c.scene.player.faceTowards(105, 112);
    await c.say(
      RM('„AAAH! Wo kommen Sie denn HER?!“', 'nervous'),
      PR('„Von hinter dem Fass. Das ist ein guter Platz. Ich kannte ihn noch von damals.“', 'HINTEN'),
      N('R-3MI macht einen großen Schritt zurück, damit man den Haufen nicht sieht. Dabei tritt er auf das Tuch.'),
    );
    c.sfx('slat', { volume: 0.7 });
    c.state.preview('k4.sektor');
    c.refresh();
    await c.wait(rm ? 100 : 500);
    await c.say(
      N('Das Tuch rutscht herunter. Ganz langsam und bis zum Schluss.'),
      N('Darunter stehen Aktenordner. Vierzehn Stück, alle rot. Auf jedem steht dasselbe: MEINE FEHLER. Und dahinter eine Nummer.'),
      RM('„… Jetzt habt ihr sie gesehen.“', 'soft'),
      N('Er sagt das ganz leise. Es ist kein einziges Wort in Großbuchstaben dabei.'),
      ME('„Du schreibst alle deine Fehler auf?“'),
      RM('„Ja. Damit ich sie nicht noch mal mache. Und das KLAPPT auch! Ich mach nie einen zweimal! Ich mach immer einen NEUEN! Und dann brauch ich wieder einen neuen ORDNER!“', 'soft'),
      ME('„Und Ordner drei ist so dick, weil …?“'),
      RM('„Das war ein schwieriges JAHR.“', 'soft'),
    );
    await c.move('pruefer', 196, 74, 'ne');
    await c.say(
      PR('„Darf ich?“', 'BITTE'),
      RM('„Sie sind doch der Prüfer. Sie MÜSSEN doch.“', 'soft'),
      PR('„Nein. Fremde Fehler liest man nur, wenn man darf.“', 'NEIN.'),
      N('R-3MI überlegt so angestrengt, dass seine Antenne summt.'),
      RM('„… Aber nur die ERSTE Seite.“', 'nervous'),
      PR('„‚Fehler Nummer eins. In den Eimer getreten. Es hat KLONK gemacht.‘“', 'KLONK.'),
      ME('„Moment. Das Klonk? Das aus dem ersten Kapitel, kurz bevor ihr beide aufgetaucht seid?“'),
      RM('„Das war das Allererste, was du je von mir mitbekommen hast! Ein GERÄUSCH! Du solltest denken: Da kommt jemand, der sich AUSKENNT! Und dann mach ich KLONK!“', 'nervous'),
      PR('„Davon habe ich ein Foto.“', 'FOTO'),
      RM('„WAS?!“', 'nervous'),
      PR('„Ich war damals auch hier. Ich hatte mich an die Wand gehängt.“', 'SCHILD'),
    );
    await zeigeFoto(c, 'sektorVorn', true);
    await c.say(
      ME('„Genau so hab ich das gesehen! Der Textkasten, das Pult … Das runde Schild da hinten ist mir nie aufgefallen.“'),
      PR('„Danke.“', 'DANKE!'),
      ME('„Und wer hat das Foto gemacht, wenn Sie selbst an der Wand hängen?“'),
      PR('„Ich. Mit Selbstauslöser. Man hat zwölf Sekunden, um von der Kamera zur Wand zu kommen. Hinten herum geht es schneller.“', 'IMMER'),
      ME('„Und was ist auf der Rückseite?“'),
      RM('„NICHT UMDREHEN! Da bin bestimmt ICH drauf! Mit dem EIMER!“', 'nervous'),
      PR('„Dann drehe ich es nicht um. Das entscheiden Sie.“', 'NEIN.'),
      N('R-3MI schaut ihn an, als hätte ihm das noch nie jemand gesagt.'),
      PR('„Die Vorderseite würde ich gern benutzen, wenn Sie nichts dagegen haben. Zum Üben.“', 'BITTE'),
      ME('„Zum Üben wofür?“'),
      PR('„Wenn Kammer 04 heute Abend steht, machen wir das alte Foto noch einmal. Dann weiß ich, ob alles stimmt. Dafür muss man aber wissen, wo die Kamera stand.“', 'WO?'),
      PR('„Das kann man ausrechnen. Was sich auf einem Foto verdeckt, das liegt in einer Linie. Zwei Linien kreuzen sich in genau einem Punkt.“', 'GENAU.'),
      PR('„Hier kenne ich die Antwort. Wenn Sie den Punkt finden, bekommen wir es auf der Bühne auch heraus.“', 'PASST.'),
      ME('„Und die Trittleiter?“'),
      RM('„Welche TRITTLEITER?“', 'nervous'),
    );
    c.setFlag('k4.sektor');
    void aufPosten(c, 'sektor', ['r3mi']);
    void c.move('pruefer', 90, 60, 'ne');
    await c.walkTo(128, 18);
    c.face('N');
    await c.followPlayer(rm ? 200 : 700);
  });
  await standpunkt(c);
}

export async function standpunkt(c: ScriptCtx): Promise<void> {
  if (await openStandpunkt(c)) await leiterMit(c);
}

export async function leiterMit(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    void c.panTo({ x: SE.ort.x, y: 160, z: 14 }, rm ? 200 : 1300);
    await Promise.all([c.walkTo(SE.ort.x, SE.ort.y), c.move('pruefer', 116, 186, 'ne'), c.move('r3mi', 186, 176, 'sw')]);
    c.face('N');
    await c.say(
      N('Du klebst ein türkises Kreuz auf den Boden und stellst dich darauf. Und auf einmal sieht der Raum genauso aus wie früher.'),
      ME('„Hier hab ich gestanden. Die ganze Zeit. Und in meinem Kopf hab ich dabei zu Hause gesessen, mit einer Tasse Tee.“'),
      PR('„Auf den Punkt genau. Das war recht präzise.“', 'STIMMT'),
      N('Für ihn ist das offenbar das höchste Lob, das es gibt.'),
      RM('„…“', 'soft'),
      RM('„Drehen Sie es um.“', 'soft'),
      PR('„Sind Sie sicher?“', 'MOMENT'),
      RM('„NEIN! Aber wir gucken alle GLEICHZEITIG! Dann ist es schneller VORBEI!“', 'nervous'),
    );
    await zeigeFoto(c, 'sektor');
    await c.say(
      N('R-3MI, auf einem Bein, im Eimer. Er hat die Hände in der Luft und bewegt sich nicht.'),
      RM('„Da! Ich hab’s GEWUSST! PEINLICH!“', 'nervous'),
      PR('„Wissen Sie, warum ich dieses Foto aufgehoben habe?“', 'WARUM?'),
      RM('„Weil es LUSTIG ist?“', 'soft'),
      PR('„Auch.“', 'WITZIG'),
      PR('„Er ist stehen geblieben. Vier Minuten lang, auf einem Bein, im Eimer. Ich habe mitgezählt.“', '4 MIN.'),
      ME('„Vier Minuten? Warum bist du denn nicht einfach wieder rausgestiegen?“'),
      RM('„Weil es dann noch mal KLONK gemacht hätte! Und du warst doch ganz allein da oben! Und es war DUNKEL! Ich wollte dich nicht noch mehr ERSCHRECKEN!“', 'soft'),
      N('Einen Moment lang sagt keiner etwas.'),
      ME('„Weißt du was? Ich hatte an dem Tag wirklich Angst. Alles war aus, und ich wusste nicht, was da unten ist.“'),
      ME('„Und dann hat es Klonk gemacht. Und ich dachte: Vor dem, der da kommt, muss ich keine Angst haben.“'),
      N('R-3MI sagt eine ganze Weile gar nichts. Das kommt sonst nie vor.'),
      RM('„Dann war das gar kein FEHLER?“', 'soft'),
      PR('„Doch. Aber ein guter.“', 'SCHÖN.'),
      PR('„In Ihrem Ordner steht: ‚In den Eimer getreten.‘ In meinem steht: ‚Vier Minuten nicht bewegt. Aus Rücksicht.‘ Es ist derselbe Abend. Nur von der anderen Seite.“', 'HINTEN'),
    );
    void c.panTo({ x: 218, y: 84, z: 20 }, rm ? 200 : 1300);
    await Promise.all([c.move('pruefer', 226, 62, 'ne'), c.move('r3mi', 204, 68, 'se'), c.walkTo(182, 88)]);
    c.sfx('sticker');
    void c.act('pruefer', 'kleben');
    await c.wait(rm ? 100 : 420);
    c.sfx('sticker', { rate: 1.1 });
    await c.say(
      N('Er klebt einen grünen Aufkleber auf Ordner eins. Dann einen auf Ordner zwei. Dann hört er einfach nicht mehr auf.'),
      RM('„Kriegt Ordner drei ZWEI? Das war ein schwieriges JAHR!“', 'soft'),
      PR('„Ordner drei bekommt zwei.“', 'PASST.'),
      RM('„… Danke.“', 'happy'),
      RM('„So! Und die Trittleiter gehört übrigens MIR! Ich bin da schon von jeder Stufe runtergefallen! Außer von der OBERSTEN! Da war ich nämlich noch nie!“', 'happy'),
      ME('„Auf dem Foto von Kammer 04 stehst du auf der obersten.“'),
      N('Alle drei schauen die oberste Stufe an.'),
      RM('„Das wird GUT! Das wird bestimmt GUT!“', 'nervous'),
    );
    await c.move('r3mi', 74, 82, 'nw');
    c.sfx('clank', { volume: 0.6 });
    c.state.preview('k4.leiter');
    c.scene.keepActor('r3mi');
    c.refresh();
    void c.panTo({ x: 70, y: 120, z: 18 }, rm ? 200 : 1200);
    const geht = hinaus(c, 'r3mi', 5, 144);
    if (!rm) window.setTimeout(() => c.alive && c.sfx('thud', { volume: 0.6 }), 900);
    await c.say(
      N('R-3MI trägt die Trittleiter hinaus. Er stößt damit gegen das Rohr, gegen das Fass und gegen den Türrahmen. Aber jedes Mal sehr vorsichtig.'),
      PR('„Er entschuldigt sich beim Fass.“', 'SCHÖN.'),
      ME('„Das macht er immer.“'),
    );
    await geht;
    c.setFlag('k4.leiter');
    await aufPosten(c, 'sektor', ['pruefer']);
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 2 · visitors (whoever looks in early)

export async function kammerAnkunft(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 150, y: 90, z: 18 }, rm ? 200 : 1700);
    await c.walkTo(230, 46);
    await c.say(
      N('Du richtest dich auf und stehst in Kammer 04. Von vorn. Und von vorn sieht sie tatsächlich aus wie ein Bildschirm, in dem man herumlaufen kann.'),
      N('Dieselben Knöpfe, dieselbe grüne Schrift. Nur ist „Strahl senden“ so groß wie ein Bett, und der Mauszeiger hängt an Fäden von der Decke.'),
      ME('„Genau so hab ich es im Kopf. Nur dass es da auf einen Bildschirm gepasst hat.“'),
    );
    c.look('hatzz');
    c.look('h1');
    await c.say(
      HZ('„Du bist auch BESUCHER? Wir sind auch BESUCHER! Ich hab schon ALLES angefasst!“', 'froh'),
      H1('„Als Besucher fasst man nichts an. Da steht es sogar: ‚Bitte nicht scrollen.‘“', 'skeptisch'),
      HZ('„Das ist doch bloß SCROLLEN! Von ANFASSEN steht da nichts!“', 'froh'),
      N('Hinter dir murmelt jemand. Ganz leise und mit sehr langen Pausen.'),
      VOX('GEMURMEL', '„Bitte … sehen … Sie … nicht …“'),
    );
    void c.panTo({ x: 190, y: 70, z: 20 }, rm ? 200 : 900);
    c.faceActor('vtgm');
    turn(c, 'vtgm');
    c.actor('vtgm')?.callout('!');
    await c.say(
      N('V-TGM steht mit dem Gesicht zur Wand. Als du dich umdrehst, ist ein dünnes Schulheft schon wieder verschwunden.'),
      VT('“I was not doing anything.”', 'Ich habe nichts gemacht.', 'deadpan'),
      HZ('„V-TGM redet schon die ganze Zeit mit der WAND!“', 'froh'),
      H1('„Auf Deutsch.“', 'erstaunt'),
      VT('“That was the wall.”', 'Das war die Wand.', 'deadpan'),
      ME('„Die Wand spricht Deutsch?“'),
      VT('“It is a German wall.”', 'Es ist eine deutsche Wand.', 'deadpan'),
      N('Es ist sehr still. Die Wand sagt nichts weiter dazu.'),
      ME('„Deine Aussprache ist richtig gut, liebe Wand.“'),
      N('V-TGM sieht dich an. Dann nickt V-TGM der Wand zu, ein ganz kleines bisschen stolz.'),
      VT('“It practises at night.”', 'Sie übt nachts.', 'amused'),
      ME('„Ich sag’s keinem.“'),
      VT('“There is nothing to tell. But thank you.”', 'Es gibt nichts zu sagen. Aber danke.', 'soft'),
    );
    c.setFlag('k4.kammer');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 3 · the boards from Raum 5

export async function buehneAnkunft(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    const pr = c.actor('pruefer');
    pr?.setVisible(false);
    void c.panTo({ x: 140, y: 44, z: 50 }, rm ? 200 : 1900);
    await c.walkTo(70, 112);
    await c.say(
      N('Die Bühne. Von hier aus sieht man, was hinter Kammer 04 steckt: Latten, braunes Papier und sehr viele Nägel.'),
      N('Vorn sieht alles aus wie aus einem Guss. Hinten sieht man, wer es zusammenhält.'),
    );
    c.faceActor('zottl');
    turn(c, 'zottl');
    await c.say(
      ZO('„Da seid ihr ja! Das Schild hängt! Und weißt du, was komisch ist? Der Nagel war schon da! Genau an der richtigen Stelle!“', 'grin'),
      ME('„Wer hat den denn eingeschlagen?“'),
      ZO('„Keiner! Ich hab alle gefragt. Der Nagel war einfach da und hat gewartet.“', 'sorry'),
    );
    await Promise.all([c.move('crow', 128, 66, 'sw'), c.walkTo(104, 74)]);
    c.faceActor('crow');
    void c.panTo({ x: 144, y: 46, z: 46 }, rm ? 200 : 1100);
    await c.say(
      CR('„Ihr seid gekommen.“', 'ernst'),
      ME('„Du hast gesagt: ‚Oder gar nicht. Nein. Kommt.‘“'),
      CR('„Ja. An den letzten Teil wollte ich mich halten.“', 'zu'),
      N('Oben an der Wand hängen vierundzwanzig Bretter mit Buchstaben. Von hinten sind sie bunt durcheinander.'),
      CR('„Sie sollten einmal über die Tür von Raum 5. Ich habe sie so aufgehängt, dass es vorn stimmt: KAMMER 04, STRAHLUMLEITUNG.“'),
      ME('„Und hier hinten?“'),
      CR('„Vorn stimmt es.“', 'zu'),
    );
    // He steps out from behind the tower.
    pr?.teleport(176, 104, 'sw');
    pr?.setVisible(true);
    c.look('crow', { x: 176, y: 104 });
    c.scene.player.faceTowards(176, 104);
    await c.say(
      PR('„Grüß Gott.“', 'SERVUS'),
      CR('„Natürlich. Er ist schon hinten.“', 'trocken'),
      PR('„Die Rückseiten sind auch bemalt. Jede einzelne, und zwar mit Lineal. Das macht niemand, der es nicht ernst meint.“', 'SCHÖN.'),
      N('N3-CR0W sieht auf seinen Stab. Er dreht ihn einmal herum und wieder zurück.'),
    );
    await c.say(
      ME('„N3-CR0W? Auf dem Foto steht hinten etwas. ‚Noch eine Runde mit dir?‘“'),
      CR('„Ich habe das nie aufgehängt.“', 'ernst'),
      CR('„Ich habe die Bretter gemalt und einmal auf den Fußboden gelegt. Dann habe ich es gelesen.“', 'ernst'),
      CR('„Und dann habe ich sie wieder durcheinandergebracht, damit es sonst keiner liest. Das ist elf Jahre her.“', 'ernst'),
      CR('„Und auf diesem Foto hängt es. Fertig. An einer Wand.“', 'staunen'),
      ME('„Deshalb bist du vorhin so schnell weggegangen.“'),
      CR('„Der Fernseher war völlig in Ordnung.“', 'zu'),
      ZO('„Und hängen wir’s jetzt auf?“', 'soft'),
      CR('„Wenn es auf dem Foto hängt, muss es heute Abend auch hängen. Sonst wäre Kammer 04 nicht genau so.“', 'trocken'),
      CR('„Das ist natürlich eine Ausrede. Aber eine ordentliche.“', 'ruhig'),
      PR('„Ich lasse sie gelten.“', 'PASST.'),
      ME('„Dann hängen wir einfach alle um?“'),
      CR('„Nicht ganz einfach. Vorn muss weiter KAMMER 04 stehen, und jedes Brett hat zwei Seiten. Aber manche Buchstaben gibt es mehrmals.“'),
      CR('„Ein A kann mit einem anderen A tauschen. Vorn merkt das niemand. Hinten steht dann etwas anderes.“', 'ruhig'),
      PR('„Ein Text, der auf beiden Seiten stimmt. Das sehe ich nicht oft.“', 'SELTEN'),
      CR('„Fang mit einem kleinen an. Mir haben damals auch die Hände gezittert.“', 'ruhig'),
    );
    c.setFlag('k4.buehne');
    void aufPosten(c, 'buehne', ['crow', 'zottl', 'pruefer']);
    await c.followPlayer(rm ? 200 : 700);
  });
  await bretter(c);
}

export async function bretter(c: ScriptCtx): Promise<void> {
  if (await openZwei(c)) await wandSteht(c);
}

export async function wandSteht(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    void c.panTo({ x: 138, y: 34, z: 50 }, rm ? 200 : 1500);
    await Promise.all([c.walkTo(104, 74), c.move('crow', 134, 66, 'ne'), c.move('zottl', 86, 86, 'ne'), c.move('pruefer', 164, 92, 'nw')]);
    c.face('N');
    await c.say(
      N('Das letzte Brett macht klack. Du gehst ein paar Schritte zurück.'),
      N('Vorn steht: KAMMER 04, STRAHLUMLEITUNG. Und hier hinten steht: NOCH EINE RUNDE MIT DIR ?'),
      ZO('„Oh. Das ist ja schön.“', 'soft'),
      N('N3-CR0W steht davor und liest es. Obwohl er es selbst geschrieben hat, liest er es zweimal.'),
    );
    c.actor('crow')?.face('sw');
    await c.say(
      CR('„Als sie Flügel C zugemacht haben, stand an der Tür: ‚Vorübergehend geschlossen.‘ Da dachte ich, ich male es schon einmal. Für den Tag, an dem wieder jemand mitspielt.“', 'ernst'),
      CR('„Dann hat vorübergehend ziemlich lange gedauert. Und irgendwann wusste ich nicht mehr, an wen ich es schicken soll.“', 'zu'),
      ME('„Und jetzt?“'),
      CR('„Jetzt weiß ich es immer noch nicht. Aber ich finde, das macht nichts. Dann gilt es eben für den Nächsten, der fragt.“', 'ruhig'),
      N('Es ist einen Augenblick lang still. Dann hebt Z0TTL-77 vorsichtig eine Hand.'),
      ZO('„Also, ich hätte heute nach der Prüfung noch nichts vor.“', 'grin'),
      CR('„…“', 'staunen'),
      CR('„Kannst du verlieren?“', 'trocken'),
      ZO('„Und wie! Ich hab da richtig Übung!“', 'grin'),
      CR('„Dann bringe ich etwas mit.“', 'freude'),
      PR('„Von vorn wird das nie jemand sehen.“', 'HINTEN'),
      CR('„Ein Satz muss nicht gelesen werden, damit er stimmt.“', 'ruhig'),
      PR('„Das schreibe ich mir auf. Für mich, nicht für das Protokoll.“', 'BLEIBT'),
    );
    c.sfx('sticker');
    await c.act('pruefer', 'kleben');
    await c.say(N('Er klebt einen grünen Aufkleber unten an die Latte. Ganz klein in die Ecke, damit er den Satz nicht stört.'));
    c.setFlag('k4.wand');
    if (!gebaut(c.state)) {
      await c.say(ZO('„Und jetzt fehlt nur noch die Trittleiter! Die ist bestimmt noch drüben im alten Sektor, bei R-3MI!“', 'grin'));
      await aufPosten(c, 'buehne', ['crow', 'zottl', 'pruefer']);
    }
    await c.followPlayer(rm ? 200 : 700);
  });
  if (gebaut(c.state)) await alle(c);
}

// ---------------------------------------------------------------- 4 · everybody, and a box with ribbons

export async function alle(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.state.setFlag('k4.leiter');
    const da = (id: 'r3mi' | 'vtgm' | 'gun' | 'h1' | 'hatzz' | 'zottl' | 'crow' | 'pruefer', x: number, y: number) =>
      c.actor(id) ?? c.addActor({ id, kind: id, x, y, facing: 'se', radius: id === 'h1' || id === 'hatzz' ? 5 : 6, guest: true });
    da('r3mi', 8, 111);
    da('zottl', 62, 106);
    da('crow', 90, 184);
    da('pruefer', 236, 130);
    c.refresh();
    void c.panTo({ x: 160, y: 84, z: 24 }, rm ? 200 : 1500);
    await Promise.all([c.walkTo(136, 100), c.move('r3mi', 170, 86, 'sw'), c.move('crow', 158, 58, 'sw'), c.move('zottl', 92, 96, 'se'), c.move('pruefer', 234, 132, 'nw')]);
    c.faceActor('r3mi');
    await c.say(
      RM('„Sie STEHT! Und ich steh AUCH noch! Ich hab unterwegs nur drei Sachen umgeworfen, und zwei davon haben es nicht GEMERKT!“', 'happy'),
      PR('„Ein Schild, vier Griffe, eine Wand, eine Trittleiter. Dann fehlen nur noch die Leute.“', 'FAST.'),
    );
    c.sfx('door', { volume: 0.6 });
    da('gun', 8, 111);
    da('h1', 28, 10);
    da('hatzz', 28, 10);
    da('vtgm', 28, 10);
    void c.panTo({ x: 128, y: 96, z: 20 }, rm ? 200 : 1300);
    await Promise.all([c.move('gun', 104, 122, 'se'), fly(c, 'h1', 118, 64, { face: 'se' }), fly(c, 'hatzz', 88, 70, { face: 'se' }), c.move('vtgm', 138, 66, 'se')]);
    c.faceActor('gun');
    for (const id of ['r3mi', 'zottl', 'crow', 'vtgm'] as const) c.look(id, { x: 104, y: 122 });
    await c.say(
      N('GUN1-BANDE kommt herein und schiebt einen Karton vor sich her. Einen ziemlich großen Karton. Der Deckel hebt sich ein bisschen, so voll ist er.'),
      L('„JETZT IST ES SO WEIT!“'),
      R('„Wir möchten etwas gestehen.“'),
      L('„In dem Haufen war GAR NICHT NICHTS!“'),
      N('Alle versuchen, überrascht auszusehen. R-3MI gelingt es am besten, weil er es wirklich ist.'),
      R('„Es sind Geschenke. Für euch alle. Wir hatten sie nicht vor dem Herrn Prüfer versteckt, sondern vor euch.“'),
      L('„Weil heute WIEDERERÖFFNUNG ist! Und da gehört ein GESCHENK hin!“'),
      R('„Und weil wir nicht sicher waren, ob sie euch gefallen. Das war eigentlich der Hauptgrund.“'),
      ME('„Dann packt mal aus!“'),
    );

    // One after the other.
    c.sfx('paper');
    await c.say(
      N('R-3MI bekommt als Erster etwas: eine große rote Taschenlampe. Um den Griff ist eine weiße Schleife gebunden, etwas schief und mit sehr viel Liebe.'),
      L('„Mit SCHLEIFE! Die hab ich selber gemacht! Mit dem SCHNABEL!“'),
      R('„Ohne Schleife ist es kein Geschenk. Ohne Schleife ist es nur eine Taschenlampe.“'),
      RM('„Die ist WUNDERSCHÖN! Die Schleife mach ich NIE wieder ab! Nie, nie, NIE!“', 'happy'),
      N('Für V-TGM gibt es ein kleines dickes Wörterbuch. Deutsch und Englisch, mit Daumenregister.'),
      VT('“I do not need this.”', 'Das brauche ich nicht.', 'deadpan'),
      N('V-TGM hält es mit beiden Händen fest und lässt es den ganzen Abend nicht mehr los.'),
      N('Z0TTL-77 bekommt eine neue Kappe für den Stift.'),
      ZO('„Eine KAPPE! In Rot! Die verlier ich nie! … Wo ist sie?“', 'grin'),
      R('„In deiner Hand.“'),
      ZO('„Super! Da ist sie ja schon wieder!“', 'grin'),
    );
    await c.say(
      N('Für H1 ist eine kleine Wasserwaage im Karton.'),
      H1('„Eine Wasserwaage! … Moment. Heißt das, ich hänge schief?“', 'erstaunt'),
      R('„Um genau drei Grad. Wir haben nachgemessen. Uns gefällt das so. Die Wasserwaage ist nur für den Fall, dass du es selbst einmal sehen möchtest.“'),
      N('H1 schwebt danach etwas gerader. Nach einer Minute sind es wieder drei Grad.'),
      N('Und HATZZ bekommt eine Fahrradklingel.'),
    );
    c.sfx('klingel');
    // One turn for joy, then back to floating: a pose that is only set would stay for the rest of the scene.
    void c.act('hatzz', 'freude');
    await c.wait(rm ? 200 : 700);
    c.sfx('klingel', { rate: 1.15 });
    await c.say(
      HZ('„SIE KLINGELT! HÖRT IHR DAS? SIE KLINGELT!“', 'froh'),
      N('Es wird sehr still in der Runde. Außer an einer Stelle.'),
      H1('„Wer hat HATZZ eine KLINGEL gegeben?“', 'erstaunt'),
      R('„Das war Links.“'),
      L('„Das war eine SUPER IDEE von mir!“'),
      PR('„Ein sehr gutes Modell. Ich fahre dasselbe. Man hört es bis in den dritten Stock.“', 'FREUDE'),
    );
    await c.say(
      N('Für N3-CR0W liegt ein Sitzkissen darin. Es ist grün und ein bisschen dicker als nötig.'),
      CR('„Das ist sehr freundlich. Ich habe allerdings schon ein Kissen.“', 'trocken'),
      R('„Das wissen wir. Es ist das zweite.“'),
      L('„Für den, der zum SPIELEN kommt!“'),
      N('N3-CR0W sagt nichts. Er streicht den Bezug glatt, obwohl er schon glatt ist.'),
      CR('„Ich habe noch nie jemanden eingeladen. Ich war immer der, der eingeladen wird.“', 'zu'),
      CR('„Danke. Es ist … Ja. Danke.“', 'freude'),
      N('Dir geben sie einen Bilderrahmen. Aus Holz, mit Glas davor. Es ist kein Bild darin.'),
      R('„Wir wussten nicht, was hineingehört.“'),
      L('„Aber da kommt noch was REIN! Das weiß ich GENAU!“'),
      ME('„Der ist toll. Ich weiß schon, wo ich den hinhänge.“'),
      R('„Und Sie, Herr Prüfer … Wir wussten leider nicht, dass Sie kommen.“'),
      PR('„Das macht nichts. Das wäre auch gar nicht nötig gewesen.“', 'SCHADE'),
      N('Er merkt, dass alle auf seine Anzeige schauen, und hält sich schnell den Notizblock davor.'),
    );
    c.sfx('sticker');
    await c.say(
      PR('„Ein Haufen, auf dem ‚Nichts‘ steht, und darin ist etwas für alle. Das habe ich so noch nie notiert.“', 'BEMERK'),
      N('Der leere Karton bekommt einen grünen Aufkleber. Er wirkt sehr zufrieden damit.'),
    );

    // Everybody has a place on the photo.
    c.actor('h1')?.callout('?');
    void c.panTo({ x: 160, y: 70, z: 30 }, rm ? 200 : 1200);
    await c.move('r3mi', 178, 84, 'nw');
    await c.say(RM('„Ich probier sie gleich mal AUS!“', 'happy'));
    // Up the ladder, as the next sentence says, with the torch held out towards the sheet.
    await c.hop('r3mi', AUF_LEITER.x, AUF_LEITER.y, AUF_LEITER.z ?? 0, 'ne');
    void c.act('r3mi', 'lampe', true);
    await c.say(
      N('R-3MI steigt auf die Trittleiter und leuchtet mit der neuen Lampe durch das Loch im Tuch. Von vorn ist dieses Loch das Startfeld.'),
      H1('„R-3MI. Bleib bitte genau so stehen.“', 'skeptisch'),
      N('H1 schwebt mit dem alten Foto neben ihn und vergleicht. Sehr langsam und sehr gründlich.'),
      H1('„Eine rote Taschenlampe. Mit einer weißen Schleife. Etwas schief.“', 'erstaunt'),
      L('„Die hab ich GERADE EBEN erst verschenkt!“'),
      R('„Er meint: Das ist unmöglich.“'),
      L('„Nein! Das MEINE ich doch! Das ist UNMÖGLICH!“'),
      HZ('„Vielleicht hat das Foto bei uns ABGEGUCKT!“', 'froh'),
      PR('„Fotos gucken nicht ab.“', 'NEIN.'),
      PR('„Bisher nicht.“', 'WARUM?'),
    );
    await c.say(
      ME('„Dann machen wir es doch einfach fertig. Jeder dahin, wo er auf dem Foto ist.“'),
      PR('„R-3MI ist der Strahl.“', 'STRAHL'),
      RM('„Ich bin der STRAHL! Ich wollte schon immer mal was mit LICHT machen!“', 'happy'),
      PR('„V-TGM steht am Mikrofon und spricht den Satz.“', 'BITTE'),
      VT('“I do not do announcements.”', 'Ich mache keine Durchsagen.', 'deadpan'),
      PR('„Es ist nur einer. Er steht vorn auf dem Foto: ‚Bitte sehen Sie nicht direkt in den Teststrahl. Er sieht zurück.‘“', 'SATZ'),
      ME('„Den kenn ich! Der stand damals wirklich da! Den hab ich bestimmt hundertmal gelesen.“'),
      N('V-TGM ist plötzlich noch stiller als sonst.'),
      VT('“Where did you get that sentence?”', 'Woher haben Sie diesen Satz?', 'neutral'),
      PR('„Vom Foto. Er stand immer schon darauf.“', 'IMMER'),
      VT('“I wrote it this morning.”', 'Ich habe ihn heute Morgen geschrieben.', 'neutral'),
      RM('„DU schreibst DEUTSCH?!“', 'happy'),
      VT('“No.”', 'Nein.', 'deadpan'),
      N('V-TGM zieht ein dünnes Schulheft hervor. DEUTSCH, steht darauf. Und darunter: SEHR GEHEIM.'),
      VT('“Nobody has seen this. And there is a mistake in it. I was going to fix it.”', 'Das hat noch niemand gesehen. Und es ist ein Fehler darin. Den wollte ich noch verbessern.', 'soft'),
      ME('„Was für ein Fehler denn?“'),
      VT('“It should say: it comes back. Like light in a mirror. I wrote: it looks back.”', 'Da sollte stehen: Er kommt zurück. Wie Licht in einem Spiegel. Ich habe geschrieben: Er sieht zurück.', 'soft'),
    );
    await c.say(
      HZ('„Aber das ist doch das BESTE an dem ganzen SATZ!“', 'froh'),
      ME('„Mir ist da damals ein richtiger Schauer über den Rücken gelaufen. Bitte lass das so.“'),
      VT('“You liked the mistake?”', 'Der Fehler hat dir gefallen?', 'neutral'),
      ME('„Es war mein Lieblingssatz.“'),
      N('V-TGM klappt das Heft auf, nimmt den Stift und schreibt etwas an den Rand. “Do not fix.”'),
      H1('„Ich fasse einmal zusammen. Der Tropfen, der Nagel, die Schleife und jetzt der Satz. Vier Dinge, die es seit heute gibt. Und auf einem Foto, das viel älter ist, sind sie alle schon drauf.“', 'skeptisch'),
      RM('„Und ICH! Ich bin AUCH drauf! Und ich war noch nie auf der OBERSTEN Stufe! Bis EBEN!“', 'nervous'),
      PR('„Fünf Dinge.“', 'STIMMT'),
    );
    // Everybody goes back to work: R-3MI puts the torch down and comes off the ladder, on its far side.
    void c.act('r3mi', 'idle');
    await c.hop('r3mi', 214, 86, 0, 'sw');
    await c.say(
      N('Niemand weiß so recht, was man dazu sagen soll. Also macht jeder erst einmal seine Arbeit. Das hilft meistens.'),
      PR('„Dann noch die Kurbeln, bitte. Und die Lampe. Und zwei Besucher für die andere Seite.“', 'GENAU.'),
      CR('„Kurbeln kann ich.“', 'ruhig'),
      BEIDE('„LAMPE!“'),
      HZ('„BESUCHER! BESUCHER! H1, wir sind schon wieder BESUCHER!“', 'froh'),
      PR('„Dann bitte alle auf ihre Plätze. Genau so, wie Sie auf dem alten Foto stehen.“', 'PLATZ!'),
    );
    // One step towards the ladder, on a floor that was painted twice last night, and he is past it.
    c.sfx('feet', { volume: 0.5 });
    const rutscht = (async () => {
      const a = c.actor('r3mi');
      if (!a) return;
      const tempo = a.speed;
      a.speed = 110;
      await c.move('r3mi', 170, 86, 'sw');
      a.speed = tempo;
      void c.act('r3mi', 'wave');
    })();
    await c.say(
      N('R-3MI macht einen Schritt in Richtung Leiter. Er kommt drei Meter weiter links wieder zum Stehen, mit rudernden Armen.'),
      RM('„Der BODEN! Der ist ja noch NASS! Den hab ich heute Nacht AUCH gestrichen!“', 'nervous'),
      VT('“Twice.”', 'Zweimal.', 'deadpan'),
      ME('„Moment. Man rutscht in eine Richtung, bis einen etwas aufhält? Das kenne ich. Das war Kammer 03, der Würfel ohne Bremsen.“'),
      VT('“The cube had walls. We have each other. That is worse.”', 'Der Würfel hatte Wände. Wir haben nur einander. Das ist schlimmer.', 'deadpan'),
      PR('„Ich notiere: Bremsweg unbestimmt. Würden Sie das bitte ordnen? Nur Sie stehen im Trockenen.“', 'BREMSE'),
      RM('„Ich bleib so lange genau HIER! Ich BEWEG mich nicht, bis jemand sagt, wohin!“', 'nervous'),
    );
    await rutscht;
    // To their posts; H1 and HATZZ go round to the front.
    void hinaus(c, 'h1', 28, 8);
    void hinaus(c, 'hatzz', 28, 8);
    c.state.preview('k4.alle');
    await aufPosten(c, 'buehne', ['r3mi', 'vtgm', 'gun', 'zottl', 'crow', 'pruefer']);
    c.app.audio.music('premiere');
    c.setFlag('k4.alle');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 5 · an eye made of a banana

export async function bremsweg(c: ScriptCtx): Promise<void> {
  if (await openBremsweg(c)) await geprobtJetzt(c);
}

/** The dress rehearsal: everything that can go wrong does, and V-TGM writes it all down. */
export async function geprobtJetzt(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    // The picture keeps step with the telling: the lamp behind the sheet is still off (it goes on a few lines
    // further down), and the red way to the receiver only shows at the third attempt.
    const licht = (an: boolean, strahl = false): void => {
      c.scene.overrideLight = an ? null : 'an';
      c.scene.setPropBase('lampe', BUK.lampe(an));
      c.scene.setPropBase('tuch', BUK.tuch(an ? strahl : null));
    };
    licht(false);
    void c.panTo({ x: 158, y: 78, z: 34 }, rm ? 200 : 1400);
    await c.walkTo(120, 146);
    c.face('N');
    c.scene.zeigt('SCHÖN.');
    await c.say(
      N('Jetzt stehen alle da, wo sie auf dem alten Foto stehen: R-3MI an der Leiter, V-TGM am Mikrofon, N3-CR0W an den Kurbeln und GUN1-BANDE an der Lampe.'),
      VT('“Inertia test accepted.”', 'Trägheitsprüfung akzeptiert.', 'amused'),
      ME('„Das stand damals auch da! ‚Trägheitsprüfung akzeptiert. Der Würfel hatte keine Bremsen, aber immerhin eine Richtung.‘“'),
      RM('„Ich hatte AUCH eine Richtung! Sogar MEHRERE! Und alle auf EINMAL!“', 'happy'),
      PR('„Jeder steht auf seinem Platz, und keiner ist allein dorthin gekommen. Das schreibe ich mir auf.“', 'NOTIZ.'),
    );
    c.sfx('switch');
    licht(true);
    await c.say(
      N('Hinter dem Tuch geht die Lampe an. Vorn leuchtet das Raster: dreißig Felder, zwei Wände, vier Spiegel, ein schwarzer Kasten.'),
      VOX('HATZZ · VON VORN', '„Das sieht ja aus wie FRÜHER! Nur in ECHT!“'),
      VOX('H1 · VON VORN', '„Es sieht aus wie die Seite, HATZZ. Ich staune nur, wie viel Sperrholz man dafür braucht.“'),
      PR('„Dann bitte einmal alles hintereinander. Eine Generalprobe.“', 'PROBE!'),
    );
    // Up the ladder: only from there the torch reaches the hole in the sheet.
    await aufPosten(c, 'buehne', ['r3mi']);
    c.actor('r3mi')?.face('ne');
    await c.say(RM('„ACHTUNG! STRAHL!“', 'happy'));
    void c.act('r3mi', 'lampe', true);
    c.sfx('spark', { volume: 0.7 });
    await c.wait(rm ? 100 : 600);
    c.sfx('thud');
    await c.say(
      N('R-3MI knipst die Lampe an und trifft das Loch im Startfeld nicht. Der Strahl geht genau gegen die Wand daneben.'),
      RM('„Die WAND war im Weg! Die war da vorhin noch nicht SO!“', 'nervous'),
      CR('„Der Strahl hat eine Wand gefunden.“', 'trocken'),
      RM('„Und jetzt lacht ihr ALLE! Ich mach gar nicht mehr MIT!“', 'nervous'),
      VT('“The beam has found a wall. Now it is offended.”', 'Der Strahl hat eine Wand gefunden. Jetzt ist er beleidigt.', 'amused'),
      N('V-TGM schreibt das auf eine Karteikarte. Für den Fall, dass es noch einmal vorkommt.'),
      ME('„Moment. ‚Der Teststrahl hat eine Wand gefunden und ist nun beleidigt.‘ Das stand damals genau so auf der Seite!“'),
      VT('“I know. Please stop saying them before I do.”', 'Ich weiß. Bitte sag sie nicht immer, bevor ich sie gesagt habe.', 'deadpan'),
    );
    c.sfx('ratchet');
    await c.say(
      N('Zweiter Versuch. N3-CR0W dreht an allen vier Kurbeln gleichzeitig. Vorn läuft der Strahl von Spiegel zu Spiegel, einmal im Viereck, und ist wieder da, wo er angefangen hat.'),
      CR('„Es geht im Kreis.“', 'staunen'),
      CR('„Ich frage mich, ob es das weiß.“', 'ernst'),
      N('Niemand sagt etwas. Man kann richtig zusehen, wie alle darüber nachdenken.'),
      VT('“Beam loop detected. The system has become philosophical.”', 'Strahlschleife erkannt. Das System ist philosophisch geworden.', 'deadpan'),
      ME('„Kurzzeitig! Da stand: ‚Das System ist kurzzeitig philosophisch geworden.‘“'),
      VT('“Briefly. Yes. That is better.”', 'Kurzzeitig. Ja. Das ist besser.', 'amused'),
    );
    c.sfx('bell');
    licht(true, true);
    await c.say(
      N('Beim dritten Mal trifft R-3MI das Startfeld. Ganz genau und ganz in der Mitte.'),
      N('Das Licht läuft von Spiegel zu Spiegel, um vier Ecken, und landet im schwarzen Kasten. Vorn wird ein Feld nach dem anderen rot.'),
      L('„BRAVO! BRAVO! NOCH MAL! BRAVO!“'),
      R('„Bravo. Rot ist der Strahl übrigens nur, weil vor der Lampe ein Bonbonpapier klebt. Das Bonbon dazu war meins.“'),
      VT('“Terminal receiver hit. The black core reacts. The facility suddenly sounds very impressed.”', 'Terminal-Empfänger getroffen. Der schwarze Kern reagiert. Die Anlage klingt plötzlich sehr beeindruckt.', 'amused'),
      ME('„Und wie reagiert er eigentlich? Das stand damals immer nur da.“'),
      VT('“It says so. That has always been enough.”', 'Es steht da. Das hat immer gereicht.', 'deadpan'),
      VOX('HATZZ · VON VORN', '„Im STARTFELD ist ein AUGE! Der Strahl GUCKT mich an!“'),
      RM('„Das bin doch ICH! Ich muss ja SEHEN, ob ich treffe!“', 'nervous'),
      VT('“Then the sentence was never a mistake. It looks back.”', 'Dann war der Satz nie ein Fehler. Er sieht wirklich zurück.', 'amused'),
      ZO('„Sollen wir vorn nicht noch hinschreiben, wie das alles funktioniert? Ich hab da was vorbereitet! ‚Stabilitätsprotokoll: Anfang, Korrektur, Echo, Bündelung …‘“', 'grin'),
      RM('„Das versteht doch KEINER!“', 'nervous'),
      ZO('„Das ist Absicht! Wenn’s kompliziert klingt, traut sich keiner nachzufragen!“', 'grin'),
      ME('„Ich hab mich damals wirklich nicht getraut.“'),
      N('V-TGM hat inzwischen fünf Karten. V-TGM legt sie sehr ordentlich neben das Mikrofon.'),
      R('„Heißt das, wir haben gerade geschrieben, was du früher schon gelesen hast?“'),
      N('Links macht den Schnabel auf. Links macht den Schnabel wieder zu.'),
      H1Vorn('„Das wären dann zehn Dinge!“'),
    );
    // The rehearsal is over: the torch comes down, R-3MI stays where he is.
    void c.act('r3mi', 'idle');
    c.actor('r3mi')?.face('sw');

    // Who took the photo?
    void c.panTo({ x: 172, y: 112, z: 22 }, rm ? 200 : 1300);
    await Promise.all([c.move('pruefer', 196, 126, 'sw'), c.walkTo(160, 130)]);
    c.faceActor('pruefer');
    await c.say(
      PR('„Alles ist da, wo es hingehört. Jetzt fehlt nur noch eins, und das frage ich mich schon sehr lange.“', 'WER?'),
      PR('„Bei meinen anderen Fotos habe ich selbst abgedrückt. Bei diesem nicht. Ich sitze oben auf dem Turm. Von da kommt man in zwölf Sekunden nicht herunter.“', 'WARUM?'),
      ME('„Dann hat es jemand anders gemacht?“'),
      PR('„Ja. Und man sieht sogar ein Stück davon. Hier unten in der Ecke.“', 'MOMENT'),
      N('Du hältst dir das Foto ganz nah vor die Augen. Unten rechts ist etwas Verschwommenes. Jemand hatte beim Abdrücken den Ärmel vor der Linse.'),
      RM('„Ein ÄRMEL! Ein GELBER Ärmel!“', 'happy'),
      PR('„Mehr weiß ich nicht. Aber wir können ausrechnen, wo dieser Jemand gestanden hat. Sie wissen ja jetzt, wie das geht.“', 'WO?'),
      ME('„Zwei Dinge, die sich verdecken, und zwei Linien.“'),
      PR('„Hier hilft uns der Spiegel. Neben dem Notenständer sieht man darin etwas Grünes: den Mantel, der dort drüben am Ständer hängt.“', 'GENAU.'),
      PR('„Man sieht ihn also um die Ecke. Den Rest erklärt der Bühnenplan. Er hängt an meinem Turm.“', 'PASST.'),
    );
    c.setFlag('k4.probe');
    await aufPosten(c, 'buehne', ['pruefer', 'r3mi']);
    await c.followPlayer(rm ? 200 : 700);
  });
}
const H1Vorn = (text: string) => VOX('H1 · VON VORN', text);

// ---------------------------------------------------------------- 6 · the chalk cross

export async function kreuzWo(c: ScriptCtx): Promise<void> {
  if (await openKreuz(c)) await werWar(c);
}

export async function werWar(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    void c.panTo({ x: BU.ort.x, y: 140, z: 16 }, rm ? 200 : 1300);
    await Promise.all([c.walkTo(146, 158), c.move('pruefer', 186, 154, 'sw'), c.move('gun', 128, 138, 'se')]);
    c.scene.player.faceTowards(BU.ort.x, BU.ort.y);
    c.sfx('hiss', { volume: 0.3, rate: 1.4 });
    await c.say(
      N('Du malst mit Kreide ein Kreuz auf den Boden.'),
      PR('„Hier also. Seit Jahren frage ich mich, wer da gestanden hat. Jetzt weiß ich wenigstens, wo.“', 'STIMMT'),
      RM('„Jemand mit einem gelben ÄRMEL! Wer von uns hat denn einen gelben ÄRMEL?“', 'happy'),
      N('Alle schauen an sich herunter. Dann schauen alle, einer nach dem anderen, dich an.'),
      VOX('HATZZ · DURCH DAS LOCH', '„DU hast einen gelben Ärmel!“'),
      ME('„Ich? Aber ich war damals ganz bestimmt nicht hier hinten. Ich stand davor. Oder saß. Jedenfalls davor.“'),
      R('„Es gibt bestimmt viele Leute mit gelben Ärmeln.“'),
      VOX('H1 · DURCH DAS LOCH', '„Ich zähle hier genau zwei. Einen links, einen rechts. Beide an derselben Person.“'),
      N('Du siehst deinen Ärmel an. Er ist sehr gelb. Das ist dir noch nie so aufgefallen.'),
      PR('„Wer damals abgedrückt hat, kann ich nicht sagen. Wer es heute tut, schon.“', 'BITTE'),
      N('Er hält dir einen Auslöser hin. Daran hängt ein sehr langes Kabel, das sich teilt: Eins geht zu der Kamera hier hinten, eins durch die Klappe nach vorn.'),
      PR('„Vorn und hinten im selben Augenblick. So wie immer.“', 'IMMER'),
    );
    // And one more habit of his.
    void c.panTo({ x: 150, y: 60, z: 24 }, rm ? 200 : 1300);
    await c.move('pruefer', 158, 26, 'ne');
    c.sfx('foto', { volume: 0.4 });
    c.state.preview('k4.kreuz');
    c.refresh();
    await c.say(
      N('Dann geht er zur Wand und hängt etwas an die untere Latte. Ein Foto, nicht größer als eine Briefmarke.'),
      ME('„Was ist das?“'),
      PR('„Das Foto davor. Das hänge ich immer dahin, wo ich das nächste mache. Dann weiß ich, wo ich vorher war.“', 'IMMER'),
      VOX('HATZZ · DURCH DAS LOCH', '„Auf dem alten Foto hängt da AUCH eins! An derselben STELLE!“'),
      ME('„Und was ist darauf?“'),
      PR('„Dafür ist es zu klein. Mit bloßem Auge sieht man nur, dass etwas darauf ist. In der Dunkelkammer steht aber ein Vergrößerer.“', 'SPÄTER'),
    );
    // Up the tower, as the next sentence says: that is where the old photo has him.
    void c.panTo({ x: 200, y: 100, z: 30 }, rm ? 200 : 1100);
    await c.move('pruefer', 216, 121, 'ne');
    await c.hop('pruefer', AUF_TURM.x, AUF_TURM.y, AUF_TURM.z ?? 0, 'sw');
    void c.act('pruefer', 'spiegel');
    await c.say(N('Er klettert auf den Turm, setzt sich, wackelt kurz und hebt den Spiegel. Von vorn sieht man jetzt nur noch seinen Kopf. Oben links. Rund und weiß.'));
    c.setFlag('k4.kreuz');
    await aufPosten(c, 'buehne', ['pruefer', 'gun']);
    await c.say(PR('„Wenn Sie so weit sind: Das Kreuz gehört Ihnen.“', 'LICHT!'));
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 7 · light, sentence, eye, and nothing falls over

export async function premiere(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  if (c.state.flag('k4.foto')) return;
  await staged(c, async () => {
    void c.panTo({ x: 160, y: 96, z: 26 }, rm ? 200 : 1300);
    await c.walkTo(BU.ort.x, BU.ort.y);
    c.face('N');
    await c.say(
      N('Du stellst dich auf das Kreuz. Den Auslöser hältst du in der Hand.'),
      ZO('„Psst! Alle! Es geht los!“', 'soft'),
      N('Und das Erstaunliche ist: Es wird wirklich leise. Sogar vorn.'),
    );
    if (hutAuf(c.state)) await c.say(N('Vorn nehmen H1 und HATZZ die Zylinder ab. Im Theater macht man das so, sonst sieht die Reihe dahinter nichts. Es gibt keine Reihe dahinter.'));
    // The piece ends with the picture: what follows the flash is spoken into the quiet.
    const gesehen = await c.hold(c.app.film('Premiere', PREMIERE, undefined, { music: 'none' }));
    c.state.preview('k4.foto');
    c.scene.keepActor('r3mi');
    for (const id of ['vtgm', 'gun', 'zottl', 'crow', 'pruefer'] as const) c.scene.keepActor(id);
    c.refresh();
    if (!gesehen) {
      // Whoever skipped the film has not seen the picture being taken.
      c.sfx('foto');
      if (!rm && c.settings.flicker) c.scene.cameras.main.flash(420, 244, 241, 234);
      await c.say(N('Klick. Es blitzt, vorn und hinten im selben Augenblick.'));
    }
    await c.say(
      N('Dann ist es still. Und dann merken alle gleichzeitig, dass nichts umgefallen ist.'),
      RM('„Ich steh noch! Ich steh auf der OBERSTEN Stufe, und ich STEH NOCH!“', 'happy'),
      VOX('H1 · VON VORN', '„Ich wusste genau, wie es gemacht ist. Ich habe das Bonbonpapier vorhin noch selbst vor die Lampe geklebt. Und ich habe es trotzdem geglaubt.“'),
      VOX('HATZZ · VON VORN', '„Ich hab GEWEINT! Bei einem BONBONPAPIER!“'),
      N('V-TGM steht immer noch am Mikrofon.'),
      RM('„V-TGM? Du hast DEUTSCH gesprochen. Laut. Vor LEUTEN!“', 'soft'),
      VT('“That was the microphone.”', 'Das war das Mikrofon.', 'soft'),
      L('„Das war das SCHÖNSTE Mikrofon, das ich je gehört hab!“'),
      N('N3-CR0W lässt die vier Kurbeln los, eine nach der anderen. Die vierte streichelt er kurz.'),
      CR('„Ich habe heute zum ersten Mal bei etwas mitgemacht, das man nicht speichern kann.“', 'staunen'),
      ZO('„Und? Schlimm?“', 'soft'),
      CR('„Nein. Man muss nur besser hinschauen.“', 'freude'),
    );
    // Down from the tower first: nobody walks through the air.
    if (c.actor('pruefer')?.z) await c.hop('pruefer', 216, 121, 0, 'sw');
    await c.move('pruefer', 196, 152, 'sw');
    c.faceActor('pruefer');
    await c.say(
      PR('„Darf ich?“', 'BITTE'),
      N('SDBH-R nimmt den Film aus der Kamera, als wäre er aus Glas.'),
      PR('„Ob es geworden ist, sieht man erst, wenn man es entwickelt. Dafür braucht man Geduld und rotes Licht.“', 'MOMENT'),
      RM('„ROTES LICHT! Ich komm MIT!“', 'happy'),
      VOX('HATZZ · DURCH DAS LOCH', '„WIR AUCH!“'),
      VT('“We will turn around the foyer.”', 'Wir drehen inzwischen das Foyer um.', 'neutral'),
      ME('„Ihr macht was?“'),
      N('V-TGM, GUN1-BANDE, Z0TTL-77 und N3-CR0W sehen sich an. Sie haben offenbar etwas besprochen.'),
      ZO('„Wirst schon sehen!“', 'grin'),
    );
    // And down from the ladder, before everybody leaves.
    if (c.actor('r3mi')?.z) await c.hop('r3mi', 172, 90, 0, 'sw');
    await Promise.all((['r3mi', 'pruefer', 'gun', 'zottl', 'vtgm', 'crow'] as const).map((id) => hinaus(c, id, 5, 111)));
    c.setFlag('k4.foto');
    await c.followPlayer(rm ? 200 : 700);
  });
}
