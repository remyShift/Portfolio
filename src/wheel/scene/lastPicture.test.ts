import { afterEach, expect, it, vi } from 'vitest';
import { lastPictureOf } from './lastPicture';

afterEach(() => {
  vi.restoreAllMocks();
});

it('puts the felt under the wheel, since a photograph shows black where nothing is drawn', () => {
  const layers: unknown[] = [];
  const context = {
    fillStyle: '',
    fillRect: (...frame: number[]) => layers.push([context.fillStyle, ...frame]),
    drawImage: (image: unknown) => layers.push(image),
  };
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as never);
  vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,');
  const wheel = Object.assign(document.createElement('canvas'), { width: 1280, height: 800 });

  lastPictureOf(wheel);

  expect(layers).toEqual([['#0c6545', 0, 0, 1280, 800], wheel]);
});
