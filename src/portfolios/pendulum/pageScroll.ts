// In screens scrolled, like everything here.
const STOP = 0.35;
const SWING = 0.85;
const MIDDLE = 0.5;
const FROM_STOP_TO_STOP = STOP + SWING;

/** The page stops at each question and at each answer, and the rope swings from one to the next. */
export interface Crossing {
  /** 0 for the home page. */
  from: number;
  /** How far the rope has swung to the next stop, from 0 to 1. */
  swung: number;
}

export function crossingAt(scrolled: number, lastStop: number): Crossing {
  const from = Math.max(Math.floor(scrolled / FROM_STOP_TO_STOP), 0);
  if (from >= lastStop) return { from: lastStop, swung: 0 };

  const swung = Math.max(scrolled - from * FROM_STOP_TO_STOP - STOP, 0) / SWING;
  return { from, swung };
}

export function pageLengthFor(lastStop: number): number {
  return lastStop * FROM_STOP_TO_STOP + STOP;
}

/** To the middle of the stop. To the very top for the home page, where the rope is free only there. */
export function scrollToStop(stop: number): number {
  return stop === 0 ? 0 : stop * FROM_STOP_TO_STOP + STOP * MIDDLE;
}
