import type { Object3D, Texture, WebGLRenderer } from 'three';
import { texturesOf } from '@/scene/texturesOf';

const IN_AN_IMAGE = 2;

interface Sending {
  gl: Pick<WebGLRenderer, 'initTexture'>;
  /** Gives up, once the scene has gone away. */
  signal?: AbortSignal;
  nextImage?: () => Promise<void>;
}

/** Sends what an object is painted with to the graphics card, a little at each image: all at once, it would stop the page. */
export async function sendTextures(object: Object3D, { gl, signal, nextImage = nextImageOfTheScreen }: Sending) {
  const sent = new Set<Texture>();
  // Why read again at each image: a tag is printed again when its picture comes, and its former print is thrown away.
  const nextOnes = () => [...texturesOf(object)].filter((texture) => !sent.has(texture)).slice(0, IN_AN_IMAGE);
  for (let next = nextOnes(); next.length && !signal?.aborted; next = nextOnes()) {
    for (const texture of next) {
      gl.initTexture(texture);
      sent.add(texture);
    }
    await nextImage();
  }
}

/** The same once every picture is printed: the ones that come after the rest would be sent as they come into view. */
export async function sendOncePrinted(pictures: Promise<void>[], object: Object3D, sending: Sending) {
  await Promise.all(pictures);
  await sendTextures(object, sending);
}

const nextImageOfTheScreen = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
