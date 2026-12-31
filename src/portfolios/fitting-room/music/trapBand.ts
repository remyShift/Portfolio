import type { Note } from '@/lib/music/loop';
import type { Band } from '@/lib/music/tunePlayer';
import type { LookbookVoice } from './lookbook';
import { chordOf, slideOf, strokesOf } from './notation';
import { createStudio, type Studio } from './studio';

// Why: an exponential ramp never reaches zero.
const SILENCE = 0.0001;

/** Two waves for a bell: the one that is heard, and one that bends it, which gives the metal. */
const BELL = {
  volume: 0.3,
  rings: 1.2,
  metal: { ratio: 3.01, depth: 1.7, fades: 0.45 },
  body: { ratio: 0.5, volume: 0.13, attack: 0.02 },
};
const FLUTE = {
  volume: 0.15,
  attack: 0.06,
  release: 0.12,
  breath: { ratio: 2, volume: 0.03, lasts: 0.12 },
  vibrato: { hertz: 5, cents: 14, after: 0.3 },
};
/** Two saws a little out of tune for each key, behind a filter that leaves only their warmth. */
const PAD = { volume: 0.05, hertz: 520, detune: 7, attack: 0.7, release: 0.5 };
const BASS = {
  volume: 0.95,
  attack: 0.006,
  release: 0.06,
  punch: { octaves: 2, seconds: 0.035 },
  slide: { from: 0.35, to: 0.8 },
};
const KICK = { from: 170, to: 46, drops: 0.07, lasts: 0.2, volume: 0.95 };
const KICK_CLICK = { filter: 'highpass', hertz: 2500, q: 0.5, volume: 0.35, lasts: 0.012 } as const;
/** Several hands, never quite together, then the room. */
const CLAP = {
  hands: { first: 0, second: 0.011, third: 0.023 },
  hand: { filter: 'bandpass', hertz: 1500, q: 1.1, volume: 0.55, lasts: 0.05 },
  tail: { filter: 'bandpass', hertz: 1900, q: 0.8, volume: 0.5, lasts: 0.24 },
} as const;
const HAT = { filter: 'highpass', hertz: 8200, q: 0.7, volume: 0.55 } as const;
const HAT_LASTS = { closed: 0.045, open: 0.26 };

type Played = Omit<Note<LookbookVoice>, 'voice'>;

/** Plays the trap beat of the fitting room into `output`. */
export function createTrapBand(ctx: BaseAudioContext, output: AudioNode): Band<LookbookVoice> {
  const studio = createStudio(ctx, output);
  const instruments: Record<LookbookVoice, (studio: Studio, note: Played) => void> = {
    bells: ringBell,
    flute: blowFlute,
    pad: holdPad,
    bass: strikeBass,
    clap: clapHands,
    hat: strikeHat,
  };
  return { play: ({ voice, ...note }) => instruments[voice](studio, note) };
}

function ringBell({ ctx, keys }: Studio, { key, startsAt, seconds }: Played) {
  const endsAt = startsAt + seconds + BELL.rings;
  for (const hertz of chordOf(key)) {
    const bell = startWave(ctx, { type: 'sine', hertz, startsAt, endsAt });
    const { ratio, depth, fades } = BELL.metal;
    const metal = startWave(ctx, { type: 'sine', hertz: hertz * ratio, startsAt, endsAt });
    metal
      .connect(strike(ctx, { startsAt, volume: hertz * depth, lasts: (endsAt - startsAt) * fades }))
      .connect(bell.frequency);
    bell.connect(strike(ctx, { startsAt, volume: BELL.volume, lasts: endsAt - startsAt })).connect(keys);

    const body = startWave(ctx, { type: 'triangle', hertz: hertz * BELL.body.ratio, startsAt, endsAt });
    body
      .connect(strike(ctx, { startsAt, volume: BELL.body.volume, lasts: endsAt - startsAt, attack: BELL.body.attack }))
      .connect(keys);
  }
}

function blowFlute({ ctx, keys, noise }: Studio, { key, startsAt, seconds }: Played) {
  const { volume, attack, release, breath, vibrato } = FLUTE;
  const endsAt = startsAt + seconds + release;
  for (const hertz of chordOf(key)) {
    const air = startWave(ctx, { type: 'triangle', hertz, startsAt, endsAt });
    const wobble = startWave(ctx, { type: 'sine', hertz: vibrato.hertz, startsAt, endsAt });
    const depth = ctx.createGain();
    depth.gain.setValueAtTime(0, startsAt + vibrato.after);
    depth.gain.linearRampToValueAtTime(vibrato.cents, startsAt + vibrato.after + attack);
    wobble.connect(depth).connect(air.detune);
    air.connect(hold(ctx, { startsAt, endsAt, volume, attack, release })).connect(keys);
    hiss(
      { ctx, noise, output: keys },
      { filter: 'bandpass', hertz: hertz * breath.ratio, q: 1, volume: breath.volume, lasts: breath.lasts, startsAt },
    );
  }
}

