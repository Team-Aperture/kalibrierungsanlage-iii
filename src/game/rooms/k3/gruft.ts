/**
 * KAPITEL 3 · PLACE 4 – RAUM 2, GRUFT. A dungeon that takes itself extremely seriously: an
 * organ that plays by itself, and a thunder machine that answers to a single word. On the
 * stone table lies Rätsel 2, "Die ewige Gruft".
 */

import { GR } from '../../../content/rooms/k3.layout';
import { CR, H1, HZ, ME, N, RM, SYS, VT } from '../../../content/k1/lines';
import { remiStage3, remiTopics3, vtgmStage3, vtgmTopics3 } from '../../../content/k3/talks';
import { CHEST_BOX, COFFIN_BOX, DRAMA_BOX, GEGG_BOX, GRK, GR_LIGHTING, gruftJobs, GTABLE_BOX, ORGAN_BOX, STATUE_BOX, standeeBox } from '../../../art/rooms/k3/gruft';
import { openGruft } from '../../k3/panels';
import { marke } from '../../k3/szenen';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { anzahl, around, besuch, besuchFrueh, box, crowSpot, eggProp, fly, front, gameVerbs, gruftDone, k3Room, look, rect, right, spielmarken, staged, turn, visitorSpot, withEgg } from './common';

const CROW = { x: 160, y: 88, facing: 'sw' as const };
/** R-3MI keeps an eye on the way out, V-TGM on the light. */
const RM_AT = { x: 40, y: 104, facing: 'se' as const };
const VT_AT = { x: 62, y: 146, facing: 'ne' as const };
const TUER = { x: 12, y: 88 };

/** The thunder machine has its own opinion about what is dramatic. */
async function donner(c: ScriptCtx, volume = 0.8): Promise<void> {
  c.sfx('thunder', { volume });
  if (!c.settings.reducedMotion) {
    if (c.settings.flicker) c.scene.cameras.main.flash(180, 150, 160, 180);
    c.scene.cameras.main.shake(260, 0.0016);
  }
  await c.wait(c.settings.reducedMotion ? 250 : 700);
}

