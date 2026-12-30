/** The films of Kapitel 4: somebody comes from behind, Kammer 04 from both sides, six photos in a ring, and midnight. */

import type { Beat, Shot } from './film';
import { niemandDa, zweiMonde, zwoelfSchlaege } from './shots/mitternacht';
import { premiere } from './shots/premiere';
import { nachtschicht } from './shots/eingang';
import { fussmatte, haltZwei, hintenherum } from './shots/pruefer';
import { rundherum } from './shots/rundherum';

const K9 = 'KAMERA 9';
/** The button on the enlarger, and its little motor, a bit higher every time. */
const groesser = (i: number): Exclude<Beat['sfx'], string | undefined> => [['click', 40, { volume: 0.6 }], ['whir', 300, { volume: 0.32, rate: 0.8 + i * 0.07 }], ['whir', 1700, { volume: 0.26, rate: 0.9 + i * 0.07 }]];

const PROTOKOLL = 'ANLAGE · PROTOKOLL';

export const WENDEN: Shot[] = [
  {
    id: 'b4-nacht',
    ambience: 'wind',
    make: nachtschicht,
    beats: [
      { who: PROTOKOLL, text: 'GESTERN, 23:12 UHR. FLÜGEL C. GESENDET: 1 KLOPFZEICHEN. EMPFANGEN: 1 ANTWORT. ABSENDER: SPIELER 3.', ms: 8200, sfx: [['klack', 200, { volume: 0.4 }], ['blip', 5200, { volume: 0.5, rate: 0.8 }]] },
      { text: 'Wer SPIELER 3 ist, weiß niemand. Er hat seitdem auch nichts mehr geschrieben. Aber wer antwortet, der steht vielleicht eines Tages vor der Tür.', ms: 9600 },
      { text: 'Und an der Tür hängt seit dem Sommer ein Schild: UMBAU. BITTE HINTEN HERUM. Dahinter stehen Leitern, Eimer und ein halbes Gerüst. So empfängt man keinen Besuch.', ms: 10800 },
      { text: 'Also wurde der Umbau heute Nacht beendet. Alle haben mitgemacht. Es gab dreizehn Stunden Zeit, einen Topf goldene Farbe und sehr viel Sperrholz.', ms: 10400, sfx: [['switch', 900], ['thud', 2600, { volume: 0.4 }], ['ratchet', 4300, { volume: 0.4 }], ['thud', 6100, { volume: 0.35 }], ['sticker', 8200, { volume: 0.6 }]] },
      { text: 'Um drei Uhr früh hat R-3MI außerdem einen Antrag auf Wiedereröffnung eingeworfen. Solche Anträge werden in der Regel elf Jahre lang bearbeitet. Er hatte also mit Ruhe gerechnet.', ms: 11400, sfx: [['step', 900], ['step', 1500], ['step', 2100], ['step', 2700], ['klack', 4300, { volume: 0.6 }]] },
    ],
  },
  {
    id: 'b4-halt',
    ambience: 'wind',
    make: haltZwei,
    beats: [
      { who: K9, text: 'BUSHALTESTELLE. 11:41 UHR. FAHRRÄDER: 3.', ms: 5600, sfx: [['klack', 200, { volume: 0.4 }]] },
      { text: 'Sonst sind es immer zwei. Für Kamera 9 ist das ein sehr aufregender Vormittag.', ms: 6400 },
      { text: 'Der Bus hält, weil hier zwei Schilder stehen. Auf dem einen steht H und auf dem anderen HALT. Das kann man kaum falsch verstehen.', ms: 9000, sfx: [['hiss', 3400]] },
      { text: 'Es steigt niemand aus, und es steigt niemand ein. Der Fahrer grüßt vorsichtshalber beide Schilder und fährt weiter.', ms: 8800, sfx: [['klappen', 1400], ['hiss', 2350]] },
      { who: K9, text: 'FAHRRÄDER: 2. SCHILDER: 1.', ms: 5600, sfx: [['klack', 60, { volume: 0.5 }], ['klingel', 1500, { volume: 0.35 }]] },
    ],
  },
  {
    id: 'b4-rad',
    ambience: 'wind',
    make: hintenherum,
    beats: [
      { text: 'Vorn hat die Anlage seit heute früh einen roten Teppich, eine Girlande und eine Klingel. Er fährt daran vorbei.', ms: 8600 },
      { text: 'Er nimmt lieber den kleinen Weg hinter der Hecke. Auf dem Schild steht, dass dort nichts ist. Mit Schildern kennt er sich aus. Dieses hier schwindelt.', ms: 9200 },
      { text: 'Von hinten hängen die großen Buchstaben an Draht, und einer davon hängt an einem Schnürsenkel. Er bleibt stehen. So eine ordentliche Schleife hat er lange nicht gesehen.', ms: 11800, sfx: [['ratchet', 5300, { volume: 0.4 }], ['klappen', 6300], ['sticker', 8800, { volume: 0.6 }]] },
      { text: 'Und im Teich wohnt jemand, den man von vorn überhaupt nicht sieht. Die beiden nicken sich zu.', ms: 12200, sfx: [['klingel', 900, { volume: 0.5 }], ['bubbles', 3000, { volume: 0.5 }], ['ratchet', 7100, { volume: 0.4 }]] },
    ],
  },
  {
    id: 'b4-matte',
    ambience: 'wind',
    make: fussmatte,
    beats: [
      { text: 'Die Hintertür steht offen. Auf der Fußmatte steht TSCHÜSS, denn hier geht man eigentlich nur hinaus.', ms: 7800, sfx: [['step', 3500], ['step', 4200], ['step', 4900], ['step', 5600]] },
      { text: 'Er putzt sich trotzdem die Schuhe ab. Erst links, dann rechts, dann noch einmal links.', ms: 7000, sfx: [['hiss', 500, { volume: 0.25 }], ['hiss', 1250, { volume: 0.25 }], ['hiss', 2000, { volume: 0.25 }]] },
      { ms: 4600, sfx: [['klappen', 1450]], music: 'pruefer' },
    ],
  },
];

