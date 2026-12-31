import { Dela_Gothic_One, Figtree } from 'next/font/google';

// The titles, as thick as the jacket.
const delaGothicOne = Dela_Gothic_One({ weight: '400', subsets: ['latin'], variable: '--font-dela-gothic-one' });
const figtree = Figtree({ weight: ['500', '700'], subsets: ['latin'], variable: '--font-figtree' });

/** Every family of the giant, for the root of its pages. */
export const FONT_VARIABLES = [delaGothicOne, figtree].map(({ variable }) => variable).join(' ');
