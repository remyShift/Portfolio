import { readStored, store } from '@/lib/browserStorage';
import { createObservable, type Observed } from '@/scene/observable';

/** The colours of the line, each with its waves. The first is the one that the page opens with. */
export const COLOURS = ['silver', 'glass', 'bubble'] as const;

export type Colour = (typeof COLOURS)[number];

export interface ColourChoice {
  colour: Observed<Colour>;
  pick: (colour: Colour) => void;
  /** Takes back the colour of the last visit. The server does not know it, so the page asks for it once it is there. */
  restore: () => void;
}

export const STORAGE_KEY = 'hello-colour';

export function createColourChoice(): ColourChoice {
  const colour = createObservable<Colour>(COLOURS[0]);
  return {
    colour,
    pick: (picked) => {
      colour.set(picked);
      store('localStorage', STORAGE_KEY, picked);
    },
    restore: () => {
      const stored = readStored('localStorage', STORAGE_KEY);
      colour.set(COLOURS.find((known) => known === stored) ?? COLOURS[0]);
    },
  };
}
