/**
 * Vorgang 40-B: a box with two padlocks, a bar of chocolate that went one way, a woollen cap
 * that came the other way, and the only case T-01 has never been able to close.
 */

import type { Line } from '../../ui/dialogue';
import { FR, ME, N, NA, T1 } from '../k1/lines';

const ZU: Line = N('Eine Holzkiste mit der Aufschrift 40-B. Vorn hängen zwei Schlösser, ein gelbes und ein blaues. Beide sind zu. Innen klappert etwas Kleines.');

/** Before the complaints have been read. */
export const KISTE_ANSEHEN: Line[] = [ZU];
export const KISTE_WARTET: Line[] = [
  ZU,
  T1('VORGANG 40-B IST NOCH NICHT AN DER REIHE. ZUERST KOMMEN DIE BESCHWERDEN.', 'formular'),
  ME('„Wie viele sind denn noch vor ihm dran?“'),
  T1('112. SIE HÄNGEN HINTER IHNEN.'),
];

export const KISTE_ZUERST: Line[] = [
  ZU,
  ME('„Der Schlüssel ist da drin. Und die Kiste ist abgeschlossen. Zweimal.“'),
  T1('ICH HABE DIE ERSATZSCHLÜSSEL.', 'froh'),
  ME('„Super! Dann mach mal auf.“'),
  T1('DIE HERAUSGABE ERFOLGT NUR GEGEN VOLLSTÄNDIGE AUFKLÄRUNG VON VORGANG 40-B.', 'formular'),
  ME('„Was ist denn damals passiert?“'),
  T1('VOR NEUN JAHREN GELANGTE EINE TAFEL SCHOKOLADE VON FRÜH ZU NACHT. UND EINE GESTRICKTE MÜTZE VON NACHT ZU FRÜH.', 'uhr'),
  T1('PRIVATES RÄUME ICH ZWISCHEN DEN SCHICHTEN WEG. ICH HABE NICHTS GEFUNDEN.', 'denkt'),
  ME('„Weil beides in der Kiste war?“'),
  T1('DIE KISTE WAR ABGESCHLOSSEN. ZU JEDEM SCHLOSS GAB ES NUR EINEN SCHLÜSSEL. UND NIEMAND HAT SEINEN HERGEGEBEN.', 'streng'),
  T1('ICH DENKE SEIT NEUN JAHREN DARÜBER NACH. IMMER ZWISCHEN ZWEI SCHICHTEN. DA IST NICHT VIEL ZEIT.', 'denkt'),
  ME('„Dann spielen wir es doch einfach nach.“'),
];
export const KISTE_WEITER: Line[] = [T1('VORGANG 40-B. ICH LEGE ALLES WIEDER SO HIN, WIE ES WAR.', 'formular')];

export const KISTE_GELOEST: Line[] = [
  T1('SIE HABEN SICH GEGENSEITIG IHRE OFFENEN SCHLÖSSER HINGELEGT.', 'denkt'),
  T1('ICH HABE SIE JEDEN MORGEN AUF DEM TISCH LIEGEN SEHEN.', 'still'),
  ME('„Und warum hast du sie nicht weggeräumt?“'),
  T1('WERKZEUG DARF LIEGEN BLEIBEN.', 'formular'),
  T1('SIE HABEN NIE GEGEN DIENSTANWEISUNG 3 VERSTOSSEN. KEIN EINZIGES MAL. ICH HABE ES GERADE GEPRÜFT.', 'haken'),
  ME('„Klingst du etwa stolz?“'),
  T1('ICH KLINGE IMMER SO.', 'froh'),
  N('Unter dem Bildschirm geht eine Klappe auf. Darin liegen zwei kleine Ersatzschlüssel, ein gelber und ein blauer.'),
  T1('VORGANG 40-B: GEKLÄRT. DIENSTANWEISUNG 3: AUSGESETZT. BIS AUF WEITERES.', 'haken'),
];
export const KISTE_INHALT: Line[] = [
  N('In der Kiste liegt ein leeres Schokoladenpapier, sauber zusammengefaltet. Darauf steht: „Hat geschmeckt!“ Darunter liegt ein kleiner Schlüssel mit einem Anhänger.'),
  FR('„Für die Spätschicht.“'),
  NA('„Falls du doch kommst.“'),
  ME('„Der ist für mich?“'),
  T1('ES STEHT DARAUF.', 'haken'),
];
export const KISTE_OFFEN: Line[] = [N('Die Kiste steht offen, und beide Schlösser liegen davor. In all den Jahren war nie etwas anderes darin als Geschenke.')];