async function intro(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 110, y: 80, z: 24 }, rm ? 200 : 1400);
    await Promise.all([c.walkTo(82, 104), fly(c, 'h1', 66, 82, { face: 'se' }), fly(c, 'hatzz', 72, 128, { face: 'ne' })]);
    c.faceActor('crow');
    turn(c, 'crow');
    await c.say(N('Hinter dem zweiten Bogen ist es kalt, finster und auffallend gut ausgeleuchtet.'), CR('„Willkommen in der …“'), N('Er macht eine Pause. Man merkt, dass er sie geübt hat.'), CR('„… Gruft.“', 'ernst'));
    void c.act('h1', 'schreck');
    void c.act('hatzz', 'schreck');
    await donner(c);
    await c.say(
      HZ('„WAS WAR DAS?“', 'erstaunt'),
      CR('„Die Donnermaschine. Sie hört auf ein bestimmtes Wort.“', 'trocken'),
      ME('„Auf welches denn?“'),
      CR('„Auf ‚Gruft‘.“'),
    );
    await donner(c, 0.7);
    await c.say(H1('„Kann man das ausschalten?“', 'erstaunt'), CR('„Da vorn am Pult ist ein Regler für das Drama. Er geht von ‚viel‘ bis ‚elf‘.“', 'trocken'), HZ('„GRUFT!“', 'froh'));
    await donner(c, 0.8);
    await c.say(HZ('„GRUFTGRUFTGRUFT!“', 'froh'));
    for (const v of [0.6, 0.7, 0.9]) {
      c.sfx('thunder', { volume: v, rate: 1.2 });
      await c.wait(rm ? 120 : 260);
    }
    await c.say(H1('„HATZZ. Bitte.“', 'skeptisch'), CR('„Das legt sich. Bei mir hat es ungefähr vier Jahre gedauert.“', 'freude'));
    void c.panTo({ x: 124, y: 50, z: 34 }, rm ? 200 : 1100);
    c.sfx('organ');
    void c.act('crow', 'beschwoeren');
    await c.say(
      N('N3-CR0W breitet die Flügel aus. Die Orgel spielt einen gewaltigen Akkord. An der Orgel sitzt niemand.'),
      CR('„EINST WAR DIES EIN REICH VOLLER LICHT! DANN KAM DIE FINSTERNIS!“', 'ernst'),
      RM('„AAAAAAH!“', 'nervous'),
    );
    await zuZweitInDerTuer(c);
    void c.panTo({ x: 118, y: 62, z: 30 }, rm ? 200 : 1100);
    await c.say(CR('„Wo war ich?“'), VT('“Darkness.”', 'Bei der Finsternis.', 'deadpan'));
    // The great gesture belongs to the great sentence, not to the question before it.
    void c.act('crow', 'beschwoeren');
    await c.say(
      CR('„Ach ja. UND DANN KAM SIE NOCH EINMAL! Weil sich der erste Teil so gut verkauft hatte.“', 'ernst'),
      ME('„Das klingt nach einem Rollenspiel.“'),
      CR('„Man erkennt es daran, dass alle Namen mindestens einen Apostroph haben.“', 'trocken'),
      ME('„Dann bin ich der Held? Oder die Heldin? Oder was Ähnliches?“'),
      CR('„Nein. Die Heldenrolle ist weg. Sie ist gleich im ersten Raum über eine Stufe gestolpert. Du spielst die Totenbeschwörung.“'),
      ME('„Ist das nicht die böse Seite?“'),
      CR('„So steht es auf der Packung. Aber sieh dir an, was man da tut.“', 'ernst'),
      CR('„Man geht durch ein Haus, in dem alle am Boden liegen. Und dann hilft man ihnen wieder auf.“', 'ernst'),
      N('Er sagt es ohne jeden Donner. Es ist mit Abstand das Dramatischste, was in diesem Raum bisher passiert ist.'),
    );
    void c.panTo({ x: 206, y: 100, z: 16 }, rm ? 200 : 1100);
    await c.say(
      RM('„Und die Monster? Sind die GEFÄHRLICH? Das linke GUCKT!“', 'nervous'),
      CR('„Das ist ein Schleim. Der guckt immer so. Sie stehen da nur, weil ihnen irgendwann jemand gesagt hat, dass sie da stehen sollen.“'),
      H1('„Das kenne ich. Bei uns war es eine Platte.“', 'erstaunt'),
      CR('„Seit dem Stromausfall wissen sie nicht mehr, auf wessen Seite sie gehören. Man muss jedes einmal besiegen, dann fällt es ihnen wieder ein. Und dann laufen sie dir nach.“'),
      CR('„Nur reichen deine Herzen nicht für jede Reihenfolge. Der Spielplan liegt auf dem Steintisch. Pass auf die Kerzen auf, die sind neu.“'),
    );
    c.setFlag('k3.besuch');
    c.setFlag('k3.gruft');
    await c.followPlayer(rm ? 200 : 800);
  });
}

