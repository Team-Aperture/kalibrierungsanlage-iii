/** The films of Kapitel 3: down to the closed wing, the credits of ZU ZWEIT, and five windows at night. */

import type { Beat, Shot } from './film';
import { bildschirm, ruecken } from './shots/abspann';
import { aussentuer, brotzeit, lichter, wiese } from './shots/fluegel';

export const RUNDE: Shot[] = [
  {
    id: 'brotzeit',
    ambience: 'wind',
    make: brotzeit,
    beats: [
      { text: 'Zum Frühstück gibt es Zwieback. Der war eigentlich unten gedeckt, aber die Aussicht ist nun mal oben. Und mittendrin liegt ein Fenster, das heute früh geblinkt hat.', ms: 10600 },
      { text: 'Jetzt ist es hell, und es blinkt nichts mehr. Es ist nur noch ein Fenster in einem Flügel, den seit Jahren niemand betreten hat.', ms: 8200 },
      { text: 'Alle reden durcheinander. R-3MI zählt nach, ob noch alle da sind. GUN1-BANDE essen von beiden Seiten. Und Z0TTL-77 schreibt „ZWIEBACK“ auf den Zwieback.', ms: 10200 },
      { text: 'Du nimmst dir vor, erst aufzuessen und dann in Ruhe zu überlegen. Als du fertig gekaut hast, sind H1 und HATZZ schon unterwegs.', ms: 9000, sfx: [['step', 5600], ['step', 6000], ['step', 6400]] },
    ],
  },
  {
    id: 'wiese',
    ambience: 'wind',
    make: wiese,
    beats: [
      { text: 'Der kürzeste Weg geht quer durch die Wiese. Er ist auch der nasseste.', ms: 6400, sfx: [['step', 900], ['step', 1700], ['step', 2500], ['step', 3300]] },
      { who: 'HATZZ', text: '„Eine Tür, die ZU ist! Eine richtig echte ZUE TÜR! Ich hatte seit MONATEN keine zue Tür mehr!“', ms: 7000 },
      { who: 'H1', text: '„Aber erst wird geklopft. Wir sind schließlich Wegbegleitung und kein Einbruch.“', ms: 6200 },
    ],
  },
  {
    id: 'aussentuer',
    ambience: 'wind',
    make: aussentuer,
    beats: [
      { text: 'VORÜBERGEHEND GESCHLOSSEN steht auf dem Schild. Es ist so alt, dass es schon zweimal jemand nachgemalt hat.', ms: 7600 },
      { text: 'H1 klopft. Drinnen rührt sich nichts. H1 wartet genau eine Minute, weil sich das so gehört. HATZZ wartet auch eine Minute. Ungefähr elf Sekunden lang.', ms: 9800, sfx: [['knock', 700], ['knock', 1050], ['knock', 1400]] },
      { text: 'Und dann dürfen sie endlich. Vier Umdrehungen, ein Ruck, und die Tür macht „klack“. Es ist das glücklichste Klack, das du jemals gehört hast.', ms: 9800, sfx: [['ratchet', 900, { volume: 0.5 }], ['ratchet', 1700, { volume: 0.5 }], ['ratchet', 2500, { volume: 0.5 }], ['clank', 3300, { volume: 0.7 }], ['door', 3500, { volume: 0.6 }]] },
    ],
  },
];

const NAMEN: Beat[] = [
  { text: 'ZU ZWEIT. EIN SPIEL FÜR ZWEI.', style: 'sign', ms: 4600 },
  { text: 'SPIELER 1: DU.', style: 'sign', ms: 3600 },
  { text: 'SPIELER 2: N3C.', style: 'sign', ms: 3800 },
  { text: 'WEGBEGLEITUNG: H1 UND HATZZ. SCHIEDSRICHTER: HATZZ. BESCHWERDEN ÜBER DEN SCHIEDSRICHTER: H1.', style: 'sign', ms: 7000 },
  { text: 'DER DRACHE WURDE GESTRICHEN. ER WAR ZU NETT.', style: 'sign', ms: 5200 },
  { text: 'DANKE, DASS IHR ZU ZWEIT GEKOMMEN SEID.', style: 'sign', ms: 5600 },
];

export const ABSPANN: Shot[] = [
  { id: 'abspann', music: 'abspann', ambience: 'none', make: (s) => bildschirm(s, { beats: NAMEN.length }), beats: NAMEN },
  {
    id: 'ruecken',
    make: ruecken,
    beats: [
      { text: 'Es sind sehr viele Namen für so ein kleines Spiel. Ihr lest sie alle.', ms: 6200 },
      { text: 'Hinter euch wandert das Licht einmal quer durch die Halle. H1 passt auf, dass HATZZ nicht redet. HATZZ redet nicht. Das hat es noch nie gegeben.', ms: 8600 },
      { text: 'Und irgendwann ist draußen Abend. Keiner von euch hat gemerkt, wann das passiert ist.', ms: 7200 },
    ],
  },
];

export const LICHTER: Shot[] = [
  {
    id: 'lichter',
    ambience: 'wind',
    music: 'archiv',
    make: lichter,
    beats: [
      { text: 'Der Rückweg ist trocken. Die Außentür habt ihr offen gelassen. H1 hat dreimal nachgeprüft, ob sie auch wirklich offen ist.', ms: 8200 },
      { text: 'Hinter euch gehen die Fenster an, eins nach dem anderen. Ganz grün. Ganz dramatisch. Ganz bunt. Ganz blau. Und eins, das sich nicht entscheiden kann.', ms: 9600, sfx: [['blip', 1050, { volume: 0.5, rate: 0.8 }], ['blip', 2100, { volume: 0.5, rate: 0.9 }], ['blip', 3150, { volume: 0.5 }], ['blip', 4200, { volume: 0.5, rate: 1.12 }], ['blip', 5250, { volume: 0.5, rate: 1.25 }]] },
      { text: 'Im sechsten leuchten nur drei kleine Punkte. Das sieht nicht mehr aus wie ein Hilferuf. Eher so, als würde irgendwo jemand sehr lange überlegen.', ms: 9000 },
      { who: 'HATZZ', text: '„H1? Was macht man eigentlich, wenn man zu dritt spielen will, aber nur zwei Knüppel hat?“', ms: 7000 },
      { who: 'H1', text: '„Man wechselt sich ab, HATZZ. Ich glaube, das ist sogar der schönere Teil.“', ms: 7400 },
    ],
  },
];
