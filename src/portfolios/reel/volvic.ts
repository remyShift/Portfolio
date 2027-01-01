/** What Volvic, the cat of Rémy, does with the letters of a frame. */
export type Pose = 'asleep' | 'walking' | 'fromBehind' | 'peeking' | 'touching' | 'dropping' | 'leaving';

// Why the two tries at 42 go together: he touches the full stop of one "NON.", and it has fallen on the next.
const POSES: Partial<Record<string, Pose>> = {
  spash: 'walking',
  'le-wagon': 'fromBehind',
  ada: 'peeking',
  'second-piscine': 'touching',
  'first-piscine': 'dropping',
  maximo: 'fromBehind',
  'to-be-continued': 'leaving',
};

/** He sleeps on his own on the letters of the opening, and of a step added since. */
export function poseOn(frame: string): Pose {
  return POSES[frame] ?? 'asleep';
}
