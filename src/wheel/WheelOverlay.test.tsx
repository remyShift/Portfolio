import { render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import LanguageProvider from '@/language/LanguageProvider';
import { modelAddress } from '@/lib/modelAddress';
// eslint-disable-next-line no-restricted-imports -- messages/ sits at the root, outside src/ and its @/ alias
import fr from '../../messages/fr.json';
import { createDraw } from './draw';
import WheelOverlay from './WheelOverlay';

// Why: only the compiler of Next can load a font of Google.
vi.mock('./fonts', () => ({ shrikhand: { variable: '' } }));

it('fetches the wheel with the page, at the address where its scene takes it, for it to come only once', () => {
  render(
    <LanguageProvider locale="fr">
      <WheelOverlay draw={createDraw('gameboy', () => 0)} words={fr.wheel} />
    </LanguageProvider>,
  );

  const model = document.head.querySelector('link[rel="preload"][as="fetch"]');
  expect(model).toHaveAttribute('href', modelAddress('/models/wheel.glb'));
});
