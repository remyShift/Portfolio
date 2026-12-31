import type { Floor } from '@/portfolios/door-to-door/floors';
import { ADA } from './ada';
import type { Decor } from './decor';
import { KASTEN } from './kasten';
import { KICKSFOLIO } from './kicksfolio';
import { LE_WAGON } from './leWagon';
import { LYON_CRAFT } from './lyonCraft';
import { MAXIMO } from './maximo';
import { OLIS_LAB } from './olisLab';
import { SPASH } from './spash';
import { WORKPLACE } from './workplace';
import { YOUR_PLACE } from './yourPlace';

const DECORS: Partial<Record<Floor, Decor>> = {
  // Its door never opens.
  'school-42': [],
  maximo: MAXIMO,
  ada: ADA,
  'le-wagon': LE_WAGON,
  spash: SPASH,
  kicksfolio: KICKSFOLIO,
  'e-commerce': OLIS_LAB,
  talk: LYON_CRAFT,
  kasten: KASTEN,
  'your-place': YOUR_PLACE,
};

export function decorBehind(floor: Floor): Decor {
  return DECORS[floor] ?? WORKPLACE;
}
