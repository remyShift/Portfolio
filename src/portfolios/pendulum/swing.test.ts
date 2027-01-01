import { describe, expect, it } from 'vitest';
import { createSwing, type Swing } from './swing';
import { WIDEST } from './freeSwing';
import { scrollToStop } from './pageScroll';
const LAST_STOP = 12;
const IMAGE = 1 / 60;
// In pixels, on a screen that is wide.
const HALF_A_TILE = 52;
// Flat against the top of the screen.
const EDGE = Math.PI / 2;

/** Every angle the rope goes through while these seconds go by. */
function anglesDuring(seconds: number, swing: Swing): number[] {
  return Array.from({ length: Math.round(seconds / IMAGE) }, () => {
    swing.advance(IMAGE);
    return swing.angle();
  });
}

/** How long each passage further than this angle lasts, in seconds, on either side. */
function lengthsAbove(angle: number, angles: number[]): number[] {
  const sides = angles.map((at) => (Math.abs(at) > angle ? '#' : ' ')).join('');
  // The last one is cut by the end.
  const passages = sides.trim().split(/ +/).slice(0, -1);
  return passages.map((passage) => passage.length * IMAGE);
}

describe('the rope on the home page', () => {
  it('swings by itself to both sides', () => {
    const angles = anglesDuring(5, createSwing(LAST_STOP));

    expect(Math.min(...angles)).toBeLessThan(-0.5);
    expect(Math.max(...angles)).toBeGreaterThan(0.5);
  });

  it.each([
    // The widest phrase needs this angle, measured on the page, for nothing of it to be under the rope or the tile.
    { screen: 'a wide screen', size: { width: 1440, height: 810 }, uncovering: 1.03 },
    { screen: 'a tablet on its side', size: { width: 1024, height: 768 }, uncovering: 0.92 },
    { screen: 'a phone', size: { width: 390, height: 664 }, uncovering: 0.59 },
  ])('leaves each phrase uncovered long enough to be read, on $screen', ({ size, uncovering }) => {
    const swing = createSwing(LAST_STOP);
    swing.suit(size);

    const passes = lengthsAbove(uncovering, anglesDuring(20, swing));

    expect(passes.length).toBeGreaterThan(5);
    expect(Math.min(...passes)).toBeGreaterThan(0.55);
  });

  it.each([
    { width: 1024, height: 768 },
    { width: 1100, height: 850 },
    { width: 1440, height: 810 },
  ])('keeps its whole tile in a screen of $width by $height', (size) => {
    const swing = createSwing(LAST_STOP);
    swing.suit(size);

    const rope = Math.min(0.68 * size.height, 0.88 * size.width);
    const furthest = Math.max(...anglesDuring(20, swing).map((angle) => Math.abs(Math.sin(angle)) * rope));
    expect(furthest + HALF_A_TILE).toBeLessThan(size.width / 2 + 2);
  });

  it('swings in a window that had no size when the page opened', () => {
    const swing = createSwing(LAST_STOP);
    swing.suit({ width: 0, height: 0 });
    swing.advance(IMAGE);
    swing.suit({ width: 1440, height: 810 });

    expect(Math.max(...anglesDuring(5, swing))).toBeGreaterThan(1.1);
  });

  it('lets a hand take it, and stays where the hand puts it', () => {
    const swing = createSwing(LAST_STOP);

    swing.grab();
    swing.dragTo(-0.4);

    expect(anglesDuring(1, swing).every((angle) => angle === -0.4)).toBe(true);
  });

  it('goes further when it is thrown than when it is only let go', () => {
    const thrown = createSwing(LAST_STOP);
    thrown.grab();
    for (const angle of [-0.3, -0.15, 0, 0.15]) {
      thrown.advance(IMAGE);
      thrown.dragTo(angle);
    }
    thrown.letGo();

    expect(Math.max(...anglesDuring(1, thrown))).toBeGreaterThan(0.85);
  });

  it('never goes over the top, however hard it is thrown', () => {
    const thrown = createSwing(LAST_STOP);
    thrown.grab();
    thrown.dragTo(-3);
    const pulled = thrown.angle();
    thrown.advance(IMAGE);
    thrown.dragTo(1);
    thrown.advance(IMAGE);
    thrown.letGo();

    expect(pulled).toBe(-WIDEST);
    expect(Math.max(...anglesDuring(10, thrown).map(Math.abs))).toBeLessThan(WIDEST + 0.05);
  });

  it.each([
    { hand: 'throws it', from: 0.9, to: 1.2 },
    { hand: 'stops it in the middle', from: 0, to: 0 },
  ])('goes back to its own swing after a hand $hand', ({ from, to }) => {
    const swing = createSwing(LAST_STOP);
    swing.grab();
    swing.dragTo(from);
    swing.advance(IMAGE);
    swing.dragTo(to);
    swing.advance(IMAGE);
    swing.letGo();
    anglesDuring(20, swing);

    const widest = Math.max(...anglesDuring(5, swing));
    expect(widest).toBeGreaterThan(0.65);
    expect(widest).toBeLessThan(0.8);
  });

  it('takes up its swing where it was after a long time in a hidden tab', () => {
    const swing = createSwing(LAST_STOP);
    swing.advance(60);

    expect(Math.max(...anglesDuring(5, swing).map(Math.abs))).toBeLessThan(0.8);
  });

  it('changes its question each time it comes back from the right, where the question is hardly seen', () => {
    const swing = createSwing(LAST_STOP);
    const changes: number[] = [];
    swing.turns.subscribe(() => changes.push(swing.angle()));
    anglesDuring(12, swing);

    expect(changes.length).toBeGreaterThanOrEqual(3);
    expect(Math.max(...changes)).toBeLessThan(-0.6);
    expect(swing.turns.get()).toBe(changes.length);
  });

  it('goes on when two images come at the same moment while a hand holds it', () => {
    const swing = createSwing(LAST_STOP);
    swing.grab();
    swing.advance(IMAGE);
    swing.advance(0);
    swing.letGo();

    expect(Math.max(...anglesDuring(5, swing))).toBeGreaterThan(0.5);
  });

  it('has the needs of a client on its right until the page takes it to the first question', () => {
    const swing = createSwing(LAST_STOP);
    const alone = swing.sides();
    swing.followScroll(0.2);
    anglesDuring(1, swing);

    expect(alone).toEqual({ left: 0, right: 'needs' });
    expect(swing.sides()).toEqual({ left: 0, right: 1 });
  });
});

