/**
 * Opens the boards of Kapitel 4 and keeps the save in step with every change. Every function
 * resolves with true if the puzzle was solved while its board was open.
 */

import { andere, foto } from '../../art/fotos';
import type { PixelPanel } from '../../ui/k1/panel';
import type { BoardOpts } from '../../ui/k2/draw';
import { fotoAnsicht, fotoPaar, type FotoBlatt } from '../../ui/k4/foto';
import type { Modal } from '../../ui/ui';
import { girlandePanel } from '../../ui/k4/girlande';
import { planPanel, type PlanOpts } from '../../ui/k4/plan';
import { leinePanel } from '../../ui/k4/leine';
import { bremswegPanel } from '../../ui/k4/bremsweg';
import { standpunktPanel } from '../../ui/k4/standpunkt';
import { stichprobePanel } from '../../ui/k4/stichprobe';
import { versteckPanel } from '../../ui/k4/versteck';
import { zollstockPanel } from '../../ui/k4/zollstock';
import { zweiPanel } from '../../ui/k4/zwei';
import { SEKTOR_RUNDEN } from '../../state/k4';
import type { GameApp } from '../app';
import type { GameState } from '../../state/gameState';
import { goalFor } from '../goal';
import { helpTo, showPanel } from '../k1/panels';
import { BUEHNE, RAEUME } from '../puzzles/k4/standpunkt';
import type { ScriptCtx } from '../script';
import { alleDa, plaetzeDone, fotografiert, geprobt, getroffen, geurteilt, hintenOffen, kreuzDone, ringDone, zweiteHaelfte } from './story';

// ---------------------------------------------------------------- photos

const HINTER_KAMMER =
  'Die Rückseite von Kammer 04: Balken, ein Spiegel, vier gelbe Griffe. R-3MI steht auf einer Trittleiter und leuchtet mit einer roten Taschenlampe durch ein Loch im Tuch. V-TGM steht am Mikrofon. Auf einem Turm sitzt SDBH-R. Auf den Brettern steht: Noch eine Runde mit dir? Unten rechts ist ein verschwommener gelber Ärmel.';
const SEKTOR_VORN = 'Der Wartungssektor aus KA-II. Im Textkasten steht: Klonk. Es klang, als hätte etwas aufgehört, sich zu bewegen. An der Wand hängt ein rundes Schild.';

