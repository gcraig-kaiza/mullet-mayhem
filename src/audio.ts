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

export function playEffect(frequency: number, duration: number) {
  const ctx = getContext();
  if (ctx) playTone(ctx, ctx.currentTime, { type: 'square', frequency, duration, volume: 0.035 });
}

export function playInspection() {
  const ctx = getContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // A short, falling impact followed by two rising bell notes.
  playTone(ctx, now, { type: 'triangle', frequency: 190, endFrequency: 78, duration: 0.068, volume: 0.1, attack: 0.001 });
  playTone(ctx, now, { type: 'triangle', frequency: 1150, endFrequency: 320, duration: 0.025, volume: 0.045, attack: 0.001 });
  playTone(ctx, now + 0.044, { type: 'triangle', frequency: 659.25, duration: 0.115, volume: 0.075 });
  playTone(ctx, now + 0.107, { type: 'triangle', frequency: 880, duration: 0.21, volume: 0.063 });
  playTone(ctx, now + 0.107, { type: 'sine', frequency: 1760, duration: 0.085, volume: 0.018 });
}
