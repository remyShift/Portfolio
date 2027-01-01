import { careerIn, EXPERIENCES } from '@/content/experiences';
import type { ProjectId } from '@/content/facts';
import { type Drawing, type Line, traceAs, traceLine } from './line';
import { buildStairs } from './stairs';
import { LIFT, type Point, readStrokes, type Stroke } from './strokes';
import { drawVolvic } from './volvic';

export type Drawn = ProjectId | 'career';

const PROJECT_DRAWINGS: Record<ProjectId, Record<'strokes' | 'details', string>> = {
  // A bottle with a pump.
  'e-commerce': {
    strokes: [
      '.67,-.53 1,-.27 1.73,-.27 1.73,-.6 1.73,-1',
      '1.27,-1 2.2,-1',
      '1.33,-1.33 .93,-1.53 .8,-1.93 .8,-2.6 .83,-3.17 1.27,-3.27 2.2,-3.27 2.63,-3.17 2.67,-2.6 2.67,-1.93 2.53,-1.53 2.13,-1.33 1.33,-1.33',
      '1.33,-2.2 1.73,-2.47 2.13,-2.2',
    ].join(LIFT),
    // Bubbles of soap, and a drop under the pump.
    details: [
      '.62,-.84 .52,-1.04 .62,-1.16 .72,-1.04 .62,-.84',
      '.3,-1.62 .14,-1.78 .3,-1.94 .46,-1.78 .3,-1.62',
      '-.1,-2.3 -.2,-2.4 -.1,-2.5 0,-2.4 -.1,-2.3',
      '3.3,-.9 3.06,-1.14 3.3,-1.38 3.54,-1.14 3.3,-.9',
      '3.55,-1.9 3.43,-2.02 3.55,-2.14 3.67,-2.02 3.55,-1.9',
    ].join(LIFT),
  },
  // An open book.
  kasten: {
    strokes: [
      '1.67,-2.73 1.33,-2.47 .73,-2.4 .13,-2.57 .13,-1.67 .13,-.8 .73,-.63 1.33,-.73 1.67,-1.13 2,-.73 2.6,-.63 3.2,-.8 3.2,-1.67 3.2,-2.57 2.6,-2.4 2,-2.47 1.67,-2.73 1.67,-2 1.67,-1.53',
      '.57,-1.27 .93,-1.23 1.2,-1.37',
      '.57,-1.8 .93,-1.77 1.2,-1.9',
    ].join(LIFT),
    // Three notes that are linked, and the light of an idea.
    details: [
      '2.15,-1.12 2.02,-1.25 2.15,-1.38 2.28,-1.25 2.15,-1.12',
      '2.8,-1.02 2.67,-1.15 2.8,-1.28 2.93,-1.15 2.8,-1.02',
      '2.55,-1.78 2.42,-1.91 2.55,-2.04 2.68,-1.91 2.55,-1.78',
      '2.28,-1.23 2.48,-1.2 2.67,-1.17',
      '2.22,-1.37 2.34,-1.58 2.48,-1.8',
      '2.75,-1.28 2.68,-1.53 2.6,-1.78',
      '1.67,-.62 1.67,-.4 1.67,-.22',
      '1.25,-.52 1.14,-.4 1.03,-.29',
      '2.09,-.52 2.2,-.4 2.31,-.29',
    ].join(LIFT),
  },
  // A sneaker.
  kicksfolio: {
    strokes: [
      '.2,-2.8 .2,-2 .27,-1.2 .53,-.8 .8,-1.13 1.2,-1.2 1.47,-.8 1.87,-1.27 2.33,-1.67 3,-1.87 3.53,-2.2 3.6,-2.8 2.67,-2.83 1.33,-2.83 .2,-2.8',
      '.27,-2.33 1.33,-2.37 2.67,-2.37 3.57,-2.37',
      '1.6,-1.53 1.87,-1.27',
      '1.93,-1.8 2.2,-1.53',
    ].join(LIFT),
    // A stripe, the grooves of the sole, the holes of the toe and a shine.
    details: [
      '.95,-1.65 1.15,-2.02 1.65,-2 2.35,-1.72',
      '.75,-2.5 .75,-2.7',
      '1.35,-2.5 1.35,-2.7',
      '1.95,-2.5 1.95,-2.7',
      '2.55,-2.5 2.55,-2.7',
      '3.1,-2.5 3.1,-2.7',
      '2.85,-2.1 2.87,-2.1',
      '3.1,-2.16 3.12,-2.16',
      '2.85,-.62 2.85,-.9 2.85,-1.18',
      '2.57,-.9 2.85,-.9 3.13,-.9',
      '3.4,-1.2 3.4,-1.32 3.4,-1.44',
      '3.28,-1.32 3.4,-1.32 3.52,-1.32',
    ].join(LIFT),
  },
  // Two notes.
  'drumn-learn': {
    strokes: [
      '1.13,-2.67 .73,-2.4 .27,-2.67 .4,-3.07 .87,-3.07 1.13,-2.67 1.13,-1.67 1.13,-.73 2,-.5 3,-.27 3,-1.33 3,-2.27 2.6,-2 2.13,-2.27 2.27,-2.67 2.73,-2.67 3,-2.27',
      '1.2,-1.27 2.07,-1.03 2.93,-.83',
    ].join(LIFT),
    // The beat around the notes, and a smaller one that leaves.
    details: [
      '-.2,-2.3 -.36,-2.67 -.2,-3.04',
      '-.5,-2.12 -.72,-2.67 -.5,-3.1',
      '3.3,-1.9 3.46,-2.27 3.3,-2.64',
      '3.6,-1.72 3.82,-2.27 3.6,-2.82',
      '.3,-1.42 .16,-1.3 .02,-1.42 .16,-1.54 .3,-1.42 .3,-1.05 .3,-.7 .48,-.86 .56,-1.04',
    ].join(LIFT),
  },
  // The goblin that smiles.
  enigma: {
    strokes: [
      '1.9,-.73 1.33,-.93 1.03,-1.43 .47,-1.13 -.2,-.73 .03,-1.47 .43,-1.9 .93,-2.07 1.1,-2.73 1.47,-3.13 1.9,-3.23 2.33,-3.13 2.7,-2.73 2.87,-2.07 3.37,-1.9 3.77,-1.47 4,-.73 3.33,-1.13 2.77,-1.43 2.47,-.93 1.9,-.73',
      '1.47,-1.8 1.5,-1.83',
      '2.3,-1.8 2.33,-1.83',
      '1.4,-2.47 1.67,-2.67 2.13,-2.67 2.4,-2.47',
    ].join(LIFT),
    // His brows, his nose, his earring, and the magic of the place.
    details: [
      '1.3,-1.5 1.48,-1.42 1.66,-1.52',
      '2.14,-1.52 2.32,-1.42 2.5,-1.5',
      '1.9,-1.95 1.8,-2.2 2,-2.2',
      '3.7,-1.72 3.56,-1.88 3.7,-2.04 3.84,-1.88 3.7,-1.72',
      '.85,-.42 .85,-.67 .85,-.92',
      '.6,-.67 .85,-.67 1.1,-.67',
      '3.35,-2.75 3.35,-2.95 3.35,-3.15',
      '3.15,-2.95 3.35,-2.95 3.55,-2.95',
      '.35,-2.75 .25,-2.85 .35,-2.95 .45,-2.85 .35,-2.75',
    ].join(LIFT),
  },
};

