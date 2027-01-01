import { useEffect, useRef, useState } from 'react';
import { shuffledAt } from './shuffle';

/** In milliseconds. */
const LASTS = 420;
const EACH_IMAGE = 35;

/** The name of a button or of a link, whose letters mix up when the mouse comes over it, then settle. */
export default function ShuffledText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shuffled, setShuffled] = useState<string>();

  useEffect(() => {
    const pressed = ref.current?.closest('a, button');
    if (!pressed) return;
    let timer: number | undefined;
    const shuffle = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      window.clearInterval(timer);
      let elapsed = 0;
      const show = () => {
        const isOver = elapsed >= LASTS;
        setShuffled(isOver ? undefined : shuffledAt(text, { progress: elapsed / LASTS, roll: Math.random }));
        if (isOver) window.clearInterval(timer);
        elapsed += EACH_IMAGE;
      };
      show();
      timer = window.setInterval(show, EACH_IMAGE);
    };
    pressed.addEventListener('pointerenter', shuffle);
    return () => {
      window.clearInterval(timer);
      // Why: the name can change on the press itself, and its new letters must not wait for another shuffle.
      setShuffled(undefined);
      pressed.removeEventListener('pointerenter', shuffle);
    };
  }, [text]);

  return (
    <span ref={ref} className="relative inline-block whitespace-nowrap">
      {/* Why the real one stays: it holds the width, and it is what a screen reader says. */}
      <span className={shuffled ? 'opacity-0' : ''}>{text}</span>
      {shuffled && (
        <span aria-hidden="true" className="absolute inset-0">
          {shuffled}
        </span>
      )}
    </span>
  );
}
