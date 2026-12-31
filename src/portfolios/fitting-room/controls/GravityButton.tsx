import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';
import { PILL } from './styles';

interface GravityButtonProps {
  tour: Tour;
  label: string;
}

/** Switches the gravity of the room off, and lets everything float away. */
export default function GravityButton({ tour, label }: GravityButtonProps) {
  const isAdrift = !useObservable(tour.hasGravity);
  return (
    <button
      type="button"
      aria-pressed={isAdrift}
      onClick={() => tour.switchGravity(isAdrift)}
      className={`${PILL} aria-pressed:bg-ink aria-pressed:text-ground cursor-pointer`}
    >
      {label}
    </button>
  );
}