/** The rope once the page has rested there. */
function restingAt(stop: number): Swing {
  const swing = createSwing(LAST_STOP);
  swing.followScroll(scrollToStop(stop));
  anglesDuring(3, swing);
  return swing;
}

describe('the rope under a page that scrolls', () => {
  it.each([
    { stop: 1, side: 'left, for the question to take the whole screen', edge: EDGE },
    { stop: 2, side: 'right, for the answer to take the whole screen', edge: -EDGE },
  ])('ends flat at the top, on the $side', ({ stop, edge }) => {
    expect(restingAt(stop).angle()).toBeCloseTo(edge);
  });

  it('never jumps, wherever the page is taken from', () => {
    const swing = createSwing(LAST_STOP);
    const angles = anglesDuring(0.5, swing);
    for (const scrolled of [0.1, scrollToStop(1), scrollToStop(2), 0]) {
      swing.followScroll(scrolled);
      angles.push(...anglesDuring(1, swing));
    }

    const steps = angles.map((angle, image) => Math.abs(angle - (angles[image - 1] ?? angle)));
    expect(Math.max(...steps)).toBeLessThan(0.4);
  });

  it.each([
    { stop: 1, sides: { left: 2, right: 1 } },
    { stop: 2, sides: { left: 2, right: 3 } },
    { stop: LAST_STOP, sides: { left: LAST_STOP, right: LAST_STOP - 1 } },
  ])('keeps the question on its right and the answer on its left at stop $stop', ({ stop, sides }) => {
    expect(restingAt(stop).sides()).toEqual(sides);
  });

  it('swings by itself again back on the home page, once it has brought it back', () => {
    const swing = restingAt(5);
    swing.followScroll(0);
    anglesDuring(20, swing);
    const angles = anglesDuring(5, swing);

    expect(swing.sides()).toEqual({ left: 0, right: 'needs' });
    expect(Math.min(...angles)).toBeLessThan(-0.5);
    expect(Math.max(...angles)).toBeGreaterThan(0.5);
    expect(Math.max(...angles)).toBeLessThan(0.85);
  });

  it('swings on after a tap while it falls back from the edge, wider than a hand can take it', () => {
    const swing = restingAt(1);
    swing.followScroll(0);
    while (swing.angle() > -EDGE + 0.05) swing.advance(IMAGE);
    anglesDuring(0.4, swing);
    const tapped = swing.angle();
    swing.grab();
    swing.advance(IMAGE);
    swing.letGo();

    expect(tapped).toBeLessThan(-WIDEST);
    expect(Math.max(...anglesDuring(5, swing))).toBeGreaterThan(0.5);
  });

  it('stays under a hand that takes it while it falls back from the edge', () => {
    const swing = restingAt(1);
    swing.followScroll(0);
    while (swing.angle() > -EDGE + 0.05) swing.advance(IMAGE);
    anglesDuring(0.4, swing);
    const taken = swing.angle();
    swing.grab();
    swing.dragTo(taken + 0.01);

    expect(taken).toBeLessThan(-WIDEST);
    expect(swing.angle()).toBeCloseTo(taken + 0.01);
  });

  it('is already at its question when the page opens further down', () => {
    const swing = createSwing(LAST_STOP);
    swing.startAt(scrollToStop(3));

    expect(swing.angle()).toBeCloseTo(EDGE);
    expect(swing.sides()).toEqual({ left: 4, right: 3 });
  });

  it('rests once it is where the page took it, and nothing has to be drawn until the page moves', () => {
    const swing = restingAt(2);
    const atTheStop = swing.isAtRest();
    swing.followScroll(scrollToStop(3));

    expect(atTheStop).toBe(true);
    expect(swing.isAtRest()).toBe(false);
    expect(createSwing(LAST_STOP).isAtRest()).toBe(false);
  });

  it('asks the page to go to the stop that the visitor wants', () => {
    const swing = createSwing(LAST_STOP);
    const asked: number[] = [];
    swing.onScrollRequest((scroll) => asked.push(scroll));
    swing.goTo(4);

    expect(asked).toEqual([scrollToStop(4)]);
  });
});

