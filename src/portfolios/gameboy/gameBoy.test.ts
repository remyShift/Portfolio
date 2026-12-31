import { beforeEach, describe, expect, it } from 'vitest';
import { musicSwitch } from '@/lib/audioSettings';
import type { Button } from './buttons';
import { createGameBoy, type GameBoy } from './gameBoy';
import { mountainCopyIn } from './mountain/copy';
import type { ShownProject } from './mountain/mountainScreen';
import { CAREER_STEPS, type CareerStep } from './mountain/trail';

// Why: the career goes on, and a new step in experiences.json is the first one down the trail.
const [LATEST] = CAREER_STEPS as [CareerStep];

const LONG_ENOUGH_TO_LAND = 10;

function press({ buttons }: GameBoy, ...pressed: Button[]) {
  for (const button of pressed) {
    buttons.hold('finger', button);
    buttons.release('finger');
  }
}

function insert({ cartridges }: GameBoy, project: ShownProject) {
  cartridges.pressCartridge(project);
  cartridges.advance(LONG_ENOUGH_TO_LAND);
}

describe('the buttons of the console', () => {
  it('play on the screen', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'down');

    expect(gameBoy.mountain.screen.get().place).toBe(LATEST);
  });

  it('do nothing on a screen that is off, until it lights up again', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'light');
    press(gameBoy, 'down');
    expect(gameBoy.mountain.screen.get().place).toBe('camp');

    press(gameBoy, 'light');
    press(gameBoy, 'down');
    expect(gameBoy.mountain.screen.get().place).toBe(LATEST);
  });
});

describe('the music of the console', () => {
  beforeEach(() => musicSwitch.switchTo(true));

  it.each(['a', 'down', 'start'] as const)('starts with the first button pressed, here %s', (button) => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));
    expect(gameBoy.music.state.get()).toBe('silent');

    press(gameBoy, button);

    expect(gameBoy.music.state.get()).toBe('playing');
  });

  it('stops when the console is turned off', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));
    press(gameBoy, 'a');

    press(gameBoy, 'light');

    expect(gameBoy.music.state.get()).toBe('silent');
  });

  it.each(['a', 'down', 'start'] as const)(
    'stays silent while the console is off, whatever is pressed, here %s',
    (button) => {
      const gameBoy = createGameBoy(mountainCopyIn('en'));

      press(gameBoy, 'light', button);

      expect(gameBoy.music.state.get()).toBe('silent');
    },
  );

  it('starts again when the console is turned on again', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'a', 'light', 'light');

    expect(gameBoy.music.state.get()).toBe('playing');
  });

  it('stays off when the console is turned on again, for a visitor who turned it off from the menu', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));
    press(gameBoy, 'start', 'down', 'down', 'down', 'down', 'a');

    press(gameBoy, 'light', 'light');

    expect(gameBoy.music.state.get()).toBe('silent');
  });

  it('is turned off from the menu, which tells so when it opens again', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    press(gameBoy, 'start', 'down', 'down', 'down', 'down', 'a');
    expect(gameBoy.music.state.get()).toBe('silent');

    press(gameBoy, 'start', 'start');
    expect(gameBoy.mountain.screen.get().view).toMatchObject({ kind: 'menu', isMusicOn: false });
  });
});

describe('the cartridges of the console', () => {
  let gameBoy: GameBoy;

  beforeEach(() => {
    gameBoy = createGameBoy(mountainCopyIn('en'));
  });

  it('go in from the menu too', () => {
    press(gameBoy, 'start', 'a', 'down', 'a');

    expect(gameBoy.cartridges.deck.get().wanted).toBe('kasten');
  });

  it('take the buttons, and give them back with the mountain as it was', () => {
    press(gameBoy, 'down', 'a');
    const left = gameBoy.mountain.screen.get();

    insert(gameBoy, 'enigma');
    press(gameBoy, 'a', 'right', 'b');
    expect(gameBoy.mountain.screen.get()).toBe(left);

    press(gameBoy, 'b');
    expect(gameBoy.mountain.screen.get().view).toEqual({ kind: 'trail' });
  });

  it('go out with Start, which opens the menu of the mountain', () => {
    insert(gameBoy, 'enigma');
    press(gameBoy, 'start');

    expect(gameBoy.cartridges.deck.get().wanted).toBeNull();
    expect(gameBoy.mountain.screen.get().view).toMatchObject({ kind: 'menu', choice: 'projects' });
  });

  it('turn the screen on when a project starts', () => {
    press(gameBoy, 'light');
    insert(gameBoy, 'enigma');

    expect(gameBoy.screen.get().isLit).toBe(true);
  });
});

describe('a cartridge that starts', () => {
  beforeEach(() => musicSwitch.switchTo(true));

  it('brings the music back with the light of a console that was off', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));
    press(gameBoy, 'a', 'light');

    insert(gameBoy, 'enigma');

    expect(gameBoy.music.state.get()).toBe('playing');
  });

  it('starts no music by itself in a console that was on, before any button is pressed', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));

    insert(gameBoy, 'enigma');

    expect(gameBoy.music.state.get()).toBe('silent');
  });
});

describe('the words of the console in another language', () => {
  const SHORTER = mountainCopyIn('en');
  const LONGER = mountainCopyIn('fr');
  let gameBoy: GameBoy;

  beforeEach(() => {
    gameBoy = createGameBoy(LONGER);
  });

  it('change where the visitor is: the same place, and the same page', () => {
    press(gameBoy, 'down', 'a', 'a');
    const left = gameBoy.mountain.screen.get();

    gameBoy.translate(SHORTER);

    expect(gameBoy.copy.get()).toBe(SHORTER);
    expect(gameBoy.mountain.screen.get()).toBe(left);
  });

  it('leave the cartridge in the slot, on its last page when it takes fewer of them', () => {
    insert(gameBoy, 'kasten');
    press(gameBoy, 'a', 'right', 'right', 'right');
    expect(gameBoy.cartridges.screen.get()?.view).toEqual({
      kind: 'reading',
      page: LONGER.cartridges.kasten.length - 1,
    });

    gameBoy.translate(SHORTER);

    expect(gameBoy.cartridges.screen.get()).toEqual({
      project: 'kasten',
      view: { kind: 'reading', page: SHORTER.cartridges.kasten.length - 1 },
    });
  });

  it.each([
    { pages: 'as many', pressed: ['a'] },
    { pages: 'fewer', pressed: ['a', 'right', 'right', 'right'] },
  ] as const)('leave the light off when the text in view takes $pages pages', ({ pressed }) => {
    insert(gameBoy, 'kasten');
    press(gameBoy, ...pressed, 'light');
    expect(gameBoy.screen.get().isLit).toBe(false);

    gameBoy.translate(SHORTER);

    expect(gameBoy.screen.get().isLit).toBe(false);
  });

  it('count their own pages from then on', () => {
    gameBoy.translate(SHORTER);
    insert(gameBoy, 'kasten');

    press(gameBoy, 'a', 'right', 'right', 'right', 'right');

    expect(gameBoy.cartridges.screen.get()?.view).toEqual({
      kind: 'reading',
      page: SHORTER.cartridges.kasten.length - 1,
    });
  });
});
