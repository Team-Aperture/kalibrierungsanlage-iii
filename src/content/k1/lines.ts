/**
 * Dialogue shorthands. GUN1-BANDE's heads are always labelled by side
 * (links = brass ring, rechts = beak notch); V-TGM speaks English with a German
 * subtitle on every line.
 */

import type { Bild } from '../../art/schilder';
import type { Line } from '../../ui/dialogue';

export const L = (text: string, mood?: string): Line => ({ who: 'gun', side: 'links', text, mood: mood ?? 'links' });
export const R = (text: string, mood?: string): Line => ({ who: 'gun', side: 'rechts', text, mood: mood ?? 'rechts' });
export const BEIDE = (text: string, mood?: string): Line => ({ who: 'gun', side: 'beide', text, mood: mood ?? 'beide' });
export const RM = (text: string, mood?: string): Line => ({ who: 'r3mi', text, mood });
export const VT = (text: string, sub: string, mood?: string): Line => ({ who: 'vtgm', text, sub, mood });
export const ZO = (text: string, mood?: string): Line => ({ who: 'zottl', text, mood });
export const ME = (text: string): Line => ({ who: 'player', text });
export const N = (text: string): Line => ({ style: 'narration', text });
export const SYS = (text: string, speaker = 'ANLAGE'): Line => ({ style: 'terminal', speaker, text });
/**
 * Kapitel 0 is spent alone with the facility: notices on a screen, capitals only, always correct
 * and never quite helpful. `bild` picks the pictogram next to them (see art/schilder.ts).
 */
export const A = (text: string, bild: Bild = 'text'): Line => ({ who: 'anlage', style: 'terminal', speaker: 'ANLAGE', text, mood: bild });
/** The same from a single device, which shows its own pictogram. */
const GERAETE = {
  'REGAL R-2': 'dose',
  'VERTEILER V-2': 'blitz',
  KAFFEEMASCHINE: 'tasse',
  'M-3': 'person',
  LINSE: 'auge',
  GITTER: 'gitter',
  'T-07': 'funk',
  RADIO: 'note',
  'FUTTERROHR W-1': 'fisch',
} as const satisfies Record<string, Bild>;
export type Geraet = keyof typeof GERAETE;
export const G = (speaker: Geraet, text: string): Line => ({ who: 'anlage', style: 'terminal', speaker, text, mood: GERAETE[speaker] });
/** Something printed: a regulation, a form or a label, read out in full. */
export const Z = (speaker: string, text: string, paper: 'gelb' | 'blau' | 'weiss' = 'gelb'): Line => ({ who: 'zettel', speaker, text, mood: paper });
/** B-RADF1SH on the phone line (chapter 1) … */
export const BRAD = (text: string): Line => ({ who: 'brad', speaker: 'B-RADF1SH · FERNLEITUNG', text });
/** … and in person. */
export const BF = (text: string, mood?: string): Line => ({ who: 'brad', text, mood });
/** H1-HATZZ are two: H1 (amber) looks things up and down, HATZZ (mint) has already pressed the button. */
export const H1 = (text: string, mood?: string): Line => ({ who: 'h1', text, mood });
export const HZ = (text: string, mood?: string): Line => ({ who: 'hatzz', text, mood });
export const H2 = (text: string, mood?: string): Line => ({ who: 'h1hatzz', text, mood });
/** N3-CR0W, the archivist of Flügel C: calm, exact, dry. */
export const CR = (text: string, mood?: string): Line => ({ who: 'crow', text, mood });
/** The external inspector: polite, exact, a little Bavarian. `word` is what his display says meanwhile. */
export const PR = (text: string, word?: string): Line => ({ who: 'pruefer', text, mood: word });
/** Somebody who can be heard but not seen: a voice from the air duct, or one on the line from far away. */
export const VOX = (speaker: string, text: string): Line => ({ speaker, text });
/** L-UX, who watches from Sektor 3 and hardly ever needs a second word. */
export const LUX = (text: string): Line => VOX('L-UX · FERNLEITUNG', text);
