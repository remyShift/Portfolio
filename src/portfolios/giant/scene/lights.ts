import {
  BackSide,
  DirectionalLight,
  DoubleSide,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SphereGeometry,
} from 'three';
import { freeObject } from '@/scene/freeObject';

/** What the leather and the metal reflect: the sky at sunset, the sun, and the pale side that faces it. */
export function createSunsetRoom() {
  const scene = new Scene();
  const sky = new ShaderMaterial({
    side: BackSide,
    vertexShader:
      'varying vec3 way; void main() { way = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 way;
      void main() {
        vec3 colour = mix(vec3(0.95, 0.42, 0.2), vec3(0.5, 0.62, 0.95), smoothstep(-0.15, 0.75, way.y));
        colour = mix(vec3(0.22, 0.12, 0.2), colour, smoothstep(-0.6, 0.0, way.y));
        gl_FragColor = vec4(colour * 0.62, 1.0);
      }`,
  });
  scene.add(new Mesh(new SphereGeometry(30, 32, 16), sky));
  const glow = ([width, height]: [number, number], colour: string, strength: number) => {
    const lamp = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ color: colour, side: DoubleSide }));
    lamp.material.color.multiplyScalar(strength);
    scene.add(lamp);
    return lamp;
  };
  glow([9, 5], '#fff3df', 7).position.set(-9, 11, 9);
  glow([3, 14], '#ffd0a0', 6).position.set(15, 3, 1);
  glow([3, 12], '#cfe0ff', 4).position.set(-15, 1, 0);
  scene.children.slice(1).forEach((lamp) => lamp.lookAt(0, 0, 0));
  return { scene, dispose: () => freeObject(scene) };
}

/** The sun on his left, low and warm, and what is left of it on his other side. They go down with the camera. */
export function createLights() {
  const sun = new DirectionalLight('#fff0da', 2.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 18 });
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 4;
  sun.shadow.blurSamples = 10;
  const rim = new DirectionalLight('#ff9b5e', 2.2);
  const root = new Group();
  root.add(sun, sun.target, rim, rim.target);

  return {
    root,
    follow: (height: number) => {
      sun.position.set(-3.4, height + 5.2, 6.2);
      sun.target.position.set(0, height, 0);
      rim.position.set(6, height + 2, -2);
      rim.target.position.set(0, height, 0);
    },
    dispose: () => [sun, rim].forEach((light) => light.dispose()),
  };
}
