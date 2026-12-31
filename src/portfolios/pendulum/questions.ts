/** What a client asks, in the order of the page. The last one leads to the address of Rémy. */
export const QUESTIONS = ['rebuild', 'app', 'ai', 'people', 'stuck', 'free'] as const;

export type Question = (typeof QUESTIONS)[number];
