import { type Material, MeshStandardMaterial, type Object3D, ShaderLib, SkinnedMesh, type WebGLRenderer } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { modelOfOutfit } from '../wardrobe';
import { readAvatarModel, readModel } from './avatarModel';
import { createLooseCloth } from './looseCloth';
import { createSkeleton } from './skeleton';

const FRAME = 1 / 60;

let avatar: Object3D;
let fleece: Object3D;

const partIn = (model: Object3D, part: string) => {
  const mesh = model.getObjectByName(part);
  if (!(mesh instanceof SkinnedMesh)) throw new Error(`No ${part} in the model`);
  return mesh;
};

/** How loose a garment is around a place of the avatar, before any pose: the loosest point of it. */
function loosenessOf(model: Object3D, part: 'Top' | 'Trousers') {
  const mesh = partIn(model, part);
  createLooseCloth(createSkeleton()).loosen(mesh, part);
  const { position, looseness } = mesh.geometry.attributes;
  return (isThere: (x: number, y: number) => boolean) => {
    const found: number[] = [];
    for (let index = 0; index < (position?.count ?? 0); index += 1)
      if (isThere(position?.getX(index) ?? 0, position?.getY(index) ?? 0)) found.push(looseness?.getX(index) ?? NaN);
    return Math.max(...found);
  };
}

const around = (middle: number, value: number) => Math.abs(value - middle) < 0.04;

describe('the loose cloth', () => {
  beforeAll(async () => {
    [avatar, fleece] = await Promise.all([readAvatarModel(), readModel(modelOfOutfit('kasten'))]);
  });

  it('is loose at the hem of a tee, and holds to the shoulders', () => {
    const loosest = loosenessOf(avatar, 'Top');

    expect(loosest((x, y) => Math.abs(x) < 0.3 && y < -0.2)).toBeGreaterThan(0.8);
    expect(loosest((x, y) => Math.abs(x) < 0.3 && y > 1)).toBe(0);
  });

  it('is loose at the end of a short sleeve', () => {
    expect(loosenessOf(avatar, 'Top')((x, y) => x > 0.7 && y > 0.5)).toBeGreaterThan(0.6);
  });

  it('holds to the wrist where a long sleeve has a cuff', () => {
    const loosest = loosenessOf(fleece, 'Top');

    expect(loosest((x) => x > 1.24)).toBeLessThan(0.3);
    expect(loosest((x) => around(0.9, x))).toBeGreaterThan(0.6);
  });

  it('is loose at the end of the trousers, and holds to the waist', () => {
    const loosest = loosenessOf(avatar, 'Trousers');

    expect(loosest((_, y) => y < -2.3)).toBeGreaterThan(0.8);
    expect(loosest((_, y) => y > -0.5)).toBe(0);
  });

  it('bends what the graphics card draws of it, after the joints', () => {
    const mesh = partIn(avatar, 'Top');
    createLooseCloth(createSkeleton()).loosen(mesh, 'Top');
    const shader = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: '' };

    (mesh.material as Material).onBeforeCompile(shader as never, {} as WebGLRenderer);

    expect(shader.vertexShader).toMatch(/#include <skinning_vertex>\s+transformed \+= looseness/);
    expect(shader.uniforms).toHaveProperty('hems');
  });

  it('bends its shadow as well, with the normals that a shadow does not have by itself', () => {
    const mesh = partIn(avatar, 'Top').clone();
    const cloth = createLooseCloth(createSkeleton());
    cloth.loosen(mesh, 'Top');
    const shader = { uniforms: {}, vertexShader: ShaderLib.depth.vertexShader, fragmentShader: '' };

    mesh.customDepthMaterial?.onBeforeCompile(shader as never, {} as WebGLRenderer);

    expect(shader.vertexShader).toMatch(/skinnormal_vertex>\s+#include <begin_vertex>[^]+transformed \+= looseness/);
    expect(shader.uniforms).toMatchObject(cloth.uniforms);
  });

  it('frees what draws its shadow with the garment', () => {
    const mesh = partIn(avatar, 'Top').clone();
    mesh.material = new MeshStandardMaterial();
    createLooseCloth(createSkeleton()).loosen(mesh, 'Top');
    let isFreed = false;
    mesh.customDepthMaterial?.addEventListener('dispose', () => (isFreed = true));

    mesh.material.dispose();

    expect(isFreed).toBe(true);
  });

  it('trails behind the avatar, in the axes of the avatar', () => {
    const skeleton = createSkeleton();
    const cloth = createLooseCloth(skeleton);
    skeleton.root.rotation.y = Math.PI / 2;
    cloth.follow({ gravity: 1, time: 0 }, FRAME);

    for (let image = 1; image < 10; image += 1) {
      skeleton.root.position.x = image * 0.02;
      cloth.follow({ gravity: 1, time: 0 }, FRAME);
    }

    // What goes to the right of the screen goes to the front of an avatar turned to the right.
    const [shirt] = cloth.uniforms.hems.value;
    expect(shirt?.z).toBeLessThan(-0.01);
    expect(shirt?.x).toBeCloseTo(0);
  });

  it('swells without gravity only', () => {
    const cloth = createLooseCloth(createSkeleton());

    cloth.follow({ gravity: 1, time: 3 }, FRAME);
    expect(cloth.uniforms.swelling.value).toBe(0);
    cloth.follow({ gravity: 0, time: 3 }, FRAME);

    expect(cloth.uniforms.swelling.value).toBeGreaterThan(0);
  });

  it('is the same program for every garment, so that a new outfit does not stop the scroll', () => {
    const [one, other] = [new MeshStandardMaterial(), new MeshStandardMaterial()];
    for (const stuff of [one, other]) {
      const mesh = partIn(avatar, 'Top').clone();
      mesh.material = stuff;
      createLooseCloth(createSkeleton()).loosen(mesh, 'Top');
    }

    expect(one.customProgramCacheKey()).toBe(other.customProgramCacheKey());
  });
});
