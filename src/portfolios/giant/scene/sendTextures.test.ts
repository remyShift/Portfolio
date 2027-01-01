import { Group, Mesh, MeshStandardMaterial, Texture } from 'three';
import { expect, it } from 'vitest';
import { sendTextures } from './sendTextures';

it('sends each texture to the graphics card once, a few at each image, for the page to keep moving', async () => {
  const shared = new Texture();
  const fabrics = Array.from({ length: 5 }, () => new MeshStandardMaterial({ map: new Texture(), normalMap: shared }));
  const clothes = new Group().add(...fabrics.map((fabric) => new Mesh(undefined, fabric)));
  const images: Texture[][] = [[]];
  const gl = { initTexture: (texture: Texture) => void images.at(-1)!.push(texture) };
  const nextImage = () => Promise.resolve(void images.push([]));

  await sendTextures(clothes, { gl, nextImage });

  const sent = images.flat();
  expect(new Set(sent)).toEqual(new Set([shared, ...fabrics.map(({ map }) => map)]));
  expect(sent).toHaveLength(6);
  expect(Math.max(...images.map(({ length }) => length))).toBeLessThan(3);
});
