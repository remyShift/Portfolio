import { Color, type InstancedMesh, type Mesh, MeshBasicMaterial, MeshPhysicalMaterial } from 'three';
import type { Look } from '../looks';
import { paintOf, WALL_DEPTH } from './wall';
import { WAVES } from './waves';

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
`;

/** The waves as they are behind the line: the light of `studio.ts` on the paint of `waves.ts`, worked out again. */
const SEEN_THROUGH = /* glsl */ `
uniform float glass;
uniform vec3 wall;

vec3 wavesAt(vec2 spot) {
  const float STEP = .006;
  vec3 here = vinyl(spot);
  vec2 slope = vec2(vinyl(spot + vec2(STEP, 0.)).x, vinyl(spot + vec2(0., STEP)).x) - here.x;
  vec3 facing = normalize(vec3(-slope / STEP, 1.));
  float sun = max(dot(facing, vec3(-.357, .513, .78)), 0.);
  return paintAt(here.z, wall) * (.08 + .8 * sun * sun) + .07 * pow(sun, 10.);
}
`;

/**
 * Liquid glass is a lens: hardly anything moves in its middle, and its edges show what is further away. Worked out here
 * because a second image of the whole scene, the usual way, is too much for a phone.
 */
const GLASS = /* glsl */ `
if (glass > 0.) {
  float edge = 1. - abs(normal.z);
  vec2 behind = -vViewPosition.xy * (cameraPosition.z - (${WALL_DEPTH})) / vViewPosition.z;
  vec2 bent = behind - normal.xy * (.1 + 2. * edge * edge);
  vec3 seen = wavesAt(bent - vec2(0., scrolled));
  float rim = pow(edge, 2.2) * (.3 + .9 * pow(abs(dot(normalize(normal.xy + 1e-4), vec2(-.57, .82))), 2.));
  outgoingLight = seen * 1.45 + vec3(.008, .022, .055) + rim * vec3(.5, .72, 1.) + outgoingLight * 1.6;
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
  const uniforms = { glass: { value: 0 }, wall: { value: new Color() }, scrolled: { value: 0 } };
  material.userData = { uniforms };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    Object.assign(shader, {
      fragmentShader: shader.fragmentShader
        .replace('#include <common>', `#include <common>\n${WAVES}\n${SEEN_THROUGH}`)
        .replace('#include <opaque_fragment>', `${BUBBLE}\n${GLASS}`),
    });
  };
  // Why transparent: what is not is drawn before the waves, which would then be missing behind the bubble.
  const depth = new MeshBasicMaterial({ colorWrite: false, transparent: true });

  return {
    material,
    take: ({ line: { isGlass, ...matter }, wall }: Pick<Look, 'line' | 'wall'>) => {
      material.setValues(matter);
      depth.visible = matter.opacity < 1;
      uniforms.glass.value = Number(isGlass);
      uniforms.wall.value = paintOf(wall.color);
    },
    /** The waves that the glass shows go up with the page, as the real ones do. */
    scrollTo: (distance: number) => {
      uniforms.scrolled.value = distance;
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
