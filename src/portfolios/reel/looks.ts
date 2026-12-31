/** The colours of the page while a frame is in view, and those of its letters on the film. */
export interface Look {
  ground: string;
  ink: string;
  film: string;
  letters: string;
}

const DARK = '#16110d';
const LETTERS_OF_THE_OPENING = { film: DARK, letters: '#ffb8d9' };

const LOOKS: Partial<Record<string, Look>> = {
  opening: { ground: '#ffb8d9', ink: DARK, ...LETTERS_OF_THE_OPENING },
  kasten: { ground: '#ff5a1f', ink: DARK, ...LETTERS_OF_THE_OPENING },
  talk: { ground: '#ffd9cf', ink: DARK, film: '#d9301a', letters: '#ffe9d6' },
  'e-commerce': { ground: '#164534', ink: '#ffe3d6', ...LETTERS_OF_THE_OPENING },
  kicksfolio: { ground: '#ffc42e', ink: DARK, ...LETTERS_OF_THE_OPENING },
  spash: { ground: '#c9f0df', ink: '#0c2a22', film: '#1f6f5c', letters: '#e9ffd1' },
  'drumn-learn': { ground: '#4b1fd1', ink: '#ffd0ef', ...LETTERS_OF_THE_OPENING },
  'le-wagon': { ground: '#ffb3a8', ink: '#2a0808', film: '#d92b2b', letters: '#ffffff' },
  enigma: { ground: '#0e1c33', ink: '#ffec4a', ...LETTERS_OF_THE_OPENING },
  ada: { ground: '#ffe07a', ink: '#17184a', film: '#2b2f77', letters: '#ffd23c' },
  'second-piscine': { ground: '#e9e7e4', ink: '#111111', film: '#111111', letters: '#ffffff' },
  'first-piscine': { ground: '#1b1b1b', ink: '#ffffff', film: '#ffffff', letters: '#111111' },
  maximo: { ground: '#bdeeff', ink: '#06303f', film: '#0b6f9a', letters: '#e4fbff' },
  'to-be-continued': { ground: DARK, ink: '#ffd23c', film: '#ffd23c', letters: DARK },
};

/** Of a step added since: the film shows it all the same. */
const UNPAINTED: Look = { ground: '#d8c9ff', ink: '#1d0b4a', film: '#3b1a8f', letters: '#f3edff' };

export function lookOf(id: string): Look {
  return LOOKS[id] ?? UNPAINTED;
}
