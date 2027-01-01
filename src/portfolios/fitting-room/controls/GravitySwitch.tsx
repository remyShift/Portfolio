import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';
import ShuffledText from './ShuffledText';
import { QUIET } from './styles';

interface GravitySwitchProps {
  tour: Tour;
  label: string;
}

/** Switches the gravity of the room off, and lets everything float away. */
export default function GravitySwitch({ tour, label }: GravitySwitchProps) {
  const isAdrift = !useObservable(tour.hasGravity);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isAdrift}
      onClick={() => tour.switchGravity(isAdrift)}
      className={`${QUIET} group`}
    >
      <ShuffledText text={label} />
      <span
        aria-hidden="true"
        className="flex h-3.5 w-6.5 rounded-full border border-current p-0.5 group-aria-checked:bg-current"
      >
        <span className="group-aria-checked:bg-ink h-full w-2 rounded-full bg-current group-aria-checked:translate-x-3 motion-safe:transition-transform" />
      </span>
    </button>
  );
}
