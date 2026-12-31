/**
 * KAPITEL 4, the first half: the foyer at noon, the panic, the inspector who comes from behind,
 * and the two things he finds first – Z0TTL-77's signs that went wrong, and a door without a wall.
 */

import { FOK } from '../../art/rooms/k4/foyer';
import { CR, H1, HZ, L, ME, N, PR, R, RM, VOX, VT, ZO } from '../../content/k1/lines';
import { PRUEFER_FRAGEN } from '../../content/k4/talks';
import type { Line } from '../../ui/dialogue';
import { ask } from '../k1/talk';
import { fly, staged, turn } from '../k2/crew';
import type { ScriptCtx } from '../script';
import { openStichprobe, openZollstock, zeigeFoto, zeigePlan } from './panels';
import { LEUTE, type Leute, platz } from './posten';
import { beides } from './story';

/** A flag of its own: the painted door has turned out to be a real one. */
export const ENTTARNT = 'k4.hinten';

const HINTEN = (text: string): Line => VOX('HINTER EINER KULISSE', text);
const STIMME = (text: string): Line => VOX('EINE STIMME VON HINTEN', text);

/** Everybody who is in the room walks (or floats) to where the story wants them next. */
export async function aufPosten(c: ScriptCtx, room: Parameters<typeof platz>[2], wer: readonly (Leute | 'pruefer')[]): Promise<void> {
  await Promise.all(
    wer.map(async (id) => {
      const p = platz(c.state, id, room);
      const a = c.actor(id);
      if (!p || !a) return;
      // A post up on something (the ladder, the tower) is jumped onto, and jumped down from: nobody walks through the air.
      if ((p.z ?? 0) !== a.z) await c.hop(id, p.x, p.y, p.z ?? 0, p.facing);
      else if (a.z) a.face(p.facing);
      else if (id === 'h1' || id === 'hatzz') await fly(c, id, p.x, p.y, { face: p.facing });
      else await c.move(id, p.x, p.y, p.facing);
    }),
  );
}

/**
 * Walks somebody out through a door and takes them off the stage. `nurVersteckt`: for somebody whose post
 * is still in this room until the scene is over. Taken off the stage, the next refresh (a panel being
 * closed, a question answered) would stand them back on their mark; out of sight they stay away, and the
 * end of the scene removes them.
 */
export async function hinaus(c: ScriptCtx, id: Leute | 'pruefer', x: number, y: number, nurVersteckt = false): Promise<void> {
  if (!c.actor(id)) return;
  if (id === 'h1' || id === 'hatzz') await fly(c, id, x, y);
  else await c.move(id, x, y);
  if (nurVersteckt) c.actor(id)?.setVisible(false);
  else c.removeActor(id);
}

// ---------------------------------------------------------------- 1 · the foyer at noon

/** Straight round the end of the flats, where no path of the room leads. */
async function verstecken(c: ScriptCtx, id: Leute, links: boolean): Promise<void> {
  const a = c.actor(id);
  if (!a) return;
  if (c.settings.reducedMotion) return a.setVisible(false);
  const speed = a.speed;
  a.speed = id === 'h1' || id === 'hatzz' ? 130 : 104;
  const x = links ? 30 : 304;
  await c.hold(a.follow([{ x, y: 52 }, { x, y: 24 }, { x: links ? 62 : 268, y: 22 }]));
  a.speed = speed;
  a.setVisible(false);
}

/** N3-CR0W pushes his television in like a pram. */
async function mitFernseher(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  c.addActor({ id: 'crow', kind: 'crow', x: 10, y: 118, facing: 'se', radius: 6, guest: true, speed: 30 });
  c.scene.setPropBase('tv', FOK.tv('SERVUS'));
  const img = c.scene.propImage('tv');
  if (img && !rm) {
    const { x, y } = img;
    const weg = { k: 1 };
    const setze = (): void => void img.setPosition(Math.round(x + 34 * weg.k), Math.round(y - 41 * weg.k));
    setze();
    c.scene.tweens.add({ targets: weg, k: 0, duration: 1900, ease: 'Sine.easeInOut', onUpdate: setze });
  }
  c.sfx('rail', { volume: 0.5 });
  await c.move('crow', 62, 150, 'se');
}