/** Two more have followed the trail through the wet meadow, and one of them regrets it at once. */
async function zuZweitInDerTuer(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  if (!c.actor('r3mi')) c.addActor({ id: 'r3mi', kind: 'r3mi', x: 14, y: 82, facing: 'se', radius: 6, guest: true });
  if (!c.actor('vtgm')) c.addActor({ id: 'vtgm', kind: 'vtgm', x: 14, y: 97, facing: 'se', radius: 6, guest: true });
  void fly(c, 'hatzz', 104, 140, { face: 'nw' });
  for (const id of ['h1', 'crow']) c.look(id, TUER);
  c.scene.player.faceTowards(TUER.x, TUER.y);
  await c.panTo({ x: 44, y: 92, z: 20 }, rm ? 200 : 800);
  await c.say(
    N('In der Tür stehen zwei. Genauer gesagt: V-TGM steht. R-3MI hält sich an V-TGM fest.'),
    CR('„… Und dann kam Besuch.“', 'staunen'),
    RM('„Da SEID ihr ja! Ihr wart auf einmal weg vom Frühstück! Ich hab mir Sorgen gemacht! Und dann geht man durch EINE Tür, und dahinter ist die FINSTERNIS!“', 'nervous'),
    VT('“Good lighting.”', 'Gutes Licht.', 'amused'),
    CR('„Danke. Das sagt sonst nie jemand.“', 'freude'),
  );
  void c.move('r3mi', 44, 92, 'se');
  void c.move('vtgm', 34, 116, 'se');
  await c.say(
    RM('„Und wer bist DU?“', 'nervous'),
    CR('„N3-CR0W. Archivar. Und Totenbeschwörer.“'),
    RM('„TOTENBESCHWÖRER?“', 'nervous'),
    CR('„Ja. Aber das bin ich nur den halben Tag. Was ich in der anderen Hälfte bin, hat mich heute zum ersten Mal jemand gefragt.“', 'trocken'),
    RM('„Und welche Hälfte ist JETZT?“', 'nervous'),
    CR('„Leider die mit den Toten. Über die andere denke ich noch nach.“', 'trocken'),
    ME('„Keine Angst. Er meint Spiele. Er bringt alte Spiele wieder zum Laufen.“'),
    RM('„Ach so! Das ist ja NETT! Und was ist das hier dann für ein Raum? Außer furchtbar?“', 'nervous'),
    CR('„Die Gruft.“'),
  );
  await donner(c, 0.8);
  await c.say(
    RM('„WAS WAR DAS?“', 'nervous'),
    HZ('„Das ist die DONNERMASCHINE! Die hört auf ein Wort! Soll ich es sagen? Ich kann es SEHR gut!“', 'froh'),
    H1('„Du hast es eben schon oft genug gesagt. Das reicht noch bis Mittag.“', 'skeptisch'),
    N('V-TGM sieht sich das Pult mit dem Regler an. Dann die Orgel. Dann nickt V-TGM.'),
    VT('“Crypt.”', 'Gruft.', 'neutral'),
    N('Nichts passiert.'),
    CR('„Sie versteht nur Deutsch. Es ist eine ältere Maschine.“', 'trocken'),
    N('V-TGM denkt einen Moment lang nach.'),
    VT('“… Gruft.”', '… Gruft.', 'soft'),
  );
  await donner(c, 1);
  await c.say(
    RM('„Du kannst DEUTSCH? Wir arbeiten seit JAHREN zusammen! Seit WANN kannst du DEUTSCH?“', 'nervous'),
    VT('“One word. I was saving it.”', 'Ein Wort. Ich habe es mir aufgehoben.', 'deadpan'),
    ME('„Und? Hat es sich gelohnt?“'),
    VT('“Yes.”', 'Ja.', 'amused'),
  );
  for (const id of ['h1', 'hatzz']) c.look(id);
  c.faceActor('crow');
}

