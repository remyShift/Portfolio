import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';
import { PILL_SHAPE } from './styles';

interface GravityButtonProps {
  tour: Tour;
  label: string;
}

// Why not filled under the pointer: that is how it looks while the gravity is off.
const LOOK = `${PILL_SHAPE} hover:bg-ink/10 aria-pressed:bg-ink aria-pressed:text-ground cursor-pointer`;

/** Switches the gravity of the room off, and lets everything float away. */
export default function GravityButton({ tour, label }: GravityButtonProps) {
  const isAdrift = !useObservable(tour.hasGravity);
  return (
    <button type="button" aria-pressed={isAdrift} onClick={() => tour.switchGravity(isAdrift)} className={LOOK}>
      {label}
    </button>
  );
}
