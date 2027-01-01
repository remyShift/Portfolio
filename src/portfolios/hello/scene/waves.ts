import { MeshPhysicalMaterial, type WebGLProgramParametersWithUniforms } from 'three';
import type { Look } from '../looks';
import { paintOf } from './wall';

/**
 * The wall at a point: how high the vinyl is there, how far the closest weld is, and how far the point is inside its wave,
 * from 0 at the weld to 1 in the middle. `band` counts the waves from the bottom, with its slopes: a weld runs wherever it
 * falls on a whole number and a half.
 */
export const WAVES = /* glsl */ `
uniform float scrolled;
varying vec2 onTheWall;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x),
    f.y
  );
}

vec3 band(vec2 p) {
  float a = p.x * .46 + .6 + p.y * .19, b = p.x * 1.02 + p.y * .34 + 2., c = p.y * .79 + p.x * .22;
  return vec3(
    p.y * .69 + 1.15 * sin(a) + .5 * sin(b) + .4 * sin(c),
    .529 * cos(a) + .51 * cos(b) + .088 * cos(c),
    .69 + .2185 * cos(a) + .17 * cos(b) + .316 * cos(c)
  );
}

vec3 vinyl(vec2 p) {
  vec3 q = band(p);
  float weld = floor(q.x + .5), slope = sqrt(dot(q.yz, q.yz) + .07), away = q.x - weld;
  // The foot of the point on its weld, found step by step: a crease leaves the weld from there, straight.
  vec2 foot = p - q.yz * away / (slope * slope);
  for (int i = 0; i < 3; i++) {
    vec3 r = band(foot);
    foot -= r.yz * (r.x - weld) / (dot(r.yz, r.yz) + .03);
  }
  float distance = abs(away) / slope, middle = .5 / slope, flatWeld = .045;
  float inside = clamp((distance - flatWeld) / (middle - flatWeld), 0., 1.);
  float height = sqrt(1. - (1. - inside) * (1. - inside)) * middle * 1.05 / (1. + .75 * middle);
  // Creases of different lengths, where the vinyl has too much fabric for its curve.
  float reach = .10 + .34 * noise(foot * 2.3 + 7.);
  float crease = pow(clamp((noise(foot * 7.5 + 3.) * .65 + noise(foot * 17.) * .35 - .45) * 2.3, 0., 1.), 1.6);
  float fromTheWeld = max(distance - flatWeld, 0.);
  height -= .05 * crease * exp(-fromTheWeld / reach) * smoothstep(0., .06, fromTheWeld) * smoothstep(.8, .25, inside);
  height += .030 * (noise(p * 1.7) - .5) * inside;
  height += .007 * exp(-pow((distance - flatWeld * .55) / .008, 2.));
  return vec3(height, distance, inside);
}

/** Darker and deeper beside a weld. */
vec3 paintAt(float inside, vec3 colour) {
  float light = smoothstep(0., .55, inside);
  vec3 shaded = colour * mix(.66, 1., light);
  return mix(shaded * shaded * 1.05, shaded, .55 + .45 * light);
}
`;

const COLOUR = /* glsl */ `
vec2 spot = onTheWall - vec2(0., scrolled);
vec3 here = vinyl(spot);
diffuseColor.rgb = paintAt(here.z, diffuseColor.rgb);
`;

const ROUGHNESS = /* glsl */ `
float roughnessFactor = roughness + .10 * (noise(spot * 3.1) - .5) + .05 * (noise(spot * 60.) - .5);
if (here.y < .045) roughnessFactor = .62;
`;

const NORMAL = /* glsl */ `
{
  const float STEP = .0035;
  vec2 slope = vec2(vinyl(spot + vec2(STEP, 0.)).x, vinyl(spot + vec2(0., STEP)).x) - here.x;
  vec2 grain = vec2(
    noise(spot * 75. + .5) - noise(spot * 75. - vec2(.35, 0.) + .5),
    noise(spot * 75. + 9.) - noise(spot * 75. - vec2(0., .35) + 9.)
  ) * .10;
  normal = normalize(vec3(-slope / STEP - grain, 1.));
}
`;

/** Inflated waves of vinyl, welded along their edges and worked out at each pixel: no image, so nothing repeats. */
export function createWaves() {
  const scrolled = { value: 0 };
  const material = new MeshPhysicalMaterial({
    roughness: 0.54,
    clearcoat: 0.16,
    clearcoatRoughness: 0.5,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { scrolled });
    drawWaves(shader);
  };
  return {
    material,
    paint: ({ color, ...matter }: Look['wall']) => material.setValues({ ...matter, color: paintOf(color) }),
    /** In the units of the scene: the waves go up with the page. */
    scrollTo: (distance: number) => {
      scrolled.value = distance;
    },
  };
}

function drawWaves(shader: WebGLProgramParametersWithUniforms) {
  const after = (chunk: string, code: string) => `#include <${chunk}>\n${code}`;
  Object.assign(shader, {
    vertexShader: shader.vertexShader
      .replace('#include <common>', after('common', 'varying vec2 onTheWall;'))
      .replace('#include <begin_vertex>', after('begin_vertex', 'onTheWall = (modelMatrix * vec4(position, 1.)).xy;')),
    fragmentShader: shader.fragmentShader
      .replace('#include <common>', after('common', WAVES))
      .replace('#include <map_fragment>', COLOUR)
      .replace('#include <roughnessmap_fragment>', ROUGHNESS)
      .replace('#include <normal_fragment_maps>', NORMAL),
  });
}
