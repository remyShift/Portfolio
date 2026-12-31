import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';

/** Where the visit stops a moment. The avatar wears another outfit at each. */
export const STOPS = ['name', ...PROJECTS_FROM_THE_LATEST, 'career', 'contact'] as const;

export type Stop = (typeof STOPS)[number];
