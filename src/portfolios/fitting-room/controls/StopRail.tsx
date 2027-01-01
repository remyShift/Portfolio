import { useEffect, useRef } from 'react';
import { useObservable } from '@/scene/useObservable';
import type { RoomWords } from '../roomWords';
import type { Stop } from '../stops';
import type { Tour } from '../tour';

interface StopRailProps {
  tour: Pick<Tour, 'stop' | 'goTo'>;
  room: RoomWords;
}

// A finger needs more than the line that it presses.
const BUTTON =
  'group pointer-events-auto flex h-[min(2rem,4.6svh)] stage:short:h-[min(2rem,7svh)] w-11 cursor-pointer items-center justify-end pr-3 outline-none';
const NAME =
  'absolute right-10 bg-ground px-1.5 py-1 text-xs leading-none font-bold tracking-wide uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 in-[ul:has(:focus-visible)]:group-not-focus-visible:opacity-0 group-focus-visible:opacity-100 motion-safe:transition-opacity pointer-events-none';
const LINE =
  'h-0.5 w-2.5 rounded-full ring-1 ring-ground bg-ink/60 group-hover:w-5 group-hover:bg-ink group-focus-visible:w-5 group-focus-visible:bg-ink group-aria-[current]:w-5 group-aria-[current]:bg-scan motion-safe:transition-[width,background-color]';

/** Every stop of the visit, as the marks of a tape measure on the side of the scene. The red one is in view. */
export default function StopRail({ tour, room }: StopRailProps) {
  const inView = useObservable(tour.stop);
  const marksRef = useFocusOnTheOneInView(inView);
  return (
    <nav
      aria-label={room.rail.label}
      className="stage:absolute stage:right-0 stage:z-20 stage:block stage:upright:top-24 stage:lying:top-1/2 stage:lying:-translate-y-1/2 hidden"
    >
      <ul ref={marksRef}>
        {stopsIn(room).map(({ stop, name }) => (
          <li key={stop} className="relative flex items-center justify-end">
            <button
              type="button"
              aria-current={stop === inView ? 'step' : undefined}
              onClick={() => tour.goTo(stop)}
              className={BUTTON}
            >
              <span className={NAME}>{name}</span>
              <span aria-hidden="true" className={LINE} />
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Why: the name of the mark that has the focus shows, and would be the wrong one after an arrow of the keyboard. */
function useFocusOnTheOneInView(inView: Stop) {
  const marksRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const marks = marksRef.current;
    if (!marks?.contains(document.activeElement)) return;
    marks.querySelector<HTMLElement>('[aria-current]')?.focus({ preventScroll: true });
  }, [inView]);
  return marksRef;
}

function stopsIn({ rail, projects, career, contact }: RoomWords): { stop: Stop; name: string }[] {
  return [
    { stop: 'name', name: rail.start },
    ...projects.map(({ id, name }) => ({ stop: id, name })),
    { stop: 'career', name: career.title },
    { stop: 'contact', name: contact.title },
  ];
}
