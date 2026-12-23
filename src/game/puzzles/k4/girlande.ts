/**
 * KAPITEL 4 · FREIWILLIG „Die Girlande“ (pure logic). Words that say something else from
 * behind. Every pennant row has a clue for the front and one for the back.
 */

export interface Wimpel {
  wort: string;
  /** Clue for the word as read from the front, and for the same pennants read from behind. */
  vorn: string;
  hinten: string;
  /** Offered letters (the word's own and a few more). */
  vorrat: string;
}

export const rueck = (w: string): string => [...w].reverse().join('');
export const passtWort = (w: Wimpel, s: string): boolean => s === w.wort;
/** The right letters, but hung up from the wrong side. */
export const seitenverkehrt = (w: Wimpel, s: string): boolean => s !== w.wort && s === rueck(w.wort);

export const WIMPEL: Wimpel[] = [
  { wort: 'TOR', vorn: 'Da muss man durch.', hinten: 'Die Farbe von R-3MIs Auge.', vorrat: 'OTR' },
  { wort: 'REGAL', vorn: 'Darauf steht alles, was man noch braucht.', hinten: 'Darin steht alles, was man nicht mehr braucht.', vorrat: 'GLARE' },
  { wort: 'NEBEL', vorn: 'Darin sieht man die Hand vor Augen nicht.', hinten: 'Dafür gibt es kein Handbuch. Darum macht man es trotzdem.', vorrat: 'BLENE' },
  { wort: 'GRAS', vorn: 'Wächst, wenn man nichts tut.', hinten: 'N3-CR0W hat einen. Er sagt, es sei eine Garderobe.', vorrat: 'SARGE' },
  { wort: 'LIES', vorn: 'Was man mit Schildern tun soll.', hinten: 'Hält die Lastenbühne.', vorrat: 'SEILT' },
  { wort: 'STETS', vorn: 'Ein feines Wort für „immer“.', hinten: 'Von hinten genauso. Eben immer.', vorrat: 'TSEST' },
];
