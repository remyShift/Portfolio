import { type Material, Mesh, type Object3D } from 'three';
import { FLOOR } from './body';
import { layPanel } from './panels';

/** Where a part of the city stands, and how large it is. `models/giant/city.py` builds the houses around them. */
interface Place {
  x: number;
  z: number;
  size: number;
}

const HILL: Record<'wide' | 'upright', Place> = {
  wide: { x: -2.72, z: -1.7, size: 1.35 },
  upright: { x: -0.95, z: 3, size: 0.74 },
};
const TOWERS: typeof HILL = { wide: { x: 2.8, z: -1.7, size: 1.3 }, upright: { x: 1.32, z: 2.7, size: 0.8 } };
const NAME: typeof HILL = { wide: { x: -1.68, z: 2, size: 0.66 }, upright: { x: 0.1, z: 3.72, size: 0.92 } };

const PANEL = /^(Left|Right)(Side|Lining|Facing|Pocket|Welt|Teeth|Tape)$/;
/** What lies flat, or under something else, and throws no shadow that anyone sees. */
const WITHOUT_SHADOW = /^(Ground|Rivers|Hoodie|Badge|Neck|Signs|LeftTeeth|RightTeeth)$/;

/** Everything he wears and the city at his feet, from the model. */
export function createOutfit(root: Object3D) {
  const zip = { height: { value: 0 } };
  const laid: Mesh[] = [];
  root.traverse((part) => {
    if (!(part instanceof Mesh)) return;
    Object.assign(part, { castShadow: !WITHOUT_SHADOW.test(part.name), receiveShadow: true });
    const [, side] = PANEL.exec(part.name) ?? (part.name === 'Signs' ? [part.name, 'Left'] : []);
    if (!side) return;
    layPanel(part, side === 'Right' ? 1 : -1, zip);
    laid.push(part);
  });

  return {
    root,
    openTo: (height: number) => {
      zip.height.value = height;
    },
    /** Puts the city where the screen sees it. */
    fit: (onAPhone: boolean) => {
      const screen = onAPhone ? 'upright' : 'wide';
      for (const part of root.children) {
        if (part.name === 'Hill') stand(part, HILL[screen]);
        // The cat sleeps on the letters.
        if (part.name === 'Name' || part.name === 'Volvic') stand(part, NAME[screen]);
        if (part.name.startsWith('Tower')) stand(part, TOWERS[screen]);
        if (part.name.startsWith('Wide')) part.visible = screen === 'wide';
        if (part.name.startsWith('Upright')) part.visible = screen === 'upright';
      }
    },
    dispose: () => laid.forEach(({ material, customDepthMaterial }) => freeAll(material, customDepthMaterial)),
  };
}

function stand(part: Object3D, { x, z, size }: Place) {
  part.position.set(x, FLOOR, z);
  part.scale.setScalar(size);
}

function freeAll(...materials: (Material | Material[] | undefined)[]) {
  materials.flat().forEach((material) => material?.dispose());
}
