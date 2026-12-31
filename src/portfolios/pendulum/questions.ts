/** What a client asks, in the order of the page. The last one leads to the address of Rémy. */
export const QUESTIONS = ['rebuild', 'app', 'ai', 'people', 'stuck', 'free'] as const;

export type Question = (typeof QUESTIONS)[number];

const QUESTION_AND_ANSWER = 2;

// After the home page, each question comes with its answer.
export const LAST_STOP = QUESTION_AND_ANSWER * QUESTIONS.length;

export function stopOfQuestion(question: Question): number {
  return QUESTION_AND_ANSWER * QUESTIONS.indexOf(question) + 1;
}

export function stopOfAnswer(question: Question): number {
  return stopOfQuestion(question) + 1;
}

export function isQuestion(stop: number): boolean {
  return stop % QUESTION_AND_ANSWER === 1;
}
