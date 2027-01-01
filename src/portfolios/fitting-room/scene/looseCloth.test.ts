import { type Material, MeshStandardMaterial, type Object3D, ShaderLib, SkinnedMesh, type WebGLRenderer } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import { modelOfOutfit } from '../wardrobe';
import { readAvatarModel, readModel } from './avatarModel';
import { createLooseCloth } from './looseCloth';
import { poseAt } from './poses';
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
  createLooseCloth(createSkeleton(), 'name').loosen(mesh, part);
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
    createLooseCloth(createSkeleton(), 'name').loosen(mesh, 'Top');
    const shader = { uniforms: {}, vertexShader: ShaderLib.standard.vertexShader, fragmentShader: '' };

    (mesh.material as Material).onBeforeCompile(shader as never, {} as WebGLRenderer);

    expect(shader.vertexShader).toMatch(/#include <skinning_vertex>[^]+transformed \+= looseness/);
    expect(shader.uniforms).toHaveProperty('hems');
  });

  it('bends its shadow as well', () => {
    const mesh = partIn(avatar, 'Top').clone();
    const cloth = createLooseCloth(createSkeleton(), 'name');
    cloth.loosen(mesh, 'Top');
    const shader = { uniforms: {}, vertexShader: ShaderLib.depth.vertexShader, fragmentShader: '' };

    mesh.customDepthMaterial?.onBeforeCompile(shader as never, {} as WebGLRenderer);

    expect(shader.vertexShader).toMatch(/#include <skinning_vertex>[^]+transformed \+= looseness/);
    expect(shader.uniforms).toMatchObject(cloth.uniforms);
  });

  it('frees what draws its shadow with the garment', () => {
    const mesh = partIn(avatar, 'Top').clone();
    mesh.material = new MeshStandardMaterial();
    createLooseCloth(createSkeleton(), 'name').loosen(mesh, 'Top');
    let isFreed = false;
    mesh.customDepthMaterial?.addEventListener('dispose', () => (isFreed = true));

    mesh.material.dispose();

    expect(isFreed).toBe(true);
  });

  it('trails behind the avatar, in the axes of the avatar', () => {
    const skeleton = createSkeleton();
    const cloth = createLooseCloth(skeleton, 'name');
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

  describe('in the pose where it fell', () => {
    const cloth = () => {
      const skeleton = createSkeleton();
      skeleton.take(poseAt({ place: 1, floating: 0, adrift: 0 }));
      return { skeleton, ...createLooseCloth(skeleton, 'kasten') };
    };
    const [SHIRT, , , LEFT_LEG] = [0, 1, 2, 3];

    it('stays as it is, for its folds already hold its weight', () => {
      const { follow, uniforms } = cloth();

      follow({ gravity: 1, time: 0 }, 0);

      for (const hem of uniforms.hems.value) expect(hem.length()).toBeCloseTo(0);
    });

    it('falls to the ground again when the limb turns from there', () => {
      const { skeleton, follow, uniforms } = cloth();

      skeleton.root.rotation.set(0, 0, 1);
      follow({ gravity: 1, time: 0 }, 0);

      const onScreen = uniforms.hems.value[LEFT_LEG]?.clone().applyQuaternion(skeleton.root.quaternion);
      expect(onScreen?.y).toBeLessThan(-0.01);
    });

    it('goes up without gravity, as nothing pulls it any more', () => {
      const { follow, uniforms } = cloth();

      follow({ gravity: 0, time: 0 }, 0);

      expect(uniforms.hems.value[SHIRT]?.y).toBeGreaterThan(0.05);
    });
  });

  it('swells away from the limb that it is around, whatever its folds', () => {
    const mesh = partIn(avatar, 'Trousers');
    createLooseCloth(createSkeleton(), 'name').loosen(mesh, 'Trousers');
    const { position, outwards } = mesh.geometry.attributes;
    const atHem = Array.from({ length: position?.count ?? 0 }, (_, index) => index).filter(
      (index) => (position?.getY(index) ?? 0) < -2.2 && (position?.getX(index) ?? 0) > 0,
    );
    const middle = atHem.reduce((sum, index) => sum + (position?.getX(index) ?? 0), 0) / atHem.length;

    const outside = atHem.filter((index) => (position?.getX(index) ?? 0) > middle + 0.12);

    expect(outside.length).toBeGreaterThan(0);
    for (const index of outside) expect(outwards?.getX(index)).toBeGreaterThan(0);
  });

  it('swells without gravity only', () => {
    const cloth = createLooseCloth(createSkeleton(), 'name');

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
      createLooseCloth(createSkeleton(), 'name').loosen(mesh, 'Top');
    }

    expect(one.customProgramCacheKey()).toBe(other.customProgramCacheKey());
  });
});
