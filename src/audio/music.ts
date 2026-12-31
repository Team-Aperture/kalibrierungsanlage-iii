/**
 * A handful of small pieces, written for this game and played by a tiny sequencer
 * (oscillators only, no samples). One theme runs through all of them: it belongs to the
 * open door. The films quote it, and Kapitel 2 lets it play out on the roof.
 */

export type Track = 'none' | 'erinnerung' | 'fahrt' | 'teich' | 'ankunft' | 'umlauf' | 'dach' | 'archiv' | 'tasche' | 'gruft' | 'spiel' | 'kulisse' | 'mikro' | 'zuzweit' | 'abspann' | 'foyer' | 'rueckgang' | 'pruefer' | 'premiere' | 'dunkel' | 'ring' | 'mitternacht';

type Voice = 'box' | 'pad' | 'bass' | 'pluck' | 'flute' | 'chip' | 'thin' | 'organ';

/** [start in beats, MIDI note, length in beats, loudness 0…1] */
type Note = [number, number, number, number?];

interface Part {
  voice: Voice;
  gain: number;
  notes: Note[];
}

interface Piece {
  bpm: number;
  /** Loop length in beats. */
  beats: number;
  parts: Part[];
}

// The theme, 3/4: eight bars asking, eight bars arriving.
const THEME: Note[] = [
  [0, 69, 2], [2, 72, 1],
  [3, 74, 1.5], [4.5, 72, 0.5], [5, 69, 1],
  [6, 67, 2], [8, 69, 1],
  [9, 65, 3],
  [12, 69, 2], [14, 72, 1],
  [15, 77, 1.5], [16.5, 76, 0.5], [17, 72, 1],
  [18, 74, 2], [20, 72, 1],
  [21, 69, 3],
  [24, 70, 2], [26, 74, 1],
  [27, 72, 1.5], [28.5, 70, 0.5], [29, 69, 1],
  [30, 67, 2], [32, 70, 1],
  [33, 69, 3],
  [36, 65, 1], [37, 67, 1], [38, 69, 1],
  [39, 72, 2], [41, 69, 1],
  [42, 67, 2], [44, 64, 1],
  [45, 65, 3],
];

/** Chords per bar of three beats: root + triad. */
const HARMONY: Array<[number, number[]]> = [
  [38, [62, 65, 69]], [41, [60, 65, 69]], [36, [60, 64, 67]], [41, [57, 60, 65]],
  [38, [62, 65, 69]], [41, [60, 65, 69]], [34, [58, 62, 65]], [33, [57, 61, 64]],
  [34, [58, 62, 65]], [41, [60, 65, 69]], [36, [58, 60, 64]], [38, [57, 62, 65]],
  [34, [58, 62, 65]], [41, [60, 65, 69]], [36, [58, 60, 64]], [41, [57, 60, 65]],
];

const shift = (n: Note[], semis: number, vol = 1): Note[] => n.map(([t, m, d, v]) => [t, m + semis, d, (v ?? 1) * vol]);
const chords = (vol = 1): Note[] => HARMONY.flatMap(([, tri], bar) => tri.map((m): Note => [bar * 3, m, 3.1, vol]));
const bass = (vol = 1): Note[] => HARMONY.map(([root], bar): Note => [bar * 3, root, 2.6, vol]);
/** Oom-pah-pah, very quietly. */
const waltz = (vol = 1): Note[] => HARMONY.flatMap(([, tri], bar) => [1, 2].flatMap((b) => tri.slice(1).map((m): Note => [bar * 3 + b, m, 0.35, vol])));
const arpeggio = (vol = 1): Note[] => HARMONY.flatMap(([, tri], bar) => [0, 1, 2, 1, 2, 1].map((k, i): Note => [bar * 3 + i * 0.5, tri[k] + 12, 0.5, vol * (i % 2 ? 0.7 : 1)]));

// ---- Kapitel 3: one tune per generation of games. All of them are ours.

