import type { MountainCopy } from './copy';
import { type MenuChoice, type MenuView, type MountainScreen, offerAt, type ReadablePlace } from './mountainScreen';
import { entryAt, yearAt } from './entries';
import type { Place } from './trail';

/** What a screen reader says each time the screen changes. */
export function spokenTextOf({ place, view }: MountainScreen, copy: MountainCopy): string {
  if (view.kind === 'menu') return `${copy.menu.title}: ${menuLabelOf(view.choice, view, copy).toLowerCase()}`;
  if (view.kind === 'projects') return `${copy.projects.title}: ${copy.projects[view.choice]}`;
  if (place === 'camp') return `${copy.signs.camp}. ${copy.volvic}`;
  if (view.kind === 'trail') return nameOf(place, copy);
  return view.isAddressCopied ? copy.signs.copied : pageOf(place, view.page, copy);
}

/** A line of the menu, as it is written on the screen. */
export function menuLabelOf(choice: MenuChoice, { isMusicOn }: MenuView, { menu }: MountainCopy): string {
  return choice === 'music' && !isMusicOn ? menu['music-off'] : menu[choice];
}

/** What the A button does on a page, in a word. */
export function actionAt(place: ReadablePlace, page: number, copy: MountainCopy): string {
  const { signs } = copy;
  if (page + 1 < entryAt(place, copy).pages.length) return signs.next;
  const offer = offerAt(place);
  if (!offer) return signs.close;
  return offer.kind === 'watch-talk' ? signs.watch : signs.write;
}

function nameOf(place: Exclude<Place, 'camp'>, copy: MountainCopy): string {
  const { title } = entryAt(place, copy);
  return place === 'tent' || place === 'radio' ? title : `${yearAt(place, copy)}, ${title}`;
}

function pageOf(place: ReadablePlace, page: number, copy: MountainCopy): string {
  const { title, subtitle, pages } = entryAt(place, copy);
  const heading = page === 0 ? `${title}. ${subtitle}. ` : '';
  return `${heading}${pages[page]?.join(' ') ?? ''} A: ${actionAt(place, page, copy)}`;
}
