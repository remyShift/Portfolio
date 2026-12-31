/** A pill drawn with a thin line, and large enough for a thumb. */
export const PILL_SHAPE =
  'inline-flex min-h-12 items-center gap-2.5 rounded-full border-[1.5px] border-ink bg-ground px-5 leading-none font-bold whitespace-nowrap focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-scan motion-safe:transition-colors max-[25rem]:px-3.5 max-[25rem]:text-[0.9375rem]';

/** What the visitor presses: the same, filled under the pointer. */
export const PILL = `${PILL_SHAPE} hover:bg-ink hover:text-ground`;
