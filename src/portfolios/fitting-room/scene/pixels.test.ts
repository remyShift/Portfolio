import {
  Group,
  Mesh,
  MeshStandardMaterial,
  ShaderLib,
  type WebGLProgramParametersWithUniforms,
  type WebGLRenderer,
} from 'three';
import { expect, it } from 'vitest';
import { createPixels } from './pixels';

const SCREEN = { width: 280, height: 140 };

/** What the graphics card is given to draw a stuff with. */
function shaderOf(stuff: MeshStandardMaterial) {
  const shader = { uniforms: {}, fragmentShader: ShaderLib.standard.fragmentShader };
  // Why: three.js only calls it from a real graphics card, which the tests do not have.
  stuff.onBeforeCompile(shader as WebGLProgramParametersWithUniforms, undefined as unknown as WebGLRenderer);
  return shader as Pick<WebGLProgramParametersWithUniforms, 'uniforms' | 'fragmentShader'>;
}

it('lights on a stuff the squares that the pointer crosses, whatever the sharpness of the screen', () => {
  const pixels = createPixels();
  const stuff = new MeshStandardMaterial();
  pixels.coverWith(new Group().add(new Mesh(undefined, stuff)));

  pixels.trail.touch({ x: 20, y: 20 });
  pixels.show(SCREEN, 2);
  pixels.trail.touch({ x: 20, y: 20 });

  const { uniforms, fragmentShader } = shaderOf(stuff);
  const { columns, rows, heat } = pixels.trail.grid();
  expect(uniforms.trail?.value.image).toEqual({ data: heat, width: columns, height: rows });
  expect(Math.max(...heat)).toBeGreaterThan(0);
  expect((uniforms.square?.value as number) * columns).toBeGreaterThanOrEqual(SCREEN.width * 2);
  expect(fragmentShader).not.toBe(ShaderLib.standard.fragmentShader);
});
