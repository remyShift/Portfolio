import { type FrameWords, type ReelWords } from '../reelWords';
import type { Tour } from '../tour';
import { NAVIGATION_WORD } from './styles';

/** Goes straight to the first project, the first step or the end of the film. */
export default function ReelMenu({ tour, reel }: { tour: Tour; reel: ReelWords }) {
  const { frames, controls } = reel;
  const places: { label: string; kind: FrameWords['kind'] }[] = [
    { label: controls.projects, kind: 'project' },
    { label: controls.career, kind: 'step' },
    { label: controls.contact, kind: 'ending' },
  ];
  return places.map(({ label, kind }) => {
    const frame = frames.find((candidate) => candidate.kind === kind);
    return (
      frame && (
        <button key={kind} type="button" className={NAVIGATION_WORD} onClick={() => tour.goTo(frame.id)}>
          {label}
        </button>
      )
    );
  });
}
