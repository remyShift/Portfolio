import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { partOf } from '@/scene/opening';
import type { Locale } from '@/types/locale';
import { createClimb } from './climb';
import { THICKNESS } from './crossings';
import { type Drawn, draw, STAIRS } from './drawings';
import { type Greeting, greetingsFrom } from './greetings';
import { type Line, traceLine } from './line';
import { lineBetween } from './morph';
import { type Kind, type Screen, settingOf, settle } from './settle';
import type { Point, Stroke } from './strokes';
import { inflate, WRITING, writingAfter } from './writing';

/** What the line draws, as the visitor goes down the page and as time goes by. */
export interface Visit {
  /** At its place on the screen. */
  line: (screen: Screen) => Line;
  /** The word that opens the page, as it changes. */
  greeting: Observed<Greeting>;
  /** Which section is in view, and how far the next one has come, as `placeOnPage` says it. */
  goTo: (place: number) => void;
  preferLessMotion: (prefersLessMotion: boolean) => void;
  prefersLessMotion: () => boolean;
  /** Asks the ball to jump to the tread of a step of the career, from 0. */
  climbTo: (step: number) => void;
  /** At its place on the stairs, or nothing when the line is far from them. */
  ball: (screen: Screen) => Ball | undefined;
  /** Whether the line or the ball moves by itself, without the page. */
  isMoving: () => boolean;
  /** Lets some seconds go by. */
  advance: (elapsed: number) => void;
  /** Calls back when the page moves the line. Returns what stops it. */
  onChange: (listener: () => void) => () => void;
}

export interface Ball extends Point {
  radius: number;
}

interface Shape {
  kind: Kind;
  line: () => Line;
}

const DRAWINGS: readonly Drawn[] = [...PROJECTS_FROM_THE_LATEST, 'career'];

// The part of the scroll between two sections when the line changes. Before and after, it can be looked at.
export const ON_THE_WAY = { from: 0.2, to: 0.8 };
// The languages where the greeting also says goodbye, in the order they are written.
const PARTING: readonly Greeting['language'][] = ['fr', 'it', 'ko'];

const ON_THE_STAIRS = DRAWINGS.length;
// How far from the stairs, in sections, the ball is there: whole, then gone.
const CLOSE_TO_THE_STAIRS = { from: 0, to: 0.4 };
// The radius of the ball, in the units of a drawing.
const BALL = 0.27;
const HALF = 0.5;
const BALL_ABOVE_THE_LINE = THICKNESS * HALF + BALL;

export function createVisit(locale: Locale): Visit {
  const changes = createListeners<void>();
  let place = 0;
  let prefersLessMotion = false;
  const { hello, goodbye, shapes } = createShapes(locale, { prefersLessMotion: () => prefersLessMotion });
  const whereTheLineIs = () => (prefersLessMotion ? nearestShape(place) : shapeOnTheWay(place));

  // Why: a word that changed on the way to a drawing would make the line jump.
  const wordInView = () => ({ 0: hello, [shapes.length - 1]: goodbye })[whereTheLineIs()];

  const { climb, ballOn } = createBall(shapes[ON_THE_STAIRS]!.line);

  return {
    line: (screen) => {
      const at = whereTheLineIs();
      const from = Math.floor(at);
      if (from === at) return settled(shapes[from]!, screen);
      return lineBetween(settled(shapes[from]!, screen), settled(shapes[from + 1]!, screen), at - from);
    },
    greeting: hello.word,
    goTo: (visited) => {
      place = visited;
      changes.tell();
    },
    preferLessMotion: (prefers) => {
      prefersLessMotion = prefers;
      hello.advance(0);
      if (prefers) climb.land();
      changes.tell();
    },
    prefersLessMotion: () => prefersLessMotion,
    climbTo: (step) => {
      climb.goTo(step);
      if (prefersLessMotion) climb.land();
      changes.tell();
    },
    ball: (screen) => ballOn(screen, Math.abs(whereTheLineIs() - ON_THE_STAIRS)),
    isMoving: () => (!prefersLessMotion && wordInView() !== undefined) || climb.isMoving(),
    advance: (elapsed) => [wordInView(), climb].forEach((moving) => moving?.advance(elapsed)),
    onChange: changes.listen,
  };
}

function settled({ kind, line }: Shape, screen: Screen): Line {
  return settle(line(), kind, screen);
}

const LAST = ON_THE_STAIRS + 1;

function nearestShape(place: number): number {
  return Math.min(Math.round(place), LAST);
}

/** Which shape the line has, and how far it has gone towards the next one. */
function shapeOnTheWay(place: number): number {
  const from = Math.min(Math.floor(place), LAST);
  return from + partOf(place - from, ON_THE_WAY);
}

function createBall(stairs: () => Line) {
  const climb = createClimb(STAIRS.treads);
  return {
    climb,
    /** `far` is how far the line is from the stairs, in sections. */
    ballOn: (screen: Screen, far: number): Ball | undefined => {
      const radius = BALL * (1 - partOf(far, CLOSE_TO_THE_STAIRS));
      if (radius === 0) return undefined;
      const { scale, x, y } = settingOf(stairs(), 'drawing', screen);
      const foot = climb.place();
      return { x: foot.x * scale + x, y: (foot.y + BALL_ABOVE_THE_LINE) * scale + y, radius: radius * scale };
    },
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
  const writingNow = () => writingAfter(seconds, words.length, { prefersLessMotion: prefersLessMotion() });
  const word = createObservable(words[writingNow().word]!);
  return {
    word,
    line: () => {
      const writing = writingNow();
      return inflate(lines[writing.word]!(), writing);
    },
    advance: (elapsed: number) => {
      seconds += elapsed;
      word.set(words[writingNow().word]!);
    },
  };
}

/** Traced when it is first seen: all of them together would hold the page while it opens. */
function traceOnce(strokes: () => readonly Stroke[]): () => Line {
  let line: Line | undefined;
  return () => (line ??= traceLine(strokes()));
}
