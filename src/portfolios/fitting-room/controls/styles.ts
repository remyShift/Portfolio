const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-scan';

/** What the visitor presses around the scene: small words, in a place large enough for a thumb. The one in view has a line under it. */
export const QUIET = `inline-flex min-h-11 cursor-pointer items-center gap-2 text-xs leading-none font-bold tracking-wide whitespace-nowrap uppercase underline-offset-4 aria-[current]:underline ${FOCUS}`;

/** A link in what is told, which leads out of the fitting room. */
export const LINK = `inline-flex min-h-11 items-center gap-1.5 font-bold underline decoration-[1.5px] underline-offset-4 hover:decoration-scan hover:decoration-[3px] ${FOCUS}`;

/** Why the blend: small words stay legible over the pale room as over the pictures that go by behind them. The room needs its colour there. */
export const OVER_THE_ROOM =
  'stage:pointer-events-none stage:absolute stage:inset-x-0 stage:z-20 stage:px-4 stage:text-white stage:mix-blend-difference [&_:is(a,button)]:pointer-events-auto';