/** A chord for one bar of four beats: bass note and whether it is major. */
type Bar = [root: number, major: boolean];
const triad = ([root, major]: Bar): number[] => [root, root + (major ? 4 : 3), root + 7];
/** Moves a phrase to its place in the piece. */
const put = (beat: number, n: Note[], semis = 0, vol = 1): Note[] => n.map(([t, m, d, v]): Note => [t + beat, m + semis, d, (v ?? 1) * vol]);
/** One long bass note per bar and a quiet fifth above it halfway through. */
const stride = (bars: Bar[], from = 0, vol = 1): Note[] => bars.flatMap(([r], i): Note[] => [[from + i * 4, r, 1.9, vol], [from + i * 4 + 2, r + 7, 1.6, vol * 0.55]]);
/** One long bass note per bar, nothing else. */
const hold = (bars: Bar[], from = 0, vol = 1): Note[] => bars.map(([r], i): Note => [from + i * 4, r, 3.7, vol]);
/** Broken chords in quavers, two octaves above the bass. */
const ripple = (bars: Bar[], from = 0, vol = 1): Note[] => bars.flatMap((bar, i) => [0, 1, 2, 1, 2, 1, 0, 1].map((k, j): Note => [from + i * 4 + j * 0.5, triad(bar)[k] + 24, 0.45, vol * (j % 2 ? 0.6 : 1)]));

/**
 * The handheld. Thirty-two bars in C, a good minute before it comes round again: a tune, an
 * answer, the tune once more an octave down with a second voice over it, and eight bars where
 * almost nothing happens. As cheerful as four shades of green allow, and in no hurry at all.
 */
const POCKET_A: Note[] = [
  [0, 76, 2], [2, 79, 2],
  [4, 81, 1.5], [5.5, 79, 0.5], [6, 76, 2],
  [8, 77, 2], [10, 81, 2],
  [12, 79, 3],
  [16, 76, 1], [17, 79, 1], [18, 84, 2],
  [20, 83, 1], [21, 81, 1], [22, 76, 2],
  [24, 77, 1], [25, 76, 1], [26, 74, 1], [27, 71, 1],
  [28, 72, 3],
];
const POCKET_B: Note[] = [
  [0, 81, 2], [2, 84, 2],
  [4, 79, 3], [7, 76, 1],
  [8, 77, 2], [10, 74, 2],
  [12, 74, 1], [13, 76, 1], [14, 79, 2],
  [16, 81, 2], [18, 84, 1], [19, 81, 1],
  [20, 79, 2], [22, 76, 2],
  [24, 77, 1], [25, 74, 1], [26, 71, 2],
  [28, 72, 3.5],
];
/** The second voice over the tune when it comes back: one long note per bar. */
const POCKET_OVER: Note[] = [[0, 79, 3.6], [4, 76, 3.6], [8, 81, 3.6], [12, 79, 3.6], [16, 79, 3.6], [20, 76, 3.6], [24, 77, 1.8], [26, 74, 1.8], [28, 76, 3.6]];
/** The quiet eight bars, on the music box. */
const POCKET_C: Note[] = [[0, 76, 4], [4, 77, 4], [8, 76, 4], [12, 74, 4], [16, 72, 2], [18, 76, 2], [20, 77, 2], [22, 81, 2], [24, 79, 4], [28, 79, 2], [30, 71, 2]];
const POCKET_BARS_A: Bar[] = [[48, true], [45, false], [41, true], [43, true], [48, true], [45, false], [41, true], [48, true]];
const POCKET_BARS_B: Bar[] = [[41, true], [48, true], [50, false], [43, true], [41, true], [52, false], [50, false], [48, true]];
const POCKET_BARS_C: Bar[] = [[45, false], [41, true], [48, true], [43, true], [45, false], [41, true], [43, true], [43, true]];

/** The crypt: D minor, very slow, and it knows exactly how it looks in this light. */
const DOOM: Note[] = [
  [0, 74, 3], [3, 73, 0.5], [3.5, 74, 0.5], [4, 77, 2], [6, 76, 2], [8, 74, 1.5], [9.5, 72, 0.5], [10, 70, 2], [12, 69, 4],
  [16, 70, 1.5], [17.5, 74, 0.5], [18, 79, 2], [20, 77, 1.5], [21.5, 76, 0.5], [22, 74, 2], [24, 76, 1], [25, 73, 1], [26, 69, 2], [28, 74, 4],
];
const DOOM_CHORDS: Array<[number, number[]]> = [[0, [50, 57, 62, 65]], [4, [46, 58, 62, 65]], [8, [43, 58, 62, 67]], [12, [45, 57, 61, 64]], [16, [43, 58, 62, 67]], [20, [50, 57, 62, 65]], [24, [45, 57, 61, 64]], [28, [50, 57, 62, 65]]];

