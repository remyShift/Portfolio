import type { Locale } from '@/types/locale';
import { spell } from './alphabet';
import { LIFT, readStrokes, type Stroke } from './strokes';

export interface Greeting {
  language: 'fr' | 'en' | 'ko' | 'es' | 'it' | 'ja';
  word: string;
  strokes: Stroke[];
}

const KOREAN = [
  '.55,2.05 .33,1.99 .16,1.83 .1,1.6 .16,1.38 .33,1.21 .55,1.15 .78,1.21 .94,1.38 1,1.6 .94,1.83 .78,1.99 .55,2.05',
  '1.45,2.3 1.45,.85',
  '1.45,1.6 1.95,1.6',
  '.35,.8 .35,.15 .6,0 1.75,.03',
  '2.7,2.15 2.7,1.4 2.86,1.2 3.55,1.24',
  '3.4,2.08 4.02,2.08',
  '3.4,1.66 4.02,1.66',
  '4.05,2.35 4.05,.98',
  '3.5,.78 3.24,.72 3.05,.57 2.98,.36 3.05,.15 3.24,0 3.5,-.06 3.76,0 3.95,.15 4.02,.36 3.95,.57 3.76,.72 3.5,.78',
].join(LIFT);

const JAPANESE = [
  '.28,1.62 .8,1.66 1.34,1.68 1.2,1.5 1,1.36',
  '.3,.75 .22,.38 .6,.15 1.4,.22',
  '2.65,1.95 2.35,1.2 1.95,.1 2.2,.62 2.47,.8 2.63,.55 2.67,.2 2.9,.1 3.17,.38 3.35,.75',
  '3.95,1.85 3.83,1.1 3.87,.4 3.95,.1 4.07,.34',
  '4.5,1.4 4.85,1.45 5.27,1.42',
  '4.57,.66 4.47,.36 4.75,.16 5.33,.2',
  '5.6,1.42 6.25,1.48 6.85,1.58',
  '6.2,2 6.05,1.4 5.8,.72 6.25,.98 6.7,.9 6.87,.52 6.6,.15 6.05,.02',
  '7.45,1.85 7.33,1.1 7.37,.4 7.45,.1 7.57,.34',
  '7.83,1.42 8.25,1.44 8.77,1.5',
  '8.35,1.9 8.35,1.2 8.35,.45 8.2,.1 7.9,.08 7.83,.3 8.05,.45 8.4,.3 8.77,.02',
].join(LIFT);

const GREETINGS: readonly Greeting[] = [
  { language: 'fr', word: 'salut', strokes: spell('salut') },
  { language: 'en', word: 'hello', strokes: spell('hello') },
  { language: 'ko', word: '안녕', strokes: readStrokes(KOREAN) },
  { language: 'es', word: 'hola', strokes: spell('hola') },
  { language: 'it', word: 'ciao', strokes: spell('ciao') },
  { language: 'ja', word: 'こんにちは', strokes: readStrokes(JAPANESE) },
];

/** The word that opens the page, in the order in which it is written. The language of the visitor comes first. */
export function greetingsFrom(locale: Locale): readonly Greeting[] {
  const isTheirs = ({ language }: Greeting) => language === locale;
  return [...GREETINGS.filter(isTheirs), ...GREETINGS.filter((greeting) => !isTheirs(greeting))];
}
