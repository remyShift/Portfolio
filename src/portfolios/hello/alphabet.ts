import { type Point, readStrokes, type Stroke } from './strokes';

interface Letter {
  width: number;
  /** From the letter before to the letter after. */
  joined: string;
  /** What is added once the word is written, such as a dot. */
  after?: string;
}

// To the right, for each unit up.
const LEAN = 0.14;

/** A letter without a tail is 1 high. */
const ALPHABET = {
  h: {
    width: 1.36,
    joined:
      '0,.1 .3,.6 .62,1.4 .68,2.05 .5,2.34 .32,2.05 .26,1.3 .24,.6 .23,.02 .3,.45 .5,.85 .76,1 .95,.8 .96,.4 1.04,.08 1.24,.04',
  },
  e: {
    width: 0.9,
    joined: '0,.12 .28,.28 .58,.58 .62,.88 .43,1.02 .22,.82 .16,.45 .3,.1 .58,0 .8,.08',
  },
  l: {
    width: 0.66,
    joined: '0,.12 .28,.55 .55,1.35 .62,2.05 .45,2.34 .27,2.05 .2,1.2 .2,.45 .36,.05 .56,.04',
  },
  o: {
    width: 1.2,
    joined: '0,.12 .2,.5 .42,.9 .62,1 .34,.9 .16,.5 .28,.1 .56,0 .86,.22 .92,.62 .74,.96 .6,.98 .66,.78 .92,.74 1.2,.9',
  },
  a: {
    width: 1.4,
    joined:
      '0,.12 .25,.55 .55,.95 .72,.98 .42,.98 .18,.7 .16,.3 .36,.02 .64,.16 .84,.6 .92,.98 .88,.5 .94,.12 1.12,.02 1.3,.08',
  },
  u: {
    width: 1.4,
    joined: '0,.12 .2,.55 .32,1 .27,.5 .36,.1 .58,.01 .82,.3 .96,1 .92,.5 .98,.12 1.14,.02 1.3,.08',
  },
  i: {
    width: 0.76,
    joined: '0,.12 .2,.55 .33,1 .29,.5 .34,.12 .5,.02 .66,.08',
    after: '.42,1.52 .44,1.58',
  },
  t: {
    width: 1,
    joined: '0,.12 .22,.6 .42,1.75 .36,1 .35,.4 .46,.05 .7,.02 .98,.3',
    after: '0,1.2 .42,1.26 .9,1.34',
  },
  s: {
    width: 0.92,
    joined: '0,.1 .3,.55 .52,1.12 .6,.72 .74,.34 .58,.04 .3,.02 .2,.14 .5,0 .84,.04',
  },
  c: {
    width: 0.94,
    joined: '.8,.82 .58,1.01 .28,.85 .14,.45 .28,.08 .58,0 .84,.08',
  },
} satisfies Record<string, Letter>;

type Written = keyof typeof ALPHABET;

/** The letters that the greetings need, joined as in a school notebook. */
export function spell(word: string): Stroke[] {
  const letters = lettersOf(word);
  const joined = letters
    .map(({ letter, start }): Stroke => readStrokes(letter.joined).flat().map(writeAt(start)))
    .reduce(join);
  const after = letters.flatMap(({ letter, start }) =>
    letter.after ? readStrokes(letter.after).map((stroke) => stroke.map(writeAt(start))) : [],
  );
  return [joined, ...after];
}

/** The pen never goes down to a letter that starts lower than where it is. */
function join(word: Stroke, letter: Stroke): Stroke {
  const height = word.at(-1)?.y ?? 0;
  return [...word, ...letter.slice(letter.findIndex((point) => point.y >= height))];
}

interface PlacedLetter {
  letter: Letter;
  /** Where it starts on the line. */
  start: number;
}

function lettersOf(word: string): PlacedLetter[] {
  let start = 0;
  return [...word].filter(isWritten).map((character) => {
    const placed = { letter: ALPHABET[character], start };
    start += placed.letter.width;
    return placed;
  });
}

function isWritten(character: string): character is Written {
  return character in ALPHABET;
}

function writeAt(start: number): (point: Point) => Point {
  return ({ x, y }) => ({ x: x + start + y * LEAN, y });
}
