/**
 * KAPITEL 2 · PLACE 2 – PRÜFSTRECKE (Ebene 0). Where H1-HATZZ tried everything out before
 * anybody else was let in. The player steers both keys down two mirrored lanes with one
 * lever (Rätsel 2) and gets the Prüfsiegel. The room is also their little museum: the
 * first [ MENÜ ] button, two signs that once meant something else than they said, a box
 * full of answered notes and a shelf that still stands in front of an Archivarm.
 */

import { VL } from '../../../content/rooms/k2.layout';
import { H1, HZ, ME, N, SYS } from '../../../content/k1/lines';
import { ARM_BOX, DESK_BOX, MENU_BOX, PRESS_BOX, SHELF_BOX, VCRATES_BOX, VL_LIGHTING, VLK, vorablaufJobs } from '../../../art/rooms/k2/vorablauf';
import type { GameState } from '../../../state/gameState';
import type { Line } from '../../../ui/dialogue';
import { openGleich } from '../../k2/panels';
import type { ScriptCtx } from '../../script';
import type { PropDef } from '../types';
import { around, box, fly, hasLenses, hasSeal, k2Room, look, mangel, rect, say, staged, troupe } from './common';

const LANE_A = (VL.lanes.a.y0 + VL.lanes.a.y1) / 2;
const LANE_B = (VL.lanes.b.y0 + VL.lanes.b.y1) / 2;
/** The track: nobody walks across it who has feet. */
const TRACK = { x0: VL.lanes.x0 - 3, y0: VL.lanes.a.y0 - 3, x1: VL.lanes.x1 + 3, y1: VL.lanes.b.y1 + 3 };
const aside = (s: GameState): boolean => s.flag('k2.regal');
/** In front of the two chamber doors. */
const DOORS_AT = (VL.doors.y0 + VL.doors.y1) / 2;
const shelfRect = (s: GameState) => {
  const r = rect(SHELF_BOX);
  return aside(s) ? { ...r, y0: r.y0 - VL.shelfAside, y1: r.y1 - VL.shelfAside } : r;
};

function placeShelf(c: ScriptCtx, k: number): void {
  const d = VL.shelfAside * k;
  const b = box(SHELF_BOX);
  c.scene.movePropTo('shelf', { ...b, y0: b.y0 - d, y1: b.y1 - d }, VLK.shelf, { dx: Math.round(d), dy: -Math.round(d / 2) });
}

// ---------------------------------------------------------------- arrival

