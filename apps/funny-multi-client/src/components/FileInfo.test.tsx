// SPDX-License-Identifier: AGPL-3.0-only
//
// B-39: the type and size line under a saving button.

import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import i18n from '../i18n';
import FileInfo, { extensionOf, megabytes } from './FileInfo';

describe('megabytes', () => {
  it('counts 10^6 bytes to the megabyte, to one decimal', () => {
    expect(megabytes(1_234_567, 'en')).toBe('1.2 MB');
    expect(megabytes(1_250_000, 'en')).toBe('1.3 MB');
    expect(megabytes(12_000_000, 'en')).toBe('12.0 MB');
  });

  it('never says less than 0.1', () => {
    expect(megabytes(0, 'en')).toBe('0.1 MB');
    expect(megabytes(40_000, 'en')).toBe('0.1 MB');
  });

  it("writes it each language's way", () => {
    expect(megabytes(1_234_567, 'ru')).toBe('1,2 МБ');
    expect(megabytes(1_234_567, 'de')).toBe('1,2 MB');
    expect(megabytes(1_234_567, 'fr')).toMatch(/^1,2\sMo$/);
    expect(megabytes(1_234_567, 'pt-br')).toBe('1,2 MB');
  });

  it('falls back to English for a tag the platform refuses', () => {
    expect(megabytes(1_234_567, 'not a language!')).toBe('1.2 MB');
  });
});

describe('extensionOf', () => {
  it("takes a file name's last extension, lower-cased", () => {
    expect(extensionOf('funny-stories-Mika.png')).toBe('png');
    expect(extensionOf('clip.final.WEBM')).toBe('webm');
    expect(extensionOf('no-extension')).toBeNull();
  });
});

describe('FileInfo', () => {
  it('names the type, and the size when it is known', () => {
    const { container, rerender } = render(<FileInfo id="f" extension="png" />);
    const line = container.querySelector('#f');
    expect(line?.textContent).toBe('*.png');
    expect(line?.getAttribute('aria-hidden')).toBe('true');
    rerender(<FileInfo id="f" extension="png" bytes={2_480_000} />);
    expect(container.querySelector('#f')?.textContent).toBe('*.png • 2.5 MB');
  });

  it("keeps each half whole, the size in the interface's direction", async () => {
    await i18n.changeLanguage('he');
    try {
      const { container } = render(<FileInfo id="f" extension="png" bytes={600_000} />);
      const [type, size] = [...container.querySelectorAll('bdi')];
      expect(type?.className).toContain('whitespace-nowrap');
      expect(type?.getAttribute('dir')).toBeNull();
      expect(size?.className).toContain('whitespace-nowrap');
      expect(size?.getAttribute('dir')).toBe('rtl');
    } finally {
      await i18n.changeLanguage('en');
    }
  });
});
