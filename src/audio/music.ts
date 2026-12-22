/**
 * A handful of small pieces, written for this game and played by a tiny sequencer
 * (oscillators only, no samples). One theme runs through all of them: it belongs to the
 * open door. The films quote it, and Kapitel 2 lets it play out on the roof.
 */

export type Track = 'none' | 'erinnerung' | 'fahrt' | 'teich' | 'ankunft' | 'umlauf' | 'dach';

type Voice = 'box' | 'pad' | 'bass' | 'pluck' | 'flute';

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
    } else {
      e.exponentialRampToValueAtTime(vol, t + Math.min(1.1, len * 0.4));
      e.setValueAtTime(vol, t + len * 0.75);
      e.exponentialRampToValueAtTime(0.0001, t + len * 1.25);
      osc('triangle', f, 0.7, -6, len * 1.25);
      osc('triangle', f, 0.7, 6, len * 1.25);
    }
  }
}