/**
 * The arcade. It used to be sixteen bars of being chased by oneself; now it strolls. Thirty-two
 * bars in A minor with a sunny middle in C, and a breather before it starts again.
 */
const RUN_A: Note[] = [
  [0, 69, 0.5], [1, 72, 0.5], [1.5, 76, 1], [3, 74, 0.5], [3.5, 72, 0.5],
  [4, 76, 1.5], [5.5, 72, 0.5], [6, 69, 1.5],
  [8, 69, 0.5], [9, 72, 0.5], [9.5, 77, 1], [11, 76, 0.5], [11.5, 72, 0.5],
  [12, 74, 1.5], [13.5, 71, 0.5], [14, 67, 1.5],
  [16, 69, 0.5], [17, 72, 0.5], [17.5, 76, 1], [19, 79, 0.5], [19.5, 76, 0.5],
  [20, 81, 1.5], [21.5, 79, 0.5], [22, 76, 1.5],
  [24, 77, 1], [25, 76, 0.5], [25.5, 74, 0.5], [26, 72, 1], [27, 69, 1],
  [28, 71, 1.5], [29.5, 68, 0.5], [30, 64, 1.5],
];
const RUN_B: Note[] = [
  [0, 72, 1], [1, 76, 1], [2, 79, 1.5], [3.5, 76, 0.5],
  [4, 74, 1], [5, 79, 1], [6, 83, 1.5],
  [8, 81, 1], [9, 76, 1], [10, 72, 1.5], [11.5, 76, 0.5],
  [12, 79, 1.5], [13.5, 76, 0.5], [14, 71, 1.5],
  [16, 77, 1], [17, 81, 1], [18, 84, 1.5], [19.5, 81, 0.5],
  [20, 79, 1], [21, 76, 1], [22, 72, 1.5],
  [24, 74, 1], [25, 77, 1], [26, 81, 1], [27, 77, 1],
  [28, 76, 2], [30, 68, 1], [31, 71, 1],
];
/** The breather: two notes a bar on the music box, over a bass that only nods. */
const RUN_C: Note[] = [[0, 81, 2], [2, 76, 2], [4, 77, 2], [6, 72, 2], [8, 76, 2], [10, 72, 2], [12, 74, 2], [14, 71, 2], [16, 72, 2], [18, 69, 2], [20, 69, 2], [22, 65, 2], [24, 68, 4], [28, 71, 2], [30, 76, 2]];
const RUN_BARS_A: Bar[] = [[45, false], [45, false], [41, true], [43, true], [45, false], [45, false], [41, true], [40, true]];
const RUN_BARS_B: Bar[] = [[48, true], [43, true], [45, false], [40, false], [41, true], [48, true], [50, false], [40, true]];
const RUN_BARS_C: Bar[] = [[45, false], [41, true], [48, true], [43, true], [45, false], [41, true], [40, true], [40, true]];
/** A light step instead of four stamps to the bar: the root, and two small notes off the beat. */
const stroll = (bars: Bar[], from = 0, vol = 1): Note[] =>
  bars.flatMap(([r], i): Note[] => [[from + i * 4, r, 0.9, vol], [from + i * 4 + 1.5, r + 12, 0.35, vol * 0.5], [from + i * 4 + 2, r, 0.9, vol * 0.85], [from + i * 4 + 3.5, r + 7, 0.35, vol * 0.5]]);

/** The harbour: a shanty that has had a long day. */
const SHANTY: Note[] = [
  [0, 69, 1], [1, 74, 1.5], [2.5, 76, 0.5], [3, 77, 1], [4, 76, 1], [5, 74, 1], [6, 72, 1.5], [7.5, 74, 0.5], [8, 69, 1], [9, 67, 2], [11, 69, 1],
  [12, 70, 1.5], [13.5, 72, 0.5], [14, 74, 1], [15, 72, 1], [16, 69, 1], [17, 65, 1], [18, 67, 1.5], [19.5, 65, 0.5], [20, 64, 1], [21, 62, 3],
];
const SHANTY_CHORDS: Array<[number, number[]]> = [[38, [57, 62, 65]], [38, [57, 62, 65]], [36, [55, 60, 64]], [36, [55, 60, 64]], [34, [58, 62, 65]], [41, [57, 60, 65]], [36, [55, 60, 64]], [38, [57, 62, 65]]];