/** What the line climbs to tell the career, a tread for each step. */
export const STAIRS = buildStairs(careerIn(EXPERIENCES).length);

/** What the line becomes to tell a project, or the career. */
export function draw(drawn: Drawn): Drawing {
  if (drawn === 'career') return drawCareer({ isAwake: false });
  const { strokes, details } = PROJECT_DRAWINGS[drawn];
  return { strokes: readStrokes(strokes), details: readStrokes(details) };
}

// From the top left corner of the stairs: a moon and two stars, over the nap of Volvic.
const NIGHT = [
  '1.5,-.2 1.12,-.34 .92,-.7 1.04,-1.1 1.4,-1.32 1.78,-1.24 1.46,-1.02 1.32,-.7 1.38,-.4 1.5,-.2',
  '2.7,-.1 2.7,-.32 2.7,-.54',
  '2.48,-.32 2.7,-.32 2.92,-.32',
  '.4,-1.9 .4,-2.06 .4,-2.22',
  '.24,-2.06 .4,-2.06 .56,-2.06',
].join(LIFT);

/** The stairs, with Volvic who sleeps under them. He stays within them: the ball counts on where their middle is. */
function drawCareer({ isAwake }: { isAwake: boolean }): Drawing {
  const { stroke, corners } = STAIRS;
  const volvic = drawVolvic({ isAwake });
  return {
    strokes: [stroke, ...moveTo(corners.under, volvic.strokes)],
    details: [...moveTo(corners.under, volvic.details), ...moveTo(corners.over, readStrokes(NIGHT))],
  };
}

function moveTo(corner: Point, strokes: readonly Stroke[]): Stroke[] {
  return strokes.map((stroke) => stroke.map(({ x, y }) => ({ x: x + corner.x, y: y + corner.y })));
}

export function trace({ strokes, details }: Drawing): Line {
  return traceLine(strokes, details);
}

/** The career with Volvic awake, of the same beads as when he sleeps: nothing else moves when he opens his eyes. */
export function traceAwake(): Line {
  return traceAs(drawCareer({ isAwake: false }), drawCareer({ isAwake: true }));
}
