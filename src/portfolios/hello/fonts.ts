import { Familjen_Grotesk } from 'next/font/google';

const familjenGrotesk = Familjen_Grotesk({ weight: ['500', '700'], subsets: ['latin'], variable: '--font-familjen' });

/** Every family of the greeting, for the root of its pages. */
export const FONT_VARIABLES = familjenGrotesk.variable;