export async function ankunft(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.scene.player.teleport(14, 116);
    c.face('E');
    void c.panTo({ x: 60, y: 104, z: 24 }, rm ? 100 : 500);
    await c.say(
      N('Zwölf Uhr mittags. R-3MI hat dich gebeten, einmal außen um das ganze Haus zu gehen und vorn wieder hereinzukommen. Warum, hat er nicht gesagt. Er hat dabei nur sehr gestrahlt.'),
      N('Unterwegs hat an der Hecke etwas geklingelt. Als du dich umgedreht hast, stand da nur ein Verkehrsschild. Rund, weiß und sehr unauffällig.'),
    );
    c.sfx('door', { volume: 0.6 });
    void c.act('r3mi', 'wave');
    await c.say(RM('„TADAAA!“', 'happy'));
    void c.panTo({ x: 128, y: 84, z: 34 }, rm ? 200 : 1800);
    await c.walkTo(128, 116);
    await c.say(
      N('Die Eingangshalle ist nicht wiederzuerkennen. Ein roter Teppich, ein Kamin, goldene Rahmen, und über allem hängt eine Girlande: HERZLICH WILLKOMMEN.'),
      RM('„Und? UND? Weißt du noch, wie du beim Herkommen durch die Wartungsklappe klettern musstest? Weil hier vorn wegen UMBAU alles zu war?“', 'happy'),
      ME('„Den blauen Fleck hab ich heute noch.“'),
      RM('„Der Umbau ist FERTIG! Wir haben alle zusammen gemalt! Die ganze NACHT!“', 'happy'),
      VT('“Thirteen hours. Two coats.”', 'Dreizehn Stunden. Zweimal gestrichen.', 'deadpan'),
    );
    void c.panTo({ x: 66, y: 70, z: 30 }, rm ? 200 : 1300);
    await c.walkTo(74, 62);
    c.face('NW');
    c.sfx('knock', { volume: 0.7 });
    await c.wait(rm ? 100 : 420);
    await c.say(
      N('Du gehst zur nächsten Säule und klopfst dagegen. Für Marmor klingt sie erstaunlich nach Frühstücksbrett.'),
      ZO('„Sperrholz und drei Schichten Farbe! Sieht man aber nicht, oder? Also, von vorn sieht man das nicht!“', 'grin'),
      ME('„Nein, von vorn wirklich nicht. Und von hinten?“'),
      N('Es wird still. Irgendwo tropft Farbe.'),
      RM('„Von HINTEN? Da hinten geht doch KEINER hin!“', 'nervous'),
      VT('“We have painted the front.”', 'Wir haben die Vorderseite gestrichen.', 'deadpan'),
      L('„Und hinten ist alles ANDERE!“'),
      R('„Er meint: Hinten ist gar nichts.“'),
      L('„Ja! Ganz viel gar nichts!“'),
      ME('„Und für wen habt ihr das alles gemacht?“'),
    );
    void c.panTo({ x: 128, y: 84, z: 30 }, rm ? 200 : 1300);
    await c.walkTo(124, 104);
    c.faceActor('r3mi');
    await c.say(
      RM('„Na, wegen gestern ABEND! Da hat doch jemand geantwortet! SPIELER 3! Da sitzt irgendwo jemand, und vielleicht will der irgendwann mal HERKOMMEN!“', 'happy'),
      RM('„Und dann steht er vor unserer Tür, und da hängt immer noch das Schild: UMBAU! BITTE HINTEN HERUM! Stell dir das mal VOR!“', 'nervous'),
      H1('„Deshalb wollen wir die Anlage wieder aufmachen. Richtig auf, für Besucher. So wie ganz früher.“', 'froh'),
      HZ('„Mit einer TÜR! Zum REINKOMMEN!“', 'froh'),
      ME('„Das ist eine richtig schöne Idee.“'),
      RM('„Ja, nicht? Man braucht dafür nur eine Genehmigung! Also hab ich heute Nacht um drei einen ANTRAG ausgefüllt und losgeschickt! Nur ein einziges Blatt!“', 'happy'),
      ME('„Und wann kommt da jemand?“'),
      VT('“It usually takes eleven years.”', 'Das dauert normalerweise elf Jahre.', 'deadpan'),
      RM('„Genau! Wir haben also noch ganz viel ZEIT!“', 'happy'),
    );

    // N3-CR0W has left his archive, for the first time in eleven years.
    c.sfx('door', { volume: 0.7 });
    void c.panTo({ x: 74, y: 122, z: 26 }, rm ? 200 : 1200);
    const schieben = mitFernseher(c);
    await c.say(
      CR('„Entschuldigt die Verspätung. Er wollte unterwegs überall mal aus dem Fenster schauen.“', 'freude'),
      N('In der Eingangstür steht N3-CR0W und schiebt seinen kleinen Fernseher vor sich her wie einen Kinderwagen.'),
      RM('„N3-CR0W! Du bist DRAUSSEN! Du warst seit elf Jahren nicht mehr DRAUSSEN!“', 'happy'),
      CR('„Ja. Der Himmel ist größer geworden.“', 'staunen'),
      CR('„Ich hatte gesagt, ich passe auf, ob noch etwas kommt. Es ist etwas gekommen. Heute früh um vier Uhr zwölf.“', 'ernst'),
      HZ('„Von SPIELER 3?“', 'erstaunt'),
      CR('„Das dachte ich auch. Es war jedes Mal nur ein einziges Wort. Das erste war ‚Servus‘. Ich spiele euch die anderen noch einmal ab.“'),
    );
    await schieben;
    await Promise.all([c.walkTo(92, 132), fly(c, 'h1', 104, 104, { face: 'sw' }), fly(c, 'hatzz', 78, 100, { face: 'sw' })]);
    c.scene.player.faceTowards(40, 168);
    for (const w of ['KOMME.', 'HEUTE.', 'PRÜFE.', 'ALLES.'] as const) {
      c.sfx('blip', { volume: 0.6, rate: 0.8 });
      c.scene.setPropBase('tv', FOK.tv(w));
      await c.wait(rm ? 500 : 950);
    }
    await c.say(
      H1('„‚Servus. Komme. Heute. Prüfe. Alles.‘ Moment. Wenn man das hintereinander liest, ist das keine Antwort. Das ist eine Ankündigung.“', 'skeptisch'),
      RM('„Eine Ankündigung? Von WEM denn?“', 'nervous'),
    );
    c.sfx('hiss', { volume: 0.4 });
    c.scene.setPropBase('tv', FOK.tv('SDBH-R'));
    await c.say(
      N('Der Fernseher rauscht einmal auf. Dann steht dort noch etwas: SDBH-R.'),
      HZ('„Das ist doch gar kein WORT!“', 'skeptisch'),
      CR('„Nein. Das ist eine Unterschrift.“', 'ernst'),
      VT('“That is the external inspector.”', 'Das ist der Externe Prüfer.', 'neutral'),
      N('R-3MIs Antenne knickt in der Mitte ein.'),
      RM('„Der PRÜFER? Wegen meinem ANTRAG? Aber das dauert doch elf JAHRE!“', 'nervous'),
      VT('“That was not eleven years.”', 'Das waren keine elf Jahre.', 'amused'),
      RM('„Das waren nicht mal elf STUNDEN!“', 'nervous'),
      ME('„Kennt ihr den denn?“'),
      H1('„Nur vom Hörensagen. Er sieht sich alles an und schreibt auf, was nicht stimmt. Er soll schon öfter hier gewesen sein. Gesehen hat ihn nie jemand.“', 'skeptisch'),
      VT('“There was a sticker once. Inside a cupboard.”', 'Da war mal ein Aufkleber. Innen in einem Schrank.', 'deadpan'),
      ME('„Na, das ist doch nicht schlimm. Ihr habt ja nichts zu verstecken.“'),
      N('Niemand sagt etwas. Sogar die gemalte Palme schaut irgendwie zur Seite.'),
      ME('„… Habt ihr etwas zu verstecken?“'),
      N('„NEIN!“, rufen acht Stimmen gleichzeitig. Und dann rennen alle los.'),
    );

    // Everybody runs, and everybody drags something.
    void c.panTo({ x: 160, y: 84, z: 24 }, rm ? 200 : 1100);
    c.actor('zottl')?.callout('!');
    c.actor('r3mi')?.callout('!');
    for (const [id, x, y] of [['r3mi', 286, 62], ['gun', 236, 86], ['zottl', 92, 62], ['vtgm', 150, 78], ['crow', 128, 84]] as const) void c.move(id, x, y);
    void fly(c, 'h1', 194, 70, { speed: 120 });
    void fly(c, 'hatzz', 214, 86, { speed: 130 });
    await c.say(
      RM('„Das hier ist NICHTS! Das ist nur ein sehr schweres NICHTS!“', 'nervous'),
      L('„Unser KARTON!“'),
      R('„Er meint: irgendein Karton. Den haben wir noch nie gesehen.“'),
      HZ('„Und das hier ist KEINE TÜR!“', 'erstaunt'),
      H1('„HATZZ. Jetzt hast du gesagt, was es ist.“', 'skeptisch'),
      ZO('„Ich schließ nur schnell mein Lager ab! Ohne Grund! Einfach, weil heute so ein schöner Tag zum Abschließen ist!“', 'sorry'),
      N('V-TGM hält ein dünnes Schulheft in der Hand. Du blinzelst. V-TGM hält kein Schulheft in der Hand.'),
      VT('“I place things where you are not looking.”', 'Ich lege Dinge dahin, wo du gerade nicht hinschaust.', 'amused'),
      CR('„Ich verstecke nichts. Ich archiviere.“', 'trocken'),
      ME('„Und die Bretter da unter deinem Mantel?“'),
      CR('„… werden gerade umarchiviert.“', 'zu'),
      H1('„Und was machen wir, wenn er einfach nett ist?“'),
      RM('„Das wäre ja noch SCHLIMMER! Dann haben wir auch noch ein schlechtes GEWISSEN!“', 'nervous'),
      RM('„Alle an den TEPPICH! Alle LÄCHELN! Er kommt von VORN! Besuch kommt IMMER von vorn!“', 'nervous'),
    );
    void c.panTo({ x: 104, y: 96, z: 20 }, rm ? 200 : 1000);
    await Promise.all([
      c.walkTo(150, 118),
      ...([['r3mi', 82, 94], ['vtgm', 104, 94], ['gun', 126, 94], ['zottl', 44, 98], ['crow', 58, 146]] as const).map(([id, x, y]) => c.move(id, x, y, id === 'crow' ? 'se' : 'sw')),
      fly(c, 'h1', 150, 88, { face: 'sw' }),
      fly(c, 'hatzz', 170, 92, { face: 'sw' }),
    ]);
    c.face('W');
    await c.say(
      N('Ihr stellt euch auf. Ihr lächelt die Tür an. Ihr lächelt sie ziemlich lange an.'),
      HZ('„Mir tut schon das LÄCHELN weh!“', 'traurig'),
      H1('„Man sieht doch gar nicht, dass du lächelst.“'),
      HZ('„Eben! Deswegen muss ich mir ja EXTRA Mühe geben!“', 'froh'),
    );
    c.sfx('klingel');
    await c.wait(rm ? 300 : 900);
    for (const id of LEUTE) {
      c.actor(id)?.callout('?');
      c.look(id, { x: 167, y: 10 });
    }
    c.face('N');
    await c.say(
      N('Kling-kling. Eine Fahrradklingel.'),
      N('Sie kommt nicht von draußen. Sie kommt von hinter den Kulissen.'),
      RM('„Er ist … HINTEN?“', 'nervous'),
      VT('“Of course he is.”', 'Natürlich ist er das.', 'deadpan'),
      ZO('„Aber da ist doch ALLES!“', 'sorry'),
      L('„VERSTECKEN!“'),
      R('„Bitte!“'),
    );
    c.sfx('feet', { volume: 0.8 });
    void c.panTo({ x: 167, y: 66, z: 26 }, rm ? 200 : 1200);
    const weg = Promise.all([
      ...(['zottl', 'crow', 'r3mi', 'vtgm'] as const).map((id) => verstecken(c, id, true)),
      ...(['gun', 'h1', 'hatzz'] as const).map((id) => verstecken(c, id, false)),
    ]);
    await c.say(
      N('Und dann tun alle das Unlogischste, was man in dieser Lage tun kann. Sie verstecken sich hinter den Kulissen. Genau da, wo er steht.'),
      ME('„Äh … Leute? Da hinten ist er doch.“'),
    );
    await weg;
    await c.walkTo(167, 78);
    c.face('N');
    await c.say(
      HINTEN('„PSSST! Wir sind gar nicht DA!“'),
      N('Dann ist es still. Es ist eine sehr angestrengte Stille.'),
      STIMME('„Grüß Gott.“'),
      N('Niemand antwortet.'),
      STIMME('„Ich sehe sieben Leute. Sie lehnen alle an einer Bretterwand, und keiner sagt etwas. Das kenne ich schon.“'),
      R('„Genau genommen acht.“'),
      L('„PSSST!“'),
      R('„Verzeihung.“'),
      VT('“If nobody moves, he cannot see us.”', 'Wenn sich keiner bewegt, kann er uns nicht sehen.', 'deadpan'),
      RM('„Das ist bei FRÖSCHEN so! Und er ist kein FROSCH! Er hat ein FAHRRAD!“', 'nervous'),
      STIMME('„Vorn steht aber auch noch jemand, der ist mir gleich aufgefallen. Der versteckt sich nämlich nicht. Dürfte ich Sie um einen Gefallen bitten?“'),
      ME('„Mich? Ja, gern.“'),
      STIMME('„Ich würde alle gern mit Namen begrüßen, das gehört sich so. Vom Sehen kenne ich hier jeden. Vorgestellt hat uns bloß nie jemand.“'),
    );
    c.sfx('paper', { volume: 0.7 });
    await c.say(
      N('Unter der mittleren Kulisse schiebt sich etwas hervor: sieben kleine Namensschilder, jedes mit einer Wäscheklammer.'),
      STIMME('„Hängen Sie bitte vorn an jede Kulisse den Namen von dem, der dahinter steht.“'),
      ME('„Aber ich sehe sie doch gar nicht.“'),
      STIMME('„Sehen nicht. Aber hören. Sie flüstern nämlich, und zwar alle, und zwar ununterbrochen.“'),
      STIMME('„Nur eines noch: Manche drücken die Nase an die Wand, manche den Rücken. Und wer ‚links‘ sagt, meint sein eigenes Links.“'),
      HINTEN('„Wir haben das heute früh doch schon mal GEÜBT! Zu DRITT! Da hat es SUPER geklappt!“'),
      N('Du hebst die Schilder auf. Auf der anderen Seite fängt es an zu flüstern.'),
    );
    c.setFlag('k4.intro');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 1b · one by one, by name

export async function enttarnt(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 167, y: 58, z: 28 }, rm ? 200 : 900);
    await c.walkTo(167, 72);
    c.face('N');
    await c.say(
      STIMME('„Vielen Dank. Dann gehe ich einmal die Reihe durch. Grüß Gott, Z0TTL-77.“'),
      ZO('„’n … Tag.“', 'sorry'),
      STIMME('„Grüß Gott, HATZZ.“'),
      HZ('„Ich bin NICHT DA!“', 'erstaunt'),
      STIMME('„Das notiere ich. Grüß Gott, R-3MI.“'),
      N('Man hört, wie jemand versucht, möglichst leise umzufallen.'),
      STIMME('„Grüß Gott, N3-CR0W.“'),
      CR('„Guten Tag. Ich stehe hier nur zufällig.“', 'trocken'),
      STIMME('„Grüß Gott, GUN1-BANDE. Links. Rechts.“'),
      L('„Er weiß, wer LINKS ist!“'),
      R('„Guten Tag. Das wissen die wenigsten.“'),
      STIMME('„Grüß Gott, H1.“'),
      H1('„Guten Tag. Das mit dem Verstecken tut mir leid. Ich war dagegen.“', 'traurig'),
      STIMME('„Und grüß Gott, V-TGM.“'),
      VT('“Hello.”', 'Hallo.', 'deadpan'),
      STIMME('„So. Und wer da vorn so gut zuhören kann, den würde ich gern kennenlernen. Kommen Sie doch nach hinten. Hier ist es viel interessanter.“'),
      ME('„Gern. Und wie? Links und rechts ist alles zugestellt.“'),
      STIMME('„Durch die Tür.“'),
      ME('„Die ist doch gemalt.“'),
      STIMME('„Haben Sie es probiert?“'),
      CR('„Einen Augenblick. Ich glaube, ich lehne daran.“', 'staunen'),
    );
    c.sfx('thud', { volume: 0.4 });
    await c.wait(rm ? 100 : 500);
    c.sfx('door');
    c.setFlag(ENTTARNT);
    await c.wait(rm ? 100 : 500);
    await c.say(
      N('Es rumpelt leise. Dann macht es klick, und die gemalte Tür geht auf.'),
      ME('„Die ist ja echt!“'),
      STIMME('„Von hinten sieht man das sofort. Sie hat eine Klinke.“'),
      RM('„Das wusste ich ja gar nicht! Ich hab die doch selber BEMALT!“', 'happy'),
    );
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 2 · the inspector

