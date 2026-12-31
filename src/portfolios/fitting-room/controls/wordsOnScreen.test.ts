import { expect, it, vi } from 'vitest';
import { createWordsOnScreen } from './wordsOnScreen';

it('says where the words of a stop start, and when it changes', () => {
  const resized: (() => void)[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(listener: () => void) {
        resized.push(listener);
      }
      observe() {}
      disconnect() {}
    },
  );
  const words = createWordsOnScreen();
  const onChange = vi.fn();
  words.onChange(onChange);
  const element = document.createElement('section');
  vi.spyOn(element, 'offsetTop', 'get').mockReturnValue(420);

  words.follow('kasten', element);
  resized.forEach((tell) => tell());

  expect(words.topOf('kasten')).toBe(420);
  expect(onChange).toHaveBeenCalledOnce();
  vi.unstubAllGlobals();
});