/**
 * The microgames. Nothing here lasts longer than two bars, so the piece is sixteen tiny tunes in
 * G, each on another instrument and each with a breath after it. It takes over a minute to
 * come round, and no two neighbours are alike.
 */
const MINIS: Array<{ notes: Note[]; bass: Note[] }> = [
  { notes: [[0, 74, 0.5], [0.5, 79, 0.5], [1, 83, 1], [2, 79, 1], [4, 81, 0.5], [4.5, 78, 0.5], [5, 74, 1.5]], bass: [[0, 43, 3], [4, 50, 3]] },
  { notes: [[0, 76, 1], [1, 79, 0.5], [1.5, 83, 0.5], [2, 79, 1], [4, 76, 0.5], [4.5, 72, 0.5], [5, 79, 1.5]], bass: [[0, 40, 3], [4, 48, 3]] },
  { notes: [[0, 71, 0.5], [0.5, 74, 0.5], [1, 79, 0.5], [1.5, 74, 0.5], [2, 71, 1], [4, 69, 0.5], [4.5, 74, 0.5], [5, 78, 1.5]], bass: [[0, 43, 3], [4, 50, 3]] },
  { notes: [[0, 72, 1], [1, 76, 1], [2, 79, 1], [4, 78, 0.5], [4.5, 74, 0.5], [5, 79, 2]], bass: [[0, 48, 3], [4, 50, 1.5], [6, 43, 1.5]] },
  { notes: [[0, 79, 1.5], [1.5, 76, 0.5], [2, 71, 1], [4, 78, 1.5], [5.5, 74, 0.5], [6, 71, 1]], bass: [[0, 40, 3], [4, 47, 3]] },
  { notes: [[0, 84, 0.5], [0.5, 79, 0.5], [1, 76, 0.5], [1.5, 79, 0.5], [2, 84, 1], [4, 83, 0.5], [4.5, 79, 0.5], [5, 74, 1.5]], bass: [[0, 48, 3], [4, 43, 3]] },
  { notes: [[0, 69, 1], [1, 72, 1], [2, 76, 1], [4, 74, 1], [5, 78, 0.5], [5.5, 81, 1.5]], bass: [[0, 45, 3], [4, 50, 3]] },
  { notes: [[0, 79, 0.5], [0.5, 78, 0.5], [1, 76, 0.5], [1.5, 74, 0.5], [2, 71, 1], [4, 74, 0.5], [4.5, 71, 0.5], [5, 67, 2]], bass: [[0, 43, 3], [4, 43, 3]] },
];
/** Which tiny tune comes when, and who plays it. The second round is shuffled and re-cast. */
const SUITE: Array<[mini: number, voice: Voice]> = [
  [0, 'thin'], [1, 'pluck'], [2, 'box'], [3, 'flute'], [4, 'thin'], [5, 'pluck'], [6, 'box'], [7, 'flute'],
  [0, 'box'], [2, 'thin'], [1, 'flute'], [5, 'box'], [4, 'pluck'], [3, 'thin'], [6, 'flute'], [7, 'pluck'],
];
const suite = (voice: Voice): Note[] => SUITE.flatMap(([m, v], slot) => (v === voice ? put(slot * 8, MINIS[m].notes) : []));

// ---- Kapitel 4: a room and its back. The same tune, once from the front and once from behind.

/** A tune read from right to left. */
const backwards = (n: Note[], beats = 48): Note[] => n.map(([t, m, d, v]): Note => [(beats - t - d + beats) % beats, m, d, v]).sort((a, b) => a[0] - b[0]);
/** The same tune again, `by` beats later, in the same loop. */
const later = (n: Note[], by: number, beats = 48): Note[] => n.map(([t, m, d, v]): Note => [(t + by) % beats, m, d, v]).sort((a, b) => a[0] - b[0]);

