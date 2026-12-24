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

/** The handheld: two voices, eight bars of 4/4, as cheerful as four shades of green allow. */
const POCKET: Note[] = [
  [0, 72, 0.5], [0.5, 76, 0.5], [1, 79, 1], [2, 81, 0.5], [2.5, 79, 0.5], [3, 76, 1],
  [4, 77, 0.5], [4.5, 81, 0.5], [5, 84, 1], [6, 83, 0.5], [6.5, 81, 0.5], [7, 79, 1],
  [8, 76, 0.5], [8.5, 79, 0.5], [9, 76, 0.5], [9.5, 72, 0.5], [10, 74, 1], [11, 76, 1],
  [12, 74, 1.5], [13.5, 71, 0.5], [14, 67, 1.5],
  [16, 72, 0.5], [16.5, 76, 0.5], [17, 79, 1], [18, 81, 0.5], [18.5, 79, 0.5], [19, 76, 1],
  [20, 77, 0.5], [20.5, 81, 0.5], [21, 84, 1], [22, 86, 0.5], [22.5, 84, 0.5], [23, 81, 1],
  [24, 79, 0.5], [24.5, 76, 0.5], [25, 77, 0.5], [25.5, 74, 0.5], [26, 76, 0.5], [26.5, 72, 0.5], [27, 71, 1],
  [28, 72, 2], [30.5, 67, 0.5], [31, 69, 0.5], [31.5, 71, 0.5],
];
const POCKET_ROOTS = [48, 53, 48, 43, 48, 53, 43, 48];
const bounce = (roots: number[], beats = 4, vol = 1): Note[] => roots.flatMap((r, bar) => Array.from({ length: beats }, (_, i): Note => [bar * beats + i, r + (i % 2 ? 12 : 0), 0.4, vol]));

/** The crypt: D minor, very slow, and it knows exactly how it looks in this light. */
const DOOM: Note[] = [
  [0, 74, 3], [3, 73, 0.5], [3.5, 74, 0.5], [4, 77, 2], [6, 76, 2], [8, 74, 1.5], [9.5, 72, 0.5], [10, 70, 2], [12, 69, 4],
  [16, 70, 1.5], [17.5, 74, 0.5], [18, 79, 2], [20, 77, 1.5], [21.5, 76, 0.5], [22, 74, 2], [24, 76, 1], [25, 73, 1], [26, 69, 2], [28, 74, 4],
];
const DOOM_CHORDS: Array<[number, number[]]> = [[0, [50, 57, 62, 65]], [4, [46, 58, 62, 65]], [8, [43, 58, 62, 67]], [12, [45, 57, 61, 64]], [16, [43, 58, 62, 67]], [20, [50, 57, 62, 65]], [24, [45, 57, 61, 64]], [28, [50, 57, 62, 65]]];

/** The arcade: 150 beats per minute, sixteen bars of being chased by oneself. */
const RUN: Note[] = [0, 1, 2, 3].flatMap((k) => {
  const r = [69, 65, 67, 64][k];
  return [[0, r], [0.5, r + 3], [1, r + 7], [1.5, r + 12], [2, r + 10], [2.5, r + 7], [3, r + 12], [3.5, r + 7], [4, r + 15], [5, r + 12], [6, r + 10], [6.5, r + 12], [7, r + 7]].map(([t, m]): Note => [k * 8 + t, m, t >= 4 && t < 6 ? 0.8 : 0.42]);
});
const RUN_ROOTS = [45, 45, 41, 41, 43, 43, 40, 40];

/** The harbour: a shanty that has had a long day. */
const SHANTY: Note[] = [
  [0, 69, 1], [1, 74, 1.5], [2.5, 76, 0.5], [3, 77, 1], [4, 76, 1], [5, 74, 1], [6, 72, 1.5], [7.5, 74, 0.5], [8, 69, 1], [9, 67, 2], [11, 69, 1],
  [12, 70, 1.5], [13.5, 72, 0.5], [14, 74, 1], [15, 72, 1], [16, 69, 1], [17, 65, 1], [18, 67, 1.5], [19.5, 65, 0.5], [20, 64, 1], [21, 62, 3],
];
const SHANTY_CHORDS: Array<[number, number[]]> = [[38, [57, 62, 65]], [38, [57, 62, 65]], [36, [55, 60, 64]], [36, [55, 60, 64]], [34, [58, 62, 65]], [41, [57, 60, 65]], [36, [55, 60, 64]], [38, [57, 62, 65]]];

/** The microgames: nothing lasts longer than a bar. */
const HURRY: Note[] = [[0, 76], [0.5, 76], [1.5, 79], [2, 83], [3, 81], [4, 74], [4.5, 74], [5.5, 78], [6, 81], [7, 79], [8, 72], [8.5, 72], [9.5, 76], [10, 79], [11, 84], [12, 83], [12.5, 81], [13, 79], [13.5, 78], [14, 79]].map(([t, m]): Note => [t, m, 0.3]);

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

const PIECES: Record<Exclude<Track, 'none'>, Piece> = {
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
  tasche: { bpm: 126, beats: 32, parts: [{ voice: 'chip', gain: 0.03, notes: POCKET }, { voice: 'bass', gain: 0.07, notes: bounce(POCKET_ROOTS) }] },
  gruft: { bpm: 72, beats: 32, parts: [{ voice: 'organ', gain: 0.02, notes: DOOM }, { voice: 'organ', gain: 0.009, notes: DOOM_CHORDS.flatMap(([t, c]) => c.map((m): Note => [t, m, 4])) }] },
  spiel: { bpm: 152, beats: 32, parts: [{ voice: 'chip', gain: 0.024, notes: RUN }, { voice: 'bass', gain: 0.08, notes: bounce(RUN_ROOTS) }] },
  kulisse: {
    bpm: 92,
    beats: 24,
    parts: [
      { voice: 'flute', gain: 0.05, notes: SHANTY },
      { voice: 'bass', gain: 0.09, notes: SHANTY_CHORDS.map(([r], bar): Note => [bar * 3, r, 2.4]) },
      { voice: 'pluck', gain: 0.03, notes: SHANTY_CHORDS.flatMap(([, tri], bar) => [1, 2].flatMap((b) => tri.map((m): Note => [bar * 3 + b, m, 0.35]))) },
    ],
  },
  mikro: { bpm: 168, beats: 16, parts: [{ voice: 'chip', gain: 0.022, notes: HURRY }, { voice: 'bass', gain: 0.08, notes: bounce([40, 38, 36, 43]) }] },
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
    this.out.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    this.out.gain.exponentialRampToValueAtTime(1, this.ctx.currentTime + 1.2);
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
      const until = this.ctx.currentTime + 0.6;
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
    o.gain.setValueAtTime(Math.max(0.0001, o.gain.value), t);
    o.gain.exponentialRampToValueAtTime(0.0001, t + fade);
    window.setTimeout(() => o.disconnect(), fade * 1000 + 1500);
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
