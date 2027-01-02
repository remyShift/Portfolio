import { Group, type Mesh, type MeshStandardMaterial, ShaderLib } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { readAvatarModel } from './avatarModel';
import { hangFrom } from './hangModel';
import { dotsOf } from './shaderOf';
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

  it('has hands with their creases and their nails', () => {
    const hands = stuffs().find(({ name }) => name === 'hands');

    expect(hands?.normalMap).toBeTruthy();
  });

  it.each(['skin', 'arms', 'hands'])('lets the light go a little way under it, or it would be clay: %s', (name) => {
    const stuff = stuffs().find((each) => each.name === name);

    expect(stuff && dotsOf(stuff)).toContain('RE_Direct RE_Direct_Skin');
  });

  it.each(['skin', 'arms', 'hands'])('is not the same everywhere, or it would be wax: %s', (name) => {
    const stuff = stuffs().find((each) => each.name === name);

    expect(stuff && dotsOf(stuff)).toMatch(/diffuseColor\.rgb \*= toneOfSkin\(/);
    expect(stuff && dotsOf(stuff)).toMatch(/roughnessFactor = roughnessOfSkin\(/);
  });

  it('leaves the shadow of the fingers to the picture of the hands, where it is soft', () => {
    const body = new Group();
    createSkin(hangFrom(model, body));

    expect(body.getObjectByName('Hands')).toMatchObject({ castShadow: true, receiveShadow: false });
  });

  it('keeps the light out of the eyes and the hair', () => {
    const features = stuffs().find(({ name }) => name === 'features');

    expect(features && dotsOf(features)).toBe(ShaderLib.standard.fragmentShader);
  });
});
