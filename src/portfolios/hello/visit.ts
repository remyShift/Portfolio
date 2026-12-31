import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createListeners } from '@/scene/listeners';
import { partOf } from '@/scene/opening';
import type { Locale } from '@/types/locale';
import { type Drawn, draw } from './drawings';
import { type Greeting, greetingsFrom } from './greetings';
import { type Line, traceLine } from './line';
import { lineBetween } from './morph';
import { type Kind, type Screen, settle } from './settle';
import type { Stroke } from './strokes';
import { inflate, WRITING, writingAfter } from './writing';

/** What the line draws, as the visitor goes down the page and as time goes by. */
export interface Visit {
  /** At its place on the screen. */
  line: (screen: Screen) => Line;
  /** Which section is in view, and how far the next one has come, as `placeOnPage` says it. */
  goTo: (place: number) => void;
  preferLessMotion: (prefersLessMotion: boolean) => void;
  prefersLessMotion: () => boolean;
  /** Whether the line moves by itself, without the page. */
  isWriting: () => boolean;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  /** Calls back when the page moves the line. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
}

interface Shape {
  kind: Kind;
  line: () => Line;
}

const DRAWINGS: readonly Drawn[] = [...PROJECTS_FROM_THE_LATEST, 'career'];

// The part of the scroll between two sections when the line changes. Before and after, it can be looked at.
const ON_THE_WAY = { from: 0.2, to: 0.8 };
// The languages where the greeting also says goodbye, in the order they are written.
const PARTING: readonly Greeting['language'][] = ['fr', 'it', 'ko'];

export function createVisit(locale: Locale): Visit {
  const changes = createListeners<void>();
  let place = 0;
  let prefersLessMotion = false;
  const { hello, goodbye, shapes } = createShapes(locale, { prefersLessMotion: () => prefersLessMotion });
  const settled = (index: number, screen: Screen) => {
    const { kind, line } = shapes[index]!;
    return settle(line(), kind, screen);
  };
  const whereTheLineIs = () => {
    if (prefersLessMotion) return Math.min(Math.round(place), shapes.length - 1);
    const from = Math.min(Math.floor(place), shapes.length - 1);
    return from + partOf(place - from, ON_THE_WAY);
  };

  // Why: a word that changed on the way to a drawing would make the line jump.
  const wordInView = () => ({ 0: hello, [shapes.length - 1]: goodbye })[whereTheLineIs()];

  return {
    line: (screen) => {
      const at = whereTheLineIs();
      const from = Math.floor(at);
      if (from === at) return settled(from, screen);
      return lineBetween(settled(from, screen), settled(from + 1, screen), at - from);
    },
    goTo: (visited) => {
      place = visited;
      changes.tell();
    },
    preferLessMotion: (prefers) => {
      prefersLessMotion = prefers;
      changes.tell();
    },
    prefersLessMotion: () => prefersLessMotion,
    isWriting: () => !prefersLessMotion && wordInView() !== undefined,
    advance: (elapsed) => wordInView()?.advance(elapsed),
    onChange: changes.listen,
  };
}

interface Preference {
  prefersLessMotion: () => boolean;
}

/** What the line draws in each section of the page, from the first. */
function createShapes(locale: Locale, preference: Preference) {
  const greetings = greetingsFrom(locale);
  const partings = PARTING.flatMap((parting) => greetings.filter(({ language }) => language === parting));
  const hello = createWriting(greetings, { ...preference, seconds: 0 });
  // Why: the line comes from the stairs, and becomes a word that is already written.
  const goodbye = createWriting(partings, { ...preference, seconds: WRITING });
  const shapes: Shape[] = [
    { kind: 'word', line: hello.line },
    ...DRAWINGS.map((drawn) => ({ kind: 'drawing' as const, line: traceOnce(() => draw(drawn)) })),
    { kind: 'word', line: goodbye.line },
  ];
  return { hello, goodbye, shapes };
}

/** Words that are written then erased, one after the other. */
function createWriting(
  words: readonly Greeting[],
  { seconds: start, prefersLessMotion }: Preference & { seconds: number },
) {
  let seconds = start;
  const lines = words.map(({ strokes }) => traceOnce(() => strokes));
  return {
    line: () => {
      const writing = writingAfter(seconds, words.length, { prefersLessMotion: prefersLessMotion() });
      return inflate(lines[writing.word]!(), writing);
    },
    advance: (elapsed: number) => {
      seconds += elapsed;
    },
  };
}

/** Traced when it is first seen: all of them together would hold the page while it opens. */
function traceOnce(strokes: () => readonly Stroke[]): () => Line {
  let line: Line | undefined;
  return () => (line ??= traceLine(strokes()));
}