async function arrival(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    void c.panTo({ x: 160, y: 96, z: 14 }, rm ? 200 : 1300);
    await Promise.all([fly(c, 'hatzz', 98, 54, { face: 'se' }), fly(c, 'h1', 76, 42, { face: 'se' })]);
    await c.say(
      HZ('„Da ist sie! Unsere Strecke! Sie ist noch genauso eckig wie damals!“', 'froh'),
      H1('„Hier haben wir beim Vorab-Lauf gewohnt. Also, gearbeitet. Aber so lange am Stück, dass man ruhig ‚gewohnt‘ sagen darf.“'),
      N('Zwei Bahnen liegen nebeneinander auf dem Boden, und davor steht ein Pult. Als ihr näher kommt, geht es von selbst an.'),
    );
    c.sfx('beep');
    c.look('hatzz', { x: 83, y: 104 });
    await c.say(
      SYS('PRÜFSTRECKE BEREIT. BITTE ZWEI SCHLÜSSEL AUFLEGEN.', 'PRÜFSTRECKE'),
      HZ('„Zwei Schlüssel! Damit sind wir gemeint!“', 'froh'),
      H1('„Das fühlt sich seltsam an. Früher standen wir hinter dem Pult und haben geprüft. Und jetzt sind wir selbst dran.“', 'skeptisch'),
      HZ('„Wer hat sich die Prüfung eigentlich ausgedacht?“'),
      H1('„Ich.“', 'traurig'),
      HZ('„Und? Ist sie schwer?“'),
      H1('„Ich war damals sehr streng.“', 'traurig'),
    );
    c.look('h1');
    c.look('hatzz');
    await c.say(
      ME('„Und was muss ich dabei machen?“'),
      H1('„Du steuerst. Ich fahre auf der hinteren Bahn und HATZZ auf der vorderen. Am Ende müssen wir beide über unserem Schlüsselloch schweben, und zwar im selben Moment. Das ist der Haken.“'),
      HZ('„Der andere Haken ist: Es gibt nur einen einzigen Hebel! Für uns beide! Und bei mir sind rechts und links vertauscht!“', 'froh'),
      ME('„Auf der Bahn?“'),
      H1('„Auf der Bahn auch.“'),
      HZ('„Hey!“', 'erstaunt'),
      H1('„Komm einfach ans Pult, wenn du so weit bist. Es gibt am Anfang eine kurze Strecke zum Üben. So streng war ich dann doch nicht.“', 'froh'),
    );
    c.setFlag('k2.vl');
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- the track

async function drive(c: ScriptCtx): Promise<void> {
  const crew = troupe(c).crew;
  // The two stay on their lanes for as long as the board is open.
  crew?.hold(true);
  try {
    c.scene.lockInput(true);
    try {
      await Promise.all([fly(c, 'h1', VL.lanes.x0 + 10, LANE_A, { face: 'se', speed: 120 }), fly(c, 'hatzz', VL.lanes.x0 + 10, LANE_B, { face: 'se', speed: 120 })]);
    } finally {
      c.scene.lockInput(false);
    }
    if (await openGleich(c)) await passed(c);
  } finally {
    crew?.hold(false);
  }
}

/** Both are in at the same moment, and the machine says something almost nice. */
async function passed(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    c.refresh();
    void c.panTo({ x: 236, y: 104, z: 14 }, rm ? 200 : 900);
    await Promise.all([fly(c, 'h1', VL.lanes.x1 - 10, LANE_A, { face: 'sw', speed: 170 }), fly(c, 'hatzz', VL.lanes.x1 - 10, LANE_B, { face: 'ne', speed: 170 })]);
    c.sfx('solved');
    c.callout('hatzz', 'ZIEL!', 1400);
    c.callout('h1', 'ZIEL.', 1400);
    void c.act('hatzz', 'freude');
    await c.wait(rm ? 400 : 1200);
    await Promise.all([fly(c, 'h1', 236, 86, { face: 'se' }), fly(c, 'hatzz', 240, 134, { face: 'se' }), c.walkTo(246, 112)]);
    c.face('E');
    await c.say(
      SYS('BEIDE IM ZIEL. GLEICHZEITIG. ERGEBNIS WIRD BERECHNET.', 'PRÜFSTRECKE'),
      N('Die Presse rattert. Dann rattert sie noch ein bisschen weiter. Es klingt, als würde sie überlegen, wie sie es den beiden sagen soll.'),
      HZ('„Das dauert ja! Ist das gut, wenn es dauert? Bestimmt ist das gut!“'),
      H1('„Oder es ist sehr schlecht, und sie sucht noch nach den richtigen Worten.“', 'skeptisch'),
    );
    c.sfx('ratchet');
    await c.wait(rm ? 300 : 700);
    c.sfx('thud');
    if (!rm) c.scene.cameras.main.shake(140, 0.003);
    void c.act('h1', 'schreck');
    await c.wait(rm ? 200 : 500);
    await c.say(
      SYS('GEPRÜFT. ZUSTAND: GEHT NOCH.', 'PRÜFSTRECKE'),
      N('Einen Moment lang ist es still. Du weißt nicht genau, ob man da jetzt gratuliert.'),
      HZ('„GEHT NOCH! H1! Wir GEHEN noch!“', 'froh'),
      H1('„Sie hat ‚geht noch‘ gesagt. Über uns.“', 'erstaunt'),
      ME('„Ist das gut?“'),
      H1('„Diese Maschine hat in ihrem ganzen Leben noch nie etwas Netteres gesagt.“', 'froh'),
      N('Unten aus der Presse fällt eine Blechplakette. Sie ist noch warm. GEPRÜFT IM GLEICHSCHRITT steht darauf.'),
      HZ('„Ich trag sie! Ich trag sie, ich trag sie, ich trag sie!“', 'froh'),
      H1('„Wir haben beide keine Taschen, HATZZ.“'),
      N('Zwei Augen, ein bernsteinfarbenes und ein grünes, wandern langsam zu deiner Pullovertasche.'),
      ME('„Na, gebt schon her.“'),
    );
    c.give('siegel');
    c.setFlag('k2.siegel');
    await c.say(
      ...(hasLenses(c.state)
        ? [H1('„Siegel: haben wir. Linsen: haben wir. Auf meiner Liste stehen jetzt nur noch eine Tür und ein Dach.“', 'froh'), HZ('„Lichthof! Ebene zwei! Ganz nach oben! Schnell, bevor die Tür es sich anders überlegt!“', 'froh')]
        : [H1('„Das Siegel haben wir. Fehlen noch die vier Linsen. Das Fundbüro ist eine Ebene höher, auf Ebene eins.“'), HZ('„Aufzug! Wir fahren wieder Aufzug! Das ist der beste Abend seit dem Sommer!“', 'froh'), H1('„Den Rest seit dem Sommer haben wir verschlafen.“'), HZ('„Trotzdem!“', 'froh')]),
    );
    await c.followPlayer(rm ? 200 : 700);
  });
}

