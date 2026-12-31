import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';

const LINES = 6;
const SIZE = 600;
const MIDDLE = 300;
// How far the lines bend towards the middle, as in a room seen through a wide lens.
const BEND = { across: 0.12, down: 0.09 };

/** The pale room behind the avatar, and its first name in very large letters. Fades once the visit leaves the start. */
export default function RoomBackdrop({ tour }: { tour: Tour }) {
  const isAtTheStart = useObservable(tour.stop) === 'name';
  return (
    <div aria-hidden="true" className="stage:absolute stage:inset-0 stage:block hidden">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none" className="size-full">
        <path d={linesOfTheRoom()} fill="none" className="stroke-ink/12" vectorEffect="non-scaling-stroke" />
      </svg>
      <p
        className={`font-display upright:h-[62svh] upright:flex-col upright:text-[41vw] lying:h-[88svh] lying:text-[min(24vw,40svh)] absolute inset-0 flex items-center justify-center leading-[0.95] tracking-[-0.06em] uppercase motion-safe:transition-opacity motion-safe:duration-700 ${isAtTheStart ? '' : 'opacity-6'}`}
      >
        <span>Ré</span>
        <span>my</span>
      </p>
    </div>
  );
}

function linesOfTheRoom(): string {
  return Array.from({ length: LINES + 1 }, (_, line) => {
    const at = (line / LINES) * SIZE;
    const down = at - (at - MIDDLE) * BEND.down;
    const across = at - (at - MIDDLE) * BEND.across;
    return `M${at} 0Q${down} ${MIDDLE} ${at} ${SIZE}M0 ${at}Q${MIDDLE} ${across} ${SIZE} ${at}`;
  }).join('');
}