/** Whoever has been standing with their nose against the wall turns round, one after the other. */
function umdrehen(c: ScriptCtx): void {
  for (const id of LEUTE) c.actor(id)?.face(id === 'zottl' || id === 'hatzz' || id === 'r3mi' ? 'se' : 'sw');
}

export async function kennenlernen(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 170, y: 46, z: 30 }, rm ? 200 : 1500);
    await c.walkTo(146, 70);
    c.face('N');
    await c.say(
      N('Hinter der Tür liegt ein langer Gang voller Latten und Kabel. Über der Tür steht in dickem Gelb: RÜCKGANG. Und darunter, kleiner: „Der Gang auf der Rückseite. Nicht der andere Rückgang.“'),
      N('Von hinten sind der Kamin, der Löwe und die Säulen alle dasselbe: Sperrholz, zwei Latten und ein Wort in Bleistift, damit man sie nicht verwechselt.'),
      N('Davor stehen sieben Leute an der Wand und bewegen sich immer noch nicht.'),
      N('Und mitten im Gang steht noch jemand. Sein Kopf ist eine große runde Scheibe. Von hinten steht darauf: b. w.'),
    );
    c.actor('pruefer')?.face('sw');
    c.faceActor('pruefer');
    c.scene.zeigt('SERVUS');
    await c.wait(rm ? 200 : 900);
    await c.say(
      N('Dann dreht er sich um. Wo andere ein Gesicht haben, hat er sechs kleine Klappen mit Buchstaben, so wie früher die Tafeln am Bahnhof. Sie rattern kurz. SERVUS steht da.'),
      PR('„Grüß Gott. SDBH-R. Ich bin der Externe Prüfer.“'),
      ME('„Moment. Das Verkehrsschild draußen an der Hecke. Das waren Sie!“'),
      PR('„Sie haben mich angesehen. Da bin ich lieber stehen geblieben.“', 'SCHILD'),
      ME('„Und wie sind Sie hereingekommen? Die Tür ist doch vorn.“'),
      PR('„Ich bin hinten herum gegangen. Das mache ich immer.“', 'IMMER'),
    );
    c.scene.zeigt('NERVÖS');
    await c.wait(rm ? 200 : 700);
    c.actor('r3mi')?.face('se');
    await c.say(
      N('Die Klappen rattern noch einmal. Jetzt steht da: NERVÖS.'),
      RM('„Da steht NERVÖS! Bin ICH damit gemeint?!“', 'nervous'),
      PR('„Nein. Das bin ich.“', 'NERVÖS'),
      PR('„Die Anzeige zeigt, was ich denke. Ich habe sie schon zweimal reparieren lassen. Sie ist leider in Ordnung.“', 'NERVÖS'),
      ME('„Sie sind nervös? Wir sind doch die, die geprüft werden.“'),
      PR('„Sonst bemerkt mich nie jemand. Dass mich so viele auf einmal ansehen, bin ich nicht gewohnt.“', 'NERVÖS'),
      HZ('„Wir sehen dich doch gar nicht AN! Wir stehen mit dem Gesicht zur WAND!“', 'froh'),
      PR('„Ja. Das war sehr rücksichtsvoll.“', 'DANKE!'),
      N('Einen Moment lang ist es ganz still. Dann muss an der Wand jemand kichern. Es ist Rechts.'),
      H1('„Ich glaube, wir können uns jetzt umdrehen.“', 'froh'),
    );
    umdrehen(c);
    await c.wait(rm ? 100 : 500);
    await c.say(
      RM('„Also! Herr Prüfer! HERZLICH WILLKOMMEN! Wenn Sie mir bitte folgen würden, hier geht es wieder nach VORN! Vorn ist es viel SCHÖNER!“', 'nervous'),
      PR('„Vorn schaue ich mir immer erst zum Schluss an. Ich fange hinten an. Vorn ist man meistens schon vorbereitet.“', 'HINTEN'),
      RM('„Aber hier hinten ist doch NICHTS!“', 'nervous'),
      PR('„Drei Haufen, mit einem Tuch darüber. Darf ich fragen, was darunter ist?“', 'MOMENT'),
      N('„Nichts!“, sagen alle. Alle gleichzeitig.'),
      PR('„Drei Haufen Nichts. Ordentlich zugedeckt.“', 'SCHÖN.'),
      N('Er schreibt es wirklich auf.'),
      ZO('„Und … wenn einer da hinten jetzt was findet, was nichts geworden ist? Kriegt man dann Ärger?“', 'sorry'),
      PR('„Nein. Fehler muss ich gar nicht suchen. Die melden sich von allein.“', 'NEIN.'),
      PR('„Ich suche etwas anderes: das, was jemand ordentlich gemacht hat, obwohl es keiner sieht.“', 'HINTEN'),
      N('Darauf weiß erst einmal niemand etwas zu sagen. Z0TTL-77 schaut sehr lange auf den Fußboden.'),
    );

    // The form.
    await c.say(
      RM('„Dann kommen Sie gar nicht wegen meinem ANTRAG?“', 'nervous'),
      PR('„Doch. Er ist heute Nacht um drei angekommen. Um drei war ich noch wach.“', 'KAFFEE'),
      PR('„Neun Felder, acht davon ausgefüllt. ‚Ist die Anlage sicher?‘ Da haben Sie geschrieben: ‚Meistens!‘“', 'WITZIG'),
      RM('„War das FALSCH?“', 'nervous'),
      PR('„Nein. So ehrliche Anträge lese ich selten. Deshalb bin ich gleich losgefahren.“', 'SELTEN'),
      H1('„Und das neunte Feld?“'),
      PR('„Das ist leer. Darüber steht: ‚Für wen?‘ Das hat Zeit. Danach frage ich immer erst ganz am Ende.“', 'SPÄTER'),
      N('R-3MI wird ein kleines Stück kleiner. An diesem Feld hat er heute Nacht viermal radiert.'),
      PR('„Zuerst brauche ich Feld zwei: Was soll als Erstes geöffnet werden? Da ist ein Haken bei Kammer 04.“', 'MOMENT'),
      RM('„Den Haken hab ICH gar nicht gemacht! Der war schon DA! Das Formular lag ganz unten in der Schublade, und der Haken war schon DRAUF! Ich dachte, das GEHÖRT so!“', 'nervous'),
      PR('„Der Haken war schon da.“', 'WARUM?'),
      N('SDBH-R sieht sich das Formular noch einmal an. Dann dreht er es um. Die Rückseite ist leer.'),
      ME('„Kammer 04 kenne ich! Die mit dem Teststrahl und den vier Spiegeln. Da habe ich als Testperson eine halbe Ewigkeit dringestanden. Das war in KA-I, im allerersten Test.“'),
      N('Für alle, die damals nicht dabei waren: In KA-I gab es Kammern, Knöpfe und eine sehr höfliche Stimme. Leute gab es keine. So sah es jedenfalls von vorn aus.'),
      RM('„Aber die LÄUFT doch gar nicht mehr! Vorn steht sie noch, gleich neben dem Foyer. Aber HINTEN ist seit dem Abschalten alles leer! Da ist nur noch eine Bühne mit sehr viel STAUB!“', 'soft'),
      PR('„Eine Kammer, hinter der nichts ist, kann ich nicht genehmigen. Das wäre dann eine Wand. Für Wände gibt es ein anderes Formular.“', 'NEIN.'),
      PR('„Ich weiß aber, wie es dahinter einmal ausgesehen hat. Ich habe ein Foto davon.“', 'BEWEIS'),
      N('Er holt einen Umschlag aus der Tasche. Darin sind Fotos, jedes doppelt: zwei Abzüge, Rücken an Rücken zusammengeklebt.'),
      PR('„Ich mache immer zwei. Vorn ist das, was jeder gesehen hat. Hinten ist das, was man sieht, wenn man einmal herumgeht.“', 'FOTO'),
      PR('„Das hier ist mein ältestes. Es war schon in der Tasche, als ich sie bekommen habe.“', 'MOMENT'),
    );
    await zeigeFoto(c, 'kammer');
    await c.say(
      ME('„Die Vorderseite kenne ich! Genau so sah das damals aus!“'),
      N('Und dann stutzt du. Genau so? Grüne Schrift, drei Knöpfe, alles flach und alles auf einmal im Blick. So sieht kein Raum aus. So sieht ein Bildschirm aus.'),
      ME('„Komisch. Ich weiß, dass ich da drin gestanden habe. Aber wenn ich daran denke, sehe ich es vor mir wie auf einem Bildschirm. Als hätte ich zu Hause davorgesessen.“'),
      PR('„Das höre ich von allen. Von vorn sieht hier alles aus wie ein Bildschirm. Dafür ist eine Vorderseite ja da.“', 'VORN.'),
      VT('“The front is a courtesy. We never explain it.”', 'Die Vorderseite ist eine Höflichkeit. Wir erklären sie grundsätzlich nicht.', 'deadpan'),
      N('Du beschließt, über diese zwei Erinnerungen später nachzudenken. Am liebsten gar nicht. Dann schaust du noch einmal genauer hin.'),
      N('Oben links, wo eigentlich das Logo hingehört, ist ein runder weißer Kopf.'),
      HZ('„Das bist DU! Du bist das LOGO!“', 'erstaunt'),
      ME('„Das ist mir damals nie aufgefallen!“'),
      PR('„Das passiert mir öfter.“', 'LOGO'),
      RM('„Und da hinten, auf der LEITER, das … das bin ja ICH! Mit einer TASCHENLAMPE!“', 'nervous'),
      VT('“And that is me. With a microphone.”', 'Und das bin ich. Mit einem Mikrofon.', 'neutral'),
      ME('„Moment. Dann war der Teststrahl in KA-I … R-3MI mit einer Taschenlampe?“'),
      RM('„Das kann nicht SEIN! Daran würde ich mich doch ERINNERN! Ich erinnere mich an jede LEITER! Ich bin von jeder schon mal RUNTERGEFALLEN!“', 'nervous'),
      VT('“We were never in Chamber 04.”', 'Wir waren nie in Kammer 04.', 'deadpan'),
      PR('„Ich auch nicht.“', 'WARUM?'),
      N('Alle sehen ihn an. Dann sehen alle das Foto an. Dann wieder ihn.'),
      ME('„Aber Sie sitzen doch da oben auf dem Turm.“'),
      PR('„Ja. Es sieht mir auch sehr ähnlich. Nur erinnern kann ich mich nicht daran. Alle anderen Fotos habe ich selbst gemacht. Dieses war einfach schon da.“', 'WARUM?'),
      H1('„Dann ist es eine Fälschung.“', 'skeptisch'),
      PR('„Das habe ich auch gehofft. Ich habe es dreimal geprüft. Es ist echt.“', 'BEWEIS'),
      PR('„Nur eins hat mich immer gestört. Auf jeden Rand schreibe ich, wann es war: ABENDS, NACHTS, MITTAGS. Auf diesem stand schon etwas: MORGEN.“', 'MORGEN'),
      PR('„Das Licht darauf sieht aber überhaupt nicht nach Morgen aus.“', 'HM...'),
    );
    c.actor('crow')?.play('still');
    await c.say(
      N('N3-CR0W hat bis jetzt kein Wort gesagt. Er schaut auf das Foto, und zwar immer nur auf eine Stelle: auf die Bretter ganz oben.'),
      ME('„Da steht etwas. ‚Noch eine Runde mit dir?‘“'),
      CR('„Ich muss nach dem Fernseher sehen.“', 'zu'),
    );
    const crow = hinaus(c, 'crow', 167, 8, true);
    await c.say(N('Und weg ist er. So schnell hast du ihn noch nie gehen sehen.'));
    await crow;

    // The job.
    await c.say(
      PR('„Genehmigen kann ich nur, was läuft. Wenn Kammer 04 heute Abend wieder läuft, prüfe ich sie heute Abend.“', 'ABENDS'),
      RM('„Wir sollen sie wieder in GANG bringen? Bis heute ABEND? Ohne BAUPLAN?“', 'nervous'),
      H1('„Wir haben doch einen. Auf dem Foto sieht man genau, was hinter der Wand gestanden hat. Wir müssen es nur wieder hinstellen.“', 'froh'),
      HZ('„Wir bauen das FOTO nach! H1! Wir bauen ein FOTO!“', 'froh'),
      PR('„Genau so, wie es darauf zu sehen ist. Das wäre recht präzise.“', 'PASST.'),
      H1('„Dann zähle ich einmal zusammen. Erstens: Wir wollen aufmachen. Zweitens: Dafür brauchen wir seinen Stempel. Drittens: Den gibt es nur, wenn Kammer 04 läuft.“', 'skeptisch'),
      H1('„Viertens: Sie läuft erst, wenn hinter ihrer Wand alles so steht wie auf dem Foto. Und dafür fehlen uns noch vier Sachen.“'),
      HZ('„FÜNFTENS: Für so viele Punkte haben wir überhaupt keine ZEIT!“', 'froh'),
      H1('„Ein Schild, auf dem BITTE LEISE steht. Vier gelbe Griffe. Eine Trittleiter. Und eine ganze Wand voller Bretter mit Buchstaben. Den Rest haben wir hier irgendwo.“'),
      HZ('„Gelbe GRIFFE! H1, wir HABEN doch …“', 'froh'),
      H1('„HATZZ.“', 'skeptisch'),
      HZ('„… KEINE AHNUNG, wo es so was gibt!“', 'erstaunt'),
      ZO('„Ein Schild kriegen wir hin! Da müsste nur wer kurz in mein Lager. Also, ich. Allein. Und zwar vor euch.“', 'sorry'),
      RM('„Und eine Trittleiter hab ich nirgends GESEHEN! Vor allem nicht im alten SEKTOR!“', 'nervous'),
      N('SDBH-R schreibt mit: „Lager. Sektor. Keine Ahnung, wo.“'),
      PR('„Mich kennt hier noch niemand. Sie kennen alle. Würden Sie mich heute ein bisschen begleiten?“', 'BITTE'),
      ME('„Gern.“'),
      PR('„Dann nehmen Sie den hier. Halten Sie ihn einfach hinter etwas. Vorn steht, was etwas sein soll. Hinten steht, was es ist.“', 'HINTEN'),
    );
    c.give('spiegel');
    await c.say(
      ME('„Und womit schauen Sie jetzt?“'),
      PR('„Ich habe einen Ersatzspiegel.“'),
      ME('„Und wenn der kaputtgeht?“'),
      PR('„Für den Ersatzspiegel habe ich auch einen Ersatzspiegel.“', 'IMMER'),
      PR('„Und nehmen Sie bitte das Foto mit. Vorsicht mit den Ecken, die sind vom Herumtragen schon ganz rund.“', 'FOTO'),
    );
    c.give('foto');
    await c.say(
      ZO('„Und von mir kriegst du auch was! Einen Lageplan! Hab ich heute früh gemalt, damit sich hier hinten keiner verläuft. Vor allem ich.“', 'grin'),
      ZO('„Da ist jeder Raum drauf und jede Tür. Und daneben steht, was auf dem Foto noch fehlt. Wenn was fertig ist, kriegt es einen Haken!“', 'grin'),
      VT('“It is accurate. I checked it. Twice.”', 'Er stimmt. Ich habe ihn nachgeprüft. Zweimal.', 'deadpan'),
      ZO('„Beim ersten Mal war noch ein Flur drauf, den es gar nicht gibt. Der ist jetzt wieder weg.“', 'sorry'),
    );
    c.give('plan');
    // The plan already shows what this meeting leads to: the store is open, and the two jobs come next.
    await zeigePlan(c, 'k4.treffen');
    await c.say(
      HZ('„Du? Was heißt eigentlich SDBH-R? Das muss doch was HEISSEN!“'),
      PR('„Das fragen alle.“'),
      RM('„Ich WEISS es! ‚Sieht Dich Bestimmt Hinten – RENN!‘“', 'nervous'),
      PR('„Fast.“', 'WITZIG'),
    );
    await ask(c, PRUEFER_FRAGEN.slice(0, 4), '„Dann fangen wir an.“');
    // Off to their places: Z0TTL-77 very quickly.
    void hinaus(c, 'zottl', 5, 64);
    void hinaus(c, 'vtgm', 167, 8);
    await c.say(
      N('Z0TTL-77 ist schon halb durch die Tür links, bevor jemand „Lager“ sagen kann.'),
      PR('„Fangen wir mit dem an, was am schnellsten weggelaufen ist.“', 'WITZIG'),
    );
    c.state.preview('k4.treffen');
    await aufPosten(c, 'rueckgang', ['r3mi', 'gun', 'h1', 'hatzz', 'pruefer']);
    c.setFlag('k4.treffen');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 3 · the signs that went wrong

