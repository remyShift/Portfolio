import type { CSSProperties } from 'react';
import type { Question } from './questions';

interface Look {
  paint: string;
  ink: string;
  /** The part of its picture that stays in view when the frame cuts it. The top when it says nothing. */
  pictureFocus?: string;
}

/** Of every question, and of what brings a client here. */
export const QUESTION_LOOK: CSSProperties = { background: 'var(--color-question)', color: 'var(--color-question-ink)' };

/** Each answer has its own paint. */
export const ANSWER_LOOKS: Record<Question, Look> = {
  rebuild: { paint: '#c4122f', ink: '#fff4e6' },
  app: { paint: '#f7a823', ink: '#1c1033', pictureFocus: '50% 40%' },
  ai: { paint: '#0f4d3a', ink: '#eafbd8' },
  people: { paint: '#5a2a86', ink: '#ffe3f1' },
  stuck: { paint: '#1330c4', ink: '#fff4e6' },
  free: { paint: '#c4122f', ink: '#fff4e6' },
};
