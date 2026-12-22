import type { Facing8 } from '../core/projection';

export type ChapterId = 0 | 1;

export type RoomId =
  | 'wartungszelle'
  | 'schleuse'
  // Kapitel 1
  | 'vorraum'
  | 'musterhalle'
  | 'magazin'
  | 'ruecksteg'
  | 'rangierboden'
  | 'lacknische'
  | 'hauspost'
  | 'regie';

/** Persistent door progression: LOCKED → POWERED → UNLOCKED → OPEN. */
export type DoorState = 'LOCKED' | 'POWERED' | 'UNLOCKED' | 'OPEN';

export type ItemId = 'sicherung' | 'kurbel' | 'kappe';

export interface PuzzleSave {
  /** Rotation (0…3, quarter turns clockwise) of each of the nine tiles. */
  rot: number[];
  solved: boolean;
  /** Highest hint stage revealed (0 = none). */
  hints: number;
  moves: number;
}

/** One chapter's world: everything the rooms of that chapter read and write. */
export interface SaveData {
  v: 1;
  chapter: ChapterId;
  room: RoomId;
  player: { x: number; y: number; facing: Facing8 };
  inventory: ItemId[];
  flags: Record<string, boolean>;
  doors: Record<string, DoorState>;
  puzzles: { energiepfad: PuzzleSave };
  /** Objects the player has inspected at least once. */
  seen: string[];
  playTime: number;
  chapterComplete: boolean;
  /** Help stages used in this chapter (the hint the player GIVES never counts). */
  hintsUsed: number;
  savedAt: number;
  /** Chapter-1 progress (inert in chapter 0). */
  k1: K1Data;
}

/** The whole save: one slot per chapter, and which one "Fortsetzen" resumes. */
export interface SaveFile {
  v: 2;
  current: ChapterId;
  slots: { 0?: SaveData; 1?: SaveData };
  savedAt: number;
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
