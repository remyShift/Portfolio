import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type RefCallback,
  useCallback,
} from 'react';
import type { Stop } from '../descent';
import type { Tour } from '../tour';
import type { SpotId, Spots } from './spots';

/** What links what can be pressed to the scene that prints it. */
export interface OnTheGiant {
  tour: Tour;
  spots: Spots;
}

interface Place extends OnTheGiant {
  spot: SpotId;
  /** Where the page goes for it to be seen. */
  stop: Stop;
  /** What comes towards the visitor when they point at it. */
  lifts?: string;
}

/** Over the scene, it is only a place to press: the scene shows what it says. */
const OVER_THE_SCENE = [
  'stage:pointer-events-auto stage:absolute stage:top-0 stage:left-0 stage:min-h-0 stage:rounded-lg stage:bg-transparent stage:p-0 stage:text-transparent stage:overflow-hidden stage:select-none',
  'stage:not-data-shown:pointer-events-none stage:not-data-shown:opacity-0',
  'stage:focus-visible:outline-4 stage:focus-visible:outline-offset-4 stage:focus-visible:outline-cream',
].join(' ');

export function SpotLink({ className = '', ...link }: Place & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { attributes, rest } = useSpot(link);
  return <a {...rest} {...attributes} className={`${className} ${OVER_THE_SCENE}`} />;
}

/** Only over the scene: the page to read already says what it opens. */
export function SpotButton(button: Place & ButtonHTMLAttributes<HTMLButtonElement>) {
  const { attributes, rest } = useSpot(button);
  return (
    <button type="button" {...rest} {...attributes} className={`stage:block hidden cursor-pointer ${OVER_THE_SCENE}`} />
  );
}

function useSpot<Rest extends Place>({ tour, spots, spot, stop, lifts, ...rest }: Rest) {
  const ref: RefCallback<HTMLElement> = useCallback(
    (element) => (element ? spots.follow(spot, element) : undefined),
    [spots, spot],
  );
  const lift = () => tour.lift(lifts ?? null);
  const letGo = () => tour.lift(null);
  const attributes = {
    ref,
    onPointerEnter: lift,
    onPointerLeave: letGo,
    onFocus: ({ currentTarget }: FocusEvent<HTMLElement>) => {
      // Why: a press gives the focus too, and the page would move under the finger.
      if (!currentTarget.matches(':focus-visible')) return;
      tour.goTo(stop);
      lift();
    },
    onBlur: letGo,
  };
  return { attributes, rest };
}