// ---------------------------------------------------------------- the little museum

/** A longer exchange the first time, one sentence afterwards. */
const memory =
  (flag: string, first: Line[], later: string) =>
  async (c: ScriptCtx): Promise<void> => {
    if (c.state.flag(flag)) return void (await c.say(later));
    c.look('h1');
    c.look('hatzz');
    await c.say(...first);
    c.setFlag(flag);
  };

const tally = memory(
  'k2.sah.striche',
  [
    N('Eine Tafel voller Striche, immer fünf in einem Bündel. Oben sind sie wie mit dem Lineal gezogen. Weiter unten werden sie schräger, und die letzten sind wohl im Vorbeifliegen entstanden.'),
    H1('„Die oberen sind von mir. So oft haben wir am ersten Tag jemanden gegen die Wand gesteuert.“'),
    ME('„Und die unteren?“'),
    HZ('„Die sind von mir! Da hatte ich gerade keine Zeit!“', 'froh'),
    ME('„Und am zweiten Tag?“'),
    H1('„Da haben wir aufgehört zu zählen. Es war nicht gut für die Stimmung.“'),
  ],
  'Siebzig Versuche an einem einzigen Tag, sauber gezählt und immer unordentlicher aufgemalt.',
);

const board = memory(
  'k2.sah.fragmente',
  [
    N('Eine Tafel mit sieben Haltern. In fünf davon steckt etwas, zwei sind leer. Darüber steht: DA FEHLEN NOCH ZWEI.'),
    H1('„Am Anfang stand da nur: ‚Da fehlen Fragmente.‘ Ich habe gesagt: ‚Ach so, das ist noch nicht fertig gebaut.‘ Und dann sind wir wieder gegangen.“', 'traurig'),
    HZ('„Dabei waren WIR noch nicht fertig! Wir hätten weitersuchen sollen!“'),
    H1('„Jetzt steht eine Zahl dabei. Eine Zahl ist so ziemlich das Freundlichste, was man auf ein Schild schreiben kann.“', 'froh'),
  ],
  'DA FEHLEN NOCH ZWEI. Es ist ein gutes Gefühl, wenn ein Schild genau sagt, was es will.',
);

const notice = memory(
  'k2.sah.schild',
  [
    N('Ein gelbes Schild: EINER DAVON STIMMT NICHT. Darunter klebt ein weißer Streifen, und auf dem steht mit rotem Stift: ES WAREN 2.'),
    HZ('„Da haben wir den einen gesucht! Und wir haben ihn gefunden! Ganz schnell sogar!“', 'froh'),
    H1('„Und dann ging es trotzdem nicht. Es war nämlich noch ein zweiter falsch. Das stand nur nirgends.“'),
    ME('„Das ist ja gemein.“'),
    H1('„Es war keine Absicht, da hat sich nur jemand verzählt. Aber man hält sich so lange für dumm, bis man das weiß.“', 'traurig'),
    HZ('„Ich nicht! Ich hab gleich gesagt: Das Schild lügt!“'),
    H1('„Das sagst du bei jedem Schild.“'),
    HZ('„Und diesmal hat es gestimmt!“', 'froh'),
  ],
  'EINER DAVON STIMMT NICHT. ES WAREN 2. Du findest, jedes Schild sollte so einen Streifen bekommen dürfen.',
);

