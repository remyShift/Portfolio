import type { Tour } from '../tour';
import type { ShopFridge } from './shop/fridge';

type FoggedFridge = Pick<ShopFridge, 'project'> & { fogged: Pick<ShopFridge['fogged'], 'clear'> };

/** The fog leaves by itself for some seconds in front of a finger, which cannot wipe it. Returns whether some of it went. */
export function clearFog(tour: Tour, fridges: FoggedFridge[], elapsed: number): boolean {
  const leaving = tour.letFogLeave(elapsed);
  if (!leaving) return false;
  fridges.find(({ project }) => project === leaving.project)?.fogged.clear(leaving.share);
  return true;
}
