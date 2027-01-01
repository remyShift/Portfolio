import { CatmullRomCurve3, MathUtils, Mesh, MeshStandardMaterial, TubeGeometry, Vector3 } from 'three';
import type { Moment } from '../tour';
import { FLOOR } from './body';
import { createCard } from './hung';

export const NOTE = { width: 1.12, height: 1.12 };

interface Where {
  /** The last stop. */
  shoes: number;
  onAPhone: boolean;
}

/** The last words, tied to the laces of both shoes. */
export function createNote() {
  const card = createCard(NOTE);
  const { group } = card;
  const thread = new MeshStandardMaterial({ color: '#fbf3df', roughness: 0.9 });
  for (const side of [-1, 1]) {
    const way = [
      [0, -0.12, 0.02],
      [side * 0.12, 0.02, 0],
      [side * 0.5, 0.06, -0.3],
      [side * 0.9, -0.2, -0.62],
    ].map(([x, y, z]) => new Vector3(x, y, z));
    group.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(way), 20, 0.012, 6), thread));
  }
  return {
    ...card,
    show: ({ place, swing, time }: Moment, { shoes, onAPhone }: Where) => {
      // Why not before: it would hide the last patches, just over it.
      const arrival = MathUtils.smoothstep(place, shoes - 0.75, shoes - 0.2);
      group.visible = arrival > 0;
      group.position.set(0, FLOOR + (onAPhone ? 2.05 : 1.45), 1.75);
      // Larger on a phone, for its button to be as large as a finger.
      group.scale.setScalar(arrival * (onAPhone ? 1.5 : 1));
      group.rotation.set(-0.45, 0, Math.sin(time * 1.1) * 0.02 + swing * 0.15);
    },
  };
}
