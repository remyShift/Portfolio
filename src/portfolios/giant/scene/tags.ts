import { CylinderGeometry, Group, MathUtils, Mesh, MeshStandardMaterial } from 'three';
import { tagAt } from '../jacket';
import type { Tag } from '../giantWords';
import type { Moment } from '../tour';
import { createCard } from './hung';

export const TAG = { width: 1.06, height: 1.45 };
const TOP = 1.24;
const [COMES_FROM, FALLS_TO] = [2.6, 3.4];

/** The projects, hung in front of the open jacket. */
export function createTags(tags: readonly Pick<Tag, 'project' | 'link'>[]) {
  const root = new Group();
  const all = tags.map(({ project, link }) => {
    const card = createCard(TAG);
    card.group.add(createString());
    return { project, hasLink: link !== undefined, ...card };
  });
  root.add(...all.map(({ group }) => group));

  return {
    root,
    all,
    show: ({ place, swing, time }: Moment, lifted: string | null = null) => {
      for (const [number, { group, project }] of all.entries()) {
        const { isShown, above, below } = tagAt(number, place, { isLast: number === all.length - 1 });
        const forward = project === lifted ? 0.06 : 0;
        // Why: the sides of the jacket roll in front of it as they open.
        const outOfTheJacket = MathUtils.lerp(1.12, 1, above);
        const [turn, lean] = [
          Math.sin(time * 0.7 + number) * 0.07 + swing * 0.3,
          swing * 0.28 + Math.sin(time * 1.1 + number) * 0.014,
        ];
        group.visible = isShown;
        group.position.set(0, TOP + above * COMES_FROM - below * FALLS_TO, outOfTheJacket + forward);
        group.rotation.set(-0.03, turn, lean);
      }
    },
  };
}

/** As long as it takes to hang from over the screen. */
function createString() {
  const string = new Mesh(new CylinderGeometry(0.011, 0.011, 4, 8), new MeshStandardMaterial({ color: '#fff4dc' }));
  string.position.set(0, 1.9, 0.02);
  return string;
}
