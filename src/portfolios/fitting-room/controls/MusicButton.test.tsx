import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { createMusic } from '@/lib/music/music';
import { createSwitchSetting } from '@/lib/switchSetting';
import MusicButton from './MusicButton';

const LABELS = { play: 'Mettre le son', stop: 'Couper le son', invitation: 'Clique pour mettre le son' };

it('starts the music when it is pressed, then stops it', async () => {
  const user = userEvent.setup();
  const music = createMusic(createSwitchSetting({ storageKey: 'music', isOnByDefault: false }));
  render(<MusicButton music={music} labels={LABELS} />);

  await user.click(screen.getByRole('button', { name: LABELS.play }));
  expect(music.state.get()).toBe('playing');

  await user.click(screen.getByRole('button', { name: LABELS.stop }));
  expect(music.state.get()).toBe('silent');
  expect(screen.getByRole('button', { name: LABELS.play })).toBeInTheDocument();
});
