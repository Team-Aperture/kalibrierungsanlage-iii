/**
 * "Nach Ihnen": what camera 9 has recorded every morning for eleven years. Played at the
 * handover book, because the handover of the last day did not take place in the book.
 */

import type { Shot } from './film';
import { aufDerBank, jahre, jedenMorgen, letzterMorgen, masche, notizen } from './shots/haltestelle';

export const NACH_IHNEN: Shot[] = [
  {
    id: 'halt',
    ambience: 'wind',
    make: jedenMorgen,
    beats: [
      { who: 'T-01', text: 'KAMERA 9. BUSHALTESTELLE. JEDEN MORGEN UM 6 UHR.', ms: 5200, sfx: [['hiss', 2300]] },
      { text: 'Nacht hat Feierabend und will in den Bus hinein. Früh fängt gleich an und will aus dem Bus heraus.' },
      { who: 'T-01', text: 'KAMERA 9 HAT KEINEN TON. ABER MAN KANN ES INZWISCHEN MITSPRECHEN.' },
      { text: '„Nach Ihnen.“ „Nein, nach Ihnen.“ „Ich bitte Sie.“ „Ich bestehe darauf.“', ms: 7200 },
      { who: 'T-01', text: 'DER BUS HATTE JEDEN MORGEN DREI MINUTEN VERSPÄTUNG. ELF JAHRE LANG.', sfx: [['hiss', 3400, { volume: 0.6 }]] },
    ],
  },
  {
    id: 'jahre',
    ambience: 'wind',
    make: jahre,
    beats: [
      { text: 'Im Herbst: „Nach Ihnen.“', ms: 3800, sfx: 'chirpL' },
      { text: 'Im Winter: „Nein, bitte. Nach Ihnen.“', ms: 4000 },
      { text: 'Im Frühling: „Aber Sie waren doch zuerst da!“', ms: 4200, sfx: 'chirpR' },
      { text: 'Im Sommer haben sie es ein einziges Mal gleichzeitig versucht.', ms: 5200, sfx: [['thud', 300, { volume: 0.5 }]] },
      { who: 'T-01', text: 'DAS WAREN ELF MINUTEN VERSPÄTUNG. ES IST BIS HEUTE DER REKORD.', ms: 5600 },
    ],
  },
  {
    id: 'notizen',
    ambience: 'hum',
    make: notizen,
    beats: [
      { who: 'FRÜH', text: '„An der Haltestelle lässt mich jeden Morgen jemand vor. Eine sehr angenehme Person.“', sfx: [['paper', 400]] },
      { who: 'NACHT', text: '„Mich auch! So jemanden bräuchten wir hier mal.“', sfx: 'paper' },
      { text: 'Das steht so im Übergabebuch. Direkt untereinander.', ms: 5200 },
    ],
  },
  {
    id: 'letzter',
    ambience: 'wind',
    music: 'erinnerung',
    make: letzterMorgen,
    beats: [
      { who: 'T-01', text: '27. JUNI. DER LETZTE ARBEITSTAG.', ms: 4800, sfx: [['hiss', 2000]] },
      { text: 'Es ist schon morgens um sechs warm. Früh trägt trotzdem eine Wollmütze. Sie war einmal ein Geschenk, und heute ist ja der letzte Tag.' },
      { text: 'Nacht hebt den Arm, um „Nach Ihnen“ zu sagen. Und lässt ihn wieder sinken.', ms: 6200 },
    ],
  },
  {
    id: 'masche',
    ambience: 'wind',
    make: masche,
    beats: [
      { text: 'In der dritten Reihe ist eine Masche heruntergefallen. So etwas sieht eigentlich niemand.', ms: 6600, sfx: [['beep', 1100, { volume: 0.4 }]] },
      { text: 'Außer der Person, die sie gestrickt hat.', ms: 5200 },
    ],
  },
  {
    id: 'bank',
    ambience: 'wind',
    make: aufDerBank,
    beats: [
      { text: 'Zum ersten Mal seit elf Jahren sagt an dieser Bustür niemand ein Wort.', ms: 6400 },
      { who: 'T-01', text: '06:00 UHR. BUS ABGEFAHREN. PÜNKTLICH. FAHRGÄSTE: 0.', ms: 6200, sfx: [['hiss', 500]] },
      { who: 'T-01', text: 'AB HIER KANN ICH NICHT MEHR MITSPRECHEN.', ms: 7000 },
    ],
  },
];
