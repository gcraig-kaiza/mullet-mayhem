const beat = 60 / 120;
const bar = 4 * beat;

type Bar = {
  bass: number;
  chord: readonly number[];
  tune: readonly number[];
  section: 'A' | 'B';
};

const phrase: readonly Bar[] = [
  // Section A: Driving G Mixolydian pub-rock / arcade groove
  { bass: 43, chord: [55, 59, 62], tune: [74, 71, 72, 67], section: 'A' },
  { bass: 41, chord: [53, 57, 60], tune: [69, 72, 74, 72], section: 'A' },
  { bass: 48, chord: [55, 60, 64], tune: [76, 74, 72, 69], section: 'A' },
  { bass: 50, chord: [54, 57, 62], tune: [74, 72, 71, 69], section: 'A' },
  { bass: 43, chord: [55, 59, 62], tune: [74, 76, 74, 71], section: 'A' },
  { bass: 41, chord: [53, 57, 60], tune: [72, 69, 65, 69], section: 'A' },
  { bass: 48, chord: [55, 60, 64], tune: [72, 74, 76, 79], section: 'A' },
  { bass: 50, chord: [54, 60, 62], tune: [78, 76, 74, 72], section: 'A' },
  // Section B: Uplifting chorus with arpeggio shimmer & turnaround
  { bass: 48, chord: [55, 60, 64], tune: [76, 72, 76, 79], section: 'B' },
  { bass: 50, chord: [54, 57, 62], tune: [78, 74, 78, 81], section: 'B' },
  { bass: 40, chord: [55, 59, 64], tune: [79, 76, 74, 71], section: 'B' },
  { bass: 47, chord: [55, 59, 62], tune: [74, 71, 67, 71], section: 'B' },
  { bass: 48, chord: [55, 60, 64], tune: [72, 76, 79, 76], section: 'B' },
  { bass: 45, chord: [55, 60, 64], tune: [74, 72, 69, 72], section: 'B' },
  { bass: 50, chord: [54, 57, 62], tune: [74, 78, 81, 78], section: 'B' },
  { bass: 50, chord: [54, 60, 62], tune: [79, 76, 74, 71], section: 'B' },
];

let context: AudioContext | undefined;
let loop: AudioBuffer | undefined;
let music: AudioBufferSourceNode | undefined;
let musicGain: GainNode | undefined;
let musicStartedAt = 0;
let musicOffset = 0;
let musicBoosted = false;

function getContext(resume = true) {
  try {
    context ??= new AudioContext();
    if (resume && context.state === 'suspended') void context.resume().catch(() => {});
    return context;
  } catch {
    return undefined;
  }
}

export function prepareAudio() {
  const ctx = getContext(false);
  if (!ctx) return;
  loop ??= createLoop(ctx);
}

function midiToHz(pitch: number) {
  return 440 * 2 ** ((pitch - 69) / 12);
}

