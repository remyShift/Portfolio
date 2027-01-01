import { Group, Mesh, MeshStandardMaterial, Texture } from 'three';
import { expect, it } from 'vitest';
import { sendOncePrinted, sendTextures } from './sendTextures';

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

it('leaves out a print that another one replaced in the meantime, and sends the new one', async () => {
  const papers = Array.from({ length: 3 }, () => new MeshStandardMaterial({ map: new Texture() }));
  const [former, latter] = [papers[2]!.map!, new Texture()];
  const sent: Texture[] = [];
  const nextImage = () => Promise.resolve(void (papers[2]!.map = latter));

  await sendTextures(new Group().add(...papers.map((paper) => new Mesh(undefined, paper))), {
    gl: { initTexture: (texture) => void sent.push(texture) },
    nextImage,
  });

  expect(sent).not.toContain(former);
  expect(sent).toContain(latter);
});

it('sends the pictures that are printed late, for the scroll not to stop as they come into view', async () => {
  const [blank, printed] = [new Texture(), new Texture()];
  const paper = new MeshStandardMaterial({ map: blank });
  const tag = new Group().add(new Mesh(undefined, paper));
  const sent: Texture[] = [];
  const picture = Promise.resolve().then(() => void (paper.map = printed));

  await sendOncePrinted([picture], tag, {
    gl: { initTexture: (texture) => void sent.push(texture) },
    nextImage: () => Promise.resolve(),
  });

  expect(sent).toEqual([printed]);
});
