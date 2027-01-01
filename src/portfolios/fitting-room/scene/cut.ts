import {
  Color,
  DataTexture,
  FramebufferTexture,
  Mesh,
  NoBlending,
  PlaneGeometry,
  RGBAFormat,
  ShaderMaterial,
  Vector2,
  type WebGLRenderer,
} from 'three';
import { createTrail } from './trail';

/** In pixels of the page. */
const SQUARE = 11;
/** That of the line of the scanner, in `fitting-room.css`. */
const SCAN = '#ff2f4d';
const OVER_EVERYTHING = 1000;

const WHOLE_SCREEN = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

/** Each square heals at its own time. Until then it is a hole, or shows a piece of the image that the pointer pushed there. */
const CUT = /* glsl */ `
uniform sampler2D trail;
uniform sampler2D image;
uniform float square;
uniform vec3 scan;

float chance(vec2 at) {
  return fract(sin(dot(at, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  ivec2 at = ivec2(gl_FragCoord.xy / square);
  vec4 mark = texelFetch(trail, min(at, textureSize(trail, 0) - 1), 0);
  float healing = mark.r - 0.08 - 0.4 * chance(vec2(at));
  if (healing < 0.0) discard;

  // Several squares go together, for the pieces to be large enough to recognise.
  float piece = chance(floor(vec2(at) / vec2(4.0, 3.0)) + 7.0);
  vec2 push = (mark.gb * 255.0 - 128.0) / 127.0;
  vec2 from = gl_FragCoord.xy - push * square * mark.r * (1.5 + 13.0 * piece);
  gl_FragColor = texture2D(image, from / vec2(textureSize(image, 0)));

  if (chance(vec2(at) + 3.0) < 0.16) gl_FragColor = vec4(0.0);
  else if (healing < 0.05 && gl_FragColor.a > 0.5) gl_FragColor.rgb = scan;
}`;

/** The pointer cuts through what is drawn: it tears pieces off, pushes them its way, and they slide back. */
export function createCut() {
  const trail = createTrail(SQUARE);
  const uniforms = {
    trail: { value: new DataTexture(new Uint8Array(4), 1, 1) },
    image: { value: new FramebufferTexture(1, 1) },
    square: { value: SQUARE },
    scan: { value: new Color().setStyle(SCAN, '') },
  };
  const sheet = createSheet(uniforms);
  sheet.onBeforeRender = (renderer) => {
    uniforms.image.value = copyImage(renderer, uniforms.image.value);
  };

  return {
    trail,
    /** To draw after all the rest. */
    sheet,
    /** `sharpness`: how many dots the screen draws for a pixel of the page, on each side. */
    show: (screen: { width: number; height: number }, sharpness: number) => {
      trail.cover(screen);
      sheet.visible = trail.isLit();
      if (!sheet.visible) return;
      const { columns, rows, marks } = trail.grid();
      if (uniforms.trail.value.image.data !== marks) {
        uniforms.trail.value.dispose();
        uniforms.trail.value = new DataTexture(marks, columns, rows, RGBAFormat);
      }
      uniforms.trail.value.needsUpdate = true;
      uniforms.square.value = SQUARE * sharpness;
    },
    dispose: () =>
      [uniforms.trail.value, uniforms.image.value, sheet.geometry, sheet.material].forEach((part) => part.dispose()),
  };
}

function createSheet(uniforms: ShaderMaterial['uniforms']) {
  const stuff = new ShaderMaterial({
    uniforms,
    vertexShader: WHOLE_SCREEN,
    fragmentShader: CUT,
    // Why: what is transparent is drawn last. It takes the place of what is under it, holes included.
    transparent: true,
    blending: NoBlending,
    depthTest: false,
    depthWrite: false,
  });
  const sheet = new Mesh(new PlaneGeometry(2, 2), stuff);
  sheet.frustumCulled = false;
  sheet.renderOrder = OVER_EVERYTHING;
  return sheet;
}

/** What has been drawn so far, in a picture as large as the screen. */
function copyImage(renderer: WebGLRenderer, kept: FramebufferTexture): FramebufferTexture {
  const { width, height } = renderer.getDrawingBufferSize(new Vector2());
  const fits = kept.image.width === width && kept.image.height === height;
  if (!fits) kept.dispose();
  const image = fits ? kept : new FramebufferTexture(width, height);
  renderer.copyFramebufferToTexture(image);
  return image;
}