function createLoop(ctx: AudioContext) {
  const sampleRate = ctx.sampleRate;
  const totalSamples = Math.round(phrase.length * bar * sampleRate);
  const buffer = ctx.createBuffer(2, totalSamples, sampleRate);
  const left = buffer.getChannelData(0);
  const right = buffer.getChannelData(1);

  let seed = 0x51a7b007;
  const noise = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  function mix(at: number, duration: number, pan: number, sampleAt: (time: number, progress: number) => number) {
    const start = Math.round(at * sampleRate);
    const length = Math.min(Math.round(duration * sampleRate), totalSamples - start);
    if (length <= 0) return;
    const gainL = Math.cos(((pan + 1) * Math.PI) / 4);
    const gainR = Math.sin(((pan + 1) * Math.PI) / 4);
    for (let i = 0; i < length; i++) {
      const val = sampleAt(i / sampleRate, i / length);
      left[start + i] += val * gainL;
      right[start + i] += val * gainR;
    }
  }

  function note(
    pitch: number,
    at: number,
    duration: number,
    volume: number,
    shape: 'bass' | 'organ' | 'lead' | 'arp',
    pan = 0,
  ) {
    const freq = midiToHz(pitch);
    const omega = 2 * Math.PI * freq;
    mix(at, duration, pan, (t, p) => {
      const attack = Math.min(1, t / (shape === 'lead' ? 0.012 : 0.006));
      const release = Math.min(1, (1 - p) / 0.12);
      let wave = 0;
      if (shape === 'bass') {
        const tri = (2 / Math.PI) * Math.asin(Math.sin(omega * t));
        const sub = Math.sin(omega * t * 0.5) * 0.25;
        const punch = Math.sin(omega * t * 2) * 0.28 * Math.exp(-14 * t);
        wave = (tri * 0.85 + sub + punch) * Math.exp(-3.2 * t);
      } else if (shape === 'organ') {
        const fund = Math.sin(omega * t);
        const h2 = 0.45 * Math.sin(omega * t * 2);
        const h3 = 0.2 * Math.sin(omega * t * 3);
        const detune = 0.25 * Math.sin(omega * 1.004 * t);
        wave = (fund + h2 + h3 + detune) * 0.55 * Math.exp(-5.5 * t);
      } else if (shape === 'lead') {
        const vibrato = t > 0.08 ? Math.sin(2 * Math.PI * 5.5 * t) * 0.004 : 0;
        const phase = omega * t * (1 + vibrato);
        const sq = Math.tanh(2.2 * Math.sin(phase));
        const tri = (2 / Math.PI) * Math.asin(Math.sin(phase));
        wave = (sq * 0.45 + tri * 0.55 + 0.15 * Math.sin(phase * 2)) * Math.exp(-2.8 * t);
      } else {
        wave = (Math.sin(omega * t) + 0.35 * Math.sin(omega * t * 2)) * Math.exp(-10 * t);
      }
      return wave * attack * release * volume;
    });
  }

  function kick(at: number, volume = 0.22) {
    mix(at, 0.16, 0, t => {
      const freq = 44 + 105 * Math.exp(-34 * t);
      const body = Math.sin(2 * Math.PI * freq * t) * Math.exp(-16 * t);
      const click = Math.sin(2 * Math.PI * 1600 * t) * Math.exp(-180 * t) * 0.25;
      return (body + click) * volume;
    });
  }

  function snare(at: number, volume = 0.12) {
    let lp = 0;
    mix(at, 0.14, 0.05, t => {
      const n = noise();
      lp += 0.38 * (n - lp);
      const hp = n - lp;
      const body = Math.sin(2 * Math.PI * 185 * t * Math.exp(-6 * t)) * Math.exp(-26 * t) * 0.55;
      const snap = hp * Math.exp(-22 * t) * 0.85;
      return (body + snap) * volume;
    });
  }

  function hat(at: number, open = false, volume = 0.05) {
    let prev = 0;
    mix(at, open ? 0.16 : 0.055, -0.22, t => {
      const n = noise();
      const hp = n - prev * 0.85;
      prev = n;
      return hp * Math.exp(-(open ? 16 : 55) * t) * volume;
    });
  }

  phrase.forEach(({ bass, chord, tune, section }, index) => {
    const downbeat = index * bar;

    // Drums: driving rock/platformer beat with turnaround fills on bars 7 & 15
    for (const k of [0, 1.5, 2, 2.75]) {
      kick(downbeat + k * beat, section === 'B' ? 0.24 : 0.21);
    }
    snare(downbeat + 1 * beat, 0.12);
    snare(downbeat + 3 * beat, 0.13);
    if (index === 7 || index === 15) {
      snare(downbeat + 3.5 * beat, 0.09);
      snare(downbeat + 3.75 * beat, 0.11);
    }
    for (let step = 0; step < 8; step++) {
      const isOff = step % 2 === 1;
      const isOpen = step === 7 && index % 4 === 3;
      hat(downbeat + step * 0.5 * beat, isOpen, isOpen ? 0.06 : isOff ? 0.048 : 0.032);
    }

    // Bass: syncopated root/fifth/octave groove
    const bassPattern = section === 'A'
      ? [
          { off: 0, pitch: bass, dur: 0.45 },
          { off: 0.75, pitch: bass, dur: 0.25 },
          { off: 1.5, pitch: bass + 7, dur: 0.4 },
          { off: 2, pitch: bass + 12, dur: 0.38 },
          { off: 2.75, pitch: bass + 7, dur: 0.35 },
          { off: 3.5, pitch: bass + 5, dur: 0.4 },
        ]
      : [
          { off: 0, pitch: bass, dur: 0.4 },
          { off: 0.5, pitch: bass + 12, dur: 0.35 },
          { off: 1.25, pitch: bass + 7, dur: 0.35 },
          { off: 2, pitch: bass, dur: 0.4 },
          { off: 2.5, pitch: bass + 12, dur: 0.35 },
          { off: 3.25, pitch: bass + 7, dur: 0.45 },
        ];
    for (const b of bassPattern) {
      note(b.pitch, downbeat + b.off * beat, b.dur * beat, 0.13, 'bass', 0);
    }

    // Rhythm organ stabs on off-beats
    const stabOffsets = section === 'A' ? [0.5, 1.5, 2.5, 3.5] : [0.5, 1.25, 2.5, 3.5];
    for (const off of stabOffsets) {
      chord.forEach(p => note(p, downbeat + off * beat, beat * 0.34, 0.038, 'organ', -0.28));
    }

    // Lead melody
    const tuneOffsets = section === 'A' ? [0, 0.75, 1.5, 2.5] : [0, 0.5, 1.5, 2.5];
    tune.forEach((p, step) => {
      const off = tuneOffsets[step];
      const dur = step === 3 ? beat * 0.95 : beat * 0.58;
      note(p, downbeat + off * beat, dur, 0.072, 'lead', 0.16);
    });

    // Section B sparkle arpeggio
    if (section === 'B') {
      for (let step = 0; step < 8; step++) {
        const arpPitch = chord[step % chord.length] + 12;
        note(arpPitch, downbeat + step * 0.5 * beat, beat * 0.28, 0.026, 'arp', -0.18);
      }
    }
  });

  // Soft-clip master saturation so the mix stays warm and never clips
  for (let i = 0; i < totalSamples; i++) {
    left[i] = Math.tanh(left[i] * 1.15) * 0.72;
    right[i] = Math.tanh(right[i] * 1.15) * 0.72;
  }

  return buffer;
}

