import { useObservable } from '@/scene/useObservable';
import type { ReelWords } from '../reelWords';
import type { Tour } from '../tour';
import { BUTTON } from './styles';

/** Lets the film run by itself, stops it, and brings it back to today once it has all been seen. */
export default function RewindButton({ tour, reel }: { tour: Tour; reel: ReelWords }) {
  const isRewinding = useObservable(tour.isRewinding);
  const isAtTheEnd = useObservable(tour.stop) === reel.frames.at(-1)?.id;
  const { pause, today, rewind } = reel.controls;
  const label = isAtTheEnd ? today : rewind;
  return (
    <button type="button" className={BUTTON} onClick={tour.toggleRewind}>
      {isRewinding ? pause : label}
    </button>
  );
}
