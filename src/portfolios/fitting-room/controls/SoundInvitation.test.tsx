import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createMusic } from '@/lib/music/music';
import { createSwitchSetting } from '@/lib/switchSetting';
import SoundInvitation from './SoundInvitation';

const INVITATION = 'Clique pour mettre le son';

function setUp() {
  const music = createMusic(createSwitchSetting({ storageKey: 'music', isOnByDefault: false }));
  render(
    <>
      <p>La pièce</p>
      <button type="button">Apesanteur</button>
      <SoundInvitation music={music} label={INVITATION} />
    </>,
  );
  return { user: userEvent.setup(), music, room: screen.getByText('La pièce') };
}

describe('the invitation to play the music', () => {
  it('follows the mouse, and the next click starts the music', async () => {
    const { user, music, room } = setUp();
    expect(screen.queryByText(INVITATION)).toBeNull();

    await user.hover(room);
    expect(screen.getByText(INVITATION)).toBeInTheDocument();

    await user.click(room);
    expect(music.state.get()).toBe('playing');
    expect(screen.queryByText(INVITATION)).toBeNull();
  });

  it('leaves the buttons alone', async () => {
    const { user, music, room } = setUp();
    await user.hover(room);

    await user.click(screen.getByRole('button', { name: 'Apesanteur' }));

    expect(screen.queryByText(INVITATION)).toBeNull();
    expect(music.state.get()).toBe('silent');
  });

  it('leaves alone a button pressed from the keyboard, wherever the mouse rests', async () => {
    const { user, music, room } = setUp();
    await user.hover(room);

    await user.tab();
    await user.keyboard('{Enter}');

    expect(screen.getByRole('button', { name: 'Apesanteur' })).toHaveFocus();
    expect(music.state.get()).toBe('silent');
  });

  it('does not come back once the visitor has stopped the music', async () => {
    const { user, music, room } = setUp();
    await user.click(room);

    act(() => music.switchTo(false));
    await user.click(room);

    expect(screen.queryByText(INVITATION)).toBeNull();
    expect(music.state.get()).toBe('silent');
  });

  it('asks nothing of a finger', async () => {
    const { user, music, room } = setUp();

    await user.pointer({ keys: '[TouchA]', target: room });

    expect(music.state.get()).toBe('silent');
  });
});
