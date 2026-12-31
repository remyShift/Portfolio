import { useRef } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useClimbOnPage } from './useClimbOnPage';
import { createVisit, type Visit } from './visit';

const SCREEN = 800;
const STEP = 400;
const STEPS = ['first', 'second', 'third'];

function List({ visit }: { visit: Visit }) {
  const listRef = useRef<HTMLOListElement>(null);
  const read = useClimbOnPage(visit, listRef);
  return (
    <section>
      <ol ref={listRef}>
        {STEPS.map((step, index) => (
          <li key={step} aria-current={index === read ? 'step' : undefined}>
            {step}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** The section starts a screen down the page, since jsdom lays nothing out. */
function layOut() {
  vi.stubGlobal('innerHeight', SCREEN);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(STEP);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(
    () => new DOMRect(0, SCREEN - window.scrollY, 0, STEP * STEPS.length),
  );
}

function scrollTo(scrolled: number) {
  vi.stubGlobal('scrollY', scrolled);
  act(() => {
    window.dispatchEvent(new Event('scroll'));
  });
}

const stepInView = () => screen.getAllByRole('listitem').find((step) => step.ariaCurrent === 'step')?.textContent;

describe('the climb that follows the page', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('goes from the first step as the section comes, to the last once its end shows', () => {
    layOut();
    const visit = createVisit('fr');
    const climbTo = vi.spyOn(visit, 'climbTo');
    render(<List visit={visit} />);
    expect(stepInView()).toBe('first');

    scrollTo(SCREEN + STEP / 4);
    expect(stepInView()).toBe('second');
    expect(climbTo).toHaveBeenLastCalledWith(1);

    scrollTo(STEP * STEPS.length);
    expect(stepInView()).toBe('third');
    expect(climbTo).toHaveBeenLastCalledWith(2);
  });

  it('goes by the list itself when it scrolls sideways, as on a phone', () => {
    layOut();
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(900);
    const visit = createVisit('fr');
    render(<List visit={visit} />);

    const list = screen.getByRole('list');
    list.scrollLeft = 300;
    fireEvent.scroll(list);
    expect(stepInView()).toBe('second');

    scrollTo(STEP * STEPS.length);
    expect(stepInView()).toBe('second');
  });

  it('stays on the first and the last step when the list is pulled past its ends, as an iPhone lets it', () => {
    layOut();
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(300);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(900);
    render(<List visit={createVisit('fr')} />);
    const list = screen.getByRole('list');

    list.scrollLeft = 800;
    fireEvent.scroll(list);
    expect(stepInView()).toBe('third');

    list.scrollLeft = -200;
    fireEvent.scroll(list);
    expect(stepInView()).toBe('first');
  });
});
