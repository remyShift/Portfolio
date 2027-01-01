import { type Stop, STOPS } from './stops';

/** The avatar is never undressed: it comes in this outfit. */
export const COMES_WITH_THE_AVATAR = 'name' satisfies Stop;
/** The outfits that have a file of their own, loaded near their stop. */
export type StopWithOutfit = Exclude<Stop, typeof COMES_WITH_THE_AVATAR>;
export const STOPS_WITH_OUTFIT = STOPS.filter((stop): stop is StopWithOutfit => stop !== COMES_WITH_THE_AVATAR);

const MODELS: Record<StopWithOutfit, string> = {
  kasten: 'shell',
  'e-commerce': 'white',
  kicksfolio: 'pink',
  'drumn-learn': 'plaid',
  enigma: 'jacket',
  career: 'stripes',
  contact: 'contact',
};

/** The address of the model that holds an outfit. */
export function modelOfOutfit(stop: StopWithOutfit): string {
  return `/models/outfits/${MODELS[stop]}.glb`;
}
