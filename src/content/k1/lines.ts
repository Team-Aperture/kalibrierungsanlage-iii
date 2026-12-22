/**
 * Dialogue shorthands. GUN1-BANDE's heads are always labelled by side
 * (links = brass ring, rechts = beak notch); V-TGM speaks English with a German
 * subtitle on every line.
 */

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
/** T-01, the terminal that runs the place: capitals only, and it always means exactly what it says. */
export const T1 = (text: string, mood?: string): Line => ({ who: 't01', style: 'terminal', text, mood });
/** What the early (yellow) and the night shift (blue) have left written down. */
export const FR = (text: string): Line => ({ who: 'frueh', text });
export const NA = (text: string): Line => ({ who: 'nacht', text });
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
/** Somebody who can be heard but not seen: a voice from the air duct, or one on the line from far away. */
export const VOX = (speaker: string, text: string): Line => ({ speaker, text });
/** L-UX, who watches from Sektor 3 and hardly ever needs a second word. */
export const LUX = (text: string): Line => VOX('L-UX · FERNLEITUNG', text);
