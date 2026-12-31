import { frequencyOf } from '@/lib/music/pitch';

/** In hertz, for keys played together, like `F3+C4+G#4`. */
export function chordOf(sign: string): number[] {
  return sign.split('+').map(frequencyOf);
}

/** In hertz. */
interface Slide {
  from: number;
  to: number;
}

/** For a bass note like `G#1>F1`. */
export function slideOf(sign: string): Slide {
  const [from = '', to = from] = sign.split('>');
  return { from: frequencyOf(from), to: frequencyOf(to) };
}

/** One hit of the stick. */
interface Stroke {
  /** In seconds since the note starts. */
  after: number;
  /** From 0 to 1. */
  strength: number;
}

const STRENGTHS: Readonly<Record<string, number>> = { hat: 1, soft: 0.6, open: 0.7 };
const ROLL = 'roll';
const FIRST_STROKE_OF_A_ROLL = 0.35;

/** What a stick does for `hat`, `soft`, `open`, which rings, or `roll6`, which strikes six times while the note is held. */
export function strokesOf(sign: string, seconds: number): Stroke[] {
  const strength = STRENGTHS[sign];
  if (strength !== undefined) return [{ after: 0, strength }];
  const strokes = sign.startsWith(ROLL) ? Number(sign.slice(ROLL.length)) : 0;
  if (!(strokes > 1)) throw new Error(`Not a stroke: ${sign}`);
  return rollOf(strokes, seconds);
}

function rollOf(strokes: number, seconds: number): Stroke[] {
  return Array.from({ length: strokes }, (_, index) => ({
    after: (index * seconds) / strokes,
    strength: FIRST_STROKE_OF_A_ROLL + ((1 - FIRST_STROKE_OF_A_ROLL) * index) / (strokes - 1),
  }));
}