const crates = memory(
  'k2.sah.zettel',
  [
    N('In der großen Kiste mit der Aufschrift VORAB liegen Hunderte von Zetteln. Die meisten sind sehr ordentlich beschrieben. Dazwischen liegen welche, die fast nur aus Ausrufezeichen bestehen.'),
    H1('„Das sind unsere. Ich wusste gar nicht, dass die jemand aufgehoben hat.“', 'erstaunt'),
    N('Du drehst einen um. Auf der Rückseite steht in einer fremden Handschrift: „Erledigt.“ Auf dem nächsten auch. Und auf manchen steht: „Erledigt. Danke!“'),
    HZ('„H1? Du sagst ja gar nichts.“'),
    H1('„Ich prüfe noch. … Es steht auf allen, HATZZ. Es steht wirklich auf jedem einzelnen.“', 'erstaunt'),
    HZ('„Sogar auf dem, wo ich nur ‚AUA‘ draufgeschrieben hab?“'),
    N('Du suchst ihn heraus. „Erledigt“, steht hinten drauf. „Kante abgerundet. Danke!“'),
  ],
  'Die Kiste mit den beantworteten Zetteln. H1 hat sie heimlich noch einmal nachgezählt. Es sind immer noch alle.',
);

async function menuLook(c: ScriptCtx): Promise<void> {
  if (c.state.flag('k2.sah.menue')) return void (await c.say('Der erste [ MENÜ ]-Knopf der Welt. Pappe und Filzstift, in einem Glaskasten auf einem Sockel.'));
  c.look('h1');
  c.look('hatzz');
  await c.say(
    N('Auf einem Sockel steht ein Glaskasten, und darin ein Stück Pappe. Mit Filzstift hat jemand daraufgeschrieben: [ MENÜ ].'),
    HZ('„UNSER KNOPF! Den hab ich gemalt! Ganz allein! H1 hat nur die Klammern gemacht!“', 'froh'),
    H1('„Beim Vorab-Lauf gab es am Anfang keinen Weg zurück ins Menü. Man war drin, und dann war man drin.“'),
    HZ('„Also hab ich in jedem Raum gefragt: ‚Und wie kommt man hier wieder raus?‘ In JEDEM!“'),
    H1('„Irgendwann haben wir uns selbst einen Knopf gebastelt und an die Wand gelehnt. Am nächsten Tag klebte ein Zettel daran: ‚Heute: Erbsensuppe.‘ Das war ein Missverständnis.“'),
    ME('„Und dann?“'),
    H1('„Eine Woche später hing in jedem Raum ein echter.“', 'froh'),
    ME('„Den hab ich bestimmt hundertmal gedrückt.“'),
    HZ('„HUNDERTMAL! Hast du das gehört, H1? HUNDERTMAL!“', 'froh'),
  );
  c.setFlag('k2.sah.menue');
}

async function pressMenu(c: ScriptCtx): Promise<void> {
  c.sfx('click');
  await c.say('Du tippst auf die Pappe, nur so zum Spaß. Es ist ein Stück Karton. Es kann überhaupt nicht funktionieren.');
  // It works.
  window.setTimeout(() => {
    if (c.alive) c.app.pause();
  }, 260);
}

async function pushShelf(c: ScriptCtx): Promise<void> {
  const rm = c.settings.reducedMotion;
  await staged(c, async () => {
    await c.walkTo(24, 126);
    c.face('W');
    await Promise.all([fly(c, 'h1', 48, 112, { face: 'nw' }), fly(c, 'hatzz', 44, 146, { face: 'nw' })]);
    c.look('h1', { x: 8, y: 140 });
    c.look('hatzz', { x: 8, y: 140 });
    await c.say(N('Du stemmst dich gegen das Regal. Es quietscht, als hätte es sich diesen Ton jahrelang aufgehoben. Dann gibt es nach.'));
    c.sfx('slat', { volume: 0.7, rate: 0.6 });
    const steps = rm ? 1 : 18;
    for (let i = 1; i <= steps; i++) {
      placeShelf(c, i / steps);
      if (i % 6 === 0) c.sfx('slat', { volume: 0.5, rate: 0.5 + i * 0.01 });
      await c.wait(rm ? 100 : 70);
    }
    c.sfx('thud', { volume: 0.5 });
    c.setFlag('k2.regal');
    await c.wait(rm ? 200 : 700);
    await c.say(
      N('Dahinter kommt ein ganzer Archivarm zum Vorschein, vom Sockel bis zum Greifer. Er streckt sich, einmal in jede Richtung. Dann winkt er.'),
      HZ('„ER WINKT! H1, er winkt! Und er ist GANZ!“', 'froh'),
      H1('„So sieht er also aus. Weißt du, wie lange ich mich das gefragt habe?“', 'erstaunt'),
      ME('„Seit dem Vorab-Lauf?“'),
      H1('„Seit dem Vorab-Lauf. Auf dem Zettel stand: ‚Bitte das Regal ein Stück zur Seite schieben.‘ Es ist wirklich nur ein Stück.“', 'froh'),
      HZ('„Das sollten wir viel öfter machen! Einfach mal was zur Seite schieben und gucken, wer dahinter wohnt!“', 'froh'),
    );
  });
}