const BLAETTER = {
  /** The oldest one: two prints glued back to back, with corners worn round. */
  kammer: (): FotoBlatt => ({
    vorn: andere('kammerVorn'),
    hinten: foto('kammer'),
    rand: 'MORGEN',
    alt: true,
    altVorn: 'Kammer 04 aus KA-I, so wie man sie von vorn gesehen hat: grüne Schrift und drei Knöpfe, flach wie ein Bildschirm. Oben links, wo sonst das Logo war, ist ein runder weißer Kopf.',
    altHinten: HINTER_KAMMER,
  }),
  // From here on they need no back: everybody has been behind the scenes ever since.
  haltestelle: (): FotoBlatt => ({
    vorn: foto('haltestelle'),
    rand: 'ABENDS',
    altVorn: 'Die Haltestelle bei Nacht, aufgenommen von Kamera 9. Du gehst gerade los, der letzte Bus fährt ab. Neben dem gelben Schild mit dem H steht ein zweites, rund und weiß. Darauf steht: HALT.',
  }),
  regie: (): FotoBlatt => ({
    vorn: foto('regie'),
    rand: 'NACHTS',
    altVorn: 'Die Regie aus Kapitel 1. R-3MI, V-TGM, GUN1-BANDE und Z0TTL-77 schauen hinter einem Tisch mit sechs kleinen Pinguinen hervor. Am Rand steht ein Mast mit einer runden weißen Scheibe. Darauf steht: SIGNAL.',
  }),
  // Kapitel 2 was one long night: Z0TTL-77 behind the counter, H1 and HATZZ in front of it, the moon over the Lichthof.
  fundbuero: (): FotoBlatt => ({
    vorn: foto('fundbuero'),
    rand: 'NACHTS',
    altVorn: 'Das Fundbüro aus Kapitel 2. Z0TTL-77 steht hinter dem Tresen, H1 und HATZZ schweben davor. An der Wand hängt eine runde weiße Uhr ohne Zeiger, mit dreizehn Strichen. Darauf steht: UHR.',
  }),
  halle: (): FotoBlatt => ({
    vorn: foto('halle'),
    rand: 'ABENDS',
    altVorn: 'Gestern Abend in Flügel C. Alle sitzen mit dem Rücken zur Kamera vor N3-CR0Ws Fernseher. Im Fenster steht ein großer runder Mond auf einem Stiel. Darauf steht: MOND.',
  }),
  /** The last one of the evening, for the empty frame. */
  gruppe: (): FotoBlatt => ({
    vorn: andere('gruppe'),
    rand: 'ALLE.',
    altVorn: 'Alle zusammen im Foyer, vor den umgedrehten Kulissen: N3-CR0W verbeugt sich, H1 und HATZZ schweben, V-TGM, R-3MI, GUN1-BANDE und Z0TTL-77 stehen vorn. R-3MI ist verwackelt. In der Mitte steht SDBH-R und versteckt sich nicht. Ganz links steht der Garderobenständer.',
  }),
  sektorVorn: (): FotoBlatt => ({ vorn: foto('sektor'), rand: 'NACHTS', altVorn: SEKTOR_VORN }),
  sektor: (): FotoBlatt => ({
    vorn: foto('sektor'),
    hinten: andere('sektorHinten'),
    rand: 'NACHTS',
    altVorn: SEKTOR_VORN,
    altHinten: 'Dieselbe Wand von hinten. R-3MI steht auf einem Bein in einem Eimer und bewegt sich nicht. V-TGM schaut zu. An der Wand hängt ein Schild: Nicht lachen.',
  }),
} as const;
export type Blatt = keyof typeof BLAETTER;

/** Opens a window above the scene. The script goes on once it has been closed again. */
function vorzeigen(c: ScriptCtx, bau: (zu: () => void) => Modal): Promise<void> {
  const { app } = c;
  return c.hold(
    new Promise((resolve) => {
      const epoch = app.worldEpoch;
      app.audio.sfx('paper');
      const m = bau(() => app.ui.closeModal(m.el));
      m.onClose = () => {
        if (epoch === app.worldEpoch) resolve();
      };
      app.ui.openModal(m);
    }),
  );
}

// ---------------------------------------------------------------- the Lageplan

/** What the old photo asks for, in the order of the day; later jobs only appear once they are due. */
export function stueckliste(s: GameState): PlanOpts['liste'] {
  const zwei = zweiteHaelfte(s);
  return [
    { text: 'Ein Schild, auf dem BITTE LEISE steht. Z0TTL-77 hat links im Rückgang ein ganzes Lager voll.', done: s.flag('k4.schild') },
    { text: 'Vier gelbe Griffe. H1 und HATZZ stehen im Rückgang am Tapeziertisch.', done: s.flag('k4.griffe') },
    // Until half time nobody knows (or admits) where these two are to be found: the list says no more than the scenes have.
    { text: zwei ? 'Eine Trittleiter. R-3MI ist im alten Sektor, hinten rechts.' : 'Eine Trittleiter. R-3MI sagt, im alten Sektor steht keine. Die Tür hinten rechts geht auf, sobald Schild und Griffe da sind.', done: s.flag('k4.leiter') },
    { text: zwei ? 'Eine Wand voller Buchstaben. N3-CR0W hängt sie auf der Bühne auf, ganz rechts.' : 'Eine Wand voller Buchstaben. Woher, weiß noch niemand. Die Bühne ganz rechts ist auch noch zu.', done: s.flag('k4.wand') },
    ...(alleDa(s) ? [{ text: 'Alle auf ihren Plätzen, so wie auf dem Foto. Der Boden auf der Bühne ist noch nass.', done: plaetzeDone(s) }] : []),
    ...(geprobt(s)
      ? [
          { text: 'Die Stelle, an der die Kamera stand. Der Bühnenplan dafür hängt am Turm.', done: kreuzDone(s) },
          { text: 'Das Foto selbst. Dafür stellst du dich auf der Bühne auf das Kreidekreuz.', done: fotografiert(s) },
        ]
      : []),
    ...(fotografiert(s) ? [{ text: 'Das Foto entwickeln. Die Dunkelkammer liegt im Rückgang hinten links.', done: ringDone(s) }] : []),
    ...(ringDone(s) ? [{ text: 'Feld neun auf dem Antrag. SDBH-R wartet damit vorn im Foyer.', done: geurteilt(s) }] : []),
  ];
}

