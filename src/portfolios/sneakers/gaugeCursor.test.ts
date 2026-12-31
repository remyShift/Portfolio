import { describe, expect, it } from 'vitest';
import {
  createGaugeCursor,
  hasStepAfter,
  hasStepBefore,
  MEASURED_STEPS,
  monthOf,
  monthsOnTheGauge,
  SLIDE_TO_THE_NEXT_STEP,
} from './gaugeCursor';

// Why: the career goes on, and a new step in experiences.json comes after these ones.
const [LAST, BEFORE_THE_LAST] = MEASURED_STEPS.toReversed() as [string, string];

describe('the steps of the gauge', () => {
  it('measure the career from its first step, without the projects that have a box', () => {
    const known = ['maximo', 'first-piscine', 'second-piscine', 'ada', 'le-wagon', 'spash'];

    // Why: Rémy can write a step between two others in experiences.json.
    expect(MEASURED_STEPS.filter((step) => known.includes(step))).toEqual(known);
    expect(MEASURED_STEPS).not.toContain('kasten');
    expect(MEASURED_STEPS).not.toContain('kicksfolio');
  });

  it('stand where they began, in months since January 2020', () => {
    expect(['maximo', 'first-piscine', 'second-piscine', 'ada', 'le-wagon', 'spash'].map(monthOf)).toEqual([
      8, 32, 43, 45, 57, 60,
    ]);
  });
});

describe('the scale of the gauge', () => {
  it('goes to January 2027 for the career of 2026', () => {
    const may2026 = 76;

    expect(monthsOnTheGauge(may2026)).toBe(84);
  });

  it('grows to the January after a later step', () => {
    const march2028 = 98;
    const january2029 = 108;

    expect(monthsOnTheGauge(march2028)).toBe(january2029);
  });
});

describe('the steps around a step', () => {
  it('are none before the first step', () => {
    expect(hasStepBefore('maximo')).toBe(false);
    expect(hasStepAfter('maximo')).toBe(true);
  });

  it('are none after the last step', () => {
    expect(hasStepBefore(LAST)).toBe(true);
    expect(hasStepAfter(LAST)).toBe(false);
  });
});

describe('the cursor of the gauge', () => {
  it('stands at the first step', () => {
    expect(createGaugeCursor().step.get()).toBe('maximo');
  });

  it('goes to the next step, and back to the one before', () => {
    const cursor = createGaugeCursor();

    cursor.goForward();
    cursor.goForward();
    cursor.goBack();

    expect(cursor.step.get()).toBe(MEASURED_STEPS[1]);
  });

  it('goes nowhere before the first step', () => {
    const cursor = createGaugeCursor();

    cursor.goBack();

    expect(cursor.step.get()).toBe('maximo');
  });

  it('goes nowhere after the last step', () => {
    const cursor = createGaugeCursor();

    MEASURED_STEPS.forEach(() => cursor.goForward());

    expect(cursor.step.get()).toBe(LAST);
  });
});

describe('a tap on the scale of the gauge', () => {
  it('takes the cursor to the closest step', () => {
    const cursor = createGaugeCursor();

    cursor.touch(monthOf('spash') - 1.2);

    expect(cursor.step.get()).toBe('spash');
  });

  it('takes it to the first step from anywhere before it', () => {
    const cursor = createGaugeCursor();
    cursor.goForward();

    cursor.touch(-12);

    expect(cursor.step.get()).toBe('maximo');
  });

  it('takes it to the last step from anywhere after it', () => {
    const cursor = createGaugeCursor();

    cursor.touch(monthOf(LAST) + 30);

    expect(cursor.step.get()).toBe(LAST);
  });
});

describe('a finger that slides across the gauge', () => {
  it('leaves the cursor where it is while it slides a little', () => {
    const cursor = createGaugeCursor();

    cursor.hold();
    cursor.slide(SLIDE_TO_THE_NEXT_STEP / 2);
    cursor.slide(SLIDE_TO_THE_NEXT_STEP / 3);

    expect(cursor.step.get()).toBe('maximo');
  });

  it('takes it to the next step to the right, and to the one before as soon as it turns back to the left', () => {
    const cursor = createGaugeCursor();

    cursor.hold();
    cursor.slide(SLIDE_TO_THE_NEXT_STEP + 1);
    cursor.slide(SLIDE_TO_THE_NEXT_STEP + 1);
    cursor.slide(-SLIDE_TO_THE_NEXT_STEP - 1);

    expect(cursor.step.get()).toBe(MEASURED_STEPS[1]);
  });

  it('goes one step for each length that it slides', () => {
    const cursor = createGaugeCursor();

    cursor.hold();
    for (let moves = 0; moves < 10; moves += 1) cursor.slide((SLIDE_TO_THE_NEXT_STEP * 3) / 10 + 0.1);

    expect(cursor.step.get()).toBe(MEASURED_STEPS[3]);
  });

  it('goes as many steps as a fast slide covers at once, and keeps what is left for the next step', () => {
    const cursor = createGaugeCursor();

    cursor.hold();
    cursor.slide(SLIDE_TO_THE_NEXT_STEP * 2 + 1);
    cursor.slide(SLIDE_TO_THE_NEXT_STEP - 1);

    expect(cursor.step.get()).toBe(MEASURED_STEPS[3]);
  });

  it('counts again from where it goes down', () => {
    const cursor = createGaugeCursor();

    cursor.hold();
    cursor.slide(SLIDE_TO_THE_NEXT_STEP * 0.6);
    cursor.hold();
    cursor.slide(SLIDE_TO_THE_NEXT_STEP * 0.6);

    expect(cursor.step.get()).toBe('maximo');
  });

  it('keeps nothing of what it slides past the last step', () => {
    const cursor = createGaugeCursor();

    cursor.hold();
    MEASURED_STEPS.forEach(() => cursor.slide(SLIDE_TO_THE_NEXT_STEP + 1));
    cursor.slide(-SLIDE_TO_THE_NEXT_STEP - 1);

    expect(cursor.step.get()).toBe(BEFORE_THE_LAST);
  });
});
