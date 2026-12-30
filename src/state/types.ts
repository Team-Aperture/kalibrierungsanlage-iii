import type { Facing8 } from '../core/projection';
import type { Seat } from '../game/puzzles/k0/welle';
import type { Punkt, Schnur } from '../game/puzzles/k4/standpunkt';
import type { Wer } from '../game/puzzles/k4/versteck';

export type ChapterId = 0 | 1 | 2 | 3 | 4;
export const CHAPTER_IDS: readonly ChapterId[] = [0, 1, 2, 3, 4];

export type RoomId =
  | 'wartungszelle'
  | 'schleuse'
  | 'pausenraum'
  // Kapitel 1
  | 'vorraum'
  | 'musterhalle'
  | 'magazin'
  | 'ruecksteg'
  | 'rangierboden'
  | 'lacknische'
  | 'hauspost'
  | 'regie'
  // Kapitel 2
  | 'werkstatt'
  | 'vorablauf'
  | 'fundbuero'
  | 'lichthof'
  | 'dach'
  // Kapitel 3
  | 'fluegelc'
  | 'archiv'
  | 'tasche'
  | 'gruft'
  | 'spielhalle'
  | 'kulisse'
  | 'mikro'
  // Kapitel 4
  | 'foyer'
  | 'rueckgang'
  | 'schilder'
  | 'sektor'
  | 'kammer'
  | 'buehne'
  | 'dunkelkammer';

/** Persistent door progression: LOCKED → POWERED → UNLOCKED → OPEN. */
export type DoorState = 'LOCKED' | 'POWERED' | 'UNLOCKED' | 'OPEN';

export type ItemId = 'ausweis' | 'sicherung' | 'tasse' | 'spindschluessel' | 'kurbel' | 'kappe' | 'siegel' | 'linsen' | 'rohling' | 'marken' | 'spiegel' | 'foto' | 'plan';

/** One chapter's world: everything the rooms of that chapter read and write. */
export interface SaveData {
  v: 1;
  chapter: ChapterId;
  room: RoomId;
  player: { x: number; y: number; facing: Facing8 };
  inventory: ItemId[];
  flags: Record<string, boolean>;
  doors: Record<string, DoorState>;
  /** Objects the player has inspected at least once. */
  seen: string[];
  playTime: number;
  chapterComplete: boolean;
  /** Help stages used in this chapter (the hint the player GIVES never counts). */
  hintsUsed: number;
  savedAt: number;
  /** Chapter-0 progress (all done in chapter 1, inert after that). */
  k0: K0Data;
  /** Chapter-1 progress (inert in the other chapters). */
  k1: K1Data;
  /** Chapter-2 progress (inert in the other chapters). */
  k2: K2Data;
  k3: K3Data;
  k4: K4Data;
}

/** The whole save: one slot per chapter, and which one "Fortsetzen" resumes. */
export interface SaveFile {
  v: 2;
  current: ChapterId;
  slots: { 0?: SaveData; 1?: SaveData; 2?: SaveData; 3?: SaveData; 4?: SaveData };
  savedAt: number;
}

/** Kapitel 0: three boards, the complaints that were settled, and how the player signed in. */
export interface K0Data {
  /** Rätsel 1 – the emergency net: devices in the order they were switched on. */
  kaffee: { round: number; on: number[]; solved: boolean; help: number };
  /** Rätsel 2 – the complaints: which one, and where its two folds are. */
  knick: { round: number; a: number; b: number; solved: boolean; help: number };
  /** Rätsel 3 – the shaft at the gate: how the discs sit. */
  welle: { round: number; seats: Seat[]; solved: boolean; help: number };
  /** Real complaints that were settled (ids). */
  erledigt: string[];
  /** „Ich bin hier als …“: which of the four answers the player has signed in with. */
  eintrag: number | null;
}

export type Reply = 'hiii' | 'tuer' | 'verschwiegen';

export interface K1Data {
  /** The answer remembered from the reunion. */
  reply: Reply | null;
  /** Wing completion order. */
  order: Array<'west' | 'ost'>;
  doppel: {
    /** Cell indices of placed pull handles. */
    handles: number[];
    rehearsed: boolean;
    solved: boolean;
    help: number;
    pulls: number;
  };
  sperr: {
    h: [number, number];
    d: [number, number];
    docked: boolean;
    help: number;
    moves: number;
  };
  reihe: {
    opening: 'L' | 'R' | null;
    trayL: 'L' | 'R' | null;
    trayR: 'L' | 'R' | null;
    solved: boolean;
    help: number;
  };
  bench: {
    /** Headpiece per slot (0 empty). */
    slots: number[];
    fair: boolean;
    rehearsals: number;
    plate: string | null;
    help: number;
  };
  /** The hint the player gives (a story event, never counted as help). */
  hint: { target: number | null; r: number | null; v: number | null; sent: boolean; help: number };
  live: { target: number | null; done: boolean };
  cube: { history: string[]; solved: boolean; help: number };
  photo: { taken: boolean; before: boolean };
}

