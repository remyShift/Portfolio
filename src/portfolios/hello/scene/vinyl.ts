import { type InstancedMesh, type Mesh, MeshBasicMaterial, MeshPhysicalMaterial } from 'three';
import type { Look } from '../looks';

/**
 * A bubble shows what is behind it, but for its lights and its edges, where the film is seen from the side and takes the
 * colours of soap. Nothing changes for what is not one: its opacity is whole.
 */
const BUBBLE = /* glsl */ `
if (opacity < 1.) {
  float edge = 1. - abs(dot(normal, normalize(vViewPosition)));
  float swirl = .35 * sin(vViewPosition.x * 1.1 + 2. * sin(vViewPosition.y * .8));
  vec3 soap = .6 + .4 * cos(6.2832 * (edge * 1.3 + swirl + vec3(0., .33, .67)));
  float film = opacity + .8 * pow(edge, 1.6);
  float light = clamp(2.2 * max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b)) - .12, 0., 1.);
  outgoingLight = mix(soap * (.85 + .5 * edge), vec3(1.6), light);
  diffuseColor.a = clamp(film + light, 0., 1.);
}
#include <opaque_fragment>
`;

// After the waves, which are not transparent.
const [FIRST, SECOND] = [1, 2];

/**
 * What the line is made of. The same for every colour: another one would have its shader made again, and the line would
 * freeze for a moment.
 */
export function createVinyl() {
  const material = new MeshPhysicalMaterial({ clearcoat: 1, clearcoatRoughness: 0.04, transparent: true });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader, { fragmentShader: shader.fragmentShader.replace('#include <opaque_fragment>', BUBBLE) });
  };
  // Why transparent: what is not is drawn before the waves, which would then be missing behind the bubble.
  const depth = new MeshBasicMaterial({ colorWrite: false, transparent: true });

  return {
    material,
    take: (look: Look['line']) => {
      material.setValues(look);
      depth.visible = look.opacity < 1;
    },
    /** Puts the vinyl on a mesh. `front` has the same shape: drawn first, it hides the parts of a bubble behind others. */
    cover: (mesh: Mesh | InstancedMesh, front: Mesh | InstancedMesh) => {
      Object.assign(mesh, { material, renderOrder: SECOND });
      Object.assign(front, { material: depth, renderOrder: FIRST, frustumCulled: mesh.frustumCulled });
      mesh.add(front);
    },
    dispose: () => {
      material.dispose();
      depth.dispose();
    },
  };
}
