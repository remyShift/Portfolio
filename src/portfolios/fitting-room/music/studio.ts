/** Where each instrument plugs in. */
export interface Studio {
  ctx: BaseAudioContext;
  /** Noise, which the drums are cut from. */
  noise: AudioBuffer;
  /** With the echo and the room around. */
  keys: AudioNode;
  drums: AudioNode;
  bass: AudioNode;
  /** The bass makes way for a hit of the kick. */
  duck: (at: number) => void;
}

const NOISE_SECONDS = 2;
const STEREO = 2;
// A sample goes from -1 to 1.
const FULL_SWING = 2;
const VOLUMES = { keys: 0.7, drums: 0.85, bass: 0.24 };
/** Why: the speaker of a phone does not play the 808 itself. Bent this much, it has harmonics that a phone plays. */
const DISTORTION = { drive: 12, points: 1024, hertz: 4500 };
const DUCKING = { volume: 0.35, seconds: 0.11 };
const ROOM = { seconds: 2.6, fall: 3.4, send: 0.5, volume: 0.55 };
/** The bells come back three times an eighth note later, at 140 beats a minute. */
const ECHO = { delay: 0.643, feedback: 0.38, volume: 0.32 };
/** Keeps the loudest hits under the limit, where the sound would crackle. */
const LIMITER = { threshold: -9, ratio: 8, attack: 0.003, release: 0.12 };

export function createStudio(ctx: BaseAudioContext, output: AudioNode): Studio {
  const limiter = createLimiter(ctx);
  limiter.connect(output);
  const channel = (volume: number) => {
    const gain = createGain(ctx, volume);
    gain.connect(limiter);
    return gain;
  };
  const keys = channel(VOLUMES.keys);
  addRoom(ctx, keys, limiter);
  addEcho(ctx, keys, limiter);
  const ducking = createGain(ctx, 1);
  ducking.connect(channel(VOLUMES.bass));

  return {
    ctx,
    noise: createNoise(ctx, NOISE_SECONDS),
    keys,
    drums: channel(VOLUMES.drums),
    bass: createDistortion(ctx, ducking),
    duck: (at) => {
      ducking.gain.setValueAtTime(DUCKING.volume, at);
      ducking.gain.linearRampToValueAtTime(1, at + DUCKING.seconds);
    },
  };
}

function createGain(ctx: BaseAudioContext, volume: number): GainNode {
  const gain = ctx.createGain();
  gain.gain.value = volume;
  return gain;
}

function createLimiter(ctx: BaseAudioContext): DynamicsCompressorNode {
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = LIMITER.threshold;
  limiter.ratio.value = LIMITER.ratio;
  limiter.attack.value = LIMITER.attack;
  limiter.release.value = LIMITER.release;
  return limiter;
}

function createDistortion(ctx: BaseAudioContext, output: AudioNode): AudioNode {
  const { drive, points, hertz } = DISTORTION;
  const distortion = ctx.createWaveShaper();
  distortion.curve = Float32Array.from({ length: points }, (_, index) =>
    Math.tanh(((FULL_SWING * index) / (points - 1) - 1) * drive),
  );
  const warmth = ctx.createBiquadFilter();
  warmth.type = 'lowpass';
  warmth.frequency.value = hertz;
  distortion.connect(warmth).connect(output);
  return distortion;
}

/** A room is what is left of a noise that dies away. */
function addRoom(ctx: BaseAudioContext, input: AudioNode, output: AudioNode) {
  const room = ctx.createConvolver();
  const fading = createNoise(ctx, ROOM.seconds, STEREO);
  for (const side of [0, 1]) {
    const samples = fading.getChannelData(side);
    samples.forEach((sample, index) => {
      samples[index] = sample * (1 - index / samples.length) ** ROOM.fall;
    });
  }
  room.buffer = fading;
  input.connect(createGain(ctx, ROOM.send)).connect(room).connect(createGain(ctx, ROOM.volume)).connect(output);
}

function addEcho(ctx: BaseAudioContext, input: AudioNode, output: AudioNode) {
  const delay = ctx.createDelay();
  delay.delayTime.value = ECHO.delay;
  input.connect(delay);
  delay.connect(createGain(ctx, ECHO.feedback)).connect(delay);
  delay.connect(createGain(ctx, ECHO.volume)).connect(output);
}

function createNoise(ctx: BaseAudioContext, seconds: number, channels = 1): AudioBuffer {
  const buffer = ctx.createBuffer(channels, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
  for (let channel = 0; channel < channels; channel += 1) {
    const samples = buffer.getChannelData(channel);
    samples.forEach((_, index) => {
      samples[index] = Math.random() * FULL_SWING - 1;
    });
  }
  return buffer;
}
