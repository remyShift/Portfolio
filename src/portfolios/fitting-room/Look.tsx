import type { ReactNode, RefCallback } from 'react';
import { useCallback } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { WordsOnScreen } from './controls/wordsOnScreen';
import type { Stop } from './stops';
import type { Tour } from './tour';
import { outfitAt } from './wardrobe';

export interface LookProps {
  stop: Stop;
  heading: ReactNode;
  tour: Tour;
  wordsOnScreen: WordsOnScreen;
  label: string;
  outfit: string;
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
  'stage:upright:inset-x-0 stage:upright:bottom-20 stage:upright:max-h-[50svh]',
  'stage:lying:max-h-[calc(100svh-9rem)]',
].join(' ');
/** On a wide screen, where every stop but some has its words. */
const BESIDE_THE_AVATAR =
  'stage:lying:top-1/2 stage:lying:left-4 stage:lying:w-[min(25rem,34vw)] stage:lying:-translate-y-1/2';

// Why: on a phone, the avatar shows what it wears, and needs the room.
const ON_THE_AVATAR_ONLY = 'stage:upright:sr-only';

/** What is told at a stop of the visit, and what the avatar wears there. Over the scene, only the one in view shows. */
export default function Look({
  stop,
  heading,
  tour,
  wordsOnScreen,
  label,
  outfit,
  place = BESIDE_THE_AVATAR,
  children,
}: LookProps) {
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
      <div className="grid content-start gap-4">
        {heading}
        <Outfit stop={stop} label={label} outfit={outfit} />
      </div>
      {children && <div className="stage:gap-2.5 grid content-start gap-4">{children}</div>}
    </section>
  );
}

function Outfit({ stop, label, outfit }: Pick<LookProps, 'stop' | 'label' | 'outfit'>) {
  return (
    <div
      className={`stage:text-sm stage:short:sr-only grid gap-2.5 text-base ${stop === 'name' ? '' : ON_THE_AVATAR_ONLY}`}
    >
      <p>
        <b>{label}</b> {outfit}
      </p>
      <div aria-hidden="true" className="stage:upright:hidden flex">
        {Object.entries(outfitAt(stop)).map(([garment, { color }]) => (
          <span
            key={garment}
            className="border-ink -mr-2 size-9 rounded-full border-[1.5px]"
            style={{ background: color }}
          />
        ))}
      </div>
    </div>
  );
}
