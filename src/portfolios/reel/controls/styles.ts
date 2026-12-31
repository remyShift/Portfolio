const FOCUS = 'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-current';

/** Something to press, large enough for a thumb. */
const PRESSED = `inline-flex min-h-11 items-center justify-center gap-2 leading-none font-bold whitespace-nowrap ${FOCUS}`;

/** A word of the navigation, which takes the colour of the frame in view. */
export const NAVIGATION_WORD = `${PRESSED} cursor-pointer rounded-md px-1.5 text-[0.9375rem] sm:px-3 sm:text-base short:px-1.5 short:text-[0.9375rem]`;

/** The ink of the frame in view, written with its ground. */
export const BUTTON = `${PRESSED} bg-ink text-ground pointer-events-auto cursor-pointer rounded-full px-5 text-base short:px-3.5 short:text-sm`;