function syncOffset(ctx: AudioContext) {
  if (!loop) return;
  const rate = musicBoosted ? 1.12 : 1;
  const elapsed = Math.max(0, ctx.currentTime - musicStartedAt) * rate;
  musicOffset = (musicOffset + elapsed) % loop.duration;
  musicStartedAt = ctx.currentTime;
}

export function resumeMusic() {
  if (music) return;
  const ctx = getContext();
  if (!ctx) return;
  loop ??= createLoop(ctx);
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = loop;
  source.loop = true;
  source.playbackRate.value = musicBoosted ? 1.12 : 1;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.08);
  source.connect(gain);
  gain.connect(ctx.destination);
  musicStartedAt = ctx.currentTime;
  source.start(0, musicOffset % loop.duration);
  music = source;
  musicGain = gain;
}

export function pauseMusic() {
  if (!music || !context || !loop) return;
  syncOffset(context);
  const oldSource = music;
  const oldGain = musicGain;
  music = undefined;
  musicGain = undefined;
  if (oldGain) {
    const now = context.currentTime;
    oldGain.gain.cancelScheduledValues(now);
    oldGain.gain.setValueAtTime(oldGain.gain.value, now);
    oldGain.gain.linearRampToValueAtTime(0.0001, now + 0.045);
  }
  oldSource.onended = () => {
    oldSource.disconnect();
    oldGain?.disconnect();
  };
  try {
    oldSource.stop(context.currentTime + 0.05);
  } catch {
    oldSource.disconnect();
    oldGain?.disconnect();
  }
}

export function setMusicBoost(boosted: boolean) {
  if (musicBoosted === boosted) return;
  if (music && context && loop) {
    syncOffset(context);
    music.playbackRate.setTargetAtTime(boosted ? 1.12 : 1, context.currentTime, 0.08);
  }
  musicBoosted = boosted;
}

export function resetMusic() {
  pauseMusic();
  musicOffset = 0;
  musicBoosted = false;
}

type Tone = {
  type: OscillatorType;
  frequency: number;
  endFrequency?: number;
  duration: number;
  volume: number;
  attack?: number;
};

function playTone(ctx: AudioContext, start: number, tone: Tone) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const end = start + tone.duration;

  oscillator.type = tone.type;
  oscillator.frequency.setValueAtTime(tone.frequency, start);
  if (tone.endFrequency) oscillator.frequency.exponentialRampToValueAtTime(tone.endFrequency, end);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(tone.volume, start + (tone.attack ?? 0.003));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(end);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}

type CueTone = Tone & { offset?: number };

