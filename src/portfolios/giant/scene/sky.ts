import { Group, Mesh, PlaneGeometry, ShaderMaterial } from 'three';
import { FLOOR } from './body';

const FLAT = `varying vec2 place;
void main() { place = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

/** Round heaps of cloud, from a noise folded on itself. */
const CLOUDS = `
varying vec2 place;
uniform float uTime, uSeed;
float chance(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float slow(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(chance(i), chance(i + vec2(1, 0)), f.x), mix(chance(i + vec2(0, 1)), chance(i + vec2(1, 1)), f.x), f.y);
}
// Turned at each size: the grid of the noise would show as straight edges in the clouds.
const mat2 TURNED = mat2(0.8, 0.6, -0.6, 0.8);
float mixed(vec2 p) {
  float size = 0.5, sum = 0.0;
  for (int i = 0; i < 3; i++) { sum += size * slow(p); p = TURNED * p * 2.1 + 3.7; size *= 0.5; }
  return sum;
}
float heaps(vec2 p) {
  p += 0.9 * vec2(mixed(p * 0.9 + 1.7), mixed(p * 0.9 + 8.3));
  float size = 0.5, sum = 0.0;
  for (int i = 0; i < 6; i++) {
    float fold = abs(slow(p) * 2.0 - 1.0);
    sum += size * (1.0 - sqrt(fold * fold + 0.02));
    p = TURNED * p * 2.03 + 7.1;
    size *= 0.5;
  }
  return sum;
}`;

const SKY = `${CLOUDS}
void main() {
  vec3 colour = mix(vec3(1.0, 0.45, 0.24), vec3(1.0, 0.6, 0.18), smoothstep(-7.0, 6.0, place.y));
  vec2 p = place * vec2(0.17, 0.21) + vec2(uTime * 0.006, 0.0);
  float cloud = heaps(p + vec2(3.0, 1.0)), edge = 0.62 + place.y * 0.014, lit = cloud - heaps(p + vec2(2.93, 1.09));
  float shown = smoothstep(edge - 0.06, edge + 0.2, cloud) * 0.85;
  vec3 light = mix(vec3(0.96, 0.42, 0.3), vec3(1.0, 0.9, 0.74), smoothstep(-0.1, 0.16, lit + 0.04));
  gl_FragColor = vec4(mix(colour, light, shown), 1.0);
  #include <colorspace_fragment>
}`;

const MIST = `${CLOUDS}
uniform vec2 uHalf;
uniform float uDense;
void main() {
  vec2 p = place * vec2(0.55, 0.8) + vec2(uTime * 0.012 + uSeed, uSeed);
  float cloud = heaps(p), lit = cloud - heaps(p + vec2(-0.09, 0.12));
  float inside = (1.0 - smoothstep(0.1, 1.0, abs(place.y) / uHalf.y)) * (1.0 - smoothstep(0.6, 1.0, abs(place.x) / uHalf.x));
  float shown = smoothstep(0.42, 1.0, cloud * 0.75 + inside * 0.55) * inside * uDense;
  gl_FragColor = vec4(mix(vec3(0.98, 0.58, 0.44), vec3(1.0, 0.95, 0.86), smoothstep(-0.14, 0.16, lit + 0.03)), clamp(shown, 0.0, 1.0));
  #include <colorspace_fragment>
}`;

interface Bank {
  size: [width: number, height: number];
  at: [x: number, y: number, z: number];
  dense: number;
  /** Beside him: a phone brings it closer, or it would never be seen. */
  isBeside?: boolean;
}

const BANKS: Bank[] = [
  { size: [8, 2.6], at: [-2.9, -2.3, -1.2], dense: 1.5, isBeside: true },
  { size: [7, 2], at: [3.7, -3.6, -1.2], dense: 1.4, isBeside: true },
  { size: [8, 2.4], at: [-2.9, -5, -1.2], dense: 1.4, isBeside: true },
  { size: [16, 3], at: [0, FLOOR + 0.9, -3.4], dense: 1.6 },
  { size: [9, 1.8], at: [5.4, FLOOR + 0.92, 2.4], dense: 1.2 },
  { size: [9, 1.8], at: [-5.4, FLOOR + 0.92, 2.5], dense: 1.2 },
];
const CLOSER = 0.72;

const uTime = { value: 0 };

/** A sheet that a shader paints. */
function createSheet([width, height]: Bank['size'], fragmentShader: string, uniforms: ShaderMaterial['uniforms'] = {}) {
  const material = new ShaderMaterial({
    vertexShader: FLAT,
    fragmentShader,
    uniforms: { uTime, uSeed: { value: 0 }, ...uniforms },
    depthWrite: false,
    toneMapped: false,
    transparent: fragmentShader !== SKY,
  });
  return new Mesh(new PlaneGeometry(width, height), material);
}

function createBank({ size, at, dense }: Bank, number: number) {
  const half = size.map((side) => side / 2);
  const bank = createSheet(size, MIST, {
    uSeed: { value: 1 + number * 4 },
    uHalf: { value: half },
    uDense: { value: dense },
  });
  bank.position.set(...at);
  return bank;
}

/** The sky at sunset, and the clouds that pass behind him and around his feet. */
export function createSky() {
  const sky = createSheet([60, 40], SKY);
  sky.position.z = -9;
  sky.renderOrder = -1;
  const banks = BANKS.map(createBank);
  const root = new Group();
  root.add(sky, ...banks);

  return {
    root,
    show: ({ time, height, onAPhone }: { time: number; height: number; onAPhone: boolean }) => {
      uTime.value = time;
      // Why less than the camera: the sky is far, and goes by slower than him.
      sky.position.y = height * 0.75;
      for (const [number, { at, isBeside }] of BANKS.entries()) {
        const bank = banks[number];
        if (bank && isBeside) bank.position.x = onAPhone ? at[0] * CLOSER : at[0];
      }
    },
  };
}