/**
 * `danach`: a flag the running scene will set at its end. The plan is then read as if that had happened
 * already, because it is handed over in the middle of the first meeting: the store it sends the player to
 * is open on it, and „Als Nächstes“ is the line that will stand at the top of the screen afterwards.
 */
function planFor(app: GameApp, onClose: () => void, danach?: string): PixelPanel {
  // The same state with one more flag that counts. Only read from: nothing is changed, so nothing in the room follows it.
  const s = danach === undefined ? app.state : (Object.create(app.state, { flag: { value: (key: string) => key === danach || app.state.flag(key) } }) as GameState);
  const zwei = zweiteHaelfte(s);
  return planPanel({
    hier: s.room,
    offen: { hinten: hintenOffen(s), lager: getroffen(s), dunkel: fotografiert(s), sektor: zwei, buehne: zwei, klappe: zwei, vorhang: alleDa(s) },
    liste: stueckliste(s),
    next: goalFor(s),
    reducedMotion: app.settings.reducedMotion,
    onClose,
  });
}

/** The Lageplan, taken out of the bag. */
export function lageplan(app: GameApp): void {
  const p = planFor(app, () => app.ui.closeModal(p.el));
  p.onClose = () => p.destroy();
  app.audio.sfx('paper');
  app.ui.openModal(p);
}

/** Somebody holds the Lageplan up in the middle of a scene; the script goes on when it is put away. `danach`: see planFor. */
export async function zeigePlan(c: ScriptCtx, danach?: string): Promise<void> {
  c.sfx('paper');
  await showPanel(c.app, (close) => planFor(c.app, close, danach));
}

/** Holds a photo up to the player. */
export const zeigeFoto = (c: ScriptCtx, welches: Blatt, bekannt = false): Promise<void> =>
  vorzeigen(c, (onClose) => fotoAnsicht({ ...BLAETTER[welches](), reducedMotion: c.settings.reducedMotion, bekannt, onTurn: () => c.sfx('wenden'), onClose }));

/** The old photo, taken out of the bag. The player keeps it, so it can be turned over at any time. */
export function altesFoto(app: GameApp): void {
  const m = fotoAnsicht({ ...BLAETTER.kammer(), reducedMotion: app.settings.reducedMotion, bekannt: true, zu: 'Einstecken', onTurn: () => app.audio.sfx('wenden'), onClose: () => app.ui.closeModal(m.el) });
  app.audio.sfx('paper');
  app.ui.openModal(m);
}

/** The old print of Kammer 04 next to the new one; `rand` is what is pencilled on the new one's border. */
export const zeigePaar = (c: ScriptCtx, rand = ''): Promise<void> =>
  vorzeigen(c, (onClose) => fotoPaar({ alt: { vorn: foto('kammer'), rand: 'MORGEN', alt: true, altVorn: HINTER_KAMMER }, neu: { vorn: foto('kammer'), rand, altVorn: 'Dasselbe Bild noch einmal. Nur die Ecken sind noch spitz.' }, onClose }));