const cues = {
  clipboard: [
    { type: 'triangle', frequency: 880, duration: 0.06, volume: 0.08 },
    { type: 'triangle', frequency: 1318.51, duration: 0.135, volume: 0.075, offset: 0.048 },
    { type: 'sine', frequency: 2637.02, duration: 0.074, volume: 0.022, offset: 0.048 },
  ],
  certificate: [
    { type: 'triangle', frequency: 523.25, duration: 0.14, volume: 0.075 },
    { type: 'triangle', frequency: 783.99, duration: 0.16, volume: 0.07, offset: 0.07 },
    { type: 'triangle', frequency: 1046.5, duration: 0.28, volume: 0.075, offset: 0.14 },
    { type: 'sine', frequency: 1567.98, duration: 0.23, volume: 0.035, offset: 0.14 },
  ],
  coffee: [
    { type: 'triangle', frequency: 260, endFrequency: 520, duration: 0.10, volume: 0.08 },
    { type: 'triangle', frequency: 390, endFrequency: 780, duration: 0.12, volume: 0.07, offset: 0.075 },
    { type: 'triangle', frequency: 1046.5, duration: 0.19, volume: 0.065, offset: 0.16 },
  ],
  roll: [
    { type: 'sine', frequency: 349.23, duration: 0.15, volume: 0.085 },
    { type: 'triangle', frequency: 523.25, duration: 0.18, volume: 0.07, offset: 0.07 },
    { type: 'sine', frequency: 698.46, duration: 0.22, volume: 0.055, offset: 0.13 },
  ],
  jump: [
    { type: 'triangle', frequency: 220, endFrequency: 440, duration: 0.085, volume: 0.055 },
  ],
  checkpoint: [
    { type: 'triangle', frequency: 392, duration: 0.17, volume: 0.075 },
    { type: 'sine', frequency: 493.88, duration: 0.17, volume: 0.04 },
    { type: 'triangle', frequency: 587.33, duration: 0.23, volume: 0.065, offset: 0.095 },
    { type: 'sine', frequency: 783.99, duration: 0.24, volume: 0.045, offset: 0.095 },
  ],
  inspection: [
    { type: 'triangle', frequency: 190, endFrequency: 78, duration: 0.068, volume: 0.1, attack: 0.001 },
    { type: 'triangle', frequency: 1150, endFrequency: 320, duration: 0.025, volume: 0.045, attack: 0.001 },
    { type: 'triangle', frequency: 659.25, duration: 0.115, volume: 0.075, offset: 0.044 },
    { type: 'triangle', frequency: 880, duration: 0.21, volume: 0.063, offset: 0.107 },
    { type: 'sine', frequency: 1760, duration: 0.085, volume: 0.018, offset: 0.107 },
  ],
  damage: [
    { type: 'triangle', frequency: 220, endFrequency: 68, duration: 0.19, volume: 0.14, attack: 0.002 },
    { type: 'square', frequency: 165, endFrequency: 87, duration: 0.084, volume: 0.045, attack: 0.002 },
    { type: 'triangle', frequency: 294, endFrequency: 108, duration: 0.13, volume: 0.065, offset: 0.028 },
  ],
  victory: [
    { type: 'triangle', frequency: 523.25, duration: 0.16, volume: 0.10 },
    { type: 'triangle', frequency: 659.25, duration: 0.16, volume: 0.09, offset: 0.10 },
    { type: 'triangle', frequency: 783.99, duration: 0.2, volume: 0.09, offset: 0.20 },
    { type: 'triangle', frequency: 1046.5, duration: 0.38, volume: 0.09, offset: 0.34 },
    { type: 'sine', frequency: 659.25, duration: 0.33, volume: 0.055, offset: 0.34 },
    { type: 'triangle', frequency: 261.63, duration: 0.35, volume: 0.065, offset: 0.34 },
  ],
  defeat: [
    { type: 'triangle', frequency: 311.13, duration: 0.18, volume: 0.09 },
    { type: 'triangle', frequency: 233.08, duration: 0.2, volume: 0.09, offset: 0.15 },
    { type: 'triangle', frequency: 155.56, endFrequency: 138.59, duration: 0.34, volume: 0.11, offset: 0.29 },
  ],
} satisfies Record<string, CueTone[]>;

export type SoundEffect = keyof typeof cues;

export function playEffect(effect: SoundEffect) {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const tones: CueTone[] = cues[effect];
  for (const tone of tones) playTone(ctx, now + (tone.offset ?? 0), tone);
}