async function nachher(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    const da = besuch(c.state);
    void c.panTo({ x: 128, y: 92, z: 20 }, rm ? 200 : 700);
    await Promise.all([
      c.walkTo(124, 120),
      fly(c, 'h1', da ? 88 : 92, da ? 96 : 118, { face: da ? 'se' : 'ne' }),
      fly(c, 'hatzz', 150, 126, { face: 'nw' }),
      ...(da ? [c.move('r3mi', 74, 116, 'ne'), c.move('vtgm', 119, 149, 'ne')] : []),
    ]);
    c.face('N');
    turn(c, 'crow');
    c.sfx('organ', { rate: 1.2 });
    await c.say(
      N('Zuletzt stehen sie alle nebeneinander: Schleime, Spinnen, Rüstungen, Fledermäuse und Gespenster. Keiner liegt mehr. Dann kommt eine Schrift, die selbst ganz gerührt aussieht.'),
      SYS('DU HAST DAS BÖSE BESIEGT. ES HAT SICH BEDANKT.', 'DIE EWIGE GRUFT'),
      HZ('„Der Schleim hat GEWUNKEN!“', 'froh'),
      H1('„Er hat doch gar keine Arme.“'),
      HZ('„Mit ALLEM!“', 'froh'),
      ...(da ? [RM('„Und ich hab ZURÜCKGEWUNKEN! Das ging ganz von allein!“', 'happy'), VT('“They all got up.”', 'Sie sind alle wieder aufgestanden.', 'soft')] : []),
      // He has never played a game to its end: he knows this one from the manual, and sees it for the first time now.
      CR('„So steht das Ende in der Anleitung. Gesehen habe ich es bis eben noch nie. In allen anderen Spielen dieser Sorte ist der Keller am Schluss leer. Hier ist er voll.“', 'freude'),
      ME('„Nennst du dich deshalb Totenbeschwörer?“'),
      CR('„Als ich hier angefangen habe, war alles aus. Jedes einzelne Gerät. Ich habe eins wieder zum Laufen gebracht. Und dann noch eins. Es war sonst nicht viel los.“'),
      CR('„Irgendwann hat jemand gesagt: ‚Du bist ja ein richtiger Totenbeschwörer.‘ Es war als Witz gemeint. Ich habe mir noch am selben Tag eine Kutte gekauft.“', 'trocken'),
      da ? RM('„Ist ein Spiel denn TOT, wenn es aus ist?“', 'soft') : H1('„Ist ein Spiel denn tot, wenn es aus ist?“'),
      CR('„Nein. Aus ist aus. Tot ist es erst, wenn keiner mehr anfängt.“', 'ernst'),
      ...(da
        ? [
            RM('„Bei uns war auch mal alles aus. Die ganze Anlage. Jahrelang.“', 'soft'),
            CR('„Und dann?“'),
            RM('„Dann ist jemand durch die Tür gekommen und hat wieder angefangen.“', 'soft'),
            N('R-3MI guckt dich an. V-TGM auch. Einen Moment lang ist es richtig feierlich. Und das in einer Gruft aus Pappe.'),
            CR('„Dann wisst ihr ja, wie das geht.“', 'freude'),
          ]
        : []),
      ME('„Und wenn einer nicht zu Ende spielt?“'),
      N('N3-CR0W rückt eine Kerze gerade, die schon gerade steht.'),
      CR('„Dafür habe ich noch keine Kategorie.“', 'zu'),
      CR('„Hier. Deine Marke.“'),
    );
    await marke(c, anzahl(c.state));
    c.setFlag('k3.m2');
    if (da) {
      await c.say(
        HZ('„Darf ich zum Abschied noch EINMAL?“'),
        CR('„Einmal.“', 'freude'),
        N('HATZZ holt Luft für das größte „Gruft“ des ganzen Tages. V-TGM ist schneller.'),
        VT('“Gruft.”', 'Gruft.', 'amused'),
      );
      await donner(c, 0.8);
      await c.say(HZ('„Das war MEINS!“', 'erstaunt'), VT('“I know.”', 'Ich weiß.', 'deadpan'), H1('„Zum ersten Mal weiß HATZZ, wie sich das anfühlt.“', 'froh'));
    } else {
      await c.say(HZ('„Darf ich zum Abschied noch EINMAL?“'), CR('„Einmal.“', 'freude'), HZ('„Gruft.“', 'froh'));
      await donner(c, 0.5);
    }
    await c.followPlayer(rm ? 200 : 600);
  });
}

const PAPP = [
  { name: 'Schleim aus Pappe', text: 'Ein Schleim aus Pappe. Auf der Rückseite steht: „Bitte nicht streicheln. Er mag es zu sehr.“' },
  { name: 'Rüstung aus Pappe', text: 'Eine leere Rüstung aus Pappe. Sie guckt grimmig, aber jemand hat ihr mit Filzstift kleine Lachfältchen gemalt.' },
  { name: 'Gespenst aus Pappe', text: 'Ein Gespenst aus Pappe. Es ist nur von vorn bemalt. Von hinten ist es ein Pizzakarton.' },
];

