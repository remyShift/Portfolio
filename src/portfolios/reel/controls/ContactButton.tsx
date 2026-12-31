import type { ReelWords } from '../reelWords';
import type { Tour } from '../tour';
import { NAVIGATION_WORD } from './styles';

/** Goes straight to the end of the film, where the email is. */
export default function ContactButton({ tour, reel }: { tour: Tour; reel: ReelWords }) {
  const ending = reel.frames.at(-1) ?? reel.frames[0];
  return (
    <button type="button" className={NAVIGATION_WORD} onClick={() => tour.goTo(ending.id)}>
      {reel.controls.contact}
    </button>
  );
}
