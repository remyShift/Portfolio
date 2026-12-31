const WAYS: Partial<Record<string, 1 | -1>> = { ArrowDown: 1, ArrowUp: -1 };

/** Whether the answer that is being read is higher than the screen, with more to read the way of this key. */
export function scrollsAnswer(key: string): boolean {
  const way = WAYS[key];
  const side = document.activeElement?.closest<HTMLElement>('[data-side]');
  // Why the outline: the focus stays in an answer after the rope has covered it.
  if (!way || !side?.style.getPropertyValue('--outline')) return false;
  return [...side.children].some((content) => canScroll(content, way));
}

function canScroll({ scrollTop, scrollHeight, clientHeight }: Element, way: 1 | -1): boolean {
  // Why a whole pixel: a zoomed page scrolls by fractions of one, and never quite reaches the end.
  return way < 0 ? scrollTop >= 1 : scrollHeight - clientHeight - scrollTop >= 1;
}
