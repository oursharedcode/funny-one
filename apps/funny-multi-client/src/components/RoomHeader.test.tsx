// SPDX-License-Identifier: AGPL-3.0-only

// B-43 (Step 156): the player's own name, and the host's list of the players
// who dropped out. Where they sit is checked in a real browser; this pins the
// words, the order and the two CSS variables the screens and the timer read.

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { DroppedPlayer } from '@funny/shared';
import i18n from '../i18n';
import RoomHeader from './RoomHeader';

const AWAY: DroppedPlayer = { id: 's2', nickname: 'Bob', state: 'away' };
const BOT: DroppedPlayer = { id: 's3', nickname: 'Cy', state: 'bot' };

const rootVar = (name: string): string => document.documentElement.style.getPropertyValue(name);

beforeEach(async () => {
  await i18n.changeLanguage('en');
});

afterEach(async () => {
  await i18n.changeLanguage('en');
});

describe('RoomHeader (B-43)', () => {
  it('shows the player’s own name', () => {
    render(<RoomHeader nickname="Ada" dropped={[]} />);
    expect(screen.getByTestId('name-chip').textContent).toBe('👤 Ada');
    expect(screen.queryByTestId('dropped-list')).toBeNull();
  });

  it('lists a lost connection and a bot, in the order they came', () => {
    render(<RoomHeader nickname="Ada" dropped={[AWAY, BOT]} />);
    const lines = screen.getAllByRole('listitem');
    expect(lines.map((li) => li.textContent)).toEqual([
      '⚠️ Bob — connection lost',
      '🤖 A bot plays for Cy',
    ]);
    expect(lines.map((li) => li.dataset.state)).toEqual(['away', 'bot']);
  });

  it('says it in the player’s language', async () => {
    await i18n.changeLanguage('ru');
    render(<RoomHeader nickname="Ада" dropped={[AWAY, BOT]} />);
    expect(screen.getByText('Bob — связь потеряна')).toBeTruthy();
    expect(screen.getByText('За Cy играет бот')).toBeTruthy();
  });

  it('keeps the list in a live region, there before the first line', () => {
    const { rerender, container } = render(<RoomHeader nickname="Ada" dropped={[]} />);
    const region = container.querySelector('[aria-live="polite"]');
    expect(region).not.toBeNull();
    rerender(<RoomHeader nickname="Ada" dropped={[AWAY]} />);
    expect(container.querySelector('[aria-live="polite"]')).toBe(region);
    expect(region!.textContent).toContain('Bob — connection lost');
  });

  it('sets the screens’ top and the timer’s start while it shows, and clears them after', () => {
    const { unmount } = render(<RoomHeader nickname="Ada" dropped={[AWAY]} />);
    // jsdom lays nothing out: the chip's box is all zeros, clear of the column.
    expect(rootVar('--room-top')).toBe('0px');
    expect(rootVar('--name-chip-end')).toBe('20px');
    unmount();
    expect(rootVar('--room-top')).toBe('');
    expect(rootVar('--name-chip-end')).toBe('');
  });
});
