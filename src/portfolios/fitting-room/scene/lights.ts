import { DirectionalLight, Group, HemisphereLight } from 'three';

/** As in a photo studio: a large light on one side, a soft one on the other, and the pale floor that gives it back. */
export function createLights() {
  const key = new DirectionalLight('#ffffff', 2.1);
  key.position.set(3.5, 6, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.blurSamples = 10;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.04;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4.5, bottom: -4.5, near: 1, far: 20 });
  const back = new DirectionalLight('#dfe8ff', 1.1);
  back.position.set(-5, 3, -4);
  const lights = new Group();
  lights.add(key, key.target, back, new HemisphereLight('#ffffff', '#e6e2dc', 0.7));
  return { lights, dispose: () => [key, back].forEach((light) => light.dispose()) };
}