/** The inspector: plucked, exact, always a little earlier than expected. */
const CHECK: Note[] = [
  [0, 62], [0.5, 65], [1, 69], [1.5, 68], [2, 69], [3, 65], [3.5, 62],
  [4, 60], [4.5, 64], [5, 67], [5.5, 66], [6, 67], [7, 64], [7.5, 60],
  [8, 58], [8.5, 62], [9, 65], [9.5, 70], [10, 69], [11, 65], [11.5, 67],
  [12, 69], [13, 68], [13.5, 69], [14, 73], [15, 69],
  [16, 74], [16.5, 72], [17, 69], [17.5, 68], [18, 69], [19, 65], [19.5, 62],
  [20, 72], [20.5, 70], [21, 67], [21.5, 66], [22, 67], [23, 64], [23.5, 60],
  [24, 70], [24.5, 69], [25, 65], [25.5, 62], [26, 64], [26.5, 65], [27, 67], [27.5, 69],
  [28, 62], [29, 57], [30, 62], [30.5, 74],
].map(([t, m]): Note => [t, m, 0.3]);
const CHECK_ROOTS = [38, 36, 34, 33, 38, 36, 34, 38];

export const PIECES: Record<Exclude<Track, 'none'>, Piece> = {
  // A music box in an empty house.
  erinnerung: { bpm: 76, beats: 48, parts: [{ voice: 'box', gain: 0.16, notes: THEME }, { voice: 'pad', gain: 0.045, notes: chords() }] },
  // The night bus: the same tune with wheels.
  fahrt: { bpm: 104, beats: 48, parts: [{ voice: 'pluck', gain: 0.07, notes: waltz() }, { voice: 'bass', gain: 0.12, notes: bass() }, { voice: 'flute', gain: 0.06, notes: THEME }] },
  // Under water: only the harmony, an octave down, and something large going past.
  teich: {
    bpm: 58,
    beats: 48,
    parts: [
      { voice: 'pad', gain: 0.075, notes: shift(chords(), -12) },
      { voice: 'bass', gain: 0.13, notes: bass() },
      { voice: 'box', gain: 0.07, notes: THEME.filter((_, i) => i % 3 === 0).map(([t, m]): Note => [t, m + 12, 2]) },
    ],
  },
  ankunft: { bpm: 72, beats: 48, parts: [{ voice: 'pad', gain: 0.06, notes: chords() }, { voice: 'box', gain: 0.1, notes: THEME.slice(0, 20) }] },
  // Kapitel 2: the lift that never stops.
  umlauf: { bpm: 112, beats: 48, parts: [{ voice: 'pluck', gain: 0.06, notes: arpeggio() }, { voice: 'bass', gain: 0.11, notes: bass() }, { voice: 'box', gain: 0.07, notes: THEME }] },
  // The whole theme, at last, with everybody in it.
  dach: {
    bpm: 80,
    beats: 48,
    parts: [
      { voice: 'pad', gain: 0.07, notes: chords() },
      { voice: 'bass', gain: 0.12, notes: bass() },
      { voice: 'flute', gain: 0.075, notes: THEME },
      { voice: 'box', gain: 0.07, notes: shift(THEME, 12, 0.8) },
      { voice: 'pluck', gain: 0.03, notes: arpeggio() },
    ],
  },
  // Kapitel 3: the hall. The theme again, from a cabinet that has been left on in the next room.
  archiv: { bpm: 84, beats: 48, parts: [{ voice: 'pad', gain: 0.045, notes: chords() }, { voice: 'thin', gain: 0.022, notes: THEME }, { voice: 'pluck', gain: 0.022, notes: arpeggio(0.8) }] },
  tasche: {
    bpm: 96,
    beats: 128,
    parts: [
      { voice: 'thin', gain: 0.02, notes: [...POCKET_A, ...put(32, POCKET_B)] },
      { voice: 'flute', gain: 0.032, notes: put(64, POCKET_OVER) },
      { voice: 'pluck', gain: 0.07, notes: [...put(64, POCKET_A, -12), ...ripple(POCKET_BARS_B, 32, 0.22), ...ripple(POCKET_BARS_C, 96, 0.2)] },
      { voice: 'box', gain: 0.07, notes: put(96, POCKET_C) },
      { voice: 'bass', gain: 0.055, notes: [...stride(POCKET_BARS_A), ...stride(POCKET_BARS_B, 32), ...stride(POCKET_BARS_A, 64), ...hold(POCKET_BARS_C, 96)] },
    ],
  },
  gruft: { bpm: 72, beats: 32, parts: [{ voice: 'organ', gain: 0.02, notes: DOOM }, { voice: 'organ', gain: 0.009, notes: DOOM_CHORDS.flatMap(([t, c]) => c.map((m): Note => [t, m, 4])) }] },
  spiel: {
    bpm: 104,
    beats: 128,
    parts: [
      { voice: 'thin', gain: 0.02, notes: [...RUN_A, ...put(64, RUN_A, 0, 0.8)] },
      { voice: 'pluck', gain: 0.065, notes: [...put(32, RUN_B), ...ripple(RUN_BARS_A, 64, 0.2), ...ripple(RUN_BARS_C, 96, 0.2)] },
      { voice: 'box', gain: 0.065, notes: put(96, RUN_C) },
      { voice: 'bass', gain: 0.06, notes: [...stroll(RUN_BARS_A), ...stroll(RUN_BARS_B, 32), ...stroll(RUN_BARS_A, 64), ...hold(RUN_BARS_C, 96)] },
    ],
  },
  kulisse: {
    bpm: 92,
    beats: 24,
    parts: [
      { voice: 'flute', gain: 0.05, notes: SHANTY },
      { voice: 'bass', gain: 0.09, notes: SHANTY_CHORDS.map(([r], bar): Note => [bar * 3, r, 2.4]) },
      { voice: 'pluck', gain: 0.03, notes: SHANTY_CHORDS.flatMap(([, tri], bar) => [1, 2].flatMap((b) => tri.map((m): Note => [bar * 3 + b, m, 0.35]))) },
    ],
  },
  mikro: {
    bpm: 112,
    beats: 128,
    parts: [
      { voice: 'thin', gain: 0.018, notes: suite('thin') },
      { voice: 'pluck', gain: 0.065, notes: suite('pluck') },
      { voice: 'box', gain: 0.075, notes: suite('box') },
      { voice: 'flute', gain: 0.04, notes: suite('flute') },
      { voice: 'bass', gain: 0.055, notes: SUITE.flatMap(([m], slot) => put(slot * 8, MINIS[m].bass)) },
    ],
  },
  // Two voices, the same tune, and the second one follows a bar behind.
  zuzweit: { bpm: 96, beats: 48, parts: [{ voice: 'chip', gain: 0.024, notes: THEME }, { voice: 'thin', gain: 0.02, notes: THEME.map(([t, m, d]): Note => [(t + 3) % 48, m - 12, d]) }, { voice: 'bass', gain: 0.08, notes: bass() }] },
  // Kapitel 4: the best music for the best side of the house …
  foyer: { bpm: 100, beats: 48, parts: [{ voice: 'pluck', gain: 0.045, notes: waltz() }, { voice: 'bass', gain: 0.09, notes: bass() }, { voice: 'box', gain: 0.075, notes: THEME }, { voice: 'pad', gain: 0.03, notes: chords() }] },
  // … and what it sounds like to somebody standing behind it.
  rueckgang: { bpm: 92, beats: 48, parts: [{ voice: 'pluck', gain: 0.05, notes: backwards(THEME) }, { voice: 'bass', gain: 0.09, notes: backwards(bass()) }, { voice: 'pluck', gain: 0.02, notes: backwards(waltz()) }] },
  pruefer: { bpm: 108, beats: 32, parts: [{ voice: 'pluck', gain: 0.06, notes: CHECK }, { voice: 'bass', gain: 0.1, notes: CHECK_ROOTS.flatMap((r, bar) => [0, 2, 3].map((b): Note => [bar * 4 + b, b === 2 ? r + 7 : r, 0.5])) }, { voice: 'flute', gain: 0.022, notes: CHECK.filter(([t]) => t % 4 === 0).map(([t, m]): Note => [t, m, 2.4]) }] },
  // Curtain up.
  premiere: {
    bpm: 138,
    beats: 48,
    parts: [
      { voice: 'flute', gain: 0.06, notes: THEME },
      { voice: 'pluck', gain: 0.05, notes: waltz() },
      { voice: 'bass', gain: 0.12, notes: bass() },
      { voice: 'box', gain: 0.04, notes: arpeggio() },
      { voice: 'pad', gain: 0.035, notes: chords() },
    ],
  },
  dunkel: { bpm: 60, beats: 48, parts: [{ voice: 'pad', gain: 0.06, notes: shift(chords(), -12) }, { voice: 'box', gain: 0.06, notes: backwards(THEME) }] },
  // One tune, three times, each a few bars behind the last: it never quite begins and never quite ends.
  ring: {
    bpm: 84,
    beats: 48,
    parts: [
      { voice: 'pad', gain: 0.055, notes: chords() },
      { voice: 'box', gain: 0.08, notes: THEME },
      { voice: 'flute', gain: 0.045, notes: later(THEME, 24) },
      { voice: 'thin', gain: 0.012, notes: shift(later(THEME, 12), 12) },
      { voice: 'bass', gain: 0.1, notes: bass() },
    ],
  },
  mitternacht: { bpm: 66, beats: 48, parts: [{ voice: 'pad', gain: 0.055, notes: chords() }, { voice: 'box', gain: 0.1, notes: THEME }, { voice: 'box', gain: 0.03, notes: shift(later(THEME, 1), 12) }] },
  abspann: {
    bpm: 88,
    beats: 48,
    parts: [
      { voice: 'pad', gain: 0.06, notes: chords() },
      { voice: 'bass', gain: 0.11, notes: bass() },
      { voice: 'chip', gain: 0.018, notes: THEME },
      { voice: 'flute', gain: 0.055, notes: THEME },
      { voice: 'pluck', gain: 0.028, notes: arpeggio() },
      { voice: 'box', gain: 0.045, notes: shift(THEME, 12, 0.8) },
    ],
  },
};

