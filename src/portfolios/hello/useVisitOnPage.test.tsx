import { useRef } from 'react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useVisitOnPage } from './useVisitOnPage';
import { createVisit, type Visit } from './visit';

const SCREEN = 800;

function Page({ visit }: { visit: Visit }) {
  const pageRef = useRef<HTMLElement>(null);
  useVisitOnPage(visit, pageRef);
  return (
    <main ref={pageRef}>
      <section />
      <section />
      <section />
    </main>
  );
}

/** Sections as high as the screen, since jsdom lays nothing out. */
function layOut() {
  vi.stubGlobal('innerHeight', SCREEN);
  vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (this: HTMLElement) {
    return [...(this.parentElement?.children ?? [])].indexOf(this) * SCREEN;
  });
}

function scrollTo(scrolled: number) {
  vi.stubGlobal('scrollY', scrolled);
  window.dispatchEvent(new Event('scroll'));
}

describe('the visit that follows the page', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('goes where the page is scrolled, from its opening', () => {
    layOut();
    const visit = createVisit('fr');
    const goTo = vi.spyOn(visit, 'goTo');
    vi.stubGlobal('scrollY', SCREEN);

    render(<Page visit={visit} />);
    expect(goTo).toHaveBeenLastCalledWith(1);

    scrollTo(1.5 * SCREEN);
    expect(goTo).toHaveBeenLastCalledWith(1.5);
  });

  it('takes away the words of the section that leaves, and gives them back', () => {
    layOut();
    const { container } = render(<Page visit={createVisit('fr')} />);
    const [first, second] = container.querySelectorAll('section');

    scrollTo(0.5 * SCREEN);
    expect(first).toHaveStyle({ '--presence': '0' });
    expect(first).toHaveAttribute('data-away');
    expect(second).toHaveStyle({ '--presence': '1' });
    expect(second).not.toHaveAttribute('data-away');

    scrollTo(0);
    expect(first).toHaveStyle({ '--presence': '1' });
    expect(first).not.toHaveAttribute('data-away');
  });
});