export async function vorSchilder(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    // Nobody has seen him come in. He is simply there, a little later.
    c.actor('pruefer')?.setVisible(false);
    void c.panTo({ x: 130, y: 74, z: 30 }, rm ? 200 : 1500);
    await c.walkTo(178, 82);
    c.faceActor('zottl');
    turn(c, 'zottl');
    await c.say(
      N('Das Schilderlager. An der Wand hängen hunderte Schilder, ordentlich nebeneinander. Von der Decke hängen auch welche, an Schnüren, wie Wäsche. Die hängen nicht ganz so ordentlich.'),
      ZO('„Da bist du ja schon! Dann zeig ich dir gleich mal die Wand! Die Wand ist super! Guck die ganze Zeit zur WAND!“', 'grin'),
      ME('„Und die da oben?“'),
      ZO('„Welche da oben?“', 'sorry'),
    );
    void c.panTo({ x: 80, y: 90, z: 46 }, rm ? 200 : 1300);
    await Promise.all([c.move('zottl', 74, 74, 'se'), c.walkTo(122, 96)]);
    c.faceActor('zottl');
    await c.say(N('Z0TTL-77 stellt sich vor ein Schild, auf dem LINGS steht. Es hilft nicht viel. Das Schild hängt zwei Meter höher.'));
    c.actor('pruefer')?.setVisible(true);
    c.actor('pruefer')?.face('se');
    c.actor('zottl')?.face('sw');
    c.faceActor('pruefer');
    await c.say(
      PR('„Grüß Gott.“', 'SERVUS'),
      ZO('„Du warst doch eben noch im GANG!“', 'sorry'),
      PR('„Ich bin hinten herum gegangen.“', 'IMMER'),
      ME('„Aber das hier ist doch schon hinten.“'),
      PR('„Es gibt immer noch ein Hinten.“', 'HINTEN'),
    );
    c.actor('pruefer')?.face('nw');
    await c.say(N('SDBH-R legt den Kopf in den Nacken und liest. Er liest lange. Dann dreht er sich wieder um.'));
    c.actor('pruefer')?.face('se');
    c.scene.zeigt('LINGS?', 4);
    await c.say(
      ZO('„Na gut. Ihr habt’s ja eh gesehen. Das sind alle, die schiefgegangen sind.“', 'soft'),
      ZO('„LINGS war mein drittes Schild überhaupt. Da drüben fehlt ein N, da hat’s nicht mehr in die Zeile gepasst, und bei OBNE war ich mit den Gedanken schon beim nächsten.“', 'soft'),
      ME('„Und warum versteckst du die? Die sind doch lustig.“'),
      ZO('„Weil alle denken, meine Schilder stimmen immer. Und wenn einer das hier sieht, glaubt er mir nie wieder, wo’s langgeht.“', 'soft'),
      N('Das ist einen Moment lang gar nicht lustig.'),
      PR('„Die Rückseiten sind beschrieben.“', 'MOMENT'),
      ZO('„Ja. Da schreib ich immer drauf, warum’s nichts geworden ist. Damit’s mir nicht zweimal passiert.“'),
    );
    c.scene.zeigt('BEMERK', 4);
    await c.wait(rm ? 200 : 700);
    await c.say(
      ME('„‚Bemerk‘?“'),
      PR('„‚Bemerkenswert.‘ Es passen immer nur sechs Buchstaben hinein. Den Rest muss man sich dazudenken.“', 'BEMERK'),
      ZO('„Und da ist sogar Ordnung drin! Rot heißt: schiefgegangen. Gelb heißt: kommt später noch. Grün hängt schon irgendwo. Und jedes rote hat hinten einen Grund! Jedes!“', 'grin'),
      PR('„Jedes?“', 'MOMENT'),
      ZO('„… Ich glaub schon.“', 'sorry'),
      PR('„Dann machen wir eine Stichprobe. Dafür dreht man nicht alles um. Man dreht nur das um, was der Regel widersprechen könnte.“', 'GENAU.'),
      ZO('„Und den Rest?“'),
      PR('„Den Rest lässt man hängen. Alles andere wäre Stöbern.“', 'NEIN.'),
      ME('„Und wenn die Regeln stimmen?“'),
      PR('„Dann stimmt das Lager. Und dann hätte ich gern ein Schild daraus. BITTE LEISE.“', 'BITTE'),
      ZO('„BITTE LEISE hab ich gar keins! Das hat noch nie wer bestellt. Bei dem Krach hier hab ich gedacht, das bringt eh nichts.“', 'grin'),
      PR('„Welche Schilder würden Sie umdrehen?“', 'BITTE'),
      N('Er meint dich. Er hält dir einen langen Stock mit einem Haken hin.'),
    );
    c.setFlag('k4.schilder');
    await aufPosten(c, 'schilder', ['zottl', 'pruefer']);
    await c.followPlayer(rm ? 200 : 700);
  });
  await stichprobe(c);
}