export const PREMIERE: Shot[] = [
  {
    id: 'premiere',
    ambience: 'none',
    make: premiere,
    beats: [
      { text: 'Vorn warten zwei Besucher vor einer dunklen Wand. Hinten halten alle die Luft an. Dazwischen sind zwei Zentimeter Sperrholz.', ms: 8600 },
      { text: 'R-3MI drückt auf die Taschenlampe. Und vorn geht ein Teststrahl an.', ms: 5600, sfx: [['switch', 1050], ['spark', 1120, { volume: 0.5 }]], music: 'premiere' },
      { text: 'N3-CR0W dreht an vier Kurbeln. Hinten wackeln vier gelbe Griffe. Vorn biegt der Strahl ab, ganz von allein.', ms: 8400, sfx: [['ratchet', 2100, { volume: 0.45 }], ['ratchet', 3350, { volume: 0.45 }], ['ratchet', 4600, { volume: 0.45 }], ['ratchet', 5850, { volume: 0.45 }]] },
      { who: 'V-TGM · INS MIKROFON', text: '„Bitte sehen Sie nicht direkt in den Teststrahl. Er sieht zurück.“', ms: 8600 },
      { text: 'Hinten klebt ein rotes Bonbonpapier vor einer Taschenlampe. Vorn läuft ein Teststrahl um vier Ecken, von Feld zu Feld.', ms: 8000, sfx: [['klack', 900, { volume: 0.5 }]] },
      { text: 'Dann trifft er den schwarzen Kasten. „Der schwarze Kern reagiert“, stand da immer nur. Du hast allein davorgestanden. Oder gesessen. Jedenfalls allein. Das dachtest du.', ms: 10600, sfx: [['gate', 750, { volume: 0.5 }]] },
      { ms: 3400, sfx: [['foto', 1950]] },
      { text: 'Vorn war es eine geheimnisvolle Maschine. Hinten waren es ein paar Leute, die die Luft angehalten haben. Und auf einmal weißt du nicht mehr, was davon schöner ist.', ms: 13200 },
    ],
  },
];

