import { useState } from 'react';
import type { Music } from '@/lib/music/music';
import { useObservable } from '@/scene/useObservable';

/** Whether the music has played since the page opened. */
export function useHasBeenHeard({ state }: Music): boolean {
  const isHeard = useObservable(state) !== 'silent';
  const [hasBeenHeard, setHasBeenHeard] = useState(isHeard);
  if (isHeard && !hasBeenHeard) setHasBeenHeard(true);
  return hasBeenHeard;
}
