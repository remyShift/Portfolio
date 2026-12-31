import type { Observed } from '@/scene/observable';
import { useObservable } from '@/scene/useObservable';
import { BIG } from './styles';

// On both sides of the rope, which cuts it like the rest. Under the tile, which hangs above it.
const AT_THE_BOTTOM =
  'absolute inset-x-0 bottom-[calc(100lvh-100svh+max(1.25rem,env(safe-area-inset-bottom)))] flex items-center justify-center gap-2 font-bold noscript:hidden';

/** The page moves as the visitor scrolls it, which nothing else says. A screen reader reads on without it. */
export function ScrollInvitation({ text }: { text: string }) {
  return (
    <p aria-hidden="true" className={AT_THE_BOTTOM}>
      {text}
      <svg viewBox="0 0 12 14" className="h-3.5 w-3">
        <path d="M6 1v11M1.5 7.5 6 12l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" />
      </svg>
    </p>
  );
}

/** Who answers. */
export function Call({ title, call }: { title: string; call: string }) {
  return (
    <div className="grid justify-items-center gap-6 text-center motion-reduce:mr-auto motion-reduce:w-[calc(50%-1.5rem)]">
      <h1 className="text-lg font-bold text-balance md:text-xl">{title}</h1>
      <p
        className={`${BIG} max-w-[9ch] text-[clamp(2.6rem,min(12.5vw,20svh),9.4rem)] motion-reduce:text-[clamp(1.4rem,min(5.6vw,14svh),6rem)]! md:text-[clamp(3rem,min(8.6vw,20svh),9.4rem)]`}
      >
        {call}
      </p>
    </div>
  );
}

/** What brings a client here, one need at a time. All of them at once, on their half, when the rope hangs still. */
export function Needs({ needs, turns }: { needs: string[]; turns: Observed<number> }) {
  const current = useObservable(turns) % needs.length;
  return (
    <ul
      className={`${BIG} grid text-center text-[clamp(2rem,min(11vw,18svh),7.25rem)] motion-reduce:ml-auto motion-reduce:w-[calc(50%-1.5rem)] motion-reduce:gap-[4svh] motion-reduce:text-[clamp(1.1rem,min(3.8vw,8svh),4rem)]! md:text-[clamp(2rem,min(6.6vw,18svh),7.25rem)]`}
    >
      {needs.map((need, index) => (
        <li
          key={need}
          data-is-shown={index === current}
          className="col-start-1 row-start-1 content-center data-[is-shown=false]:opacity-0 motion-reduce:row-start-auto motion-reduce:opacity-100! noscript:row-start-auto noscript:opacity-100!"
        >
          {need}
        </li>
      ))}
    </ul>
  );
}
