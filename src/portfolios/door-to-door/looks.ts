import { type Floor, FLOORS } from './floors';

export type Outfit = 'polo' | 'sweatshirt' | 'hoodie' | 't-shirt' | 'overshirt' | 'badged-overshirt';

export type CarriedObject =
  | 'cooler'
  | 'cooler-and-keyboard'
  | 'messenger-bag'
  | 'thick-laptop'
  | 'thick-laptop-with-sticker'
  | 'laptop-and-shoebox'
  | 'thin-laptop'
  | 'microphone'
  | 'stickered-laptop'
  | 'carried-laptop';

/** What the character wears and carries: one piece of paper for each. */
export interface Look {
  head: 'bare' | 'capped';
  outfit: Outfit;
  trousers: 'white' | 'black';
  shoes: 'plain' | 'sneakers';
  object: CarriedObject;
  hasHeadphones?: boolean;
}

/** How an object is held: at the end of the arm, against the body, or in front of the mouth. */
export type Hold = 'hanging' | 'tucked' | 'raised';

const STUDENT = { head: 'capped', outfit: 'hoodie', trousers: 'white', shoes: 'plain' } as const;
const MAKER = { head: 'capped', outfit: 't-shirt', trousers: 'black' } as const;
const DEVELOPER = { head: 'capped', outfit: 'overshirt', trousers: 'black', shoes: 'sneakers' } as const;

const SELLER: Look = { head: 'bare', outfit: 'polo', trousers: 'white', shoes: 'plain', object: 'cooler' };

const LOOKS: Partial<Record<Floor, Look>> = {
  maximo: SELLER,
  'school-42': {
    head: 'capped',
    outfit: 'sweatshirt',
    trousers: 'white',
    shoes: 'plain',
    object: 'cooler-and-keyboard',
  },
  ada: { ...STUDENT, object: 'messenger-bag' },
  'le-wagon': { ...STUDENT, object: 'thick-laptop' },
  spash: { ...MAKER, shoes: 'plain', object: 'thick-laptop-with-sticker', hasHeadphones: true },
  kicksfolio: { ...MAKER, shoes: 'sneakers', object: 'laptop-and-shoebox' },
  'e-commerce': { ...DEVELOPER, object: 'thin-laptop' },
  talk: { ...DEVELOPER, outfit: 'badged-overshirt', object: 'microphone' },
  kasten: { ...DEVELOPER, object: 'stickered-laptop' },
  'your-place': { ...DEVELOPER, object: 'carried-laptop' },
};

const HOLDS: Partial<Record<CarriedObject, Hold>> = {
  cooler: 'hanging',
  'cooler-and-keyboard': 'hanging',
  'messenger-bag': 'hanging',
  'carried-laptop': 'hanging',
  microphone: 'raised',
};

/** Where nothing is drawn yet, the character keeps what they wore on the floor below. */
export function lookOn(floor: Floor, floors: readonly Floor[] = FLOORS): Look {
  const below = floors.slice(0, floors.indexOf(floor) + 1).toReversed();
  return below.map((each) => LOOKS[each]).find((look) => look !== undefined) ?? SELLER;
}

export function holdOf(object: CarriedObject): Hold {
  return HOLDS[object] ?? 'tucked';
}