export async function stichprobe(c: ScriptCtx): Promise<void> {
  if (await openStichprobe(c)) await schildGemalt(c);
}

export async function schildGemalt(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 92, y: 88, z: 42 }, rm ? 200 : 1000);
    // One step to the side: straight below Z0TTL-77 the player would cover the whole figure for the scene.
    await Promise.all([c.move('zottl', 104, 70, 'sw'), c.walkTo(146, 84)]);
    c.faceActor('zottl');
    await c.say(
      ZO('„Sie stimmen! Die Regeln stimmen ALLE! Das hab ich ja selber nicht gewusst!“', 'grin'),
      PR('„Jedes rote Schild hat einen Grund. Und keines wurde weggeworfen.“', 'SCHÖN.'),
    );
    await c.move('pruefer', 58, 98, 'nw');
    void c.act('pruefer', 'spiegel');
    await c.say(PR('„Ich lese einmal vor. LINGS. Rückseite: ‚Ich war so froh, dass mich jemand gefragt hat, dass ich zu schnell geschrieben habe.‘“', 'LINGS'));
    c.actor('zottl')?.face('ne');
    await c.say(N('Niemand sagt etwas. Z0TTL-77 schaut woandershin.'));
    c.actor('pruefer')?.face('se');
    await c.say(PR('„Vorn steht, was Sie sagen wollten. Hinten steht, was Sie gelernt haben.“', 'HINTEN'));
    c.actor('zottl')?.face('sw');
    await c.say(
      ZO('„Dann … darf das hängen bleiben?“', 'soft'),
      PR('„Das muss hängen bleiben.“', 'BLEIBT'),
    );
    await c.move('pruefer', 34, 98, 'nw');
    c.sfx('sticker');
    await c.act('pruefer', 'kleben');
    void c.move('pruefer', 58, 104, 'se');
    await c.say(
      N('Er holt eine Rolle aus der Tasche und klebt einen runden grünen Aufkleber an das Regal. UNBEANSTANDET steht darauf.'),
      ZO('„Und was heißt das jetzt?“', 'soft'),
      PR('„Dass ich nichts dazu zu sagen habe.“', 'PASST.'),
      PR('„Es ist das Netteste, was ich auf Vorrat drucken lasse.“', 'WITZIG'),
      ZO('„… Krieg ich noch einen für die Tür?“', 'grin'),
      PR('„Selbstverständlich.“', 'PASST.'),
    );
    // Somebody next door is in urgent need of a sign.
    c.sfx('clank', { volume: 0.6 });
    await c.say(
      VOX('HATZZ · DURCH DIE WAND', '„H1! H1! DRÜCK DU MAL DA! NEIN, DA! NEIN, DAS ANDERE DA!“'),
      N('Zwischen dem Rückgang und diesem Raum liegt eine Wand, so dick wie ein Kühlschrank. Man merkt es nicht.'),
      ZO('„Weißt du was? Ich glaub, jetzt hat’s einer bestellt.“', 'grin'),
    );
    void c.panTo({ x: 172, y: 34, z: 34 }, rm ? 200 : 1200);
    await Promise.all([c.move('zottl', 172, 36, 'se'), c.walkTo(150, 58), c.move('pruefer', 120, 66, 'se')]);
    c.scene.player.faceTowards(190, 20);
    void c.act('zottl', 'draw');
    c.sfx('hiss', { volume: 0.3, rate: 1.5 });
    await c.wait(rm ? 200 : 1300);
    c.state.preview('k4.schild');
    c.refresh();
    await c.say(
      N('Z0TTL-77 malt so schnell, dass man vom Pinsel fast nur das Geräusch sieht.'),
      ZO('„BITTE LEISE! Ganz frisch! Nicht anfassen, noch nass!“', 'grin'),
      ME('„Da läuft was. Unter dem letzten E. Und da vorn auch.“'),
      ZO('„Ach, das bisschen! Das sieht nachher keiner!“', 'grin'),
    );
    c.scene.zeigt('MOMENT');
    await c.say(
      N('SDBH-R sieht sich den Tropfen unter dem letzten E sehr lange an.'),
      ME('„Stimmt etwas nicht?“'),
      PR('„Doch, doch. Ich hatte nur kurz das Gefühl, ich kenne ihn.“', 'MOMENT'),
      ZO('„Den Tropfen?“', 'sorry'),
      PR('„Es wird schon einen Grund geben. Vielleicht steht er hinten drauf.“', 'WITZIG'),
      ZO('„Wenn’s trocken ist, bring ich’s rüber! Geht ihr ruhig vor!“', 'grin'),
    );
    c.setFlag('k4.schild');
    await aufPosten(c, 'schilder', ['zottl', 'pruefer']);
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- 4 · a door without a wall

