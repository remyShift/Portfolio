import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isAudioUnlocked } from '@/lib/retroAudio';
import { createGameBoy } from '../gameBoy';
import { mountainCopyIn } from '../mountain/copy';
import GameBoyControls, { type ControlLabels } from './GameBoyControls';

const LABELS: ControlLabels = {
  console: 'Console',
  up: 'Up',
  down: 'Down',
  left: 'Left',
  right: 'Right',
  a: 'A',
  b: 'B',
  start: 'Start',
  select: 'Select',
  light: 'Light',
  volume: 'Volume',
};
const BOX = { left: 0, top: 0, width: 10, height: 10 };

/** jsdom plays no sound: this one only lets itself be opened. */
class SilentAudioContext {
  sampleRate = 44_100;
  resume = () => Promise.resolve();
  createBuffer = () => ({});
  createBufferSource = () => ({ connect: () => {}, start: () => {} });
}

describe('the sound of a page where nothing was pressed yet', () => {
  beforeEach(() => {
    vi.stubGlobal('AudioContext', SilentAudioContext);
    // jsdom captures no pointer. A phone captures the finger by itself.
    Object.assign(HTMLElement.prototype, { setPointerCapture: () => {}, hasPointerCapture: () => true });
  });

  afterEach(() => vi.unstubAllGlobals());

  it('is unlocked by the press that turns the console off: a cartridge may turn it on again without one', () => {
    const gameBoy = createGameBoy(mountainCopyIn('en'));
    gameBoy.isReadyToPlay.set(true);
    gameBoy.touchZones.set({ dpad: null, a: null, b: null, start: null, select: null, light: BOX, volumeWheel: null });
    render(<GameBoyControls gameBoy={gameBoy} labels={LABELS} />);
    expect(isAudioUnlocked()).toBe(false);

    fireEvent.pointerDown(screen.getByRole('button', { name: 'Light' }), { pointerId: 1, button: 0 });

    expect(isAudioUnlocked()).toBe(true);
  });
});
