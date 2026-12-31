import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import LastImage from './LastImage';

describe('the last image of the wheel', () => {
  it('stands where the wheel was, until the wheel goes away', () => {
    const image = document.createElement('canvas');

    const { container, unmount } = render(<LastImage image={image} />);
    expect(container).toContainElement(image);

    unmount();
    expect(image.isConnected).toBe(false);
  });
});