export async function vorZollstock(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 204, y: 92, z: 20 }, rm ? 200 : 1200);
    await c.walkTo(228, 74);
    c.face('S');
    c.look('h1');
    c.look('hatzz');
    await c.say(
      H1('„Ah. Hallo. Wir … messen hier nur etwas.“', 'skeptisch'),
      HZ('„Wir bauen KEINE TÜR!“', 'erstaunt'),
      H1('„HATZZ.“', 'skeptisch'),
      HZ('„Was denn? Ich hab doch extra KEINE gesagt!“', 'froh'),
      ME('„Und was ist das große Grüne da drüben? Mit dem Rahmen und den gelben Griffen?“'),
      N('H1 seufzt. Bei einem Schlüssel klingt das wie ein sehr kleines Windspiel.'),
      H1('„Das ist eine Tür. Ihr solltet sie erst sehen, wenn sie fertig ist.“', 'traurig'),
      H1('„Seit der Sache mit dem Dach haben wir viel darüber nachgedacht, was wir tun, wenn nichts mehr abgeschlossen ist. Und da wollten wir einmal selbst eine bauen.“'),
      HZ('„Eine, bei der man auf BEIDEN Seiten richtig ist! Egal, wo du reingehst, du bist DRIN!“', 'froh'),
      ME('„Das ist die netteste Tür, von der ich je gehört habe.“'),
      H1('„Sie hat nur noch keine Wand. Und wir konnten uns nicht einigen, auf welche Seite AUF gehört und auf welche ZU. Deshalb hat sie jetzt vier Griffe.“', 'skeptisch'),
      HZ('„Ich wollte viermal AUF!“', 'froh'),
    );
    c.look('pruefer', { x: 110, y: 100 });
    await c.move('pruefer', 142, 84, 'sw');
    void c.panTo({ x: 150, y: 92, z: 24 }, rm ? 200 : 1000);
    await c.say(PR('„Grüß Gott. Ich habe ‚Tür‘ gehört. Darf ich?“', 'MOMENT'));
    await c.move('pruefer', 110, 82, 'sw');
    await c.move('pruefer', 110, 120, 'ne');
    c.sfx('door', { volume: 0.4 });
    await c.move('pruefer', 110, 80, 'sw');
    c.scene.zeigt('WARUM?');
    await c.say(
      N('SDBH-R geht durch die Tür hindurch. Dann geht er um sie herum. Dann geht er noch einmal hindurch.'),
      PR('„Ich finde keine Rückseite.“', 'WARUM?'),
      H1('„Das ist ja gerade die Idee.“', 'froh'),
      PR('„Aha.“', 'AHA!'),
      PR('„Eine Tür, bei der man auf beiden Seiten richtig ist. Das habe ich in keiner Vorschrift gefunden.“', 'NEIN.'),
      H1('„Dann ist sie verboten?“', 'traurig'),
      PR('„Ein Verbot habe ich auch nicht gefunden.“', 'SCHÖN.'),
    );
    void c.move('pruefer', 176, 74, 'se');
    void c.panTo({ x: 214, y: 90, z: 20 }, rm ? 200 : 1200);
    await c.say(
      H1('„Da wäre nur noch etwas. Zum Messen hat er uns seinen Zollstock geliehen.“', 'traurig'),
      HZ('„Ich hab ihn AUSGEKLAPPT! GANZ!“', 'froh'),
      H1('„Und jetzt passt er nicht mehr in sein Etui.“', 'traurig'),
      PR('„Das macht nichts. Er hat zehn Glieder. Es gibt nur fünfhundertzwölf Möglichkeiten, ihn zu falten.“', 'NERVÖS'),
      ME('„Und wie viele davon passen in das Etui?“'),
      PR('„Eine einzige. Deshalb sage ich es auch so ruhig.“', 'NERVÖS'),
      HZ('„Wir haben schon SIEBEN ausprobiert!“', 'froh'),
      H1('„Über die Griffe können wir gern reden. Aber erst, wenn das hier in Ordnung ist. Sonst sieht es aus, als wollten wir ihn bestechen.“'),
      PR('„Üben Sie ruhig erst mit dem Ersatzzollstock. Und davor mit dem Ersatz für den Ersatz.“', 'IMMER'),
      ME('„Sie haben wirklich von allem drei.“'),
      PR('„Vom Radl habe ich nur eins. Ein Radl merkt es, wenn man noch ein zweites hat.“', 'RADL'),
    );
    c.setFlag('k4.tuer');
    await aufPosten(c, 'rueckgang', ['h1', 'hatzz', 'pruefer']);
    await c.followPlayer(rm ? 200 : 700);
  });
  await zollstock(c);
}

