import type { Vector2 } from 'three';
import { type Seen, touchUnder } from '@/scene/pointing';
import type { Tour } from '../tour';
import type { ShopFridge } from './shop/fridge';

type WipedFridge = Pick<ShopFridge, 'project' | 'glass'> & { fogged: Pick<ShopFridge['fogged'], 'wipe'> };

/** The mouse wipes the glasses as it goes by. Returns what stops listening. */
export function followWipes({ canvas, camera }: Seen, tour: Tour, fridges: WipedFridge[]): () => void {
  const listening = new AbortController();
  const hits = fridges.map(({ glass }) => glass);
  let last: { index: number; at: Vector2 } | null = null;
  const wipe = (event: PointerEvent) => {
    const touch =
      event.pointerType === 'mouse' && tour.isInside.get() ? touchUnder(event, { canvas, camera, hits }) : null;
    const fridge = touch && fridges[touch.index];
    if (fridge) {
      const from = last?.index === touch.index ? last.at : touch.at;
      tour.wipe(fridge.project, fridge.fogged.wipe(from, touch.at));
    }
    last = touch;
  };
  canvas.addEventListener('pointermove', wipe, { signal: listening.signal });
  return () => listening.abort();
}
