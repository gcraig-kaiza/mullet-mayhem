const beat = 60 / 116;
const bar = 4 * beat;
const phrase = [
  { bass: 43, chord: [55, 58, 62], tune: [74, 70, 72, 67] },
  { bass: 46, chord: [58, 62, 65], tune: [65, 70, 72, 74] },
  { bass: 41, chord: [53, 57, 60], tune: [72, 69, 65, 67] },
  { bass: 48, chord: [55, 60, 64], tune: [76, 72, 67, 69] },
];

let context: AudioContext | undefined;
let loop: AudioBuffer | undefined;
let music: AudioBufferSourceNode | undefined;
let musicStartedAt = 0;
let musicOffset = 0;

function getContext() {
  try {
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume().catch(() => {});
    return context;
  } catch {
    return undefined;
  }
}

function createLoop(ctx: AudioContext) {
  const sampleRate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, Math.round(phrase.length * bar * sampleRate), sampleRate);
  const samples = buffer.getChannelData(0);

  function note(pitch: number, at: number, duration: number, volume: number, shape: 'triangle' | 'pluck') {
    const start = Math.round(at * sampleRate);
    const length = Math.min(Math.round(duration * sampleRate), samples.length - start);
    const angularFrequency = 2 * Math.PI * 440 * 2 ** ((pitch - 69) / 12);
    for (let i = 0; i < length; i++) {
      const time = i / sampleRate;
      const phase = time * angularFrequency;
      const attack = Math.min(1, time / 0.008);
      const release = Math.min(1, (length - i - 1) / (sampleRate * 0.035));
      const wave = shape === 'triangle'
        ? (2 / Math.PI) * Math.asin(Math.sin(phase))
        : (Math.sin(phase) + 0.3 * Math.sin(phase * 2)) * Math.exp(-9 * time);
      samples[start + i] += wave * attack * release * volume;
    }
  }

  phrase.forEach(({ bass, chord, tune }, index) => {
    const downbeat = index * bar;
    [0, 1.5, 2, 3.5].forEach((offset, step) => {
      note(bass + (step === 2 ? 7 : 0), downbeat + offset * beat, beat * 0.45, 0.035, 'triangle');
    });
    for (const offset of [0.5, 2.5]) {
      chord.forEach(pitch => note(pitch, downbeat + offset * beat, beat * 0.32, 0.012, 'pluck'));
    }
    tune.forEach((pitch, step) => {
      const offset = [0.75, 1.25, 2.75, 3.25][step];
      note(pitch, downbeat + offset * beat, beat * 0.42, 0.018, 'pluck');
    });
  });
  return buffer;
}

export function resumeMusic() {
  if (music) return;
  const ctx = getContext();
  if (!ctx) return;
  loop ??= createLoop(ctx);
  const source = ctx.createBufferSource();
  source.buffer = loop;
  source.loop = true;
  source.connect(ctx.destination);
  musicStartedAt = ctx.currentTime;
  source.start(0, musicOffset);
  music = source;
}

export function pauseMusic() {
  if (!music || !context || !loop) return;
  musicOffset = (musicOffset + context.currentTime - musicStartedAt) % loop.duration;
  music.stop();
  music.disconnect();
  music = undefined;
}

export function resetMusic() {
  pauseMusic();
  musicOffset = 0;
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