export async function zollstock(c: ScriptCtx): Promise<void> {
  if (await openZollstock(c)) await griffe(c);
}

/** The ruler is back in its case, and four yellow handles change hands. */
export async function griffe(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 206, y: 90, z: 20 }, rm ? 200 : 900);
    await c.walkTo(228, 74);
    c.face('S');
    c.look('h1');
    c.look('hatzz');
    await c.say(
      N('Klack, klack, klack. Der Zollstock liegt im Etui, als wäre er nie draußen gewesen.'),
      HZ('„Er ist ganz KLEIN! Darf ich ihn noch mal ausklappen?“', 'froh'),
      N('„Nein“, sagen H1, SDBH-R und du.'),
      PR('„Vielen Dank. Seit das Etui leer ist, habe ich ununterbrochen das Gefühl, ich hätte etwas vergessen.“', 'DANKE!'),
      H1('„Dann zu den Griffen. Darf ich das Foto noch einmal sehen?“'),
      N('Du hältst es hoch. Hinter jedem der vier Spiegel sitzt eine kleine Kurbel, und jede hat einen gelben Griff.'),
      H1('„Das sind genau solche wie unsere.“', 'erstaunt'),
      HZ('„Das SIND unsere! Der eine hat eine KERBE! Da hab ich mit den Zähnen reingebissen, weil die Farbe nicht trocknen wollte!“', 'froh'),
      H1('„Die haben wir erst letzte Nacht gestrichen, HATZZ. Es wird wohl viele gelbe Griffe geben.“', 'skeptisch'),
      HZ('„Mit KERBE?“', 'skeptisch'),
      N('H1 sieht sich das Foto noch einmal an. Etwas länger diesmal.'),
      H1('„… Man erkennt es nicht so genau.“', 'skeptisch'),
    );
    await c.say(
      ME('„Und ihr würdet sie wirklich hergeben? Dann hat eure Tür ja gar keine Griffe mehr.“'),
      H1('„Das ist das Problem. Eine Tür ohne Griffe ist eigentlich nur ein Brett.“', 'traurig'),
      PR('„Darf ich etwas dazu sagen? Eine Tür, die offen steht, braucht keinen Griff.“', 'GENAU.'),
      N('Man kann richtig sehen, wie die beiden denselben Gedanken haben. HATZZ ist ein kleines bisschen schneller.'),
      HZ('„Dann lassen wir sie einfach OFFEN!“', 'froh'),
      H1('„Für wie lange denn?“', 'erstaunt'),
      HZ('„Für IMMER!“', 'froh'),
      H1('„Wir sind zwei Schlüssel. Und wir haben eine Tür gebaut, die man nicht abschließen kann.“', 'froh'),
      HZ('„Das ist das BESTE, was wir je gebaut haben!“', 'froh'),
      H1('„Es ist auch das Einzige, was wir je gebaut haben.“', 'froh'),
    );
    // A step further out than the frame needs: in a moment the door's right wing swings back to where he would stand.
    await c.move('pruefer', 142, 86, 'sw');
    void c.panTo({ x: 134, y: 92, z: 24 }, rm ? 200 : 1000);
    c.sfx('sticker');
    await c.act('pruefer', 'kleben');
    await c.say(
      N('SDBH-R klebt einen grünen Aufkleber an den Rahmen. Dann überlegt er und klebt noch einen auf die andere Seite.'),
      PR('„Zwei Vorderseiten. Zwei Aufkleber.“', 'SCHÖN.'),
      H1('„Sie haben gar nicht gefragt, warum wir sie vor Ihnen versteckt haben.“'),
      PR('„Sie haben sie nicht versteckt, weil sie schlecht ist. Sie haben sie versteckt, weil sie noch nicht fertig war. Das ist etwas ganz anderes.“', 'STIMMT'),
      HZ('„Und IST sie jetzt fertig?“', 'erstaunt'),
      PR('„Das steht hier nicht. Das müssen Sie entscheiden.“', 'BITTE'),
      HZ('„JA! Sie ist FERTIG! H1! Wir sind FERTIG!“', 'froh'),
    );
    c.sfx('ratchet', { volume: 0.7 });
    // They come off the door with this sound: from here on it stands open, and its picture says so.
    c.state.preview('k4.griffe');
    c.refresh();
    await c.say(N('Vier gelbe Griffe. H1 gibt sie dir einzeln. HATZZ zählt laut mit und verzählt sich nicht ein einziges Mal.'));
    c.setFlag('k4.griffe');
    if (!beides(c.state)) await aufPosten(c, 'rueckgang', ['h1', 'hatzz', 'pruefer']);
    await c.followPlayer(rm ? 200 : 700);
  });
  if (beides(c.state)) await halbzeit(c);
}

// ---------------------------------------------------------------- 5 · half way, and the first drop

/**
 * R-3MI makes off with his heap while everybody looks at the sign: along the back wall, behind the other
 * two heaps, and out by the steel door. Nothing vanishes in front of the player's eyes; GUN1-BANDE has
 * watched all of it and says so later.
 */
async function haufenWeg(c: ScriptCtx): Promise<void> {
  const a = c.actor('r3mi');
  const bild = c.scene.propImage('haufen.ordner');
  if (!a || !bild || c.settings.reducedMotion) {
    // Without movement both are simply gone the next time one looks over there.
    bild?.setVisible(false);
    a?.setVisible(false);
    return;
  }
  const { x, y } = bild;
  const von = a.x;
  // The heap comes after him on its own track along the wall (a dot to the right is half a dot down on the
  // screen). Its place in the picture's order stays the old one: it passes behind the other two heaps.
  const zieht = c.scene.tweens.addCounter({ from: 0, to: 1, duration: 60_000, onUpdate: () => void bild.setPosition(Math.round(x + a.x - von), Math.round(y + (a.x - von) / 2)) });
  a.speed = 96;
  // No path of the room leads between the heaps and the flats, so he is told every corner.
  await c.hold(a.follow([{ x: 100, y: 12 }, { x: 300, y: 12 }, { x: 319, y: 8 }]));
  zieht.stop();
  // Out of sight, not off the stage: his post is in this room until the scene says otherwise.
  a.setVisible(false);
  // He is through the steel door, and the heap slips in after him.
  const dx = a.x - von;
  c.scene.tweens.add({ targets: bild, x: Math.round(x + dx + 46), y: Math.round(y + dx / 2 + 3), duration: 320 });
  await c.wait(340);
  // Its place is empty for good once the scene has told where it went.
  bild.setVisible(false).setPosition(x, y);
}