export type Trade = 'fahrschein' | 'schraube' | 'tannenzapfen';

/** Everything Kapitel 3 has to remember about its boards. */
export interface K3Data {
  kontrast: { round: number; acts: Array<'u' | 'd' | 'l' | 'r' | '+' | '-'>; solved: boolean; help: number };
  gruft: { round: number; fights: Array<[room: number, take: 0 | 1]>; solved: boolean; help: number };
  spring: { round: number; setup: Array<'feder' | 'schild' | 'brett' | null>; solved: boolean; help: number; runs: number };
  verben: { round: number; moves: Array<[verb: string, to: string, with_?: string]>; solved: boolean; help: number };
  mikro: { round: number; game: number; solved: boolean; help: number; wrong: number };
  passwort: { round: number; entry: Array<number | null>; solved: boolean; help: number; tries: number };
  zuzweit: { round: number; gos: Array<'u' | 'd' | 'l' | 'r' | 'w'>; solved: boolean; help: number };
  /** The unreleased cabinet; optional. */
  dunkel: { solved: boolean; visits: number };
  /** Easter eggs found. */
  eier: string[];
  /** What the player left in the Zwischenspeicher. */
  gabe: 'tipp' | 'zeichnung' | 'zwieback' | null;
}

/** Everything Kapitel 4 has to remember about its boards. */
export interface K4Data {
  /** Rätsel 1 – who is behind which flat. */
  versteck: { round: number; plaetze: Array<Wer | null>; solved: boolean; help: number };
  /** Rätsel 2 – the signs chosen to be turned. */
  stichprobe: { round: number; wahl: number[]; solved: boolean; help: number };
  /** Rätsel 3 – the joints of the folding ruler. */
  zollstock: { round: number; falten: boolean[]; solved: boolean; help: number };
  /** Rätsel 4 – strings over the floor plan, and the tile the camera stands on (Wartungssektor) … */
  standpunkt: { round: number; schnuere: Schnur[]; ort: Punkt | null; solved: boolean; help: number };
  /** … and once more on the stage, with a mirror. */
  kreuz: { schnuere: Schnur[]; ort: Punkt | null; solved: boolean; help: number };
  /** Rätsel 5 – which board hangs where. */
  zwei: { round: number; hang: number[]; solved: boolean; help: number };
  /** Rätsel 6 – where the player thinks the mirrors are („.“, „/“ or „\“ for every cell), and from where beams have been sent. */
  raster: { round: number; plan: string; proben: number[]; solved: boolean; help: number };
  /** Rätsel 7 – the prints on the line. */
  leine: { round: number; klammern: Array<string | null>; solved: boolean; help: number };
  /** Optional – words with two sides. */
  girlande: { round: number; solved: boolean; help: number };
  /** Things the player has looked behind. */
  rueckseiten: string[];
  /** „Für wen?“ – the answer in field nine. */
  fuerWen: 'spieler3' | 'naechste' | 'uns' | null;
}

export interface K2Data {
  /** Rätsel 1 – screws: which clamp, and the jumps made on it (from, to). */
  platte: { round: number; jumps: Array<[number, number]>; solved: boolean; help: number };
  /** Rätsel 2 – the two in step: which course, and the way walked so far. */
  gleich: { round: number; steps: string[]; solved: boolean; help: number };
  /** Rätsel 3 – lockers: which wall, and what H1 and HATZZ are to open. */
  fach: { round: number; picks: number[]; solved: boolean; help: number; tries: number };
  /** Rätsel 4 – the chandelier: what hangs where (−1 = nothing). */
  leuchter: { round: number; hang: number[]; solved: boolean; help: number };
  /** Rätsel 5 – the four-eyes lock: pin heights (0 = not set) and pencil notes (bit per height). */
  schloss: { round: number; pins: number[]; notes: number[]; solved: boolean; help: number };
  /** Rätsel 6 – the freight platform: the trips so far. */
  buehne: { round: number; trips: string[][]; solved: boolean; help: number };
  /** Optional – the imprint. */
  abdruck: { round: number; solved: boolean; wrong: number; help: number };
  /** Oddities found on the way (ids). */
  maengel: string[];
  /** What the player said when HATZZ wanted to pull the lever. */
  hebel: 'ja' | 'nein' | null;
  /** The logbook on the roof. */
  log: { entry: number | null; trade: Trade | null };
}

export interface Settings {
  v: 1;
  crt: number; // 0…1
  flicker: boolean;
  reducedMotion: boolean;
  volume: number; // 0…1
  muted: boolean;
  joystick: boolean;
  /** Shows the current goal under the status bar. */
  goals: boolean;
  textSpeed: number; // characters per second, 0 = instant
  /** Performance mode: no CRT overlay, fewer particles. */
  lite: boolean;
  /** Set once the automatic frame-rate check has run on this device. */
  perfChecked: boolean;
}
