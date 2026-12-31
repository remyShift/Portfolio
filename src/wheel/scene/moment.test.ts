import { describe, expect, it } from 'vitest';
import { createDraw } from '../draw';
import { ENTRY_SECONDS } from '../stages';
import { type Moment, momentAfter, STARTING_MOMENT } from './moment';

const FRAME = 1 / 60;

describe('the last image of the wheel', () => {
  it('stays in the miniature, without drawing again, while the portfolio under it starts', () => {
    const draw = createDraw('gameboy', () => 0.5);
    draw.awaitWheel();
    draw.show();
    draw.openChoice();
    draw.choose('gameboy');
    let moment: Moment = STARTING_MOMENT;
    const letPass = (seconds: number) => {
      for (let passed = 0; passed < seconds; passed += FRAME)
        moment = momentAfter(moment, draw, { elapsed: FRAME, pegCount: 8 });
    };

    letPass(ENTRY_SECONDS + 1);

    expect(moment).toMatchObject({ stage: 'waking', isAtRest: true });
    expect(moment.entering).toBeGreaterThanOrEqual(ENTRY_SECONDS);
  });
});