const props: PropDef[] = [
  {
    id: 'desk',
    box: box(DESK_BOX),
    texture: () => VLK.desk,
    interact: {
      name: 'Steuerpult',
      points: [
        { x: 64, y: 104 },
        { x: 83, y: 82 },
        { x: 83, y: 126 },
      ],
      hotspot: { x: 83, y: 104, z: 38 },
      verbs: (ctx) =>
        hasSeal(ctx.state)
          ? [say('Das Pult mit dem einen Hebel für zwei Schlüssel. Auf der Anzeige steht jetzt: DANKE FÜRS FAHREN. Darunter, etwas kleiner: DIE BOHNERWACHSDOSEN WAREN SCHNELLER.')]
          : [
              { id: 'use', label: 'Steuern', primary: true, run: drive },
              look(async (c) => c.say('Ein Pult mit einem einzigen Hebel und zwei Lämpchen, einem gelben und einem grünen. Auf einem Klebestreifen steht: BEIDE GLEICHZEITIG. Das ‚gleichzeitig‘ ist dreimal unterstrichen.'), false),
            ],
    },
  },
  {
    id: 'press',
    box: box(PRESS_BOX),
    texture: () => VLK.press,
    interact: {
      name: 'Siegelpresse',
      points: around(PRESS_BOX, 9),
      hotspot: { x: 285, y: 104, z: 48 },
      verbs: (ctx) => [
        say(
          hasSeal(ctx.state)
            ? 'Die Presse ist noch warm. Das kleine Zählwerk an der Seite steht jetzt auf 2. Das erste Siegel haben damals die Bohnerwachsdosen bekommen.'
            : 'Eine Stempelpresse. Sie gibt ein Siegel heraus, sobald zwei Schlüssel gleichzeitig im Ziel sind. Das kleine Zählwerk an der Seite steht auf 1.',
        ),
      ],
    },
  },
  {
    id: 'menu',
    box: box(MENU_BOX),
    texture: () => VLK.menu,
    interact: {
      name: 'Glaskasten',
      points: [
        { x: 119, y: 49 },
        { x: 103, y: 33 },
        { x: 135, y: 33 },
      ],
      hotspot: { x: 119, y: 33, z: 40 },
      verbs: (ctx) => [look(menuLook), ...(ctx.state.flag('k2.sah.menue') ? [{ id: 'use', label: '[ MENÜ ] drücken', run: pressMenu }] : [])],
    },
  },
  {
    id: 'shelf',
    box: box(SHELF_BOX),
    texture: () => VLK.shelf,
    tall: true,
    interact: {
      name: 'Aktenregal',
      points: [
        { x: 24, y: 112 },
        { x: 24, y: 126 },
      ],
      hotspot: { x: 10, y: 112, z: 68 },
      reach: 14,
      verbs: (ctx) =>
        aside(ctx.state)
          ? [say('Ein Regal voller Ordner. Es steht jetzt ein Stück weiter rechts, und das war offenbar alles, was gefehlt hat.')]
          : [
              look(
                memory(
                  'k2.sah.regal',
                  [
                    N('Ein Regal voller Ordner. Dahinter guckt ein halber Greifarm hervor, wie jemand, der Verstecken spielt und den keiner suchen kommt.'),
                    H1('„Das ist der Übungsarm. Genau so sah es damals auch in Sektor 8 aus: vorne Regal, hinten Arm.“'),
                    HZ('„Hier hat wohl keiner unseren Zettel gelesen!“', 'traurig'),
                    H1('„Hier haben wir auch keinen hingehängt. Hier haben wir ja geübt.“'),
                  ],
                  'Das Regal steht immer noch vor dem Greifarm. Es ist nicht einmal besonders schwer.',
                ),
              ),
              { id: 'use', label: 'Zur Seite schieben', run: pushShelf },
            ],
    },
  },
  {
    id: 'arm',
    box: box(ARM_BOX),
    texture: () => VLK.arm1,
    interact: {
      name: 'Archivarm',
      points: [{ x: 26, y: 144 }],
      hotspot: { x: 9, y: 146, z: 76 },
      reach: 14,
      enabled: aside,
      verbs: () => [
        {
          id: 'use',
          label: 'Winken',
          primary: true,
          run: async (c) => {
            c.look('hatzz', { x: 8, y: 144 });
            await c.say(N('Du winkst. Der Arm winkt zurück. Du winkst mit der anderen Hand. Er hat keine andere Hand, aber man sieht, dass er darüber nachdenkt.'));
          },
        },
      ],
    },
  },
  {
    id: 'crates',
    box: box(VCRATES_BOX),
    texture: () => VLK.crates,
    interact: { name: 'Kiste VORAB', points: [{ x: 70, y: 172 }, { x: 40, y: 152 }], hotspot: { x: 38, y: 176, z: 32 }, reach: 14, verbs: () => [look(crates)] },
  },
  {
    id: 'tally',
    box: box([VL.tally.x0, -2, VL.tally.z0, VL.tally.x1, 0, VL.tally.z1]),
    texture: null,
    embedded: true,
    interact: { name: 'Strichliste', points: [{ x: 146, y: 14 }, { x: 98, y: 16 }], hotspot: { x: 120, y: 0, z: 74 }, reach: 14, verbs: () => [look(tally)] },
  },
  {
    id: 'board',
    box: box([VL.board.x0, -2, VL.board.z0, VL.board.x1, 0, VL.board.z1]),
    texture: null,
    embedded: true,
    interact: { name: 'Tafel „Fragmente“', points: [{ x: 180, y: 16 }], hotspot: { x: 180, y: 0, z: 76 }, reach: 14, verbs: () => [look(board)] },
  },
  {
    id: 'notice',
    box: box([VL.notice.x0, -2, VL.notice.z0, VL.notice.x1, 0, VL.notice.z1]),
    texture: null,
    embedded: true,
    interact: { name: 'Gelbes Schild', points: [{ x: 255, y: 16 }], hotspot: { x: 255, y: 0, z: 76 }, reach: 14, verbs: () => [look(notice)] },
  },
  {
    id: 'chambers',
    box: box([-2, VL.doors.y0, 0, 0, VL.doors.y1, VL.doors.h]),
    texture: null,
    embedded: true,
    interact: { name: 'Kammern 12 und 14', points: [{ x: 16, y: DOORS_AT }], hotspot: { x: 0, y: DOORS_AT, z: 52 }, reach: 14, verbs: () => [look((c) => mangel(c, 'nummer'))] },
  },
];

