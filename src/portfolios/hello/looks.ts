import type { Colour } from './colours';

export interface Look {
  line: { color: string; metalness: number; roughness: number };
  wall: string;
  /** What the line reflects. */
  room: string;
}

/** The colours of the scene. Those of the page are in its style sheet. */
export const LOOKS: Record<Colour, Look> = {
  silver: { line: { color: '#e9ecf2', metalness: 1, roughness: 0.13 }, wall: '#ff5216', room: '#b4b9c4' },
  red: { line: { color: '#f0200c', metalness: 0, roughness: 0.16 }, wall: '#aebdf2', room: '#aebdf2' },
  cobalt: { line: { color: '#0b2ff0', metalness: 0, roughness: 0.16 }, wall: '#dcdbd5', room: '#dcdbd5' },
};
