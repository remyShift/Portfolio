import { getImageProps } from 'next/image';
import { DoubleSide, Group, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three';
import { KICKSFOLIO_SCREENSHOT, type ProjectId, PROJECTS } from '@/content/facts';
import { PROJECTS_FROM_THE_LATEST } from '@/content/projectPeriods';
import type { Moment } from '../tour';
import { orbitAt } from './orbit';

/** In pixels: sharp enough for the third of a wide screen that a picture takes. */
const SHARPNESS = 1080;
// In the units of the avatar.
const LANDSCAPE = { width: 2.75, height: 2.06 };
const PORTRAIT = { width: 1.45, height: 3.14 };
const BEND = 0.07;

/** What is shown of a project: the screen of a phone for the app, and that of a computer for the others. */
function pictureOf(project: ProjectId) {
  if (project === 'kicksfolio') return { file: KICKSFOLIO_SCREENSHOT, ...PORTRAIT };
  return { file: PROJECTS[project].image, ...LANDSCAPE };
}

/** The pictures of the projects, which turn around the avatar. */
export function createPictures({ onPicture }: { onPicture: () => void }) {
  const group = new Group();
  const hits = PROJECTS_FROM_THE_LATEST.map((project) => createPicture(project, onPicture));
  group.add(...hits);

  return {
    group,
    /** In the order of the visit, to know which one is pressed. */
    hits,
    /** `halfWidth`: how far the screen reaches on each side of the avatar, in its units. */
    show: (moment: Moment, halfWidth: number) => {
      for (const [index, picture] of hits.entries()) {
        const { x, y, z, turn, tip, roll, size } = orbitAt(index, moment, halfWidth);
        picture.visible = size > 0;
        picture.position.set(x, y, z);
        picture.rotation.set(tip, turn, roll);
        picture.scale.setScalar(size);
      }
    },
    dispose: () =>
      hits.forEach(({ geometry, material }) => {
        geometry.dispose();
        material.map?.dispose();
        material.dispose();
      }),
  };
}

function createPicture(project: ProjectId, onPicture: () => void) {
  const { file, width, height } = pictureOf(project);
  const map = file ? loadPicture(file, onPicture) : null;
  const material = new MeshBasicMaterial({ map, side: DoubleSide, toneMapped: false });
  return new Mesh(bend(new PlaneGeometry(width, height, 24, 1)), material);
}

function loadPicture(file: string, onPicture: () => void) {
  // Why: some of these files weigh more than the whole page. Next makes them smaller.
  // Its address is the one for a screen twice as sharp, hence the half.
  const { props } = getImageProps({ src: file, alt: '', width: SHARPNESS / 2, height: SHARPNESS / 2 });
  const picture = new TextureLoader().load(props.src, onPicture);
  picture.colorSpace = SRGBColorSpace;
  // Why: it is seen at an angle, where it blurs without this.
  picture.anisotropy = 8;
  return picture;
}

/** As a poster that floats, its sides a little behind its middle. */
function bend(sheet: PlaneGeometry): PlaneGeometry {
  const position = sheet.getAttribute('position');
  for (let index = 0; index < position.count; index++) position.setZ(index, -(position.getX(index) ** 2) * BEND);
  return sheet;
}