/** The same sentence at the beginning and at the end; that is the whole point. */
export const RUNDHERUM: Shot[] = [
  {
    id: 'rundherum',
    make: rundherum,
    beats: [
      { text: 'Das alte Foto. Unten an der Latte hängt das ganz Kleine. Du drückst auf GRÖSSER.', ms: 7000 },
      { text: 'Aus neun mal sechs Punkten wird ein Zimmer. Es ist gestern Abend, und alle schauen zum Fernseher. An der Wand hängt ein kleines Foto.', ms: 9400, sfx: groesser(0) },
      { text: 'Das Fundbüro, kurz nach dreizehn. An Fach sieben hängt ein kleines Foto.', ms: 7400, sfx: groesser(1) },
      { text: 'Die Regie. Hinter das Pult passen eigentlich nur zwei. An der Pinnwand hängt ein kleines Foto.', ms: 7800, sfx: groesser(2) },
      { text: 'Die Haltestelle. Du bist gerade ausgestiegen und weißt noch gar nicht, was alles kommt. Im Wartehäuschen hängt ein kleines Foto.', ms: 9000, sfx: groesser(3) },
      { text: 'KA-II. Irgendetwas hat gerade *KLONK* gemacht. Das warst nicht du. Und an der Wand hängt ein kleines Foto.', ms: 8600, sfx: groesser(4) },
      { text: 'R-3MI auf einer Leiter. Eine Taschenlampe mit Schleife. Derselbe Knick im Papier. Es ist das Foto, mit dem du angefangen hast.', ms: 10200, sfx: [...groesser(5), ['klack', 4600, { volume: 0.5 }]] },
      { text: 'Unten an der Latte hängt das ganz Kleine.', ms: 6400, sfx: [['whir', 0, { volume: 0.3, rate: 0.8 }], ['whir', 2600, { volume: 0.3, rate: 1 }], ['whir', 4400, { volume: 0.25, rate: 1.25 }]] },
    ],
  },
];

export const MITTERNACHT: Shot[] = [
  {
    id: 'm4-monde',
    ambience: 'wind',
    music: 'mitternacht',
    make: zweiMonde,
    beats: [
      { text: 'Über der Anlage stehen heute zwei Monde. Einer davon fährt nach Hause.', ms: 8200, sfx: [['klingel', 5000, { volume: 0.3 }]] },
      { text: 'R-3MI macht überall das Licht aus. In jedem Zimmer sagt er Gute Nacht, auch in den leeren.', ms: 9400, sfx: [['click', 1200, { volume: 0.4 }], ['click', 2150, { volume: 0.4 }], ['click', 3100, { volume: 0.4 }], ['click', 4050, { volume: 0.4 }], ['click', 5000, { volume: 0.4 }], ['click', 5950, { volume: 0.4 }], ['switch', 7100, { volume: 0.4 }]] },
      { text: 'Zwei Fenster bleiben an. Hinter dem einen sitzen zwei Leute auf zwei Kissen und spielen noch eine Runde.', ms: 8800, sfx: [['jump', 2600, { volume: 0.18 }], ['bump', 4300, { volume: 0.14 }]] },
      { text: 'Hinter dem anderen ist niemand.', ms: 5600 },
    ],
  },
  {
    id: 'm4-zwoelf',
    ambience: 'none',
    make: zwoelfSchlaege,
    beats: [
      { text: 'Im dunklen Foyer steht noch der kleine Fernseher. Auf dem Bildschirm steht seit einer Stunde dasselbe Wort.', ms: 8200 },
      { text: 'Dann schlägt es Mitternacht. Bei zwölf Schlägen dauert das eine Weile.', ms: 7600, sfx: Array.from({ length: 12 }, (_, i): ['bell', number, { volume: number; rate: number }] => ['bell', 300 + i * 520, { volume: 0.22, rate: 0.7 }]) },
      { text: 'Und aus MORGEN wird ganz von allein HEUTE.', ms: 6600, sfx: [['klappen', 500, { volume: 0.7 }]] },
    ],
  },
  {
    id: 'm4-niemand',
    ambience: 'none',
    make: niemandDa,
    beats: [
      { text: 'In Kammer 04 brennt noch Licht. Alles steht an seinem Platz. Es ist nur noch niemand da.', ms: 8600 },
      { ms: 8800 },
    ],
  },
];
