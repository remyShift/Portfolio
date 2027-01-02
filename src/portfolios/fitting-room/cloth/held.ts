export type GarmentPart = 'Top' | 'Trousers';

interface Spot {
  /** From his hips, in the units of the avatar. */
  height: number;
  /** How far the cloth is from what is under it. */
  away: number;
}

/** From where a garment holds, to where nothing moves it: the collar, and the belt. */
const TIED: Record<GarmentPart, { starts: number; whole: number }> = {
  Top: { starts: 1.15, whole: 1.45 },
  Trousers: { starts: -0.1, whole: 0.12 },
};
/** What the cloth that lies on him rubs, and from how far it does not touch him. */
const RUBS = { share: 0.06, touches: 0.02, leaves: 0.09 };
/** The bottom of the trousers, which lies on the sneakers. */
const ON_THE_SNEAKERS = { share: 0.03, starts: -2, whole: -2.3 };

/** How much a garment holds on him at a spot: from 0, free, to 1, where nothing moves it. */
export function heldAt(part: GarmentPart, { height, away }: Spot) {
  const tied = growth(height, TIED[part].starts, TIED[part].whole);
  const rubs = RUBS.share * growth(away, RUBS.leaves, RUBS.touches);
  const lies =
    part === 'Trousers' ? ON_THE_SNEAKERS.share * growth(height, ON_THE_SNEAKERS.starts, ON_THE_SNEAKERS.whole) : 0;
  return Math.max(tied, rubs, lies);
}

/** From 0 to 1 as a number goes from a place to another, either way. */
const growth = (at: number, from: number, to: number) => Math.min(1, Math.max(0, (at - from) / (to - from)));
