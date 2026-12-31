/**
 * Original synthesized sound (WebAudio, no files). Ambient hum layers plus short
 * effects. The context is created/resumed on the first user gesture to respect
 * autoplay rules. Sound is never required to solve anything.
 */

import { Music, type Track } from './music';

export type { Track };

export type SfxName =
  | 'step'
  | 'terminal'
  | 'beep'
  | 'type'
  | 'switch'
  | 'relay'
  | 'clank'
  | 'door'
  | 'powerUp'
  | 'spark'
  | 'pickup'
  | 'deny'
  | 'rotate'
  | 'short'
  | 'solved'
  | 'tink'
  | 'ratchet'
  | 'gate'
  | 'signal'
  | 'ui'
  | 'click'
  | 'bell'
  | 'thud'
  | 'slat'
  | 'chirpL'
  | 'chirpR'
  | 'cap'
  | 'lift'
  | 'rail'
  | 'feet'
  | 'whir'
  | 'paper'
  | 'call'
  | 'shutter'
  | 'motif'
  | 'radio'
  | 'hiss'
  | 'splash'
  | 'bubbles'
  | 'hatch'
  | 'rung'
  | 'dial'
  | 'blip'
  | 'coin'
  | 'jump'
  | 'bump'
  | 'raise'
  | 'organ'
  | 'thunder'
  | 'schreck'
  | 'fuse'
  | 'knock'
  | 'win8'
  | 'klack'
  | 'boing'
  | 'klappen'
  | 'wenden'
  | 'klingel'
  | 'foto'
  | 'sticker';

export type Ambience = 'none' | 'hum' | 'humLit' | 'hall' | 'hallQuiet' | 'rain' | 'drive' | 'water' | 'wind';

