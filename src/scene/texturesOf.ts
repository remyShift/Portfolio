import { Mesh, type Object3D, Texture } from 'three';

/** What the surfaces of an object are painted with, each one once. */
export function texturesOf(object: Object3D): Set<Texture> {
  const textures = new Set<Texture>();
  object.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    const used = [part.material].flat().flatMap((material) => Object.values(material));
    used.filter((value) => value instanceof Texture).forEach((texture) => textures.add(texture));
  });
  return textures;
}
