import { MusicTrack } from '../types';

class CelebrationAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private isPlaying = false;
  private currentTrack: MusicTrack['id'] = 'midnight-horizon';
  private volume = 0.55;
  private muted = false;
  private sfxEnabled = true;
  private schedulerTimer: number | null = null;
  private step = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        this.muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.04
      );
    }
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public start(trackId?: MusicTrack['id']) {
    if (trackId) {
      this.currentTrack = trackId;
    }
    const ctx = this.ensureContext();
    if (!ctx) return false;
    this.stopScheduler();
    this.isPlaying = true;
    this.step = 0;

    const intervalMs =
      this.currentTrack === 'neon-countdown'
        ? 268
        : this.currentTrack === 'golden-spark'
        ? 416
        : 356;

    this.triggerStep();
    this.schedulerTimer = window.setInterval(() => {
      if (this.isPlaying) {
        this.triggerStep();
      }
    }, intervalMs);
    return true;
  }

  public stop() {
    this.isPlaying = false;
    this.stopScheduler();
  }

  public switchTrack(trackId: MusicTrack['id']) {
    this.currentTrack = trackId;
    if (this.isPlaying) {
      this.start(trackId);
    }
  }

  private stopScheduler() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  private triggerStep() {
    const ctx = this.ctx;
    const out = this.masterGain;
    if (!ctx || !out || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    if (this.currentTrack === 'midnight-horizon') {
      this.playMidnightHorizonStep(ctx, out, now, this.step);
    } else if (this.currentTrack === 'neon-countdown') {
      this.playNeonCountdownStep(ctx, out, now, this.step);
    } else {
      this.playGoldenSparkStep(ctx, out, now, this.step);
    }

    this.step = (this.step + 1) % 32;
  }

  private playPad(
    ctx: AudioContext,
    out: GainNode,
    freqs: number[],
    now: number,
    duration: number,
    peakGain: number
  ) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(1600, now + duration * 0.45);
    filter.frequency.exponentialRampToValueAtTime(650, now + duration);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + duration * 0.25);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    filter.connect(env);
    env.connect(out);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 1) * 4, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });
  }

  private playPluck(
    ctx: AudioContext,
    out: GainNode,
    freq: number,
    now: number,
    duration: number,
    gainVal: number,
    type: OscillatorType = 'triangle'
  ) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2800, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playKick(ctx: AudioContext, out: GainNode, now: number, gainVal: number) {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    env.gain.setValueAtTime(gainVal, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    osc.connect(env);
    env.connect(out);
    osc.start(now);
    osc.stop(now + 0.26);
  }

  private playSoftHat(ctx: AudioContext, out: GainNode, now: number, gainVal: number) {
    const bufferSize = Math.floor(ctx.sampleRate * 0.05);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6500, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(gainVal, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    noise.connect(hp);
    hp.connect(env);
    env.connect(out);
    noise.start(now);
  }

  private playMidnightHorizonStep(
    ctx: AudioContext,
    out: GainNode,
    now: number,
    step: number
  ) {
    // Progression: Am9 -> Fmaj7 -> Cmaj7 -> G6
    const chords = [
      [110, 164.81, 246.94, 261.63],
      [87.31, 130.81, 164.81, 220],
      [130.81, 196.0, 246.94, 329.63],
      [98.0, 146.83, 196.0, 246.94],
    ];
    const arps = [
      [329.63, 392.0, 493.88, 523.25],
      [349.23, 440.0, 523.25, 659.25],
      [392.0, 493.88, 523.25, 659.25],
      [293.66, 392.0, 493.88, 587.33],
    ];

    const chordIdx = Math.floor(step / 8);
    if (step % 8 === 0) {
      this.playPad(ctx, out, chords[chordIdx], now, 3.0, 0.14);
      this.playKick(ctx, out, now, 0.16);
    }
    if (step % 2 === 0) {
      const note = arps[chordIdx][(step / 2) % 4];
      this.playPluck(ctx, out, note, now, 0.72, 0.09, 'sine');
    }
    if (step % 4 === 2) {
      const sparkle = arps[chordIdx][3] * 1.5;
      this.playPluck(ctx, out, sparkle, now, 0.5, 0.035, 'triangle');
    }
  }

  private playNeonCountdownStep(
    ctx: AudioContext,
    out: GainNode,
    now: number,
    step: number
  ) {
    const bassNotes = [73.42, 73.42, 58.27, 65.41]; // Dm -> Bb -> C vibe
    const chordIdx = Math.floor(step / 8);
    const leads = [
      [293.66, 440.0, 523.25, 587.33],
      [293.66, 349.23, 440.0, 587.33],
      [233.08, 349.23, 440.0, 523.25],
      [261.63, 392.0, 493.88, 523.25],
    ];

    if (step % 4 === 0) {
      this.playKick(ctx, out, now, 0.24);
    }
    if (step % 2 === 1) {
      this.playSoftHat(ctx, out, now, 0.055);
    }
    // Driving neon bass
    this.playPluck(
      ctx,
      out,
      bassNotes[chordIdx] * (step % 2 === 0 ? 1 : 2),
      now,
      0.22,
      0.11,
      'sawtooth'
    );
    // Shimmer lead
    if (step % 2 === 0) {
      const note = leads[chordIdx][(step / 2) % 4];
      this.playPluck(ctx, out, note, now, 0.34, 0.085, 'triangle');
    }
    if (step % 8 === 0) {
      this.playPad(
        ctx,
        out,
        [bassNotes[chordIdx] * 2, bassNotes[chordIdx] * 3, leads[chordIdx][2]],
        now,
        2.1,
        0.09
      );
    }
  }

  private playGoldenSparkStep(
    ctx: AudioContext,
    out: GainNode,
    now: number,
    step: number
  ) {
    const chords = [
      [130.81, 196.0, 261.63, 329.63],
      [110.0, 164.81, 220.0, 261.63],
      [174.61, 220.0, 261.63, 349.23],
      [146.83, 196.0, 246.94, 392.0],
    ];
    const bells = [523.25, 659.25, 783.99, 987.77, 1046.5];
    const chordIdx = Math.floor(step / 8);

    if (step % 8 === 0) {
      this.playPad(ctx, out, chords[chordIdx], now, 3.6, 0.12);
    }
    if (step % 3 === 0) {
      const bell = bells[(step + chordIdx) % bells.length];
      this.playPluck(ctx, out, bell, now, 1.4, 0.075, 'sine');
      this.playPluck(ctx, out, bell * 2, now, 0.7, 0.022, 'sine');
    }
  }

  public playFireworkBurstSfx() {
    if (!this.sfxEnabled || this.muted) return;
    const ctx = this.ensureContext();
    const out = this.masterGain;
    if (!ctx || !out || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Filtered crackle burst
    const len = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, 2.2);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.setValueAtTime(1.1, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);

    // Subtle celebratory chime overtone
    const chimeNotes = [523.25, 659.25, 783.99, 1046.5];
    const chime = chimeNotes[Math.floor(Math.random() * chimeNotes.length)];
    this.playPluck(ctx, out, chime, now, 0.55, 0.045, 'sine');
  }

  public playFinaleFanfare() {
    if (!this.sfxEnabled || this.muted) return;
    const ctx = this.ensureContext();
    const out = this.masterGain;
    if (!ctx || !out || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => {
      this.playPluck(ctx, out, n, now + i * 0.09, 1.35, 0.08, 'sine');
    });
  }
}

export const audioEngine = new CelebrationAudioEngine();