const hz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

export class Music {
  private timer = 0;
  private out: GainNode | null = null;
  private track: Track = 'none';
  private t0 = 0;
  private loops = 0;
  private cursor = 0;
  private queue: Array<{ at: number; voice: Voice; note: number; len: number; vol: number }> = [];

  constructor(
    private ctx: AudioContext,
    private bus: AudioNode,
  ) {}

  play(track: Track): void {
    if (track === this.track) return;
    this.stop(track === 'none' ? 1.6 : 0.9);
    this.track = track;
    if (track === 'none') return;
    const p = PIECES[track];
    const spb = 60 / p.bpm;
    this.out = this.ctx.createGain();
    // A short straight fade: rising from −80 dB swallowed the first beat of every piece, and the old piece's
    // fade-out is the crossfade anyway.
    this.out.gain.setValueAtTime(0, this.ctx.currentTime);
    this.out.gain.linearRampToValueAtTime(1, this.ctx.currentTime + 0.25);
    // One soft echo stands in for the room.
    const echo = this.ctx.createDelay(1);
    echo.delayTime.value = Math.min(0.9, spb * 0.75);
    const back = this.ctx.createGain();
    back.gain.value = 0.28;
    this.out.connect(this.bus);
    this.out.connect(echo);
    echo.connect(back).connect(echo);
    back.connect(this.bus);
    this.queue = p.parts
      .flatMap((part) => part.notes.map(([t, m, d, v]) => ({ at: t * spb, voice: part.voice, note: m, len: d * spb, vol: part.gain * (v ?? 1) })))
      .sort((a, b) => a.at - b.at);
    this.t0 = this.ctx.currentTime + 0.15;
    this.loops = 0;
    this.cursor = 0;
    const loopLen = p.beats * spb;
    const pump = () => {
      // Two seconds ahead: the notes are fixed, and a busy main thread (a room being drawn in the background,
      // a slow phone) used to make the tune drop every note it was late for.
      const until = this.ctx.currentTime + 2;
      for (;;) {
        const n = this.queue[this.cursor];
        const at = this.t0 + this.loops * loopLen + n.at;
        if (at > until) return;
        // After a suspended tab, skip what is already over instead of playing it at once.
        if (at > this.ctx.currentTime - 0.05) this.voice(n.voice, n.note, Math.max(at, this.ctx.currentTime), n.len, n.vol);
        if (++this.cursor >= this.queue.length) {
          this.cursor = 0;
          this.loops++;
        }
      }
    };
    pump();
    this.timer = window.setInterval(pump, 200);
  }

