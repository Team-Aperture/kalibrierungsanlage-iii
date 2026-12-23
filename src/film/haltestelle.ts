/**
 * "Kamera 9": proof that the player really left on 27 June. Played at the desk, before the
 * signature. The camera hangs at the bus stop because of the bicycles, and only because of the
 * bicycles.
 */

import type { Shot } from './film';
import { heute, jedenAbend, letzterBus, wochen } from './shots/haltestelle';

const K9 = 'KAMERA 9';

export const KAMERA_9: Shot[] = [
  {
    id: 'k9-juni',
    ambience: 'wind',
    make: letzterBus,
    beats: [
      { who: K9, text: 'BUSHALTESTELLE. 27. JUNI. LETZTER BUS.', ms: 5200, sfx: [['hiss', 2700]] },
      { text: 'Da kommst du. Du siehst müde aus und ziemlich zufrieden.', ms: 6000 },
      { text: 'Vor der Tür drehst du dich noch einmal um und winkst. Ein kleines Stück an Kamera 9 vorbei.', ms: 7000 },
      { who: K9, text: 'FAHRGÄSTE EINGESTIEGEN: 1.', ms: 5200, sfx: [['hiss', 1250], ['klack', 200, { volume: 0.5 }]] },
    ],
  },
  {
    id: 'k9-abends',
    ambience: 'wind',
    make: jedenAbend,
    beats: [
      { who: K9, text: '28. JUNI. LETZTER BUS.', ms: 4600, sfx: [['hiss', 2700]] },
      { text: 'Der Bus hält. Die Tür geht auf. Der Fahrer wartet einen Moment.', ms: 5600 },
      { who: K9, text: 'FAHRGÄSTE AUSGESTIEGEN: 0.', ms: 4600, sfx: [['hiss', 1300, { volume: 0.7 }]] },
      { who: K9, text: '29. JUNI: 0. 30. JUNI: 0. 1. JULI: 0. 2. JULI: 0.', ms: 6400, sfx: [['klack', 0, { volume: 0.4 }], ['klack', 1300, { volume: 0.4 }], ['klack', 2600, { volume: 0.4 }], ['klack', 3900, { volume: 0.4 }]] },
    ],
  },
  {
    id: 'k9-wochen',
    ambience: 'wind',
    music: 'erinnerung',
    make: wochen,
    beats: [
      { text: 'Eigentlich hängt Kamera 9 hier nur wegen der Fahrräder.', ms: 5400 },
      { text: 'Im August ist sie ein Stück nach rechts gerutscht. Das lag bestimmt am Wind.', ms: 6200, sfx: [['ratchet', 700, { volume: 0.3 }]] },
      { text: 'Im September war es wohl wieder der Wind.', ms: 5400, sfx: [['ratchet', 700, { volume: 0.3 }]] },
      { text: 'Im Oktober ist kein einziges Fahrrad mehr im Bild. Nur noch die Bustür.', ms: 7200, sfx: [['ratchet', 700, { volume: 0.3 }]] },
    ],
  },
  {
    id: 'k9-heute',
    ambience: 'rain',
    make: heute,
    beats: [
      { who: K9, text: '25. NOVEMBER. LETZTER BUS.', ms: 5000, sfx: [['hiss', 2700]] },
      { text: 'Der Bus hält. Die Tür geht auf. Der Fahrer wartet einen Moment.', ms: 5600 },
      { text: 'Und dann steigst du aus.', ms: 5600 },
      { who: K9, text: 'FAHRGÄSTE AUSGESTIEGEN: 1.', ms: 5600, sfx: [['beep', 300, { volume: 0.5 }]] },
      { text: 'Diese Meldung hat Kamera 9 vierzehnmal abgeschickt. Innerhalb einer Minute.', ms: 8200, sfx: Array.from({ length: 14 }, (_, i): ['tink', number, { volume: number }] => ['tink', i * 240, { volume: 0.25 }]) },
    ],
  },
];
