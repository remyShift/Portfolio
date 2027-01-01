import { Mesh, type Object3D, Texture, type WebGLRenderer } from 'three';

const IN_AN_IMAGE = 2;

interface Sending {
  gl: Pick<WebGLRenderer, 'initTexture'>;
  /** Gives up, once the scene has gone away. */
  signal?: AbortSignal;
  nextImage?: () => Promise<void>;
}

/** Sends what an object is painted with to the graphics card, a little at each image: all at once, it would stop the page. */
export async function sendTextures(object: Object3D, { gl, signal, nextImage = nextImageOfTheScreen }: Sending) {
  const textures = [...texturesOf(object)];
  for (let sent = 0; sent < textures.length && !signal?.aborted; sent += IN_AN_IMAGE) {
    textures.slice(sent, sent + IN_AN_IMAGE).forEach((texture) => gl.initTexture(texture));
    await nextImage();
  }
}

const nextImageOfTheScreen = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

function texturesOf(object: Object3D): Set<Texture> {
  const textures = new Set<Texture>();
  object.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const used = [part.material].flat().flatMap((material) => Object.values(material));
    used.filter((value) => value instanceof Texture).forEach((texture) => textures.add(texture));
  });
  return textures;
}
