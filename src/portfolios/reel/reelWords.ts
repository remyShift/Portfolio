import { sayAvailability } from '@/content/availability';
import { EXPERIENCES, periodNamed, wordsOf } from '@/content/experiences';
import { AVAILABLE_FROM, type Period, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { writePeriods } from '@/content/periods';
import { periodOf } from '@/content/projectPeriods';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import { nameStacks } from '@/content/stackNames';
import type { Locale } from '@/types/locale';
import { createStrip, type Frame } from './strip';
import en from './words/en.json';
import fr from './words/fr.json';

interface Link {
  url: string;
  label: string;
}

/** What a frame says beside the film, and what is told when it opens. */
interface Told {
  title: string;
  text: string;
  /** None when there is nothing more to tell. */
  story: string;
}

export type FrameWords = Frame &
  Told & {
    /** Shown on the film: where it is, from `public/`. None when letters say it. */
    picture: string | null;
    /** Written on the film, as large as the frame, when there is no picture. */
    letters: string;
    /** Who is drawn asleep on the letters: where it is, from `public/`. */
    sleeper: string | null;
    /** Its months, as in a sentence. */
    dates: string;
    /** What a project is made of, on one line. */
    stacks: string;
    link: Link | null;
  };

export interface ReelWords {
  frames: [FrameWords, ...FrameWords[]];
  /** Who sleeps on the first frame. */
  volvic: string;
  controls: Words['controls'];
}

const WORDS = { en, fr };
type Words = (typeof WORDS)[Locale];

interface Day {
  /** A day like 2027-01-01, where the strip starts. */
  today: string;
  availableFrom?: string;
}

/** The words of the reel joined with the career and the facts that every portfolio shares (ADR 0003, ADR 0014). */
export function reelWordsIn(locale: Locale, { today, availableFrom = AVAILABLE_FROM }: Day): ReelWords {
  const words = WORDS[locale];
  const [opening, ...frames] = createStrip(EXPERIENCES, today);
  const tell = (frame: Frame): FrameWords => {
    const told = withItsMarks(toldOf(frame, { words, locale, availableFrom }));
    return {
      ...frame,
      ...told,
      picture: pictureOf(frame),
      letters: lettersOf({ id: frame.id, title: told.title }, locale),
      sleeper: frame.kind === 'opening' ? VOLVIC : null,
      dates: writePeriods(locale, periodsOf(frame)),
      stacks: frame.kind === 'project' ? nameStacks(PROJECTS[frame.id].stacks) : '',
      link: linkOf(frame, words),
    };
  };
  return { frames: [tell(opening), ...frames.map(tell)], volvic: words.volvic, controls: words.controls };
}

interface Teller {
  words: Words;
  locale: Locale;
  availableFrom: string;
}

function toldOf({ kind, id }: Frame, { words, locale, availableFrom }: Teller): Told {
  if (kind === 'opening') return { title: '', text: words.opening.text, story: '' };
  if (kind === 'ending') {
    const { text: availability } = sayAvailability(words.availability, { locale, availableFrom });
    return { title: words.ending.title, text: words.ending.text.replace('{availability}', availability), story: '' };
  }
  const experience = EXPERIENCES.find((written) => written.id === id);
  if (experience) return wordsOf(experience, { locale, portfolio: 'reel' });
  const project = Object.entries(words.schoolProjects).find(([name]) => name === id)?.[1];
  if (!project) throw new Error(`Nothing is told of ${id}, neither in experiences.json nor in the words of the reel`);
  return project;
}

/** None for the opening and the ending. */
function periodsOf(frame: Frame): Period[] {
  if (frame.kind === 'project') return [periodOf(frame.id)];
  return frame.kind === 'step' ? [periodNamed(frame.id)] : [];
}

/** The cat of Rémy, drawn for the film. */
const VOLVIC = '/assets/img/reel/volvic.svg';

/** The first slide of the talk, cut to the shape of a frame. */
const STEP_PICTURES: Partial<Record<string, string>> = { talk: '/assets/img/reel/talk.jpg' };

function pictureOf({ kind, id }: Frame): string | null {
  return (kind === 'project' ? PROJECTS[id].image : STEP_PICTURES[id]) ?? null;
}

/** Where a step leads, when it can be seen somewhere. */
const STEP_LINKS: Partial<Record<string, string>> = { talk: TALK_VIDEO_URL };

function linkOf(frame: Frame, { links }: Words): Link | null {
  const url = frame.kind === 'project' ? PROJECTS[frame.id].link : STEP_LINKS[frame.id];
  const labels: Partial<Record<string, string>> = links;
  const label = labels[frame.id];
  return url && label ? { url, label } : null;
}

export function lettersOf({ id, title }: { id: string; title: string }, locale: Locale): string {
  const { letters, opening, ending } = WORDS[locale];
  const chosen: Partial<Record<string, string>> = {
    ...letters,
    opening: opening.letters,
    'to-be-continued': ending.letters,
  };
  return chosen[id] ?? title.toLocaleUpperCase(locale);
}

function withItsMarks({ title, text, story }: Told): Told {
  return {
    title: keepMarksWithTheirWord(title),
    text: keepMarksWithTheirWord(text),
    story: keepMarksWithTheirWord(story),
  };
}
