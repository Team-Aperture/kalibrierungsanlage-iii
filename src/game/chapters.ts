/**
 * Chapter registry. The trilogy's last game is planned in five chapters (0 = the
 * prologue). Only the chapters listed here exist; adding one means adding its rooms,
 * a start point and an entry – nothing else in the app hard-codes a chapter count.
 */

import type { ChapterId, RoomId, SaveFile } from '../state/types';

export interface ChapterDef {
  id: ChapterId;
  /** "KAPITEL 1" */
  label: string;
  /** "NACH DIR" */
  name: string;
  start: { room: RoomId; arrival: string };
}

export const CHAPTERS: ChapterDef[] = [
  { id: 0, label: 'KAPITEL 0', name: 'NULLSIGNAL', start: { room: 'wartungszelle', arrival: 'start' } },
  { id: 1, label: 'KAPITEL 1', name: 'NACH DIR', start: { room: 'schleuse', arrival: 'k1start' } },
  { id: 2, label: 'KAPITEL 2', name: 'VIER AUGEN', start: { room: 'werkstatt', arrival: 'fromLift' } },
  { id: 3, label: 'KAPITEL 3', name: 'NOCH EINE RUNDE', start: { room: 'fluegelc', arrival: 'start' } },
  { id: 4, label: 'KAPITEL 4', name: 'BITTE WENDEN', start: { room: 'foyer', arrival: 'start' } },
];

export function chapterDef(id: ChapterId): ChapterDef {
  return CHAPTERS.find((c) => c.id === id) ?? CHAPTERS[0];
}

export function nextChapter(id: ChapterId): ChapterDef | null {
  return CHAPTERS.find((c) => c.id === id + 1) ?? null;
}

/** A chapter can be played once the one before it was completed (or it was already started). */
export function chapterUnlocked(file: SaveFile, id: ChapterId): boolean {
  if (id === 0) return true;
  if (file.slots[id]) return true;
  const prev = file.slots[(id - 1) as ChapterId];
  return !!prev?.chapterComplete;
}
