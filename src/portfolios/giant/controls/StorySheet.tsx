import { useId, useRef } from 'react';
import { useModal } from '@/scene/useModal';
import type { Patch, Tag } from '../giantWords';
import { BUTTON } from './styles';

/** What a tag or a patch tells once it is open. */
export type Story = Pick<Patch, 'title' | 'months' | 'story' | 'link'> & Partial<Pick<Tag, 'stack'>>;

interface StorySheetProps {
  story: Story | null;
  closeLabel: string;
  onClose: () => void;
}

/** A piece of linen with its red seam, over the giant. */
export default function StorySheet({ story, closeLabel, onClose }: StorySheetProps) {
  const sheetRef = useRef<HTMLDialogElement>(null);
  const titleRef = useModal(sheetRef, { isOpen: story !== null });
  const titleId = useId();

  return (
    <dialog
      ref={sheetRef}
      aria-labelledby={titleId}
      onClose={onClose}
      // The veil around the sheet belongs to the dialog.
      onClick={({ target, currentTarget }) => target === currentTarget && onClose()}
      className="bg-linen text-ink outline-thread backdrop:bg-ink/60 m-auto max-h-[84svh] w-[min(92vw,35rem)] overflow-y-auto overscroll-contain rounded-2xl outline-3 -outline-offset-14 outline-dashed"
    >
      {story && (
        <div className="grid gap-4 px-8 py-9">
          <h2
            id={titleId}
            ref={titleRef}
            tabIndex={-1}
            className="font-display text-[clamp(1.6rem,6vw,2.25rem)] leading-tight text-balance outline-none"
          >
            {story.title}
          </h2>
          <p className="text-wine font-bold">{story.months}</p>
          <p className="text-lg leading-relaxed whitespace-pre-line">{story.story}</p>
          {story.stack && <p className="font-bold">{story.stack}</p>}
          <div className="flex flex-wrap gap-3 pt-2">
            {story.link && (
              <a href={story.link.url} target="_blank" rel="noopener" className={`${BUTTON} bg-wine text-cream`}>
                {story.link.label}
              </a>
            )}
            <button type="button" onClick={onClose} className={`${BUTTON} bg-ink text-cream cursor-pointer`}>
              {closeLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