export async function halbzeit(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 158, y: 76, z: 22 }, rm ? 200 : 1300);
    if (!c.actor('zottl')) c.addActor({ id: 'zottl', kind: 'zottl', x: 8, y: 64, facing: 'se', radius: 6, guest: true });
    const weg = haufenWeg(c);
    // Everybody where they can be seen: Z0TTL-77 clear of the open door's wing and of the player, and
    // nobody's head in front of GUN1-BANDE, who have something to say later.
    await Promise.all([
      c.walkTo(160, 86),
      c.move('zottl', 126, 70, 'se'),
      c.move('pruefer', 206, 52, 'sw'),
      fly(c, 'h1', 186, 96, { face: 'sw' }),
      fly(c, 'hatzz', 206, 74, { face: 'sw' }),
    ]);
    c.faceActor('zottl');
    await c.say(
      ZO('„So! Trocken! Fast trocken! BITTE LEISE, einmal zum Mitnehmen!“', 'grin'),
      HZ('„WER IST DENN HIER SO LAUT?“', 'froh'),
      N('Niemand sagt etwas dazu.'),
      PR('„Ein Schild und vier Griffe. Sehr schön. Vergleichen wir sie mit dem Foto?“', 'FOTO'),
      H1('„Das mache ich. Vergleichen kann ich gut.“', 'froh'),
      N('H1 schwebt vor das Schild, dann vor das Foto, dann wieder vor das Schild.'),
      H1('„Die Buchstaben stimmen. Die Farbe stimmt. Die Größe stimmt.“'),
      H1('„Und … Moment.“', 'skeptisch'),
      N('H1 schwebt noch einmal hin und her. Diesmal sehr langsam.'),
      H1('„Der Tropfen stimmt auch.“', 'erstaunt'),
      ZO('„Welcher Tropfen?“', 'sorry'),
      H1('„Unter dem letzten E. Auf dem Foto läuft an genau derselben Stelle ein Tropfen herunter. Genauso lang. Und er macht am Ende denselben kleinen Bogen.“', 'erstaunt'),
    );
    c.actor('zottl')?.callout('?');
    await c.say(
      ZO('„Das geht doch gar nicht. Den hab ich vorhin erst gekleckert. Aus Versehen!“', 'sorry'),
      HZ('„Vielleicht hast du früher schon mal GENAUSO gekleckert!“', 'froh'),
      ZO('„So einen Tropfen kriegst du nicht zweimal hin. Nicht mal, wenn du’s übst.“', 'soft'),
      ME('„Also noch mal ganz langsam. Dieses Schild ist seit einer Stunde fertig. Und auf einem Foto, das Sie seit Jahren in der Tasche haben, hängt es schon.“'),
      PR('„Ja.“', 'STIMMT'),
      ME('„Das ist doch unmöglich.“'),
      PR('„Ich prüfe nur, ob etwas stimmt. Es stimmt. Warum es stimmt, ist eine andere Abteilung.“', 'STIMMT'),
      HZ('„Und welche?“', 'skeptisch'),
      PR('„Das habe ich noch nicht herausgefunden. Dort geht nie jemand ans Telefon.“', 'WARUM?'),
      H1('„Ich fände es beruhigender, wenn es nicht stimmen würde.“', 'skeptisch'),
    );
    await weg;

    // R-3MI has moved one of the heaps, and comes back for the applause.
    c.sfx('feet', { volume: 0.7 });
    // The places of the next part are elsewhere; for this scene everybody stays.
    for (const id of ['zottl', 'h1', 'hatzz'] as const) c.scene.keepActor(id);
    c.state.preview('k4.zwei');
    c.refresh();
    c.addActor({ id: 'r3mi', kind: 'r3mi', x: 319, y: 12, facing: 'sw', radius: 6, guest: true });
    await c.move('r3mi', 232, 62, 'sw');
    await c.say(
      N('Hinten rechts geht die Stahltür auf. R-3MI kommt heraus, völlig außer Atem, obwohl er gar nicht atmet.'),
      RM('„So! Fertig! Was hab ich verpasst? NICHTS? Gut!“', 'nervous'),
      ME('„R-3MI, wo ist denn der erste Haufen hin?“'),
      RM('„Welcher HAUFEN?“', 'nervous'),
      L('„Der mit den ORDNERN! Den hast du doch eben ganz allein durch den Gang GESCHOBEN!“'),
      R('„Er meint: Wir haben nichts gesehen.“'),
      RM('„Ich hab ihn UMGEZOGEN! Weil er da hinten JEDEN Haufen einzeln anguckt!“', 'nervous'),
      PR('„Vielen Dank für den Hinweis.“', 'DANKE!'),
      RM('„… Das hab ich jetzt LAUT gesagt, oder?“', 'nervous'),
      H1('„Ja.“', 'skeptisch'),
    );

    // And N3-CR0W has made up his mind.
    c.addActor({ id: 'crow', kind: 'crow', x: 167, y: 8, facing: 'sw', radius: 6, guest: true });
    c.sfx('door', { volume: 0.5 });
    // He stays in the door, as the telling has it (further in he would stand behind the inspector's head).
    await c.move('crow', 167, 16, 'sw');
    for (const id of ['r3mi', 'zottl', 'h1', 'hatzz', 'gun'] as const) c.look(id, { x: 167, y: 16 });
    c.scene.player.faceTowards(167, 16);
    await c.say(
      CR('„Ich habe Bretter.“', 'ernst'),
      N('Alle drehen sich um. N3-CR0W steht in der Tür zum Foyer. Er hält sich an seinem Stab fest wie an einem Geländer.'),
      CR('„Für die Wand. Vierundzwanzig Stück, mit Buchstaben. Ich habe sie seit elf Jahren im Archiv, und ich hatte gehofft, dass mich keiner danach fragt.“', 'ernst'),
      ME('„Es hat dich ja auch keiner gefragt.“'),
      CR('„Nein. Aber das Foto hat mich angesehen.“', 'zu'),
      CR('„Ich trage sie auf die Bühne. Kommt bitte erst nach, wenn ich fertig bin. Oder gar nicht. Nein. Kommt.“', 'ernst'),
      PR('„Dann fehlt nur noch eine Trittleiter.“', 'MOMENT'),
      RM('„Im alten Sektor steht KEINE! Da braucht ihr gar nicht erst zu SUCHEN! Ich geh schnell vor und guck, ob da WIRKLICH keine steht!“', 'nervous'),
    );
    void hinaus(c, 'r3mi', 319, 6);
    await c.say(
      PR('„Den Sektor kenne ich. Da wollte ich ohnehin noch hin.“', 'OHA...'),
      H1('„Und wir gehen schon mal nach vorn. Einer muss ja schauen, wie es für die Besucher aussieht.“', 'froh'),
      HZ('„Wir sind die BESUCHER! H1! Wir waren noch nie BESUCHER!“', 'froh'),
      ZO('„Und ich häng das Schild auf! Bis gleich!“', 'grin'),
      L('„Und WIR?“'),
      R('„Wir passen auf den Haufen auf, in dem nichts ist.“'),
      L('„Genau! Den fasst KEINER an!“'),
    );
    // Off they go: the stage and the sector are open now. GUN1-BANDE stay with their heap, as they have just said.
    await Promise.all([
      hinaus(c, 'crow', 332, 69),
      hinaus(c, 'zottl', 332, 69),
      hinaus(c, 'h1', 332, 66),
      hinaus(c, 'hatzz', 332, 72),
      aufPosten(c, 'rueckgang', ['pruefer', 'gun']),
    ]);
    c.setFlag('k4.zwei');
    await c.followPlayer(rm ? 200 : 700);
  });
}