const props: PropDef[] = [
  {
    id: 'spiel',
    box: box(GTABLE_BOX),
    texture: () => GRK.table,
    interact: {
      name: 'Steintisch',
      points: around(GTABLE_BOX, 10),
      hotspot: { x: 124, y: 96, z: 30 },
      reach: 14,
      verbs: gameVerbs({
        label: 'Die ewige Gruft spielen',
        done: gruftDone,
        open: openGruft,
        after: nachher,
        again: async (c) => c.say('Auf dem Spielplan stehen alle Figuren aufrecht. Der Schleim steht ein bisschen näher beim Gespenst als vorhin. Vermutlich reden sie.'),
        look: 'Ein Spielplan aus lauter kleinen Räumen. Daneben liegen ein Würfel, vier Kerzen und eine Tüte Gummibärchen, auf der „Heiltrank“ steht.',
      }),
    },
  },
  {
    id: 'orgel',
    box: box(ORGAN_BOX),
    texture: () => GRK.organ,
    tall: true,
    interact: {
      name: 'Orgel',
      points: front(ORGAN_BOX, 10),
      hotspot: { x: 124, y: 20, z: 40 },
      reach: 16,
      verbs: () => [
        {
          id: 'use',
          label: 'Eine Taste drücken',
          primary: true,
          run: async (c) => {
            c.sfx('organ');
            await c.wait(c.settings.reducedMotion ? 200 : 900);
            await c.say(N('Es donnert nicht. Aber man hört, dass der Donner kurz überlegt hat.'), CR('„Die gelbe Taste ist übrigens die Türklingel. Sie war übrig.“', 'trocken'));
          },
        },
        look(async (c) => c.say('Eine Orgel aus goldenen Papprohren. Hinten kommt ein Kabel heraus und führt zu einem Kassettenrekorder.'), false),
      ],
    },
  },
  {
    id: 'sarg',
    box: box(COFFIN_BOX),
    texture: () => GRK.coffin,
    interact: {
      name: 'Sarg',
      points: [...front(COFFIN_BOX, 9), { x: 176, y: 24 }],
      hotspot: { x: 212, y: 20, z: 24 },
      reach: 14,
      verbs: () => [
        look(async (c) =>
          c.say(
            N('Im Sarg liegen ein Kissen, eine Decke mit kleinen Autos darauf und ein aufgeschlagenes Buch.'),
            besuchFrueh(c.state) ? RM('„Du schläfst in einem SARG?“', 'nervous') : ME('„Du schläfst in einem SARG?“'),
            CR('„Mittags. Er ist sehr gut gepolstert.“', 'trocken'),
            H1('„Und die Autos auf der Decke?“'),
            CR('„Die sind auch sehr gut gepolstert.“', 'zu'),
          ),
        ),
      ],
    },
  },
  {
    id: 'truhe',
    box: box(CHEST_BOX),
    texture: () => GRK.chest,
    interact: {
      name: 'Schatztruhe',
      points: [...right(CHEST_BOX, 9), { x: 34, y: 133 }],
      hotspot: { x: 34, y: 151, z: 24 },
      reach: 13,
      verbs: () => [withEgg('gruft', look(async (c) => c.say(N('Eine Schatztruhe mit einem Schloss aus Schokolade. Es ist abgebissen.'), H1('„Technisch gesehen ist das trotzdem ein geknacktes Schloss.“', 'skeptisch'))))],
    },
  },
  eggProp('gruft', GEGG_BOX, GRK.egg, [...right(CHEST_BOX, 9), { x: 34, y: 133 }], { x: GR.egg.x, y: GR.egg.y, z: 30 }),
  {
    id: 'ritter',
    box: box(STATUE_BOX),
    texture: () => GRK.statue,
    tall: true,
    interact: {
      name: 'Steinerner Ritter',
      points: [{ x: 36, y: 45 }, { x: 57, y: 26 }],
      hotspot: { x: 36, y: 24, z: 62 },
      reach: 13,
      verbs: () => [look(async (c) => c.say(N('Ein Ritter aus Stein. Er blickt seit Jahrhunderten in die Ferne, und zwar mit einem Papierhut auf dem Kopf.'), CR('„Er hatte Geburtstag.“', 'trocken'), ME('„Wann denn?“'), CR('„Ich habe nie gefragt. Deshalb trägt er ihn vorsichtshalber immer.“')))],
    },
  },
  ...PAPP.map(
    (p, i): PropDef => ({
      id: `pappe${i}`,
      box: box(standeeBox(i)),
      texture: () => [GRK.s0, GRK.s1, GRK.s2][i],
      interact: {
        name: p.name,
        points: around(standeeBox(i), 10),
        hotspot: { x: GR.standees[i].x, y: GR.standees[i].y, z: 34 },
        reach: 12,
        verbs: () => [look(async (c) => c.say(p.text))],
      },
    }),
  ),
  {
    id: 'drama',
    box: box(DRAMA_BOX),
    texture: () => GRK.drama,
    interact: {
      name: 'Drama-Regler',
      points: around(DRAMA_BOX, 10),
      hotspot: { x: 91, y: 152, z: 34 },
      reach: 13,
      verbs: ({ state: s }) => [
        {
          id: 'use',
          label: s.flag('k3.ruhe') ? 'Auf „elf“ drehen' : 'Leiser drehen',
          primary: true,
          run: async (c) => {
            const quiet = !c.state.flag('k3.ruhe');
            c.sfx('dial');
            c.setFlag('k3.ruhe', quiet);
            const da = besuchFrueh(c.state);
            if (quiet)
              await c.say(
                N('Das Flackern hört auf. Man sieht jetzt, dass die Mauern aus Pappe sind und dass jemand jeden Stein einzeln gemalt hat.'),
                ...(da ? [RM('„Danke. Wirklich. DANKE.“', 'soft'), VT('“Put it back.”', 'Mach es wieder an.', 'deadpan')] : []),
                CR('„So gefällt es mir auch. Aber sagt es der Orgel nicht.“', 'freude'),
              );
            else {
              await donner(c);
              await c.say(CR('„Elf. Ein Klassiker.“', 'trocken'), ...(da ? [VT('“Better.”', 'Besser.', 'amused')] : []));
            }
          },
        },
        look(async (c) => c.say('Ein Pult mit einem einzigen Regler: DRAMA. Links steht „viel“, rechts steht „elf“. Jemand hat noch eine Zwölf danebengeritzt.'), false),
      ],
    },
  },
  {
    id: 'schrift',
    box: { x0: 0, y0: 6, z0: 60, x1: 1, y1: 58, z1: 82 },
    texture: null,
    embedded: true,
    interact: {
      name: 'Uralte Inschrift',
      points: [{ x: 16, y: 58 }],
      hotspot: { x: 0, y: 40, z: 88 },
      reach: 14,
      verbs: () => [look(async (c) => c.say(N('In die Mauer ist eine uralte Inschrift geritzt: WER DIES LIEST, KANN LESEN.'), HZ('„Ich kann LESEN!“', 'froh')))],
    },
  },
];