function holdPad({ ctx, keys }: Studio, { key, startsAt, seconds }: Played) {
  const { volume, hertz: warmth, detune, attack, release } = PAD;
  const endsAt = startsAt + seconds;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = warmth;
  filter.connect(hold(ctx, { startsAt, endsAt, volume, attack, release })).connect(keys);
  for (const hertz of chordOf(key)) {
    for (const cents of [-detune, detune]) {
      const saw = startWave(ctx, { type: 'sawtooth', hertz, startsAt, endsAt });
      saw.detune.value = cents;
      saw.connect(filter);
    }
  }
}

/** The 808 and the kick are one instrument: each note of the bass is a hit of the drum. */
function strikeBass(studio: Studio, { key, startsAt, seconds }: Played) {
  const { ctx, bass } = studio;
  const { from, to } = slideOf(key);
  const { volume, attack, release, punch, slide } = BASS;
  const endsAt = startsAt + seconds + release;
  const sub = startWave(ctx, { type: 'sine', hertz: from * punch.octaves, startsAt, endsAt });
  sub.frequency.exponentialRampToValueAtTime(from, startsAt + punch.seconds);
  sub.frequency.setValueAtTime(from, startsAt + Math.max(seconds * slide.from, punch.seconds));
  sub.frequency.exponentialRampToValueAtTime(to, startsAt + seconds * slide.to);
  sub.connect(hold(ctx, { startsAt, endsAt, volume, attack, release })).connect(bass);
  studio.duck(startsAt);
  kick(studio, startsAt);
}

function kick({ ctx, drums, noise }: Studio, startsAt: number) {
  const skin = startWave(ctx, { type: 'sine', hertz: KICK.from, startsAt, endsAt: startsAt + KICK.lasts });
  skin.frequency.exponentialRampToValueAtTime(KICK.to, startsAt + KICK.drops);
  skin.connect(strike(ctx, { startsAt, volume: KICK.volume, lasts: KICK.lasts })).connect(drums);
  hiss({ ctx, noise, output: drums }, { ...KICK_CLICK, startsAt });
}

function clapHands({ ctx, drums, noise }: Studio, { startsAt }: Played) {
  const outlet = { ctx, noise, output: drums };
  for (const late of Object.values(CLAP.hands)) hiss(outlet, { ...CLAP.hand, startsAt: startsAt + late });
  hiss(outlet, { ...CLAP.tail, startsAt });
}

function strikeHat({ ctx, drums, noise }: Studio, { key, startsAt, seconds }: Played) {
  const lasts = key === 'open' ? HAT_LASTS.open : HAT_LASTS.closed;
  for (const { after, strength } of strokesOf(key, seconds)) {
    hiss({ ctx, noise, output: drums }, { ...HAT, volume: HAT.volume * strength, lasts, startsAt: startsAt + after });
  }
}

interface Wave {
  type: OscillatorType;
  hertz: number;
  startsAt: number;
  endsAt: number;
}

function startWave(ctx: BaseAudioContext, { type, hertz, startsAt, endsAt }: Wave): OscillatorNode {
  const wave = ctx.createOscillator();
  wave.type = type;
  wave.frequency.setValueAtTime(hertz, startsAt);
  wave.start(startsAt);
  wave.stop(endsAt);
  return wave;
}

interface Struck {
  startsAt: number;
  volume: number;
  lasts: number;
  attack?: number;
}

/** The volume of what is struck: at its loudest at once, then dying away. */
function strike(ctx: BaseAudioContext, { startsAt, volume, lasts, attack = 0.002 }: Struck): GainNode {
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(SILENCE, startsAt);
  envelope.gain.exponentialRampToValueAtTime(volume, startsAt + attack);
  envelope.gain.exponentialRampToValueAtTime(SILENCE, startsAt + lasts);
  return envelope;
}

interface Held {
  startsAt: number;
  endsAt: number;
  volume: number;
  attack: number;
  release: number;
}

/** The volume of what is held: as loud until it is let go. */
function hold(ctx: BaseAudioContext, { startsAt, endsAt, volume, attack, release }: Held): GainNode {
  const envelope = ctx.createGain();
  envelope.gain.setValueAtTime(0, startsAt);
  envelope.gain.linearRampToValueAtTime(volume, startsAt + attack);
  envelope.gain.setValueAtTime(volume, endsAt - release);
  envelope.gain.linearRampToValueAtTime(0, endsAt);
  return envelope;
}

interface Hiss {
  filter: BiquadFilterType;
  hertz: number;
  q: number;
  volume: number;
  lasts: number;
  startsAt: number;
}

/** A short burst of noise, which is what a stick, hands or a breath are made of. */
function hiss(
  { ctx, noise, output }: { ctx: BaseAudioContext; noise: AudioBuffer; output: AudioNode },
  { filter: type, hertz, q, volume, lasts, startsAt }: Hiss,
) {
  const source = ctx.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = hertz;
  filter.Q.value = q;
  source.connect(filter).connect(strike(ctx, { startsAt, volume, lasts })).connect(output);
  // Why: from another place each time, or every stroke would be the same sound.
  source.start(startsAt, Math.random() * noise.duration);
  source.stop(startsAt + lasts);
}
