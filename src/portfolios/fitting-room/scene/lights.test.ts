import { DirectionalLight, HemisphereLight } from 'three';
import { describe, expect, it } from 'vitest';
import { createLights } from './lights';

describe('the lights on the avatar', () => {
  it('come from one side first: lit from everywhere, a fold or a muscle would be flat', () => {
    const [key, back, around] = createLights().lights.children.filter(
      (node) => node instanceof DirectionalLight || node instanceof HemisphereLight,
    );

    expect(key!.intensity).toBeGreaterThan(back!.intensity + around!.intensity);
    expect(key!.position.x).toBeGreaterThan(key!.position.z);
  });
});
