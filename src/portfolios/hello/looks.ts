import type { Colour } from './colours';

export interface Look {
  /** Below 1, its opacity makes a bubble of it. Glass bends what is behind it. `vinyl.ts` says how. */
  line: { color: string; metalness: number; roughness: number; opacity: number; isGlass: boolean };
  wall: { color: string; metalness: number; envMapIntensity: number };
  /** What the line reflects. */
  room: string;
  /** How dark the shadow of the line is, from 0 to 1. */
  shadow: number;
  /** The ball that picks it, in the words of the style sheet. */
  ball: string;
}

const VINYL_WALL = { metalness: 0, envMapIntensity: 0.36 };

/** The colours of the scene. Those of the page are in its style sheet. */
export const LOOKS: Record<Colour, Look> = {
  glass: {
    line: { color: '#000000', metalness: 0, roughness: 0.05, opacity: 1, isGlass: true },
    wall: { color: '#1b3182', ...VINYL_WALL },
    room: '#6d8fd8',
    shadow: 1,
    ball: 'linear-gradient(145deg, #f2f9ff, #6fa8f0 38%, #1b3182 62%, #b9dcff)',
  },
  silver: {
    line: { color: '#e9ecf2', metalness: 1, roughness: 0.13, opacity: 1, isGlass: false },
    wall: { color: '#ff5216', ...VINYL_WALL },
    room: '#b4b9c4',
    shadow: 1,
    ball: '#e9ecf2',
  },
  bubble: {
    line: { color: '#000000', metalness: 0, roughness: 0.06, opacity: 0.22, isGlass: false },
    wall: { color: '#a2a6ad', metalness: 0.7, envMapIntensity: 0.8 },
    room: '#b4b6ba',
    shadow: 0.6,
    ball: 'conic-gradient(from 40deg, #ffd9f0, #d5e6ff, #d2fff0, #fff6cf, #ffd9f0)',
  },
};
