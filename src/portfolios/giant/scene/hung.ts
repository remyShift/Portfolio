import { ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, Path, Shape, type Texture, TorusGeometry } from 'three';

export const METAL = { color: '#e4e8ee', metalness: 0.78, roughness: 0.34 };
const CARD = { round: 0.05, corner: 0.17, hole: 0.12, thick: 0.018 };

export interface Card {
  /** Held at its top, in the middle: it swings around there. */
  group: Group;
  /** Prints something else on it. */
  print: (texture: Texture) => void;
}

/** A tag of thick paper, with its eyelet. */
export function createCard({ width, height }: { width: number; height: number }): Card {
  const paper = new MeshStandardMaterial({
    color: '#ffffff',
    roughness: 0.85,
    emissive: '#ffffff',
    emissiveIntensity: 0.4,
  });
  const sheet = new Mesh(cutOut(width, height), paper);
  const eyelet = new Mesh(new TorusGeometry(0.045, 0.014, 12, 30), new MeshStandardMaterial(METAL));
  eyelet.position.set(0, -CARD.hole, 0.02);
  sheet.castShadow = sheet.receiveShadow = true;
  const group = new Group();
  group.add(sheet, eyelet);
  return {
    group,
    print: (texture) => {
      paper.map?.dispose();
      paper.map = paper.emissiveMap = texture;
      paper.needsUpdate = true;
    },
  };
}

/** A label with its two top corners cut, and a hole for its string. */
function cutOut(width: number, height: number) {
  const { round, corner, hole, thick } = CARD;
  const half = width / 2;
  const shape = new Shape();
  shape.moveTo(round - half, -height);
  shape.lineTo(half - round, -height);
  shape.quadraticCurveTo(half, -height, half, round - height);
  shape.lineTo(half, -corner);
  shape.lineTo(half - corner, 0);
  shape.lineTo(corner - half, 0);
  shape.lineTo(-half, -corner);
  shape.lineTo(-half, round - height);
  shape.quadraticCurveTo(-half, -height, round - half, -height);
  shape.holes.push(new Path().absellipse(0, -hole, 0.035, 0.035, 0, Math.PI * 2));
  const geometry = new ExtrudeGeometry(shape, { depth: thick, bevelEnabled: false, curveSegments: 24 });
  const [position, uv] = [geometry.getAttribute('position'), geometry.getAttribute('uv')];
  for (let point = 0; point < position.count; point++) {
    uv.setXY(point, position.getX(point) / width + 0.5, position.getY(point) / height + 1);
  }
  return geometry;
}
