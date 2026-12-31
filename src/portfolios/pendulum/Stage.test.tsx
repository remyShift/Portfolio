import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { drawSwing } from './drawSwing';
import { scrollToStop } from './pageScroll';
import { pendulumWordsIn } from './pendulumWords';
import { LAST_STOP } from './questions';
import Stage from './Stage';
import { createSwing } from './swing';

const WORDS = pendulumWordsIn('en');
const [FIRST] = WORDS.exchanges;

function openStage() {
  const swing = createSwing(LAST_STOP);
  const { container } = render(<Stage title="Rémy, developer" words={WORDS} swing={swing} />);
  return { swing, container };
}

/** The outline of the side that holds these words, or an empty text when the rope hides it. */
function outlineAround(words: string): string {
  const side = screen.getByText(words).closest<HTMLElement>('[data-side]');
  return side?.style.getPropertyValue('--outline') ?? 'no side';
}

describe('the stage of the pendulum', () => {
  it('opens on the call and the needs of a client, before any image is drawn', () => {
    openStage();

    expect(outlineAround(WORDS.home.call)).toMatch(/^polygon/);
    expect(outlineAround(WORDS.home.hooks[0] ?? '')).toMatch(/^polygon/);
    expect(outlineAround(FIRST?.question ?? '')).toBe('');
  });

  it('uncovers a question, then its answer, as the page takes the rope there', () => {
    const { swing, container } = openStage();

    swing.startAt(scrollToStop(1));
    drawSwing(container, swing);
    expect(outlineAround(FIRST?.question ?? '')).toMatch(/^polygon/);
    expect(outlineAround(WORDS.home.call)).toBe('');

    swing.startAt(scrollToStop(3));
    drawSwing(container, swing);
    expect(outlineAround(FIRST?.question ?? '')).toBe('');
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
