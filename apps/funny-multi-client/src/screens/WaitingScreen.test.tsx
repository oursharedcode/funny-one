// SPDX-License-Identifier: AGPL-3.0-only

// T-3.4. A small screen, so a small suite: what it must not do is misreport
// progress, which is the only information it carries.

import { describe, expect, it, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import WaitingScreen from './WaitingScreen';
import i18n from '../i18n';

beforeEach(async () => {
  await i18n.changeLanguage('en');
});

describe('WaitingScreen', () => {
  it('says what it is waiting for and how far along it is', () => {
    render(<WaitingScreen waiting={{ submitted: 2, total: 5 }} />);
    expect(screen.getByText('Waiting on others')).toBeTruthy();
    expect(screen.getByText('2 / 5 submitted')).toBeTruthy();
    expect(screen.getByText('Hold tight.')).toBeTruthy();
  });

  it('renders both counts from the payload, not a hard-coded total', () => {
    // 3–7 players, so `total` genuinely varies room to room.
    const { rerender } = render(<WaitingScreen waiting={{ submitted: 0, total: 3 }} />);
    expect(screen.getByText('0 / 3 submitted')).toBeTruthy();

    rerender(<WaitingScreen waiting={{ submitted: 6, total: 7 }} />);
    expect(screen.getByText('6 / 7 submitted')).toBeTruthy();
  });

  it('translates with the interface language', async () => {
    await i18n.changeLanguage('ru');
    render(<WaitingScreen waiting={{ submitted: 1, total: 4 }} />);
    expect(screen.queryByText('Waiting on others')).toBeNull();
    expect(screen.getByText('1 / 4 отправили')).toBeTruthy();
  });

  // B-37: the Santa hat in a whole Christmas game only.
  it('puts the Santa hat on in a paid Christmas game', () => {
    const { container } = render(
      <WaitingScreen
        waiting={{ submitted: 1, total: 3 }}
        content={{ kind: 'paid', pack: 'chr26' }}
      />,
    );
    expect(container.querySelector('[data-testid="christmas-hat"]')).toBeTruthy();
    const svg = container.querySelector('svg')!;
    // The box grows upward for the hat, the element with it, so the face keeps its size.
    expect(svg.getAttribute('viewBox')).toBe('0 -12 100 112');
    expect(svg.getAttribute('class')).toBe('h-36 w-32');
  });

  it('has no hat in a free Christmas game, a professional pack or the base game', () => {
    const contents = [
      undefined,
      { kind: 'base' },
      { kind: 'slice', pack: 'chr26' },
      { kind: 'full', pack: 'chr26' },
      { kind: 'pro', pack: 'dev' },
      { kind: 'pro', pack: 'gis' },
    ] as const;
    for (const content of contents) {
      const { container, unmount } = render(
        <WaitingScreen waiting={{ submitted: 1, total: 3 }} content={content} />,
      );
      expect(container.querySelector('[data-testid="christmas-hat"]')).toBeNull();
      const svg = container.querySelector('svg')!;
      expect(svg.getAttribute('viewBox')).toBe('0 0 100 100');
      expect(svg.getAttribute('class')).toBe('h-32 w-32');
      unmount();
    }
  });

  it('shows no countdown', () => {
    // Deliberate: the 60 s deadline belongs to RoundScreen, where a player can
    // still act on it. TimerBar pins itself to the top of the viewport, so its
    // absence is checkable.
    const { container } = render(<WaitingScreen waiting={{ submitted: 1, total: 3 }} />);
    expect(container.querySelector('.fixed.top-0')).toBeNull();
  });
});
