import { Bowlby_One, Schibsted_Grotesk } from 'next/font/google';

// The titles, the date, and the letters on the film.
export const bowlbyOne = Bowlby_One({ weight: '400', subsets: ['latin'], variable: '--font-bowlby-one' });
export const schibstedGrotesk = Schibsted_Grotesk({
  weight: ['500', '700'],
  subsets: ['latin'],
  variable: '--font-schibsted-grotesk',
});

/** Every family of the reel, for the root of its pages. */
export const FONT_VARIABLES = [bowlbyOne, schibstedGrotesk].map(({ variable }) => variable).join(' ');
