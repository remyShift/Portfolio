import { Onest, Unbounded } from 'next/font/google';

// The questions and the answers.
const unbounded = Unbounded({ weight: 'variable', subsets: ['latin'], variable: '--font-unbounded' });
// The proofs, in smaller letters.
const onest = Onest({ weight: 'variable', subsets: ['latin'], variable: '--font-onest' });

/** Every family of the pendulum, for the root of its pages. */
export const FONT_VARIABLES = [unbounded, onest].map(({ variable }) => variable).join(' ');