export const vorablauf = k2Room({
  id: 'vorablauf',
  title: 'Prüfstrecke',
  L: VL.L,
  W: VL.W,
  bg: VLK.bg,
  lighting: VL_LIGHTING,
  jobs: vorablaufJobs,
  props,
  solids: (s) => [rect(DESK_BOX), rect(PRESS_BOX), rect(MENU_BOX), shelfRect(s), { x0: 0, y0: 132, x1: 16, y1: 152 }, rect(VCRATES_BOX), TRACK],
  arrivals: VL.arrivals,
  exits: [],
  status: (s) => `EBENE 0 · PRÜFSTRECKE · PRÜFSIEGEL: ${hasSeal(s) ? 'ERTEILT' : 'FEHLT'}`,
  setup: (c) => {
    if (aside(c.state)) placeShelf(c, 1);
    let t = 0;
    let k = 1;
    return {
      // Once there is room, the arm says hello every now and then.
      update: (dt) => {
        if (!aside(c.state) || c.settings.reducedMotion) return;
        t += dt;
        const phase = t % 9;
        const want = phase < 2.4 ? [0, 1, 2, 1][Math.floor(phase / 0.2) % 4] : 1;
        if (want === k) return;
        k = want;
        c.scene.setPropBase('arm', [VLK.arm0, VLK.arm1, VLK.arm2][k]);
      },
    };
  },
  onEnter: async (c) => {
    if (!c.state.flag('k2.vl') && !hasSeal(c.state)) await arrival(c);
    else if (hasSeal(c.state) && !c.state.flag('k2.siegel')) await passed(c);
  },
});
