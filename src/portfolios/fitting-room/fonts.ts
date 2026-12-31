import { Archivo, Michroma } from 'next/font/google';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo' });
// The titles.
const michroma = Michroma({ weight: '400', subsets: ['latin'], variable: '--font-michroma' });

/** Every family of the fitting room, for the root of its pages. */
export const FONT_VARIABLES = [archivo, michroma].map(({ variable }) => variable).join(' ');
