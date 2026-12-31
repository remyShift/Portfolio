import { type Sketch, type Solid, type Stroke, THICK, THIN } from '../building/sketch';
import { roundOutline } from '../building/storey';
import { ACCENT, INK, PAPER } from '../drawing/marks';
import type { Decor } from './decor';
import { block, polyline, roundedOutline } from './shapes';

const WALL = -318;
const WINDOW = { left: -215, right: 35, bottom: 330, top: 590 };
const DESK = { top: 200, near: -120, far: -230 };
const SCREEN = { left: -150, right: 30, bottom: DESK.top + 34, top: DESK.top + 158 };

const VIEW_FROM_THE_WINDOW: Solid[] = [
  block(WINDOW, [WALL, WALL - 6], { paint: PAPER, line: THICK }),
  { outline: roundOutline({ x: -40, y: 520 }, 34), near: WALL + 2, far: WALL, paint: ACCENT, line: THIN },
];
const WINDOW_BARS: Stroke[] = [
  { from: [-90, WINDOW.bottom, WALL + 4], to: [-90, WINDOW.top, WALL + 4], line: THICK },
  { from: [WINDOW.left, 460, WALL + 4], to: [WINDOW.right, 460, WALL + 4], line: THICK },
];

const COMPUTER: Solid[] = [
  block({ left: -72, right: -48, bottom: DESK.top, top: SCREEN.bottom }, [-180, -190], { paint: INK }),
  { outline: roundedOutline(SCREEN, 10), near: -170, far: -184, paint: PAPER, line: THICK },
];
const LINES_OF_CODE: Stroke[] = [
  { from: [-128, 334, -168], to: [-60, 334, -168], line: 8 },
  { from: [-104, 308, -168], to: [-10, 308, -168], line: 8 },
  { from: [-104, 282, -168], to: [-42, 282, -168], line: 8 },
  { from: [-128, 256, -168], to: [-90, 256, -168], line: 8 },
];

const PLANT: Solid[] = [
  {
    outline: [
      { x: 67, y: 0 },
      { x: 137, y: 0 },
      { x: 153, y: 96 },
      { x: 51, y: 96 },
    ],
    near: -40,
    far: -100,
    paint: ACCENT,
    line: THICK,
  },
];
const STEMS: [x: number, y: number][][] = [
  [
    [102, 96],
    [97, 200],
    [105, 318],
  ],
  [
    [102, 96],
    [67, 190],
    [29, 244],
  ],
  [
    [102, 96],
    [141, 184],
    [177, 226],
  ],
];
const LEAVES: Stroke[] = STEMS.flatMap((stem) => polyline(stem, -70, 12));

const OFFICE: Sketch = {
  solids: [
    ...VIEW_FROM_THE_WINDOW,
    block({ left: -235, right: 85, bottom: DESK.top - 20, top: DESK.top }, [DESK.near, DESK.far], { paint: PAPER }),
    block({ left: -210, right: -194, bottom: 0, top: DESK.top - 20 }, [DESK.near, DESK.far], { paint: PAPER }),
    block({ left: 44, right: 60, bottom: 0, top: DESK.top - 20 }, [DESK.near, DESK.far], { paint: PAPER }),
    ...COMPUTER,
    ...PLANT,
  ],
  strokes: [...WINDOW_BARS, ...LINES_OF_CODE, ...LEAVES],
};

/** A desk by a window, with some code on its screen: what is behind a door until its own room is drawn. */
export const WORKPLACE: Decor = [{ sketch: OFFICE }];
