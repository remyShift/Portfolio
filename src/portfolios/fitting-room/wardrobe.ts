import { type Stop, STOPS } from './stops';

/** What a garment is made of, which says how its surface catches the light. */
export type Matter = 'jersey' | 'fleece' | 'nylon' | 'denim';

interface Garment {
  color: string;
}

interface Cloth extends Garment {
  matter: Matter;
}

/** What the avatar wears, from head to toe. The pictures of the model say the rest. */
export interface Outfit {
  headwear: Garment;
  top: Cloth;
  trousers: Cloth;
  shoes: Garment;
}

/** The avatar is never undressed: it comes in this outfit. */
export const COMES_WITH_THE_AVATAR = 'name' satisfies Stop;
/** The outfits that have a file of their own, loaded near their stop. */
export type StopWithOutfit = Exclude<Stop, typeof COMES_WITH_THE_AVATAR>;
export const STOPS_WITH_OUTFIT = STOPS.filter((stop): stop is StopWithOutfit => stop !== COMES_WITH_THE_AVATAR);

const WARDROBE: Record<Stop, Outfit> = {
  name: {
    headwear: { color: '#141416' },
    top: { color: '#1d1d21', matter: 'jersey' },
    trousers: { color: '#26262b', matter: 'denim' },
    shoes: { color: '#e0522c' },
  },
  kasten: {
    headwear: { color: '#17171a' },
    top: { color: '#e8e2d0', matter: 'fleece' },
    trousers: { color: '#2b2b30', matter: 'denim' },
    shoes: { color: '#c6a068' },
  },
  'e-commerce': {
    headwear: { color: '#2450c8' },
    top: { color: '#eceef0', matter: 'jersey' },
    trousers: { color: '#31578f', matter: 'denim' },
    shoes: { color: '#a9d2ec' },
  },
  kicksfolio: {
    headwear: { color: '#17171a' },
    top: { color: '#c53a7a', matter: 'jersey' },
    trousers: { color: '#8a7f78', matter: 'denim' },
    shoes: { color: '#f08ab8' },
  },
  'drumn-learn': {
    headwear: { color: '#17171a' },
    top: { color: '#969696', matter: 'jersey' },
    trousers: { color: '#29292e', matter: 'denim' },
    shoes: { color: '#f0f1f6' },
  },
  enigma: {
    headwear: { color: '#17171a' },
    top: { color: '#4f554e', matter: 'nylon' },
    trousers: { color: '#77777c', matter: 'denim' },
    shoes: { color: '#f08c9c' },
  },
  career: {
    headwear: { color: '#17171a' },
    top: { color: '#c42c34', matter: 'jersey' },
    trousers: { color: '#232327', matter: 'denim' },
    shoes: { color: '#ececea' },
  },
  contact: {
    headwear: { color: '#17171a' },
    top: { color: '#18181b', matter: 'jersey' },
    trousers: { color: '#26324c', matter: 'denim' },
    shoes: { color: '#682692' },
  },
};

const MODELS: Record<StopWithOutfit, string> = {
  kasten: 'fleece',
  'e-commerce': 'white',
  kicksfolio: 'pink',
  'drumn-learn': 'plaid',
  enigma: 'jacket',
  career: 'stripes',
  contact: 'contact',
};

export function outfitAt(stop: Stop): Outfit {
  return WARDROBE[stop];
}

/** The address of the model that holds an outfit. */
export function modelOfOutfit(stop: StopWithOutfit): string {
  return `/models/outfits/${MODELS[stop]}.glb`;
}
