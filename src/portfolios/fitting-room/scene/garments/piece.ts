import type { BufferGeometry } from 'three';
import type { JointName } from '../skeleton';

/** A part of a garment, which follows a joint. */
export interface Piece {
  joint: JointName;
  shape: BufferGeometry;
  /** In the colour of the garment, or in the white of the zips, the laces and the soles. */
  stuff: 'fabric' | 'trim';
}

export function fabric(joint: JointName, ...shapes: BufferGeometry[]): Piece[] {
  return shapes.map((shape) => ({ joint, shape, stuff: 'fabric' }));
}

export function trim(joint: JointName, ...shapes: BufferGeometry[]): Piece[] {
  return shapes.map((shape) => ({ joint, shape, stuff: 'trim' }));
}
