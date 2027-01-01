import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createListeners } from '@/scene/listeners';
import { createObservable, type Observed } from '@/scene/observable';
import { partOf } from '@/scene/opening';
import type { Locale } from '@/types/locale';
import { createClimb } from './climb';
import { THICKNESS } from './crossings';
import { draw, STAIRS, trace, traceAwake } from './drawings';
import { type Greeting, greetingsFrom } from './greetings';
import { type Line, traceLine } from './line';
import { lineBetween } from './morph';
import { createNap } from './nap';
import { type Kind, type Screen, settingOf, settle } from './settle';
import type { Point } from './strokes';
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

// The part of the scroll between two sections when the line changes. Before and after, it can be looked at.
export const ON_THE_WAY = { from: 0.2, to: 0.8 };
// The languages where the greeting also says goodbye, in the order they are written.
const PARTING: readonly Greeting['language'][] = ['fr', 'it', 'ko'];

const ON_THE_STAIRS = PROJECTS_FROM_THE_LATEST.length + 1;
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
  const { hello, goodbye, career, shapes } = createShapes(locale, { prefersLessMotion: () => prefersLessMotion });
  const whereTheLineIs = () => (prefersLessMotion ? nearestShape(place) : shapeOnTheWay(place));

  // Why: a word that changed on the way to a drawing would make the line jump.
  const wordInView = () => ({ 0: hello, [shapes.length - 1]: goodbye })[whereTheLineIs()];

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
      if (prefers) career.land();
      changes.tell();
    },
    prefersLessMotion: () => prefersLessMotion,
    climbTo: (step) => {
      career.climbTo(step);
      if (prefersLessMotion) career.land();
      changes.tell();
    },
    ball: (screen) => career.ball(screen, Math.abs(whereTheLineIs() - ON_THE_STAIRS)),
    isMoving: () => (!prefersLessMotion && wordInView() !== undefined) || career.isMoving(),
    advance: (elapsed) => [wordInView(), career].forEach((moving) => moving?.advance(elapsed)),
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
  const career = createCareer();
  const shapes: Shape[] = [
    { kind: 'word', line: hello.line },
    ...PROJECTS_FROM_THE_LATEST.map((drawn) => ({ kind: 'drawing' as const, line: once(() => trace(draw(drawn))) })),
    { kind: 'drawing', line: career.line },
    { kind: 'word', line: goodbye.line },
  ];
  return { hello, goodbye, career, shapes };
}

/** The stairs, the ball that climbs them, and Volvic under them. */
function createCareer() {
  const [climb, nap] = [createClimb(STAIRS.treads), createNap()];
  const [asleep, awake] = [once(() => trace(draw('career'))), once(traceAwake)];
  const line = () => {
    const part = nap.awake();
    if (part === 0) return asleep();
    return part === 1 ? awake() : lineBetween(asleep(), awake(), part);
  };
  return {
    line,
    climbTo: (step: number) => {
      climb.goTo(step);
      nap.wake(step === STAIRS.treads.length - 1);
    },
    land: () => {
      climb.land();
      nap.settle();
    },
    advance: (elapsed: number) => [climb, nap].forEach((moving) => moving.advance(elapsed)),
    isMoving: () => climb.isMoving() || nap.isMoving(),
    /** `far` is how far the line is from the stairs, in sections. */
    ball: (screen: Screen, far: number): Ball | undefined => {
      const radius = BALL * (1 - partOf(far, CLOSE_TO_THE_STAIRS));
      if (radius === 0) return undefined;
      const { scale, x, y } = settingOf(line(), 'drawing', screen);
      const foot = climb.place();
      return { x: foot.x * scale + x, y: (foot.y + BALL_ABOVE_THE_LINE) * scale + y, radius: radius * scale };
    },
  };
}

/** Words that are written then erased, one after the other. */
function createWriting(
  words: readonly Greeting[],
  { seconds: start, prefersLessMotion }: Preference & { seconds: number },
) {
  let seconds = start;
  const lines = words.map(({ strokes }) => once(() => traceLine(strokes)));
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
function once(trace: () => Line): () => Line {
  let line: Line | undefined;
  return () => (line ??= trace());
}