/** Sounds whose recipe has no pitch of its own: `rate` is applied to all their frequencies. */
const PITCHED: ReadonlySet<string> = new Set(['bubbles', 'bump', 'clank', 'coin', 'gate', 'hiss', 'klingel', 'organ', 'paper', 'ratchet', 'relay', 'signal', 'step', 'sticker', 'switch', 'thud', 'thunder', 'type', 'whir']);

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private ambBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private score: Music | null = null;
  private wantTrack: Track = 'none';
  private noise: AudioBuffer | null = null;
  private amb: { stop: () => void; name: Ambience } | null = null;
  private wantAmb: Ambience = 'none';
  private stepAlt = false;
  /** Factor on every frequency of the sound being built (see `sfx`). */
  private pitch = 1;
  private filmBus: GainNode | null = null;
  volume = 0.7;
  muted = false;

  /** Call from a user gesture. Safe to call repeatedly. */
  unlock(): void {
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      try {
        this.ctx = new AC();
      } catch {
        return;
      }
      this.master = this.ctx.createGain();
      // At the setting from the first sample on: it used to start at full volume and glide down, also when muted.
      this.master.gain.value = this.muted ? 0 : this.volume * this.volume;
      this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain();
      this.sfxBus.connect(this.master);
      this.ambBus = this.ctx.createGain();
      this.ambBus.gain.value = 0.55;
      this.ambBus.connect(this.master);
      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 0.8;
      this.musicBus.connect(this.master);
      this.score = new Music(this.ctx, this.musicBus);
      this.noise = this.makeNoise();
      this.applyVolume();
      if (this.wantAmb !== 'none') this.ambience(this.wantAmb, true);
      if (this.wantTrack !== 'none') this.score.play(this.wantTrack);
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
  }

  get ready(): boolean {
    return !!this.ctx && this.ctx.state === 'running';
  }

  setVolume(v: number, muted: boolean): void {
    this.volume = v;
    this.muted = muted;
    this.applyVolume();
  }

  private applyVolume(): void {
    if (!this.master || !this.ctx) return;
    const v = this.muted ? 0 : this.volume * this.volume;
    this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  /** Lowers everything while menus are open. */
  duck(on: boolean): void {
    if (!this.ambBus || !this.ctx) return;
    this.ambBus.gain.setTargetAtTime(on ? 0.2 : 0.55, this.ctx.currentTime, 0.2);
    this.musicBus?.gain.setTargetAtTime(on ? 0.35 : 0.8, this.ctx.currentTime, 0.2);
  }

  /** Starts a piece of music (crossfades), 'none' lets it fade out. */
  music(track: Track): void {
    this.wantTrack = track;
    this.score?.play(track);
  }

  /** What is asked for right now: a film puts both back when it is over. */
  get wantedMusic(): Track {
    return this.wantTrack;
  }

  get wantedAmbience(): Ambience {
    return this.wantAmb;
  }

  /** Where a film's own sounds go, so that they can end with the film. */
  private filmOut(): GainNode {
    if (!this.filmBus) {
      this.filmBus = this.ctx!.createGain();
      this.filmBus.connect(this.sfxBus!);
    }
    return this.filmBus;
  }

  /** The film is over (or skipped): whatever it was still playing fades within a quarter of a second. */
  endFilm(): void {
    const g = this.filmBus;
    this.filmBus = null;
    if (!g || !this.ctx) return;
    const t = this.ctx.currentTime;
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0, t + 0.25);
    window.setTimeout(() => g.disconnect(), 8000);
  }

  suspend(): void {
    void this.ctx?.suspend();
  }

  resume(): void {
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  private makeNoise(): AudioBuffer {
    const ctx = this.ctx!;
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let seed = 1234567;
    for (let i = 0; i < d.length; i++) {
      // Math.imul: as doubles the product loses its low bits, and the „noise“ repeated every 0.2 seconds.
      seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
      d[i] = (seed / 0x7fffffff) * 2 - 1;
    }
    return buf;
  }

  private env(g: GainNode, t: number, a: number, peak: number, dec: number): void {
    // Shut until it is our turn. Otherwise the very first sample slips through at full volume and ticks.
    g.gain.value = 0;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
  }

  private tone(type: OscillatorType, f0: number, f1: number, t: number, dur: number, peak: number, dest: AudioNode, attack = 0.005): void {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    f0 *= this.pitch;
    f1 *= this.pitch;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    this.env(g, t, attack, peak, dur);
    o.connect(g).connect(dest);
    o.start(t);
    o.stop(t + attack + dur + 0.05);
  }

  private burst(t: number, dur: number, peak: number, filterType: BiquadFilterType, freq: number, q: number, dest: AudioNode, f1?: number): void {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.setValueAtTime(freq * this.pitch, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1 * this.pitch, t + dur);
    f.Q.value = q;
    const g = ctx.createGain();
    this.env(g, t, 0.004, peak, dur);
    src.connect(f).connect(g).connect(dest);
    src.start(t, Math.random() * 1.5);
    src.stop(t + dur + 0.1);
  }

  sfx(name: SfxName, opts: { volume?: number; rate?: number; film?: boolean } = {}): void {
    if (!this.ctx || !this.sfxBus || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + 0.01;
    const v = opts.volume ?? 1;
    const out = opts.film ? this.filmOut() : this.sfxBus;
    // `rate` shifts the pitch. Ten sounds work it into their recipe themselves; for these it used to be dropped.
    this.pitch = PITCHED.has(name) ? (opts.rate ?? 1) : 1;
    switch (name) {
      case 'step': {
        this.stepAlt = !this.stepAlt;
        this.burst(t, 0.07, 0.16 * v, 'bandpass', this.stepAlt ? 900 : 760, 1.4, out);
        this.tone('sine', 120, 70, t, 0.06, 0.08 * v, out);
        break;
      }
      case 'terminal': {
        this.tone('sawtooth', 15600, 15400, t, 1.2, 0.012 * v, out, 0.05);
        this.tone('square', 880, 880, t + 0.15, 0.08, 0.05 * v, out);
        this.tone('square', 1320, 1320, t + 0.3, 0.1, 0.05 * v, out);
        this.burst(t, 0.25, 0.06 * v, 'highpass', 3000, 0.7, out);
        break;
      }
      case 'beep':
        this.tone('square', 1040, 1040, t, 0.07, 0.05 * v, out);
        break;
      case 'type':
        this.burst(t, 0.02, 0.05 * v, 'highpass', 4000, 0.8, out);
        break;
      case 'switch':
        this.burst(t, 0.03, 0.25 * v, 'bandpass', 2400, 3, out);
        this.tone('square', 180, 90, t, 0.04, 0.08 * v, out);
        break;
      case 'relay':
        this.burst(t, 0.02, 0.3 * v, 'bandpass', 1800, 4, out);
        this.burst(t + 0.05, 0.02, 0.2 * v, 'bandpass', 1500, 4, out);
        break;
      case 'clank':
        this.tone('triangle', 220, 160, t, 0.25, 0.22 * v, out);
        this.tone('square', 410, 380, t, 0.12, 0.06 * v, out);
        this.burst(t, 0.12, 0.25 * v, 'bandpass', 1200, 2, out);
        break;
      case 'door':
        this.burst(t, 2.6, 0.22 * v, 'lowpass', 300, 1, out, 900);
        this.tone('sawtooth', 48, 62, t, 2.6, 0.08 * v, out, 0.3);
        this.burst(t + 2.55, 0.25, 0.35 * v, 'bandpass', 700, 1.5, out);
        break;
      case 'powerUp':
        this.tone('sawtooth', 40, 120, t, 2.2, 0.12 * v, out, 0.4);
        this.tone('sine', 80, 240, t, 2.2, 0.12 * v, out, 0.4);
        this.burst(t, 1.5, 0.08 * v, 'bandpass', 200, 2, out, 1600);
        break;
      case 'spark':
        this.burst(t, 0.09, 0.22 * v * (0.6 + Math.random() * 0.4), 'highpass', 2500 + Math.random() * 2000, 0.9, out);
        break;
      case 'pickup':
        this.tone('square', 660, 660, t, 0.06, 0.05 * v, out);
        this.tone('square', 990, 990, t + 0.07, 0.1, 0.05 * v, out);
        break;
      case 'deny':
        this.tone('square', 160, 120, t, 0.12, 0.06 * v, out);
        break;
      case 'rotate':
        this.burst(t, 0.04, 0.25 * v, 'bandpass', 1600, 2.5, out);
        this.tone('triangle', 300, 260, t, 0.06, 0.08 * v, out);
        break;
      case 'short':
        this.burst(t, 0.35, 0.3 * v, 'highpass', 1800, 0.7, out);
        this.tone('sawtooth', 110, 60, t, 0.3, 0.1 * v, out);
        break;
      case 'solved':
        [523, 659, 784, 1046].forEach((f, i) => this.tone('square', f, f, t + i * 0.09, 0.14, 0.05 * v, out));
        break;
      case 'tink': {
        const r = opts.rate ?? 1;
        this.tone('sine', 2600 * r, 2400 * r, t, 0.15, 0.06 * v, out);
        this.burst(t, 0.05, 0.1 * v, 'highpass', 5000, 0.8, out);
        break;
      }
      case 'ratchet':
        for (let i = 0; i < 4; i++) this.burst(t + i * 0.07, 0.025, 0.22 * v, 'bandpass', 2000 + i * 120, 4, out);
        break;
      case 'gate':
        this.burst(t, 1.8, 0.2 * v, 'lowpass', 400, 1, out, 1200);
        this.tone('sawtooth', 55, 70, t, 1.8, 0.07 * v, out, 0.2);
        break;
      case 'signal': {
        const ctx = this.ctx;
        const o = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lg = ctx.createGain();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = 523;
        lfo.frequency.value = 5.5;
        lg.gain.value = 9;
        lfo.connect(lg).connect(o.frequency);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.06 * v, t + 0.8);
        g.gain.setValueAtTime(0.06 * v, t + 4);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 6);
        o.connect(g).connect(out);
        o.start(t);
        lfo.start(t);
        o.stop(t + 6.1);
        lfo.stop(t + 6.1);
        [0, 0.5, 1.5, 2, 2.25, 3.5].forEach((d) => this.tone('square', 1568, 1568, t + 0.5 + d, 0.08, 0.03 * v, out));
        break;
      }
      case 'ui':
        this.tone('square', 1200, 1200, t, 0.03, 0.03 * v, out);
        break;
      case 'click':
        this.burst(t, 0.03, 0.25 * v, 'bandpass', 1800, 3, out);
        this.tone('square', 220, 160, t, 0.03, 0.04 * v, out);
        break;
      case 'bell': {
        // A small brass desk bell: one strike, inharmonic partials. Near and far are the same sound at different volumes.
        const r = opts.rate ?? 1;
        const f = 2093 * r;
        this.tone('sine', f, f * 0.998, t, 1.4, 0.09 * v, out, 0.002);
        this.tone('sine', f * 2.76, f * 2.75, t, 0.7, 0.04 * v, out, 0.002);
        this.tone('sine', f * 5.4, f * 5.4, t, 0.3, 0.02 * v, out, 0.002);
        this.burst(t, 0.02, 0.12 * v, 'highpass', 6000, 1, out);
        break;
      }
      case 'thud':
        this.tone('sine', 90, 50, t, 0.18, 0.18 * v, out);
        this.burst(t, 0.08, 0.12 * v, 'lowpass', 500, 1, out);
        break;
      case 'slat':
        this.burst(t, 0.05, 0.22 * v, 'bandpass', 1400 * (opts.rate ?? 1), 5, out);
        this.tone('triangle', 330 * (opts.rate ?? 1), 300, t, 0.08, 0.05 * v, out);
        break;
      case 'chirpL':
        // Left head: rising two-note chirp.
        this.tone('square', 1320, 1760, t, 0.05, 0.035 * v, out);
        this.tone('square', 1760, 1980, t + 0.06, 0.05, 0.03 * v, out);
        break;
      case 'chirpR':
        // Right head: falling, slightly lower – the counterexample voice.
        this.tone('square', 1480, 1170, t, 0.05, 0.035 * v, out);
        this.tone('square', 1170, 990, t + 0.06, 0.06, 0.03 * v, out);
        break;
      case 'klack': {
        // One ring of a folding hat snaps open.
        const r = opts.rate ?? 1;
        this.burst(t, 0.018, 0.24 * v, 'bandpass', 2300 * r, 4, out);
        this.tone('triangle', 400 * r, 350 * r, t + 0.008, 0.07, 0.09 * v, out);
        break;
      }
      case 'boing': {
        // Something long and soft that needs a moment to come to rest.
        const r = opts.rate ?? 1;
        for (let i = 0; i < 9; i++) {
          const [a, b] = i % 2 ? [300, 215] : [215, 300];
          this.tone('sine', a * r * (1 - i * 0.02), b * r * (1 - i * 0.02), t + i * 0.055, 0.065, (0.11 * v * (9 - i)) / 9, out);
        }
        break;
      }
      case 'cap':
        // The marker cap: on, then the click a fraction too late.
        this.burst(t, 0.02, 0.12 * v, 'bandpass', 3000, 3, out);
        this.burst(t + 0.38, 0.015, 0.2 * v, 'bandpass', 4200, 6, out);
        break;
      case 'lift':
        this.tone('sawtooth', 70, 90, t, 2.2, 0.05 * v, out, 0.3);
        this.burst(t, 2.2, 0.08 * v, 'lowpass', 300, 1, out, 600);
        this.burst(t + 2.2, 0.1, 0.25 * v, 'lowpass', 700, 1, out);
        break;
      case 'rail':
        this.tone('triangle', 180, 200, t, 1.6, 0.03 * v, out, 0.2);
        for (let i = 0; i < 6; i++) this.burst(t + i * 0.26, 0.02, 0.06 * v, 'bandpass', 2600, 6, out);
        break;
      case 'feet':
        for (let i = 0; i < 4; i++) this.burst(t + i * 0.09, 0.02, 0.08 * v, 'bandpass', 3200 + (i % 2) * 500, 5, out);
        break;
      case 'whir':
        this.tone('sawtooth', 300, 420, t, 0.4, 0.02 * v, out, 0.05);
        break;
      case 'klappen':
        // Six flaps, the left ones first: a railway station in a teacup.
        for (let i = 0; i < 14; i++) {
          const at = t + 0.01 + i * 0.031 + (i % 3) * 0.004;
          this.burst(at, 0.014, (0.1 + (i % 4) * 0.025) * v, 'bandpass', 2600 + (i % 5) * 420, 4, out);
          if (i % 2 === 0) this.tone('square', 190 + (i % 3) * 22, 150, at, 0.012, 0.018 * v, out);
        }
        break;
      case 'wenden':
        // A very large sheet of card, turned over by the corner.
        this.burst(t, 0.34, 0.16 * v, 'bandpass', 420, 1.2, out, 1700);
        this.burst(t + 0.3, 0.05, 0.2 * v, 'lowpass', 900, 1, out);
        this.tone('triangle', 130, 90, t + 0.3, 0.07, 0.09 * v, out);
        break;
      case 'klingel':
        // A bicycle bell, twice, as polite as a bicycle bell can be.
        for (const [ring, loud] of [[0, 1], [0.42, 0.8]] as const)
          for (let i = 0; i < 6; i++) {
            const at = t + ring + i * 0.042;
            this.tone('sine', 2637, 2630, at, 0.32, 0.05 * v * loud, out, 0.001);
            this.tone('sine', 5480, 5470, at, 0.16, 0.022 * v * loud, out, 0.001);
            this.burst(at, 0.008, 0.07 * v * loud, 'highpass', 5000, 1, out);
          }
        break;
      case 'foto':
        // An old camera: mirror up, shutter, mirror down.
        this.burst(t, 0.02, 0.32 * v, 'bandpass', 1500, 2, out);
        this.tone('square', 240, 120, t, 0.03, 0.05 * v, out);
        this.burst(t + 0.09, 0.03, 0.38 * v, 'bandpass', 2400, 2, out);
        this.burst(t + 0.2, 0.025, 0.24 * v, 'bandpass', 1100, 2, out);
        this.tone('triangle', 170, 110, t + 0.2, 0.05, 0.06 * v, out);
        break;
      case 'sticker':
        // Peeled off, held up, pressed on with the thumb.
        this.burst(t, 0.12, 0.09 * v, 'highpass', 2400, 1, out, 5200);
        this.burst(t + 0.2, 0.03, 0.22 * v, 'lowpass', 700, 1, out);
        this.tone('sine', 520, 880, t + 0.2, 0.09, 0.07 * v, out);
        break;
      case 'paper':
        for (let i = 0; i < 8; i++) this.burst(t + i * 0.05, 0.03, 0.09 * v, 'highpass', 3500, 1, out);
        break;
      case 'call':
        // FERNLEITUNG: an old line lamp with a soft double ding.
        this.tone('sine', 988, 988, t, 0.5, 0.06 * v, out);
        this.tone('sine', 784, 784, t + 0.32, 0.7, 0.06 * v, out);
        break;
      case 'shutter':
        this.burst(t, 0.8, 0.15 * v, 'bandpass', 900, 2, out, 1500);
        break;
      case 'motif':
        // The two heads' little motif, resolving: L asks, R answers, together home.
        [
          [784, 0],
          [988, 0.14],
          [880, 0.32],
          [740, 0.46],
          [784, 0.66],
        ].forEach(([f, d]) => this.tone('triangle', f, f, t + d, 0.16, 0.045 * v, out));
        break;
      case 'radio':
        // The call from Kanal 0 through a small old loudspeaker: static, then the pattern.
        this.burst(t, 5.8, 0.05 * v, 'bandpass', 1900, 1.2, out);
        this.tone('sine', 523, 523, t + 0.2, 5.4, 0.03 * v, out, 0.6);
        [0, 0.5, 1.5, 2, 2.25, 3.5].forEach((d) => this.tone('square', 1568, 1568, t + 0.6 + d, 0.09, 0.035 * v, out));
        break;
      case 'hiss':
        this.burst(t, 0.7, 0.16 * v, 'highpass', 2600, 0.7, out, 5200);
        this.burst(t + 0.75, 0.1, 0.14 * v, 'lowpass', 600, 1, out);
        break;
      case 'splash':
        this.burst(t, 1.1, 0.16 * v, 'bandpass', 1500, 0.8, out, 420);
        this.tone('sine', 130, 55, t, 0.5, 0.1 * v, out, 0.03);
        break;
      case 'bubbles':
        for (let i = 0; i < 7; i++) this.tone('sine', 260 + ((i * 97) % 240), 520 + ((i * 131) % 380), t + i * 0.11 + (i % 3) * 0.03, 0.09, 0.05 * v, out);
        break;
      case 'hatch':
        this.tone('triangle', 96, 60, t, 0.9, 0.26 * v, out);
        this.tone('square', 190, 172, t, 0.35, 0.05 * v, out);
        this.burst(t, 0.35, 0.3 * v, 'lowpass', 800, 1, out);
        for (let i = 1; i < 5; i++) this.burst(t + i * 0.26, 0.28, (0.12 * v) / i, 'lowpass', 520, 1, out);
        break;
      case 'rung':
        this.tone('triangle', 520 * (opts.rate ?? 1), 500 * (opts.rate ?? 1), t, 0.16, 0.05 * v, out);
        this.burst(t, 0.03, 0.08 * v, 'bandpass', 1700, 3, out);
        break;
      case 'dial':
        // The ribs of the contrast wheel.
        for (let k = 0; k < 4; k++) this.burst(t + k * 0.022, 0.014, 0.13 * v, 'bandpass', 2300 * (opts.rate ?? 1), 5, out);
        this.tone('square', 260 * (opts.rate ?? 1), 300 * (opts.rate ?? 1), t + 0.03, 0.07, 0.03 * v, out);
        break;
      case 'blip':
        this.tone('square', 660 * (opts.rate ?? 1), 660 * (opts.rate ?? 1), t, 0.035, 0.05 * v, out, 0.002);
        break;
      case 'coin':
        this.tone('square', 988, 988, t, 0.06, 0.05 * v, out, 0.002);
        this.tone('square', 1319, 1319, t + 0.07, 0.24, 0.05 * v, out, 0.002);
        break;
      case 'jump':
        this.tone('square', 220, 780, t, 0.16, 0.05 * v, out, 0.002);
        break;
      case 'bump':
        this.tone('square', 150, 80, t, 0.09, 0.07 * v, out, 0.002);
        break;
      case 'raise':
        // Out of the ground: a minor chord that changes its mind.
        [50, 53, 57, 62, 66, 69, 74].forEach((m, k) => this.tone('square', 440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), t + k * 0.055, 0.2, 0.035 * v, out, 0.002));
        break;
      case 'organ':
        // One chord, far too large for the occasion.
        for (const m of [38, 50, 57, 62, 65, 69]) for (const det of [0.997, 1.003]) this.tone('sawtooth', 440 * 2 ** ((m - 69) / 12) * det, 440 * 2 ** ((m - 69) / 12) * det, t, 1.5, 0.014 * v, out, 0.03);
        break;
      case 'thunder':
        this.burst(t, 1.6, 0.3 * v, 'lowpass', 240, 0.7, out, 50);
        this.burst(t + 0.12, 0.5, 0.12 * v, 'lowpass', 500, 0.7, out, 120);
        break;
      case 'schreck':
        // The one loud moment in the whole game, and it is over at once: a cluster that falls, a slam and a hiss.
        for (const m of [45, 46, 52, 57, 58, 63]) this.tone('sawtooth', 440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 72) / 12), t, 0.6, 0.028 * v, out, 0.004);
        this.burst(t, 0.22, 0.2 * v, 'highpass', 1800, 0.8, out);
        this.burst(t, 0.55, 0.28 * v, 'lowpass', 200, 0.7, out, 60);
        break;
      case 'fuse':
        this.burst(t, 0.09, 0.05 * v, 'highpass', 4200, 0.8, out);
        this.tone('square', 1200 * (opts.rate ?? 1), 1200 * (opts.rate ?? 1), t, 0.02, 0.025 * v, out, 0.002);
        break;
      case 'knock':
        this.burst(t, 0.05, 0.4 * v, 'bandpass', 420 * (opts.rate ?? 1), 2.2, out);
        this.tone('sine', 170 * (opts.rate ?? 1), 90, t, 0.09, 0.22 * v, out);
        break;
      case 'win8':
        [67, 72, 76, 79, 76, 79, 84].forEach((m, k) => this.tone('square', 440 * 2 ** ((m - 69) / 12), 440 * 2 ** ((m - 69) / 12), t + [0, 0.09, 0.18, 0.27, 0.42, 0.51, 0.6][k], k === 6 ? 0.45 : 0.08, 0.04 * v, out, 0.002));
        break;
    }
  }

  /** Continuous background layers. */
  ambience(name: Ambience, force = false): void {
    this.wantAmb = name;
    if (!this.ctx || !this.ambBus) return;
    if (!force && this.amb?.name === name) return;
    this.amb?.stop();
    this.amb = null;
    if (name === 'none') return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const out = ctx.createGain();
    // In a straight line: rising from −80 dB it was not to be heard for the first two seconds, a hole at every change.
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(1, t + 1.5);
    out.connect(this.ambBus);
    const nodes: AudioScheduledSourceNode[] = [];
    const osc = (type: OscillatorType, f: number, gain: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.value = gain;
      o.connect(g).connect(out);
      o.start();
      nodes.push(o);
    };
    const noise = (freq: number, q: number, gain: number, type: BiquadFilterType = 'bandpass') => {
      const src = ctx.createBufferSource();
      src.buffer = this.noise;
      src.loop = true;
      const f = ctx.createBiquadFilter();
      f.type = type;
      f.frequency.value = freq;
      f.Q.value = q;
      const g = ctx.createGain();
      g.gain.value = gain;
      src.connect(f).connect(g).connect(out);
      // Each layer from its own place in the buffer, or two layers hiss in step.
      src.start(0, Math.random() * 1.5);
      nodes.push(src);
    };
    if (name === 'hum') {
      osc('sine', 50, 0.05);
      osc('sine', 100, 0.02);
      noise(180, 0.8, 0.04, 'lowpass');
    } else if (name === 'humLit') {
      osc('sine', 50, 0.07);
      osc('sine', 100, 0.04);
      osc('triangle', 150, 0.012);
      noise(220, 0.8, 0.05, 'lowpass');
      noise(2600, 6, 0.004);
    } else if (name === 'hall') {
      osc('sine', 41, 0.07);
      osc('sine', 82, 0.025);
      noise(120, 0.6, 0.07, 'lowpass');
      noise(900, 1.2, 0.012);
    } else if (name === 'hallQuiet') {
      osc('sine', 41, 0.02);
      noise(90, 0.6, 0.02, 'lowpass');
    } else if (name === 'rain') {
      noise(5200, 0.5, 0.05, 'highpass');
      noise(900, 0.6, 0.035);
    } else if (name === 'drive') {
      osc('sawtooth', 46, 0.018);
      osc('sine', 92, 0.04);
      noise(260, 0.7, 0.09, 'lowpass');
    } else if (name === 'water') {
      // (Water and wind were 20 dB under rain and hall, next to the music not there at all: now 12 dB more.)
      noise(420, 1.4, 0.18);
      noise(180, 0.7, 0.2, 'lowpass');
    } else if (name === 'wind') {
      noise(340, 2.2, 0.2);
      noise(160, 0.7, 0.2, 'lowpass');
    }
    this.amb = {
      name,
      stop: () => {
        const tt = ctx.currentTime;
        out.gain.cancelScheduledValues(tt);
        out.gain.setValueAtTime(out.gain.value, tt);
        out.gain.setTargetAtTime(0, tt, 0.2);
        for (const n of nodes) n.stop(tt + 1.6);
      },
    };
  }
}
