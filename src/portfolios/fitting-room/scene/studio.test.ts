import { Box3, Color, type Mesh, type MeshBasicMaterial, type Scene, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { createStudio } from './studio';

const IN_FRONT = new Vector3(0, 0, 1);

/** What is hung in the studio, from the brightest to the darkest. */
function inside(scene: Scene) {
  return scene.children
    .map((node) => node as Mesh<never, MeshBasicMaterial>)
    .map((mesh) => ({ mesh, glow: mesh.material.color.getHSL({ h: 0, s: 0, l: 0 }).l }))
    .toSorted((one, other) => other.glow - one.glow);
}

describe('the studio around the avatar', () => {
  it('has one large lamp much brighter than the rest, on the side and in front of him: it draws his folds', () => {
    const [lamp, next] = inside(createStudio().scene);

    expect(lamp!.glow).toBeGreaterThan(2 * next!.glow);
    expect(lamp!.mesh.position.x).toBeGreaterThan(0);
    expect(lamp!.mesh.position.dot(IN_FRONT)).toBeGreaterThan(0);
  });

  it('has walls all around, darker than a lamp: a black hole would show in what shines', () => {
    const walls = inside(createStudio().scene).at(-1)!;

    expect(new Box3().setFromObject(walls.mesh).containsPoint(new Vector3())).toBe(true);
    expect(walls.mesh.material.color.equals(new Color(0))).toBe(false);
  });
});