describe('going far along the page without scrolling it', () => {
  /** On a page that scrolls where it is asked to, at once. */
  function onAPageAt(stop: number): Swing {
    const swing = createSwing(LAST_STOP);
    swing.onScrollRequest(swing.followScroll);
    swing.goTo(stop);
    anglesDuring(4, swing);
    return swing;
  }

  it('swings by itself again when the visitor goes back to the home page', () => {
    const swing = onAPageAt(4);
    swing.goTo(0);
    anglesDuring(4, swing);

    expect(swing.sides()).toEqual({ left: 0, right: 'needs' });
  });

  it.each([
    { from: 2, to: 10, seen: ['2 9', '10 9'] },
    { from: 10, to: 2, seen: ['10 1', '2 1'] },
    { from: 3, to: 10, seen: ['10 3'] },
    { from: 9, to: 1, seen: ['2 9', '2 1'] },
    { from: 4, to: 6, seen: ['4 5', '6 5'] },
  ])('goes from stop $from to $to past none of the others', ({ from, to, seen }) => {
    const swing = onAPageAt(from);
    const startedAt = swing.angle();
    swing.goTo(to);
    const sides = new Set<string>();
    const angles = Array.from({ length: 180 }, () => {
      swing.advance(IMAGE);
      sides.add(Object.values(swing.sides()).join(' '));
      return swing.angle();
    });

    expect([...sides].filter((pair) => pair !== `${to} ${to + 1}`)).toEqual(seen);
    expect(Math.abs((angles[0] ?? 0) - startedAt)).toBeLessThan(0.4);
    expect(swing.isAtRest()).toBe(true);
  });

  it.each([
    { from: 3.6, to: 10, seen: ['4 3', '4 9', '10 9'] },
    { from: 4.4, to: 10, seen: ['4 5', '4 9', '10 9'] },
    { from: 7.7, to: 2, seen: ['8 7', '8 1', '2 1'] },
    { from: 9.3, to: 1, seen: ['10 9', '2 9', '2 1'] },
  ])('leaves for stop $to from $from, between two stops, without changing what is in view', ({ from, to, seen }) => {
    const swing = onAPageAt(0);
    const [before, after] = [Math.floor(from), Math.ceil(from)].map(scrollToStop) as [number, number];
    // The rope swings after the stop, not all along the way to the next one.
    const swung = (from % 1) * 0.85 + 0.175;
    expect(after - before).toBeGreaterThan(swung);
    swing.followScroll(before + swung);
    anglesDuring(6, swing);
    const startedAt = swing.angle();
    const sides = new Set([Object.values(swing.sides()).join(' ')]);
    swing.goTo(to);
    swing.advance(IMAGE);
    expect(Math.abs(swing.angle() - startedAt)).toBeLessThan(0.4);
    expect([...sides]).toEqual([Object.values(swing.sides()).join(' ')]);
    for (let image = 0; image < 180; image += 1) {
      sides.add(Object.values(swing.sides()).join(' '));
      swing.advance(IMAGE);
    }

    expect([...sides].filter((pair) => pair !== `${to} ${to + 1}`)).toEqual(seen);
  });

  it('goes to the next stop, or back to the one before, and no further than the last', () => {
    const swing = onAPageAt(LAST_STOP - 1);
    const asked: number[] = [];
    swing.onScrollRequest((scroll) => asked.push(scroll));
    swing.goForward();
    swing.goForward();
    swing.goBack();

    expect(asked).toEqual([LAST_STOP, LAST_STOP, LAST_STOP - 1].map(scrollToStop));
  });
});

