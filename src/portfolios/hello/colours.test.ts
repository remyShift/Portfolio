import { beforeEach, describe, expect, it } from 'vitest';
import { createColourChoice } from './colours';

describe('the colour of the line', () => {
  beforeEach(() => localStorage.clear());

  it('is silver until the visitor picks another one, which is still there at the next visit', () => {
    const choice = createColourChoice();
    choice.restore();
    expect(choice.colour.get()).toBe('silver');

    choice.pick('glass');
    expect(choice.colour.get()).toBe('glass');

    const nextVisit = createColourChoice();
    nextVisit.restore();
    expect(nextVisit.colour.get()).toBe('glass');
  });

  it('is silver when what the browser kept is not one of the colours', () => {
    localStorage.setItem('hello-colour', 'pink');
    const choice = createColourChoice();

    choice.restore();

    expect(choice.colour.get()).toBe('silver');
  });
});
