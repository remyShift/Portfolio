import { Group, type Mesh, type MeshStandardMaterial } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { readAvatarModel } from './avatarModel';
import { hangFrom } from './hangModel';
import { createSkin } from './skin';

let model: Awaited<ReturnType<typeof readAvatarModel>>;

/** What the skin is made of. */
function stuffs() {
  const body = new Group();
  createSkin(hangFrom(model, body));
  return body.children.map((mesh) => (mesh as Mesh).material as MeshStandardMaterial);
}

describe('the skin of the avatar', () => {
  beforeAll(async () => {
    model = await readAvatarModel();
  });

  it('has hairs cut out of their picture, not blended: they would hide each other', () => {
    const hairs = stuffs().filter(({ alphaTest }) => alphaTest);

    expect(hairs).toHaveLength(1);
    expect(hairs[0]?.transparent).toBe(false);
  });

  it('has brows that melt into the skin: cut out, they would be hard black lines', () => {
    const brows = stuffs().find(({ name }) => name === 'brows');

    expect(brows).toMatchObject({ transparent: true, alphaTest: 0 });
  });
});
