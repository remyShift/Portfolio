/** On the screen, in pixels. */
export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** What answers the pointer and the keyboard where the scene prints it: a tag, its link, a patch, the note. */
export type SpotId = `${'tag' | 'link' | 'patch'}:${string}` | 'note';

export interface Spots {
  /** Returns what stops moving it. */
  follow: (id: SpotId, element: HTMLElement) => () => void;
  /** Over this box, or nowhere. */
  lay: (id: SpotId, box: Box | null) => void;
}

/** Why real links and buttons over the picture: they open in a new tab, take the focus and speak to a screen reader. */
export function createSpots(): Spots {
  const elements = new Map<SpotId, HTMLElement>();
  return {
    follow: (id, element) => {
      elements.set(id, element);
      return () => {
        if (elements.get(id) === element) elements.delete(id);
      };
    },
    lay: (id, box) => {
      const element = elements.get(id);
      if (!element) return;
      element.toggleAttribute('data-shown', box !== null);
      if (!box) return;
      const { left, top, width, height } = box;
      Object.assign(element.style, { translate: `${left}px ${top}px`, width: `${width}px`, height: `${height}px` });
    },
  };
}
