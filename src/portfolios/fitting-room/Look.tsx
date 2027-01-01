import type { ReactNode, RefCallback } from 'react';
import { useCallback } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { WordsOnScreen } from './controls/wordsOnScreen';
import type { Stop } from './stops';
import type { Tour } from './tour';

export interface LookProps {
  stop: Stop;
  heading: ReactNode;
  tour: Tour;
  wordsOnScreen: WordsOnScreen;
  /** The classes that place the words over the scene, on a wide screen. */
  place?: string;
  children?: ReactNode;
}

const ON_THE_PAGE =
  'grid gap-6 border-ink pt-6 not-first:border-t-[1.5px] md:not-first:grid-cols-2 md:not-first:gap-12';
// Why it scrolls by itself: the career is longer than a phone.
const OVER_THE_SCENE = [
  'stage:pointer-events-auto stage:absolute stage:grid-cols-1 stage:gap-2.5 stage:overflow-y-auto stage:border-0 stage:p-4 stage:text-base stage:leading-snug stage:transition-opacity stage:duration-300',
  'stage:not-data-in-view:pointer-events-none stage:not-data-in-view:opacity-0',
  'stage:upright:inset-x-0 stage:upright:bottom-12 stage:upright:max-h-[54svh] stage:upright:text-[0.9375rem]',
  'stage:lying:max-h-[calc(100svh-9rem)]',
].join(' ');
/** On a wide screen, where every stop but some has its words. */
const BESIDE_THE_AVATAR =
  'stage:lying:top-1/2 stage:lying:left-4 stage:lying:w-[min(25rem,34vw)] stage:lying:-translate-y-1/2';

/** What is told at a stop of the visit. Over the scene, only the one in view shows. */
export default function Look({ stop, heading, tour, wordsOnScreen, place = BESIDE_THE_AVATAR, children }: LookProps) {
  const isInView = useObservable(tour.stop) === stop;
  const ref: RefCallback<HTMLElement> = useCallback(
    (element) => (element ? wordsOnScreen.follow(stop, element) : undefined),
    [wordsOnScreen, stop],
  );
  return (
    <section
      ref={ref}
      data-in-view={isInView || undefined}
      onFocus={() => tour.goTo(stop)}
      className={`${ON_THE_PAGE} ${OVER_THE_SCENE} ${place}`}
    >
      {heading}
      {children && <div className="stage:gap-2.5 grid content-start gap-4">{children}</div>}
    </section>
  );
}
