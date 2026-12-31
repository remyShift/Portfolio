import { contextOf, paint } from '@/scene/canvases';

/** The felt at the top of the page, where the camera goes past the edge of the wheel. As in `wheel.module.css`. */
const FELT = '#0c6545';

/** The last drawing of the wheel, as the address of an image, for the page that comes after this one. */
export function lastPictureOf(wheel: HTMLCanvasElement): string {
  const picture = document.createElement('canvas');
  Object.assign(picture, { width: wheel.width, height: wheel.height });
  // Why: the wheel has no background, and a JPEG turns what is transparent into black.
  paint(picture, FELT);
  contextOf(picture).drawImage(wheel, 0, 0);
  return picture.toDataURL('image/jpeg', 0.8);
}
