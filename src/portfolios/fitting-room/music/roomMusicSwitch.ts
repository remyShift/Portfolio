import { createSwitchSetting } from '@/lib/switchSetting';

/** Whether the visitor wants the music, on the next visits too. Off until they ask for it. */
export const roomMusicSwitch = createSwitchSetting({ storageKey: 'fitting-room-music-on', isOnByDefault: false });