describe('the rope for who prefers less motion', () => {
  it('hangs straight and still on the home page, so that both sides are read at once', () => {
    const swing = createSwing(LAST_STOP);
    swing.preferLessMotion(true);

    expect(anglesDuring(2, swing).every((angle) => angle === 0)).toBe(true);
  });

  it('rests on the home page until a hand takes it, then once the hand leaves it', () => {
    const swing = createSwing(LAST_STOP);
    let stirred = 0;
    swing.preferLessMotion(true);
    swing.onStir(() => (stirred += 1));
    const atFirst = swing.isAtRest();
    swing.grab();

    expect([atFirst, swing.isAtRest(), stirred]).toEqual([true, false, 1]);

    swing.dragTo(0.3);
    swing.letGo();
    expect(swing.isAtRest()).toBe(true);
    expect(swing.angle()).toBe(0.3);
  });

  it('swings again when the visitor accepts motion again', () => {
    const swing = createSwing(LAST_STOP);
    let stirred = 0;
    swing.preferLessMotion(true);
    swing.onStir(() => (stirred += 1));
    swing.preferLessMotion(false);

    expect(stirred).toBe(1);
    expect(Math.max(...anglesDuring(20, swing))).toBeGreaterThan(0.5);
  });

  it('goes from a stop to the next at once, without crossing the screen', () => {
    const swing = createSwing(LAST_STOP);
    swing.preferLessMotion(true);
    const seen = [0.1, 0.5, scrollToStop(1), scrollToStop(1) + 0.8, scrollToStop(2)].map((scrolled) => {
      swing.followScroll(scrolled);
      swing.advance(IMAGE);
      return Math.sign(swing.angle()) * Math.round(Math.abs(swing.angle()) / EDGE);
    });

    expect(seen).toEqual([-1, -1, 1, -1, -1]);
    expect(Math.abs(swing.angle())).toBeCloseTo(EDGE);
  });

  it('hangs where it hung at first once back on the home page', () => {
    const swing = createSwing(LAST_STOP);
    swing.preferLessMotion(true);
    const atFirst = swing.angle();
    for (const scrolled of [scrollToStop(1), 0]) {
      swing.followScroll(scrolled);
      swing.advance(IMAGE);
    }

    expect(swing.angle()).toBe(atFirst);
  });
});
