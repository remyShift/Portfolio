import type { Observed } from '@/scene/observable';
import { useObservable } from '@/scene/useObservable';
import { BIG } from './styles';

/** Who answers. */
export function Call({ title, call }: { title: string; call: string }) {
  return (
    <div className="grid justify-items-center gap-6 text-center">
      <h1 className="text-lg font-bold text-balance md:text-xl">{title}</h1>
      <p
        className={`${BIG} max-w-[9ch] text-[clamp(2.6rem,min(12.5vw,20svh),9.4rem)] md:text-[clamp(3rem,min(8.6vw,20svh),9.4rem)]`}
      >
        {call}
      </p>
    </div>
  );
}

/** What brings a client here, one need at a time. */
export function Needs({ needs, turns }: { needs: string[]; turns: Observed<number> }) {
  const current = useObservable(turns) % needs.length;
  return (
    <ul
      className={`${BIG} grid text-center text-[clamp(2rem,min(11vw,18svh),7.25rem)] md:text-[clamp(2rem,min(6.6vw,18svh),7.25rem)]`}
    >
      {needs.map((need, index) => (
        <li
          key={need}
          data-is-shown={index === current}
          className="col-start-1 row-start-1 content-center data-[is-shown=false]:opacity-0 noscript:row-start-auto noscript:opacity-100!"
        >
          {need}
        </li>
      ))}
    </ul>
  );
}
