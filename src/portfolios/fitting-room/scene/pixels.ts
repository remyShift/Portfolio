import {
  Color,
  DataTexture,
  type Material,
  Mesh,
  type Object3D,
  RedFormat,
  type WebGLProgramParametersWithUniforms,
} from 'three';
import { createTrail } from './trail';

/** In pixels of the page. */
const SQUARE = 11;
/** That of the line of the scanner, in `fitting-room.css`. */
const SCAN = '#ff2f4d';

const DECLARED = /* glsl */ `
uniform sampler2D trail;
uniform float square;
uniform vec3 scan;
void main() {`;
// Why the last step: the colour goes on as it is, without the light of the room.
const LAST_STEP = '#include <dithering_fragment>';
/** Each square goes out at its own time, as if the trail fell apart. */
const LIT = /* glsl */ `
ivec2 at = ivec2(gl_FragCoord.xy / square);
float heat = texelFetch(trail, min(at, textureSize(trail, 0) - 1), 0).r;
float resists = fract(sin(dot(vec2(at), vec2(12.9898, 78.233))) * 43758.5453);
if (heat > 0.12 + 0.6 * resists) gl_FragColor.rgb = scan * (0.72 + 0.28 * resists);
`;

/** The trail that the pointer leaves on the avatar, in red squares, and on nothing else. */
export function createPixels() {
  const trail = createTrail(SQUARE);
  const uniforms = {
    trail: { value: new DataTexture(new Uint8Array(1), 1, 1, RedFormat) },
    square: { value: SQUARE },
    scan: { value: new Color().setStyle(SCAN, '') },
  };
  const draw = (shader: WebGLProgramParametersWithUniforms) =>
    Object.assign(shader, {
      uniforms: Object.assign(shader.uniforms, uniforms),
      fragmentShader: shader.fragmentShader.replace('void main() {', DECLARED).replace(LAST_STEP, `${LAST_STEP}${LIT}`),
    });

  return {
    trail,
    /** To call again when something has been added: a stuff takes the trail from its first image on. */
    coverWith: (avatar: Object3D) =>
      avatar.traverse((part) => {
        if (part instanceof Mesh) Object.assign(part.material as Material, { onBeforeCompile: draw });
      }),
    /** `sharpness`: how many dots the screen draws for a pixel of the page, on each side. */
    show: (screen: { width: number; height: number }, sharpness: number) => {
      trail.cover(screen);
      const { columns, rows, heat } = trail.grid();
      if (uniforms.trail.value.image.data !== heat) {
        uniforms.trail.value.dispose();
        uniforms.trail.value = new DataTexture(heat, columns, rows, RedFormat);
      }
      uniforms.trail.value.needsUpdate = true;
      uniforms.square.value = SQUARE * sharpness;
    },
    dispose: () => uniforms.trail.value.dispose(),
  };
}