export const gruft = k3Room({
  id: 'gruft',
  title: 'Gruft',
  L: GR.L,
  W: GR.W,
  bg: GRK.bg,
  lighting: GR_LIGHTING,
  lightingKey: (s) => (s.flag('k3.ruhe') ? 'ruhe' : 'drama'),
  jobs: gruftJobs,
  props,
  solids: () => [rect(ORGAN_BOX), rect(GTABLE_BOX), rect(COFFIN_BOX), rect(CHEST_BOX), rect(STATUE_BOX), rect(DRAMA_BOX), ...[0, 1, 2].map((i) => rect(standeeBox(i)))],
  arrivals: GR.arrivals,
  exits: [{ id: 'archiv', rect: { x0: 0, y0: 76, x1: 8, y1: 100 }, approach: { x: 4, y: 88 }, to: 'archiv', arrival: 'fromGruft' }],
  doors: [{ exit: 'archiv', name: 'Zurück ins Archiv', box: [-1, GR.door.y0, 0, 1, GR.door.y1, GR.door.h], hotspot: { x: 0, y: 88, z: 46 }, look: 'Hinter dem Bogen wird es wieder warm und undramatisch.' }],
  ambience: () => 'none',
  status: (s) => `RAUM 2 · ${gruftDone(s) ? 'ALLE AUFGESTANDEN' : 'DRAMA: ' + (s.flag('k3.ruhe') ? 'VIEL' : 'ELF')} · ${spielmarken(s)}`,
  cast: [
    crowSpot(CROW),
    visitorSpot('r3mi', RM_AT, besuchFrueh, remiStage3, remiTopics3),
    visitorSpot('vtgm', VT_AT, besuchFrueh, vtgmStage3, vtgmTopics3),
  ],
  onEnter: async (c) => {
    c.app.audio.music('gruft');
    const s = c.state;
    if (!s.flag('k3.gruft')) return intro(c);
    if (gruftDone(s) && !s.flag('k3.m2')) return nachher(c);
  },
});

/** Who comes in with a scene of this room (`addActor`): drawn ahead of it (see bakeQueue), not in the middle of that scene. */
gruft.guests = ['r3mi', 'vtgm'];
