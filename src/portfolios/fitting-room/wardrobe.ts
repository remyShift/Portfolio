import type { Stop } from './stops';

export interface Garment<Cut extends string = string> {
  cut: Cut;
  color: string;
  /** As in the pictures of the model: the colour only says which one it is. */
  isPrinted?: true;
}

/** What the avatar wears, from head to toe. */
export interface Outfit {
  headwear: Garment<'beanie' | 'cap'>;
  top: Garment<'puffer' | 'hoodie' | 'tee'>;
  trousers: Garment<'baggy'>;
  shoes: Garment<'sneakers'>;
}

/** That of his name is his own. The others are those of the mock-up, until his own take their place. */
const WARDROBE: Record<Stop, Outfit> = {
  name: {
    headwear: { cut: 'cap', color: '#141416', isPrinted: true },
    top: { cut: 'tee', color: '#1d1d21', isPrinted: true },
    trousers: { cut: 'baggy', color: '#26262b', isPrinted: true },
    shoes: { cut: 'sneakers', color: '#1f5fd0', isPrinted: true },
  },
  kasten: {
    headwear: { cut: 'cap', color: '#17130f' },
    top: { cut: 'puffer', color: '#ff5a1f' },
    trousers: { cut: 'baggy', color: '#e8dcc0' },
    shoes: { cut: 'sneakers', color: '#ffffff' },
  },
  'e-commerce': {
    headwear: { cut: 'beanie', color: '#e8dfc8' },
    top: { cut: 'hoodie', color: '#efe6d2' },
    trousers: { cut: 'baggy', color: '#23483b' },
    shoes: { cut: 'sneakers', color: '#e8dfc8' },
  },
  kicksfolio: {
    headwear: { cut: 'cap', color: '#7a4a32' },
    top: { cut: 'hoodie', color: '#6b3d2c' },
    trousers: { cut: 'baggy', color: '#d9c8a8' },
    shoes: { cut: 'sneakers', color: '#f5a800' },
  },
  'drumn-learn': {
    headwear: { cut: 'beanie', color: '#ff8ad4' },
    top: { cut: 'puffer', color: '#5b2be0' },
    trousers: { cut: 'baggy', color: '#20203a' },
    shoes: { cut: 'sneakers', color: '#ff8ad4' },
  },
  enigma: {
    headwear: { cut: 'cap', color: '#1f9d4d' },
    top: { cut: 'hoodie', color: '#d0263b' },
    trousers: { cut: 'baggy', color: '#1b2440' },
    shoes: { cut: 'sneakers', color: '#ffe13d' },
  },
  career: {
    headwear: { cut: 'beanie', color: '#2b55ec' },
    top: { cut: 'hoodie', color: '#9aa0a8' },
    trousers: { cut: 'baggy', color: '#2f4a86' },
    shoes: { cut: 'sneakers', color: '#ffffff' },
  },
  contact: {
    headwear: { cut: 'beanie', color: '#ff2f4d' },
    top: { cut: 'puffer', color: '#f4f4f4' },
    trousers: { cut: 'baggy', color: '#111111' },
    shoes: { cut: 'sneakers', color: '#ff2f4d' },
  },
};

export function outfitAt(stop: Stop): Outfit {
  return WARDROBE[stop];
}
