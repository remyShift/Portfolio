import {
  type MeshStandardMaterial,
  ShaderLib,
  type WebGLProgramParametersWithUniforms,
  type WebGLRenderer,
} from 'three';

/** For the tests: what the graphics card runs for each of its dots, once the stuff has changed it. */
export function dotsOf(stuff: MeshStandardMaterial) {
  const shader = { ...ShaderLib.standard, defines: {} } as WebGLProgramParametersWithUniforms;
  stuff.onBeforeCompile(shader, {} as WebGLRenderer);
  return shader.fragmentShader;
}
