import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { drawSwing } from './drawSwing';
import { WIDEST } from './freeSwing';
import { scrollToStop } from './pageScroll';
import { pendulumWordsIn } from './pendulumWords';
import { LAST_STOP } from './questions';
import Stage from './Stage';
import { createSwing } from './swing';

const ALMOST_THERE = 0.75;
const WORDS = pendulumWordsIn('en');
const [FIRST] = WORDS.exchanges;

function openStage() {
  const swing = createSwing(LAST_STOP);
  const { container } = render(<Stage title="Rémy, developer" words={WORDS} swing={swing} />);
  return { swing, container };
}

/** How the side that holds these words is cut: turned with the rope, its words turned back. Null when the rope hides it. */
function cutAround(words: string) {
  const side = screen.getByText(words).closest<HTMLElement>('[data-side]');
  if (side?.dataset.isCut !== 'true') return null;
  return { side: angleOf(side), words: angleOf(side.querySelector<HTMLElement>('[data-upright]')) };
}

function angleOf(element: HTMLElement | null): number {
  return Number(/^rotate\((.+)rad\)$/.exec(element?.style.transform ?? '')?.[1]);
}

const cutAt = (angle: number) => ({ side: expect.closeTo(angle) as number, words: expect.closeTo(-angle) as number });

describe('the stage of the pendulum', () => {
  it('opens on the call and the needs of a client, before any image is drawn', () => {
    const { swing } = openStage();

    expect(cutAround(WORDS.home.call)).toEqual(cutAt(swing.angle()));
    expect(cutAround(WORDS.home.hooks[0] ?? '')).toEqual(cutAt(swing.angle()));
    expect(cutAround(FIRST?.question ?? '')).toBeNull();
  });

  it('uncovers a question, then its answer, as the page takes the rope there', () => {
    const { swing, container } = openStage();

    swing.startAt(scrollToStop(1));
    drawSwing(container, swing);
    expect(cutAround(FIRST?.question ?? '')).toEqual(cutAt(swing.angle()));
    expect(cutAround(WORDS.home.call)).toBeNull();

    swing.startAt(scrollToStop(3));
    drawSwing(container, swing);
    expect(cutAround(FIRST?.question ?? '')).toBeNull();
  });

  it('hangs each side on the half of the screen that the rope leaves it', () => {
    const { swing, container } = openStage();
    const halves = Array.from({ length: LAST_STOP + 1 }, (_, stop) => {
      swing.startAt(scrollToStop(stop));
      const { left, right } = swing.sides();
      return [left, right].map((side) => container.querySelector<HTMLElement>(`[data-side="${side}"]`)?.dataset.half);
    });

    expect(new Set(halves.map(String))).toEqual(new Set(['left,right']));
  });

  it('shows the rope as it sweeps the screen, not once it is flat along the top', () => {
    const { swing, container } = openStage();
    const rope = container.querySelector('[data-rope]');

    swing.startAt(scrollToStop(1));
    drawSwing(container, swing);
    expect(rope).not.toBeVisible();

    swing.startAt((scrollToStop(1) + scrollToStop(2)) / 2);
    drawSwing(container, swing);
    expect(rope).toBeVisible();
  });

  it('keeps the tile solid as far as a hand can take it', () => {
    const { swing, container } = openStage();
    swing.grab();
    swing.dragTo(WIDEST);
    drawSwing(container, swing);

    expect(Number(container.querySelector<HTMLElement>('[data-rope]')?.style.opacity)).toBeGreaterThan(0.9);
  });

  it('hardly shows its rope over an answer that is almost uncovered', () => {
    const { swing, container } = openStage();
    swing.startAt(scrollToStop(1) + (scrollToStop(2) - scrollToStop(1)) * ALMOST_THERE);
    drawSwing(container, swing);

    expect(Math.abs(swing.angle())).toBeGreaterThan(WIDEST);
    expect(Math.abs(swing.angle())).toBeLessThan(Math.PI / 2);
    expect(Number(container.querySelector<HTMLElement>('[data-rope]')?.style.opacity)).toBeLessThan(0.3);
  });

  it('gives its tile to a hand on the home page only, so that a swipe scrolls the page anywhere else', () => {
    const { swing, container } = openStage();
    const rope = container.querySelector<HTMLElement>('[data-rope]');
    const atHome = rope?.style.getPropertyValue('--catchable');

    swing.startAt((scrollToStop(1) + scrollToStop(2)) / 2);
    drawSwing(container, swing);

    expect([atHome, rope?.style.getPropertyValue('--catchable')]).toEqual(['auto', 'none']);
  });

  it('keeps the tile at the same place of the rope in a hand, and sends it out by the side for a question', () => {
    const { swing, container } = openStage();
    const leaving = () => container.querySelector<HTMLElement>('[data-rope]')?.style.getPropertyValue('--leaving');
    swing.grab();
    swing.dragTo(-2);
    drawSwing(container, swing);
    const inTheHand = leaving();
    swing.startAt(scrollToStop(1));
    drawSwing(container, swing);

    expect([inTheHand, leaving()]).toEqual(['0', '1']);
  });

  it('has Volvic follow the tile, then leave by the bottom when the page goes', () => {
    const { swing, container } = openStage();
    const moved = (part: string) => container.querySelector<HTMLElement>(`[data-volvic="${part}"]`)?.style.transform;
    const atHome = ['whole', 'head', 'eyes', 'paw'].map(moved);
    swing.grab();
    swing.dragTo(-0.6);
    drawSwing(container, swing);
    const [whole, ...watching] = ['whole', 'head', 'eyes', 'paw'].map(moved);
    swing.startAt(scrollToStop(1));
    drawSwing(container, swing);

    expect(whole).toBe(atHome[0]);
    expect(watching.filter((part) => atHome.includes(part))).toEqual([]);
    expect(moved('whole')).not.toBe(whole);
  });

  it('shows one need at a time, the next one each time the rope comes back', () => {
    const { swing } = openStage();
    const shown = () => WORDS.home.hooks.filter((need) => screen.getByText(need).dataset.isShown === 'true');
    const first = shown();
    act(() => {
      while (swing.turns.get() < 5) swing.advance(1 / 60);
    });

    expect(first).toEqual([WORDS.home.hooks[0]]);
    expect(shown()).toEqual([WORDS.home.hooks[1]]);
  });

  it('brings an answer on screen when the Tab key reaches its link', async () => {
    const { swing } = openStage();
    const asked: number[] = [];
    swing.onScrollRequest((scroll) => asked.push(scroll));

    await userEvent.setup().tab();

    expect(document.activeElement).toHaveAttribute('href', FIRST?.link?.url);
    expect(asked).toEqual([scrollToStop(2)]);
  });
});
