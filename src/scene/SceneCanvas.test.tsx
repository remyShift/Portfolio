import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SceneCanvas from './SceneCanvas';

const OPTIONS = { camera: {}, scene: {} };

describe('SceneCanvas', () => {
  it('fills its parent without the style sheet of any portfolio, because the wheel stands over all of them', () => {
    const { container } = render(
      <SceneCanvas options={OPTIONS} onUnavailable={() => undefined}>
        {null}
      </SceneCanvas>,
    );

    expect(container.firstElementChild).toHaveStyle({ width: '100%', height: '100%', overflow: 'hidden' });
  });
});
