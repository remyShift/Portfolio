import { EMAIL_ADDRESS } from '@/content/facts';
import { type LinkFocus, useLinkFocus } from '@/scene/useLinkFocus';
import type { FrameWords, ReelWords } from './reelWords';

interface TextVersionProps {
  reel: ReelWords;
  /** On the page when the reel cannot be. Otherwise read only by screen readers, and on a page without JavaScript. */
  isShown: boolean;
}

const HIDDEN_BY_THE_REEL = 'sr-only noscript:not-sr-only';
const LINK = 'inline-flex min-h-11 items-center justify-self-start font-bold underline underline-offset-4';

/** Everything that the film tells, in the same words and in its order. */
export default function TextVersion({ reel, isShown }: TextVersionProps) {
  const [opening, ...frames] = reel.frames;
  // Why: each link is on the sheet of its frame, or beside the last one.
  const focus = useLinkFocus({ isShown });
  return (
    <div className={isShown ? '' : HIDDEN_BY_THE_REEL}>
      <div className="mx-auto grid max-w-xl gap-10 px-4 pb-16 text-lg leading-snug">
        <p>{opening.text}</p>
        <p>{reel.volvic}</p>
        <ol className="grid gap-10">
          {frames.map((frame) => (
            <li key={frame.id}>
              <FrameInWords frame={frame} focus={focus} />
            </li>
          ))}
        </ol>
        <a href={`mailto:${EMAIL_ADDRESS}`} className={LINK} {...focus}>
          {EMAIL_ADDRESS}
        </a>
      </div>
    </div>
  );
}

function FrameInWords({ frame, focus }: { frame: FrameWords; focus: LinkFocus }) {
  const { title, dates, text, story, stacks, link } = frame;
  return (
    <article className="grid gap-2">
      <h2 className="font-display text-3xl leading-none">{title}</h2>
      {dates && <p className="font-bold">{dates}</p>}
      <p>{story || text}</p>
      {stacks && <p className="font-bold">{stacks}</p>}
      {link && (
        <a href={link.url} className={LINK} {...focus}>
          {link.label}
        </a>
      )}
    </article>
  );
}
