import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import { createStopLine } from '@/scene/stopLine';

/** Where the visit stops a moment. The avatar wears another outfit at each. */
export const STOPS = ['name', ...PROJECTS_FROM_THE_LATEST, 'career', 'contact'] as const;

export type Stop = (typeof STOPS)[number];

export const STOP_LINE = createStopLine<Stop>(STOPS);
