// SPDX-License-Identifier: AGPL-3.0-only

// B-33b: a professional pack's own background, and the files it draws from.
// The files are checked here because nothing else would notice one missing
// (the browser shows plain cream for a picture it cannot load, and says
// nothing), a layout that no longer matches its file, or the licence notice
// the MIT-licensed pictures in it must carry.

import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { PRO_PACK_IDS } from '@funny/shared';
import BackgroundDoodle, { PACK_BACKGROUNDS } from './BackgroundDoodle';

/** Every background in `public/backgrounds/`, as text. */
const FILES = import.meta.glob<string>('../../../public/backgrounds/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const XLINK = 'http://www.w3.org/1999/xlink';

/** The one background layer on the page. */
function layer(): HTMLElement {
  const nodes = document.querySelectorAll<HTMLElement>('[data-background]');
  expect(nodes).toHaveLength(1);
  return nodes[0]!;
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('the background layer', () => {
  it('is the squiggles without a pack', () => {
    render(<BackgroundDoodle />);
    expect(layer().dataset.background).toBe('doodle');
    expect(layer().querySelector('svg')).not.toBeNull();
    expect(layer().style.backgroundImage).toBe('');
  });

  it.each(PRO_PACK_IDS)(
    'is the file of the %s pack in its room, hidden from screen readers',
    (pack) => {
      render(<BackgroundDoodle pack={pack} />);
      const node = layer();
      expect(node.dataset.background).toBe(pack);
      expect(node.getAttribute('aria-hidden')).toBe('true');
      expect(node.querySelector('svg')).toBeNull();
      expect(node.style.backgroundImage).toBe(`url("/backgrounds/${pack}.svg")`);
    },
  );

  it('repeats each tile at its own size, from the top centre', () => {
    const { rerender } = render(<BackgroundDoodle pack="dev" />);
    expect(layer().style.backgroundSize).toBe('400px 800px');
    expect(layer().style.backgroundRepeat).toBe('repeat');
    expect(layer().style.backgroundPosition).toBe('center top');
    rerender(<BackgroundDoodle pack="gis" />);
    expect(layer().style.backgroundSize).toBe('400px 720px');
    expect(layer().style.backgroundRepeat).toBe('repeat');
  });

  it('fetches the file under a sub-path deploy’s base', () => {
    vi.stubEnv('BASE_URL', '/funny37-game/');
    render(<BackgroundDoodle pack="gis" />);
    expect(layer().style.backgroundImage).toBe('url("/funny37-game/backgrounds/gis.svg")');
  });
});

describe('public/backgrounds/', () => {
  it('holds a file for every professional pack, and no other', () => {
    expect(Object.keys(FILES).sort()).toEqual(
      PRO_PACK_IDS.map((pack) => `../../../public/backgrounds/${pack}.svg`).sort(),
    );
  });
});

describe.each(PRO_PACK_IDS)('public/backgrounds/%s.svg', (pack) => {
  const text = FILES[`../../../public/backgrounds/${pack}.svg`] ?? '';
  const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
  const svg = doc.documentElement;

  it('is one well-formed SVG, its size the one the layer repeats it at', () => {
    expect(doc.querySelector('parsererror')).toBeNull();
    expect(svg.localName).toBe('svg');
    const { width, height } = PACK_BACKGROUNDS[pack];
    expect(svg.getAttribute('width')).toBe(String(width));
    expect(svg.getAttribute('height')).toBe(String(height));
    expect(svg.getAttribute('viewBox')).toBe(`0 0 ${width} ${height}`);
  });

  it('places only pictures it defines itself, and loads nothing', () => {
    const uses = [...doc.getElementsByTagName('use')];
    expect(uses.length).toBeGreaterThan(10);
    for (const use of uses) {
      const ref = use.getAttributeNS(XLINK, 'href') ?? '';
      expect(ref).toMatch(/^#[\w-]+$/);
      expect(doc.querySelector(`defs [id="${ref.slice(1)}"]`)).not.toBeNull();
    }
    for (const tag of ['script', 'image', 'foreignObject', 'style', 'a']) {
      expect(doc.getElementsByTagName(tag)).toHaveLength(0);
    }
  });

  it('carries the MIT licence of the Tabler pictures in it, as that licence asks', () => {
    expect(text).toContain('SPDX-License-Identifier: AGPL-3.0-only AND MIT');
    expect(text).toContain('Copyright (c) 2020-2026 Paweł Kuna');
    expect(text).toContain(
      'The above copyright notice and this permission notice shall be included in all',
    );
  });

  it('stays small: every visitor’s service worker fetches it', () => {
    expect(new TextEncoder().encode(text).length).toBeLessThan(24_000);
  });
});