  stop(fade = 1.2): void {
    window.clearInterval(this.timer);
    const o = this.out;
    this.out = null;
    this.track = 'none';
    if (!o) return;
    const t = this.ctx.currentTime;
    o.gain.cancelScheduledValues(t);
    o.gain.setValueAtTime(o.gain.value, t);
    o.gain.setTargetAtTime(0, t, fade / 4);
    // (Notes are scheduled up to two seconds ahead; by then the piece is far below hearing.)
    window.setTimeout(() => o.disconnect(), fade * 1000 + 3000);
  }

  private voice(v: Voice, note: number, t: number, len: number, vol: number): void {
    const out = this.out;
    if (!out) return;
    const g = this.ctx.createGain();
    g.connect(out);
    const f = hz(note);
    const osc = (type: OscillatorType, freq: number, gain: number, detune = 0, end = len) => {
      const o = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      o.type = type;
      o.frequency.value = freq;
      o.detune.value = detune;
      og.gain.value = gain;
      o.connect(og).connect(g);
      o.start(t);
      o.stop(t + end + 0.1);
    };
    const e = g.gain;
    e.setValueAtTime(0.0001, t);
    if (v === 'box') {
      e.exponentialRampToValueAtTime(vol, t + 0.004);
      e.exponentialRampToValueAtTime(0.0001, t + 1.5);
      osc('sine', f, 1, 0, 1.5);
      osc('sine', f * 3.01, 0.22, 0, 0.6);
      osc('sine', f * 5.4, 0.06, 0, 0.25);
    } else if (v === 'pluck') {
      e.exponentialRampToValueAtTime(vol, t + 0.006);
      e.exponentialRampToValueAtTime(0.0001, t + Math.max(0.25, len));
      osc('triangle', f, 1, 0, Math.max(0.25, len));
    } else if (v === 'bass') {
      e.exponentialRampToValueAtTime(vol, t + 0.03);
      e.exponentialRampToValueAtTime(0.0001, t + len);
      osc('sine', f, 1);
      osc('triangle', f, 0.3);
    } else if (v === 'flute') {
      e.exponentialRampToValueAtTime(vol, t + 0.07);
      e.setValueAtTime(vol, t + Math.max(0.08, len * 0.7));
      e.exponentialRampToValueAtTime(0.0001, t + len * 1.05);
      osc('sine', f, 1, 0, len * 1.05);
      osc('triangle', f, 0.35, 4, len * 1.05);
    } else if (v === 'chip' || v === 'thin') {
      // A square wave, or a narrower-sounding one: exactly as many voices as there were.
      e.exponentialRampToValueAtTime(vol, t + 0.004);
      e.setValueAtTime(vol, t + Math.max(0.02, len * 0.6));
      e.exponentialRampToValueAtTime(0.0001, t + len * 0.95);
      osc('square', f, v === 'chip' ? 1 : 0.6);
      if (v === 'thin') osc('square', f * 2, 0.25);
    } else if (v === 'organ') {
      e.exponentialRampToValueAtTime(vol, t + 0.05);
      e.setValueAtTime(vol, t + len * 0.92);
      e.exponentialRampToValueAtTime(0.0001, t + len * 1.1);
      osc('sawtooth', f, 0.6, -5, len * 1.1);
      osc('sawtooth', f, 0.6, 5, len * 1.1);
      osc('square', f * 2, 0.2, 0, len * 1.1);
      osc('sine', f / 2, 0.8, 0, len * 1.1);
    } else {
      e.exponentialRampToValueAtTime(vol, t + Math.min(1.1, len * 0.4));
      e.setValueAtTime(vol, t + len * 0.75);
      e.exponentialRampToValueAtTime(0.0001, t + len * 1.25);
      osc('triangle', f, 0.7, -6, len * 1.25);
      osc('triangle', f, 0.7, 6, len * 1.25);
    }
  }
}
