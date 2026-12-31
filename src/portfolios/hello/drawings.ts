import { careerIn, EXPERIENCES } from '@/content/experiences';
import type { ProjectId } from '@/content/facts';
import { buildStairs } from './stairs';
import { LIFT, readStrokes, type Stroke } from './strokes';

export type Drawn = ProjectId | 'career';

const PROJECT_DRAWINGS: Record<ProjectId, string> = {
  // A bottle with a pump.
  'e-commerce': [
    '.67,-.53 1,-.27 1.73,-.27 1.73,-.6 1.73,-1',
    '1.27,-1 2.2,-1',
    '1.33,-1.33 .93,-1.53 .8,-1.93 .8,-2.6 .83,-3.17 1.27,-3.27 2.2,-3.27 2.63,-3.17 2.67,-2.6 2.67,-1.93 2.53,-1.53 2.13,-1.33 1.33,-1.33',
    '1.33,-2.2 1.73,-2.47 2.13,-2.2',
  ].join(LIFT),
  // An open book.
  kasten: [
    '1.67,-2.73 1.33,-2.47 .73,-2.4 .13,-2.57 .13,-1.67 .13,-.8 .73,-.63 1.33,-.73 1.67,-1.13 2,-.73 2.6,-.63 3.2,-.8 3.2,-1.67 3.2,-2.57 2.6,-2.4 2,-2.47 1.67,-2.73 1.67,-2 1.67,-1.53',
    '.57,-1.27 .93,-1.23 1.2,-1.37',
    '.57,-1.8 .93,-1.77 1.2,-1.9',
  ].join(LIFT),
  // A sneaker.
  kicksfolio: [
    '.2,-2.8 .2,-2 .27,-1.2 .53,-.8 .8,-1.13 1.2,-1.2 1.47,-.8 1.87,-1.27 2.33,-1.67 3,-1.87 3.53,-2.2 3.6,-2.8 2.67,-2.83 1.33,-2.83 .2,-2.8',
    '.27,-2.33 1.33,-2.37 2.67,-2.37 3.57,-2.37',
    '1.6,-1.53 1.87,-1.27',
    '1.93,-1.8 2.2,-1.53',
  ].join(LIFT),
  // Two notes.
  'drumn-learn': [
    '1.13,-2.67 .73,-2.4 .27,-2.67 .4,-3.07 .87,-3.07 1.13,-2.67 1.13,-1.67 1.13,-.73 2,-.5 3,-.27 3,-1.33 3,-2.27 2.6,-2 2.13,-2.27 2.27,-2.67 2.73,-2.67 3,-2.27',
    '1.2,-1.27 2.07,-1.03 2.93,-.83',
  ].join(LIFT),
  // The goblin that smiles.
  enigma: [
    '1.9,-.73 1.33,-.93 1.03,-1.43 .47,-1.13 -.2,-.73 .03,-1.47 .43,-1.9 .93,-2.07 1.1,-2.73 1.47,-3.13 1.9,-3.23 2.33,-3.13 2.7,-2.73 2.87,-2.07 3.37,-1.9 3.77,-1.47 4,-.73 3.33,-1.13 2.77,-1.43 2.47,-.93 1.9,-.73',
    '1.47,-1.8 1.5,-1.83',
    '2.3,-1.8 2.33,-1.83',
    '1.4,-2.47 1.67,-2.67 2.13,-2.67 2.4,-2.47',
  ].join(LIFT),
};

/** What the line climbs to tell the career, a tread for each step. */
export const STAIRS = buildStairs(careerIn(EXPERIENCES).length);

/** What the line becomes to tell a project, or the career. */
export function draw(drawn: Drawn): Stroke[] {
  return drawn === 'career' ? [STAIRS.stroke] : readStrokes(PROJECT_DRAWINGS[drawn]);
}
