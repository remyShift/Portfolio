import { playTune } from '@/lib/music/tunePlayer';
import { LOOKBOOK } from './lookbook';
import { createTrapBand } from './trapBand';

// Low on purpose: nobody asked for music.
const LOUDNESS = 0.2;

/** Plays the music of the fitting room. Returns what stops it. */
export function playLookbook(ctx: AudioContext): () => void {
  return playTune(ctx, {
    tune: LOOKBOOK,
    createBand: createTrapBand,
    // It never changes: only the switch silences it.
    loudness: { getVolume: () => LOUDNESS, subscribe: () => () => undefined },
  });
}
