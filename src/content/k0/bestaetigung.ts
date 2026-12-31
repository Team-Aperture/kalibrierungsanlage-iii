/**
 * Kapitel 1, back at the desk: the facility has confirmed in writing that the player is there.
 * It has taken its time, and there is a postscript.
 */

import { eintrag, inAkte } from '../../game/k0/story';
import type { GameState } from '../../state/gameState';
import type { Line } from '../../ui/dialogue';
import { A, G, L, ME, N, R, Z } from '../k1/lines';
import { LOB } from './beschwerden';
import { EINTRAG_ALS } from './pult';

/** Behind Schleuse 0-2 there are two heads and one body, and M-3 has counted them. */
export const ANZEIGE: Line[] = [N('Der linke Kopf schaut an dir vorbei zur Wand. Dort hängt eine kleine Anzeige.'), L('„Was steht da?“'), R('„Zweieinhalb.“'), L('„Und wer ist der Halbe?“'), R('„Na, nach dir.“')];
export const ANZEIGE_M3: Line[] = [
  G('M-3', 'SIE: 1. ZWEI KÖPFE AUF EINEM KÖRPER: 1 ½. M-3 ARBEITET EINWANDFREI.'),
  ME('„Ach, DESHALB zweieinhalb.“'),
  N('Hinter dir rattert es. Aus dem Pult schiebt sich ganz langsam ein Streifen Papier.'),
];

const KOMMT: Line[] = [N('Aus dem Pult hängt ein langer Papierstreifen. Er ist noch warm.'), A('BESTÄTIGUNG IHRER ANMELDUNG. BITTE BEWAHREN SIE SIE GUT AUF. ES IST DIE ERSTE.', 'formular')];
/** What the facility has made of the four answers. */
const ALS: Line[][] = [
  [A('ANGEMELDET ALS: BESUCH. ERLAUBTE DAUER: SOLANGE SIE MÖCHTEN.', 'person'), ME('„Steht das wirklich so im Formular?“'), A('ES WURDE EIN NEUES GEDRUCKT.', 'haken')],
  [A('ANGEMELDET ALS: JEMAND, DER GERN HELFEN MÖCHTE. DAS FELD STEHT JETZT IN ALLEN FORMULAREN.', 'formular'), ME('„In allen?“'), A('MAN WEISS JA NIE, WER NOCH KOMMT.', 'text')],
  [A('ANGEMELDET ALS: TESTPERSON AUSSER DIENST. ERSTER RÜCKFALL: NACH ELF MINUTEN.', 'uhr'), ME('„Was denn für ein Rückfall?“'), A('SIE HABEN AN DER SCHLEUSE GERÜTTELT, OB SICH ETWAS BEWEGT.', 'auge')],
  [A('ANGEMELDET ALS: ICH. VERWECHSLUNGSGEFAHR: KEINE.', 'person'), ME('„Das ist ja fast ein Kompliment.“'), A('FÜR KOMPLIMENTE IST KEIN FORMULAR VORGESEHEN. BITTE KNICKEN SIE DEN STREIFEN.', 'formular')],
];
/**
 * Whom the player has praised. As with the signature, a note in the slot being played comes before Kapitel 0's own,
 * and a Kapitel 0 that is being played again is not asked at all.
 */
const gelobt = (s: GameState) => LOB.find((x) => s.flag(`k0.lob.${x.id}`)) ?? (inAkte(s) ? LOB.find((x) => s.file.slots[0]?.flags[`k0.lob.${x.id}`]) : undefined) ?? null;
const DANK = (s: GameState): Line[] => {
  const x = gelobt(s);
  return x ? [A(`IHR LOB AN: ${x.an}. ${x.dank}`, 'haken')] : [];
};
const PS: Line[] = [
  N('Ganz unten auf dem Streifen steht noch eine Zeile. Sie ist so klein gedruckt, als wäre es ihr ein bisschen unangenehm.'),
  Z('PS', '„Es haben sich 109 Geräte nach Ihnen erkundigt.“', 'weiss'),
  ME('„Dann richten Sie ihnen bitte schöne Grüße aus. Allen 109.“'),
  A('WIRD ERLEDIGT. TÜREN ZUERST.', 'haken'),
];
export const bestaetigung = (s: GameState): Line[] => [...KOMMT, ...(ALS[eintrag(s) ?? 0] ?? ALS[0]), ...DANK(s), ...PS];
export const BESTAETIGUNGEN = { KOMMT, ALS, PS };

export function streifenText(s: GameState): string[] {
  const x = gelobt(s);
  return [
    '~BESTÄTIGUNG IHRER ANMELDUNG',
    '',
    `Angemeldet als: ${EINTRAG_ALS[eintrag(s) ?? 0]}`,
    'Dauer Ihrer Abwesenheit: 14 Sekunden',
    'Offene Tests: 0',
    ...(x ? ['', `Ihr Lob an: ${x.an}`] : []),
    '',
    '~PS: Es haben sich 109 Geräte nach Ihnen erkundigt.',
  ];
}
