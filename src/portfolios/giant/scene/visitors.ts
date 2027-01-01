import {
  AdditiveBlending,
  CircleGeometry,
  ConeGeometry,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  type Object3D,
  SpotLight,
} from 'three';
import type { Moment } from '../tour';
import { type Flight, helicopterAt, parachuteAt } from './flights';
import type { Screen } from './framing';

/** On the helicopter, whose length is 1. `models/giant/helicopter.py` puts them there. */
const MAST = [0, 0.224, -0.04] as const;
const LAMP = [0, -0.139, 0.19] as const;
const BEAM = { long: 1.5, wide: 0.22 };
/** In radians by second: real blades would only be a blur. */
const ROTOR = 21;
const NOSE_DOWN = 0.14;

/** Who comes to see him: Volvic under his parachute, and the police. They have a model of their own, which comes before all that he wears further down. */
export function createVisitors(model: Object3D) {
  const volvic = gather(model, /^Volvic/);
  const police = createPolice(model);
  const root = new Group();
  root.add(volvic, police.group);
  model.add(root);
  // Why: they come from out of the screen, and sending them to the graphics card only then would stop the image.
  root.traverse((part) => Object.assign(part, { frustumCulled: false }));

  return {
    root: model,
    show: (moment: Pick<Moment, 'place' | 'time' | 'arrived' | 'flying' | 'round'>, screen: Screen) => {
      const falling = parachuteAt(moment, screen);
      place(volvic, falling);
      volvic.rotation.set(0, falling.face, falling.tilt);
      police.show(moment, screen);
    },
    carry: police.carry,
    dispose: police.dispose,
  };
}

function createPolice(model: Object3D) {
  const group = gather(model, /^(Helicopter|Beacons)/);
  const rotor = gather(model, /^Rotor$/);
  rotor.name = 'Rotor';
  rotor.position.set(...MAST);
  const blur = new Mesh(
    new CircleGeometry(0.47, 40).rotateX(-Math.PI / 2),
    new MeshBasicMaterial({ color: '#2a2630', transparent: true, opacity: 0.13, depthWrite: false, side: 2 }),
  );
  rotor.add(blur);
  const beacons = new MeshStandardMaterial({ color: '#2f6bff', emissive: '#2f7dff', roughness: 0.3 });
  const lit = group.getObjectByName('Beacons');
  if (lit instanceof Mesh) lit.material = beacons;
  const beam = createBeam();
  group.add(rotor, beam);
  group.rotation.order = 'YXZ';

  return {
    group,
    /** Takes the searchlight on board. Why not at once: it would leave the scene where it waits, and prepare every shader again. */
    carry: (light: SpotLight) => {
      light.position.set(...LAMP);
      light.target.position.set(LAMP[0], LAMP[1], LAMP[2] + 1);
      group.add(light, light.target);
    },
    show: (moment: Pick<Moment, 'place' | 'time' | 'arrived' | 'flying' | 'round'>, screen: Screen) => {
      const { turn, ...flight } = helicopterAt(moment, screen);
      const { time } = moment;
      place(group, flight);
      group.rotation.set(NOSE_DOWN, turn, Math.sin(time * 0.8) * 0.07);
      rotor.rotation.y = time * ROTOR;
      // Two short flashes, then a rest.
      beacons.emissiveIntensity = (time * 1.2) % 1 < 0.35 && (time * 7.2) % 1 < 0.6 ? 7 : 0.4;
    },
    dispose: () => {
      for (const { geometry, material } of [blur, beam]) [geometry, material].forEach((used) => used.dispose());
      beacons.dispose();
    },
  };
}

/** The pieces of the model with these names, in one group that moves them together. */
function gather(model: Object3D, names: RegExp): Group {
  const pieces: Object3D[] = [];
  model.traverse((piece) => {
    if (piece instanceof Mesh && names.test(piece.name)) pieces.push(piece);
  });
  return new Group().add(...pieces);
}

function place(visitor: Group, { x, y, z, size }: Flight) {
  visitor.position.set(x, y, z);
  visitor.scale.setScalar(size);
}

/** The light that it points at him, seen in the haze. */
function createBeam() {
  const cone = new ConeGeometry(BEAM.wide, BEAM.long, 32, 1, true)
    .translate(0, -BEAM.long / 2, 0)
    .rotateX(-Math.PI / 2);
  const fading = Array.from(cone.getAttribute('uv').array)
    .filter((_, number) => number % 2)
    .flatMap((near) => [1, 0.96, 0.86, near]);
  cone.setAttribute('color', new Float32BufferAttribute(fading, 4));
  const haze = new MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.3,
    blending: AdditiveBlending,
    depthWrite: false,
    side: 2,
  });
  const beam = new Mesh(cone, haze);
  beam.position.set(...LAMP);
  return beam;
}

/** The light of the helicopter. It waits far over him: a light that comes late would prepare every shader again. */
export function createSearchlight() {
  const light = new SpotLight('#fff1d6', 9, 0, 0.16, 0.7);
  light.position.y = 50;
  light.target.position.y = 51;
  return light;
}
