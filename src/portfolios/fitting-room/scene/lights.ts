import { DirectionalLight, Group, HemisphereLight } from 'three';

/**
 * As in a photo studio: a large light on one side, so that the folds and the muscles stand out,
 * a soft one behind him, and little from everywhere else.
 */
export function createLights() {
  const key = new DirectionalLight('#fffcf8', 2.7);
  key.position.set(5.2, 6, 3.4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.blurSamples = 10;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.04;
  Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4.5, bottom: -4.5, near: 1, far: 20 });
  const back = new DirectionalLight('#dfe8ff', 1.2);
  back.position.set(-5, 3, -4);
  const lights = new Group();
  lights.add(key, key.target, back, new HemisphereLight('#ffffff', '#dcd6d0', 0.3));
  return { lights, dispose: () => [key, back].forEach((light) => light.dispose()) };
}
