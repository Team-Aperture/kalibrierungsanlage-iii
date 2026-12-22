/** The little book in the tin on the roof: what is in it already and what one can add. */

import type { Trade } from '../../state/types';
import type { K2Data } from '../../state/types';

/** Page one, as H1 and HATZZ left it on the last evening of the Vorab-Lauf. */
export const PAGE: string[] = [
  '1. EINTRAG',
  'Geprüft: diese Dose. Ergebnis: Sie ist trocken, sie ist dicht, und der Deckel klemmt nicht.',
  'Ich habe nichts gefunden, was man verbessern müsste. Ich schreibe das auf, weil mir das noch nie passiert ist.',
  'An die Person, die das hier liest: Du hast etwas gesucht, obwohl du nicht wissen konntest, ob es etwas zu finden gibt. Das können nicht viele.',
  'H1',
  '',
  '2. EINTRAG!!!',
  'HALLO!!! Du hast sie gefunden!!! War es schwer? War es leicht? War dir kalt?',
  'Wir waren zuerst hier, aber das zählt nicht, wir haben sie ja selbst versteckt! Also bist DU zuerst hier!!!',
  'HATZZ',
  'PS: H1 sagt, ich soll nicht so viele Ausrufezeichen machen. Das hier SIND wenige.',
];

/** What the player can write underneath (index = `k2.log.entry`). */
export const ENTRIES: string[] = [
  'Gefunden. Danke, dass ihr sie versteckt habt.',
  'Ich hatte Hilfe. Das war das Beste daran.',
  'Zum dritten Mal in diesem Haus. Zum ersten Mal auf dem Dach.',
  'Es war HEISS. HATZZ hat fast nichts verraten.',
];

export const TRADE_LABEL: Record<Trade, string> = {
  fahrschein: 'den Fahrschein von gestern Abend',
  schraube: 'eine Schraube aus H1s Sammlung',
  tannenzapfen: 'einen Tannenzapfen vom Dach',
};
/** On the ending's record. */
export const TRADE_NAME: Record<Trade, string> = {
  fahrschein: 'ein Fahrschein, 21 Uhr 40, einfache Fahrt',
  schraube: 'eine Schraube, geprüft von H1',
  tannenzapfen: 'ein Tannenzapfen, geflogen',
};

/** The page with everything on it that has been written so far. */
export function pageFor(log: K2Data['log']): string[] {
  if (log.entry === null) return PAGE;
  return [...PAGE, '', '3. EINTRAG', ENTRIES[log.entry], ...(log.trade ? [`Dabeigelegt: ${TRADE_NAME[log.trade]}.`] : [])];
}
