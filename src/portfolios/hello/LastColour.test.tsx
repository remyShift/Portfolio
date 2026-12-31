import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { createColourChoice } from './colours';
import LastColour from './LastColour';

/** What the browser does with the page of the server, before React comes. */
function openPage() {
  document.body.innerHTML = renderToString(
    <main data-colour="silver">
      <LastColour />
    </main>,
  );
  const written = document.querySelector('script')!;
  // Why another one: a browser does not run the script of an `innerHTML`.
  const script = document.createElement('script');
  script.textContent = written.textContent;
  written.replaceWith(script);
  return document.querySelector('main')!;
}

describe('the colour of the last visit', () => {
  afterEach(() => localStorage.clear());

  it('is there before React, and only when the site knows it', () => {
    expect(openPage()).toHaveAttribute('data-colour', 'silver');

    createColourChoice().pick('cobalt');
    expect(openPage()).toHaveAttribute('data-colour', 'cobalt');

    localStorage.setItem('hello-colour', 'pink');
    expect(openPage()).toHaveAttribute('data-colour', 'silver');
  });
});
