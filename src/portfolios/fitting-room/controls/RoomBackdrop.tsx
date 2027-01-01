import { useObservable } from '@/scene/useObservable';
import type { Tour } from '../tour';

const LINES = 6;
const SIZE = 600;
const MIDDLE = 300;
// How far the lines bend towards the middle, as in a room seen through a wide lens.
const BEND = { across: 0.12, down: 0.09 };

/** In two halves, one over the other on a phone held upright. Each letter goes its own way without gravity. */
const NAME = [
  {
    syllable: 'Ré',
    letters: [
      { letter: 'R', astray: '-translate-y-[0.12em] -rotate-14' },
      { letter: 'é', astray: 'translate-y-[0.1em] rotate-9' },
    ],
  },
  {
    syllable: 'my',
    letters: [
      { letter: 'm', astray: 'translate-y-[0.06em] -rotate-6' },
      { letter: 'y', astray: '-translate-y-[0.12em] rotate-13' },
    ],
  },
];

/** The pale room behind the avatar, and its first name in very large letters. Fades once the visit leaves the start. */
export default function RoomBackdrop({ tour }: { tour: Tour }) {
  const isAtTheStart = useObservable(tour.stop) === 'name';
  const hasGravity = useObservable(tour.hasGravity);
  return (
    <div aria-hidden="true" className="stage:absolute stage:inset-0 stage:block hidden">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} preserveAspectRatio="none" className="size-full">
        <path d={linesOfTheRoom()} fill="none" className="stroke-ink/12" vectorEffect="non-scaling-stroke" />
      </svg>
      <p
        className={`font-display upright:top-10 upright:h-[62svh] upright:flex-col upright:text-[min(41vw,28svh)] lying:h-[88svh] lying:text-[min(24vw,40svh)] absolute inset-0 flex items-center justify-center leading-[0.95] tracking-[-0.06em] uppercase motion-safe:transition-opacity motion-safe:duration-700 ${isAtTheStart ? '' : 'opacity-6'}`}
      >
        {NAME.map(({ syllable, letters }) => (
          <span key={syllable}>
            {letters.map(({ letter, astray }) => (
              <span
                key={letter}
                className={`ease-drift inline-block motion-safe:transition-[translate,rotate] motion-safe:duration-[2.5s] ${hasGravity ? '' : astray}`}
              >
                {letter}
              </span>
            ))}
          </span>
        ))}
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
