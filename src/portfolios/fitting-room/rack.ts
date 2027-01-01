import { STOPS } from './stops';
import { STOPS_WITH_OUTFIT, type StopWithOutfit } from './wardrobe';

/** How far from a stop its outfit is there, in stops: that before, that of the stop, and that after. */
const REACH = 1.25;

interface RackOptions<Outfit> {
  fetchOutfit: (stop: StopWithOutfit) => Promise<Outfit>;
  /** Makes an outfit ready to be worn. Returns what takes it back. */
  hangUp: (stop: StopWithOutfit, outfit: Outfit) => () => void;
  free: (outfit: Outfit) => void;
  /** Whether the avatar has it on: it is not undressed while the next outfit is on its way. */
  isWorn: (stop: StopWithOutfit) => boolean;
}

/** The outfits around the visitor. Each weighs as much as a large picture, so only those at hand are there. */
export function createRack<Outfit>(options: RackOptions<Outfit>) {
  const atHand = new Map<StopWithOutfit, { putAway: () => void }>();
  const keepOnly = (stops: StopWithOutfit[]) => {
    for (const [stop, { putAway }] of atHand) {
      if (stops.includes(stop)) continue;
      atHand.delete(stop);
      putAway();
    }
  };

  return {
    /** Brings the outfits around a place of the visit, counted in stops, and puts the others away. */
    prepare: (place: number) => {
      const around = stopsAround(place);
      keepOnly([...around, ...[...atHand.keys()].filter(options.isWorn)]);
      for (const stop of around) if (!atHand.has(stop)) atHand.set(stop, bring(stop, options));
    },
    dispose: () => keepOnly([]),
  };
}

/** Hangs an outfit up when it comes, unless it was put away in the meantime. */
function bring<Outfit>(stop: StopWithOutfit, { fetchOutfit, hangUp, free }: RackOptions<Outfit>) {
  let isAway = false;
  let takeBack = () => {};
  const receive = (outfit: Outfit) => {
    if (isAway) {
      free(outfit);
      return;
    }
    const unhook = hangUp(stop, outfit);
    takeBack = () => {
      unhook();
      free(outfit);
    };
  };
  // Why nothing when it gets lost: the avatar keeps what it wears, and the next visit of the stop asks for it again.
  fetchOutfit(stop).then(receive, () => undefined);
  return {
    putAway: () => {
      isAway = true;
      takeBack();
    },
  };
}

/** The nearest first: it is the next one that the avatar needs. */
function stopsAround(place: number): StopWithOutfit[] {
  const farFrom = (stop: StopWithOutfit) => Math.abs(STOPS.indexOf(stop) - place);
  return STOPS_WITH_OUTFIT.filter((stop) => farFrom(stop) <= REACH).toSorted(
    (one, other) => farFrom(one) - farFrom(other),
  );
}
