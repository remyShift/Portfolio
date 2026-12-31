import type { Section, Tune } from '@/lib/music/loop';

/** Bells, a flute, chords far behind, an 808 with its kick, a clap and a hi-hat. */
export type LookbookVoice = 'bells' | 'flute' | 'pad' | 'bass' | 'clap' | 'hat';

const BEATS_PER_MINUTE = 140;
const STEPS_PER_BEAT = 4;
const SECONDS_IN_A_MINUTE = 60;

// Each part lasts two bars, over one chord: F minor, C sharp, A sharp minor, then C, which calls F minor back.
const BELLS = {
  f: 'C5 - - - - - D#5 - - - F5 - - - - - | D#5 - - - - - C5 - - - G#4 - - - - -',
  cSharp: 'C5 - - - - - C#5 - - - F5 - - - - - | G#5 - - - - - F5 - - - C#5 - - - - -',
  aSharp: 'A#4 - - - - - C#5 - - - F5 - - - - - | D#5 - - - C#5 - - - A#4 - - - - - - -',
  c: 'C5 - - - - - E5 - - - G5 - - - - - | E5 - - - - - C5 - - - - - - - - -',
};
const FLUTE = {
  f: 'G#5 - - - - - - - G5 - F5 - - - - - | - - - - . . . . C5 - D#5 - F5 - - -',
  cSharp: 'F5 - - - - - - - D#5 - C#5 - - - - - | - - - - . . . . C#5 - D#5 - F5 - - -',
  aSharp: 'C#5 - - - - - - - F5 - A#5 - - - - - | G#5 - - - F5 - - - C#5 - - - - - - -',
  c: 'C5 - - - - - - - E5 - G5 - - - - - | - - - - - - - - . . . . . . . .',
};
const PAD = {
  f: 'F3+C4+G#4 - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - -',
  cSharp: 'C#3+G#3+F4 - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - -',
  aSharp: 'A#2+F3+C#4 - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - -',
  c: 'C3+G3+E4 - - - - - - - - - - - - - - - | - - - - - - - - - - - - - - - -',
};
const BASS = {
  f: 'F1 - - - - - - . . . F1 - - - - . | F1 - - G#1>F1 - - . . . . F1 - - - - -',
  cSharp: 'C#1 - - - - - - . . . C#1 - - - - . | C#1 - - C#2>C#1 - - . . . . C#1 - - - - -',
  aSharp: 'A#1 - - - - - - . . . A#1 - - - - . | A#1 - - A#1>F1 - - . . . . A#1 - - - - -',
  c: 'C1 - - - - - - . . . C1 - - - - . | C2 - - C1 - - . . C1 - E1>C1 - - - - -',
};
const CLAP = '. . . . . . . . clap . . . . . . . | . . . . . . . . clap . . . . . . .';
const CLAPS_CALLING = '. . . . . . . . clap . . . . . . . | clap . . . clap . . . clap . clap . clap clap clap clap';
const HAT = {
  first: 'hat . soft . hat . soft . hat . soft . hat . soft . | hat . soft . hat . open . hat . soft . roll6 - - -',
  second:
    'hat . soft . hat . soft soft hat . soft . hat . soft soft | hat . soft . hat . open . hat . soft . roll8 - - -',
};

type Chord = keyof typeof PAD;

const THROUGH_EVERY_CHORD: readonly Chord[] = ['f', 'cSharp', 'aSharp', 'c'];

function inARow(...parts: string[]): string {
  return parts.join(' | ');
}

function over(chords: readonly Chord[], part: Readonly<Record<Chord, string>>): string {
  return inARow(...chords.map((chord) => part[chord]));
}

const GROOVE: Section<LookbookVoice> = {
  pad: over(THROUGH_EVERY_CHORD, PAD),
  bass: over(THROUGH_EVERY_CHORD, BASS),
  clap: inARow(CLAP, CLAP, CLAP, CLAP),
  hat: inARow(HAT.first, HAT.second, HAT.first, HAT.second),
};
const VERSE: Section<LookbookVoice> = { ...GROOVE, bells: over(THROUGH_EVERY_CHORD, BELLS) };
const CHORUS: Section<LookbookVoice> = { ...VERSE, flute: over(THROUGH_EVERY_CHORD, FLUTE) };

/** The music of the fitting room, composed for it: a trap beat in F minor, felt at half its speed. */
export const LOOKBOOK: Tune<LookbookVoice> = {
  secondsPerStep: SECONDS_IN_A_MINUTE / BEATS_PER_MINUTE / STEPS_PER_BEAT,
  sections: [
    { bells: over(['f', 'c'], BELLS), pad: over(['f', 'c'], PAD) },
    VERSE,
    CHORUS,
    {
      flute: over(['aSharp', 'c'], FLUTE),
      pad: over(['aSharp', 'c'], PAD),
      clap: inARow(CLAP, CLAPS_CALLING),
    },
    CHORUS,
    { bells: over(['f', 'c'], BELLS), pad: over(['f', 'c'], PAD), bass: over(['f', 'c'], BASS) },
  ],
};
