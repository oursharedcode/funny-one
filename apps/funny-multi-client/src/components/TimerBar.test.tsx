// SPDX-License-Identifier: AGPL-3.0-only

// Step 166: the fill and the mascot share one end. Both are laid out by the
// browser, so what is pinned here is what makes them agree in a right-to-left
// page: the bar's own direction, and one percentage for the two.

import { afterEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import TimerBar from './TimerBar';

afterEach(() => {
  document.documentElement.removeAttribute('dir');
});

describe('TimerBar', () => {
  it('fills from the left in a right-to-left page too, to where the mascot stands', () => {
    document.documentElement.dir = 'rtl';
    render(<TimerBar deadline={Date.now() + 30_000} duration={60_000} />);
    const bar = screen.getByTestId('timer-bar');
    expect(bar.getAttribute('dir')).toBe('ltr');
    const [fill, mascot] = [...bar.children] as HTMLElement[];
    expect(parseFloat(fill!.style.width)).toBeCloseTo(50, 0);
    expect(mascot!.style.left).toBe(fill!.style.width);
  });
});
