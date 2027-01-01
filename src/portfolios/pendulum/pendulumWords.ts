import { type AvailabilityWords, sayAvailability } from '@/content/availability';
import { AVAILABLE_FROM, EMAIL_ADDRESS, KICKSFOLIO_SCREENSHOT, PROJECTS, TALK_VIDEO_URL } from '@/content/facts';
import { keepMarksWithTheirWord } from '@/content/punctuation';
import type { Locale } from '@/types/locale';
import { type Question, QUESTIONS } from './questions';
import en from './words/en.json';
import fr from './words/fr.json';

/** Something concrete that the client gains. */
interface Point {
  title: string;
  text: string;
}

interface Answer {
  /** A few words, in large letters. */
  answer: string;
  /** The fact behind them. */
  proof: string;
}

/** A question of a client and what Rémy answers. */
export interface Exchange extends Answer {
  id: Question;
  question: string;
  points: Point[];
  /** Where the answer can be seen, or where to write. */
  link: Link | null;
  picture: Picture | null;
}

interface Picture {
  /** Its path from `public/`. */
  file: string;
  /** For who cannot see it. */
  shows: string;
}

interface Link {
  url: string;
  label: string;
}

interface Home {
  /** On the side of Rémy. */
  call: string;
  /** On the other side, one after the other. */
  hooks: string[];
  /** Who sits at the bottom of the screen, for who cannot see him. */
  volvic: string;
}

/** What the menu of the questions says, and what invites to scroll. */
export interface ControlWords {
  open: string;
  title: string;
  close: string;
  scroll: string;
}

export interface PendulumWords {
  home: Home;
  controls: ControlWords;
  exchanges: Exchange[];
}

interface WrittenExchange extends Partial<Answer> {
  question: string;
  points: Point[];
  /** What its link says. */
  link?: string;
  /** What its picture shows. */
  picture?: string;
}

interface Words {
  availability: AvailabilityWords;
  home: Home;
  controls: ControlWords;
  questions: Record<Question, WrittenExchange>;
}

const WORDS: Record<Locale, Words> = { en, fr };

const LINKS: Partial<Record<Question, string | undefined>> = {
  rebuild: PROJECTS['e-commerce'].link,
  ai: PROJECTS.kasten.link,
  people: TALK_VIDEO_URL,
  free: `mailto:${EMAIL_ADDRESS}`,
};

const PICTURES: Partial<Record<Question, string | undefined>> = {
  rebuild: PROJECTS['e-commerce'].image,
  app: KICKSFOLIO_SCREENSHOT,
  ai: PROJECTS.kasten.image,
};

/** The words of the pendulum joined with the facts that every portfolio shares (ADR 0003). */
export function pendulumWordsIn(locale: Locale, availableFrom = AVAILABLE_FROM): PendulumWords {
  const { availability, home, controls, questions } = WORDS[locale];
  const { when: answer, text: proof } = sayAvailability(availability, { locale, availableFrom });
  return {
    controls: { ...controls, title: keepMarksWithTheirWord(controls.title) },
    home: { ...home, hooks: home.hooks.map(keepMarksWithTheirWord) },
    exchanges: QUESTIONS.map((id) => joinFacts(id, { answer, proof, ...questions[id] })),
  };
}

function joinFacts(id: Question, written: WrittenExchange & Answer): Exchange {
  const { question, answer, proof, points, link: label = EMAIL_ADDRESS, picture: shows } = written;
  const url = LINKS[id];
  const file = PICTURES[id];
  return {
    id,
    question: keepMarksWithTheirWord(question),
    answer: keepMarksWithTheirWord(answer),
    proof: keepMarksWithTheirWord(proof),
    points: points.map(({ title, text }) => ({ title, text: keepMarksWithTheirWord(text) })),
    link: url ? { url, label } : null,
    picture: file && shows ? { file, shows } : null,
  };
}