// ---------------------------------------------------------------- boards

interface Board {
  help: number;
  solved: boolean;
}

async function board(c: ScriptCtx, d: Board, make: (base: BoardOpts, solved: () => void) => PixelPanel): Promise<boolean> {
  const { app } = c;
  let solved = false;
  await showPanel(app, (close) =>
    make(
      {
        help: d.help,
        reducedMotion: app.settings.reducedMotion,
        sfx: (n, opts) => app.audio.sfx(n, opts),
        onHelp: (stage) => {
          d.help = stage ? helpTo(c, d.help, stage) : 0;
          app.persist(true);
        },
        onClose: close,
      },
      () => {
        d.solved = true;
        solved = true;
        app.persist();
        close();
      },
    ),
  );
  return solved;
}

export function openVersteck(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.versteck;
  return board(c, d, (base, solved) =>
    versteckPanel({
      ...base,
      round: d.round,
      plaetze: d.plaetze,
      onChange: (round, p) => {
        d.round = round;
        d.plaetze = p.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openStichprobe(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.stichprobe;
  return board(c, d, (base, solved) =>
    stichprobePanel({
      ...base,
      round: d.round,
      wahl: d.wahl,
      onChange: (round, wahl) => {
        d.round = round;
        d.wahl = wahl.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openZollstock(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.zollstock;
  return board(c, d, (base, solved) =>
    zollstockPanel({
      ...base,
      round: d.round,
      falten: d.falten,
      onChange: (round, f) => {
        d.round = round;
        d.falten = f.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

/** The practice and the Wartungssektor. */
export function openStandpunkt(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.standpunkt;
  return board(c, d, (base, solved) =>
    standpunktPanel({
      ...base,
      raeume: RAEUME.slice(0, SEKTOR_RUNDEN),
      round: d.round,
      schnuere: d.schnuere,
      ort: d.ort,
      onChange: (round, schnuere, ort) => {
        d.round = round;
        d.schnuere = schnuere.slice();
        d.ort = ort;
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

/** The same question once more, on the stage and with a mirror. */
export function openKreuz(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.kreuz;
  return board(c, d, (base, solved) =>
    standpunktPanel({
      ...base,
      raeume: [BUEHNE],
      kreuz: true,
      round: 0,
      schnuere: d.schnuere,
      ort: d.ort,
      onChange: (_, schnuere, ort) => {
        d.schnuere = schnuere.slice();
        d.ort = ort;
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openZwei(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.zwei;
  return board(c, d, (base, solved) =>
    zweiPanel({
      ...base,
      round: d.round,
      hang: d.hang,
      onChange: (round, h) => {
        d.round = round;
        d.hang = h.slice();
        c.app.persist(true);
      },
      foto: () => void zeigeFoto(c, 'kammer', true),
      onSolved: solved,
    }),
  );
}

export function openBremsweg(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.bremsweg;
  return board(c, d, (base, solved) =>
    bremswegPanel({
      ...base,
      round: d.round,
      stand: d.stand,
      zuege: d.zuege,
      onChange: (round, stand, zuege) => {
        d.round = round;
        d.stand = stand.slice();
        d.zuege = zuege;
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

export function openLeine(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.leine;
  return board(c, d, (base, solved) =>
    leinePanel({
      ...base,
      round: d.round,
      klammern: d.klammern,
      onChange: (round, k) => {
        d.round = round;
        d.klammern = k.slice();
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}

/** Voluntary: the pennants over the flats. */
export function openGirlande(c: ScriptCtx): Promise<boolean> {
  const d = c.state.k4.girlande;
  return board(c, d, (base, solved) =>
    girlandePanel({
      ...base,
      round: d.round,
      onChange: (round) => {
        d.round = round;
        c.app.persist(true);
      },
      onSolved: solved,
    }),
  );
}
