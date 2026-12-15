// SPDX-License-Identifier: AGPL-3.0-only

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHR26_LANGUAGES, LANGUAGES, PRO_PACK_IDS } from '@funny/shared';
import { describe, expect, it } from 'vitest';
import { esc, withLink } from './html.ts';
import { renderNotFound, renderStatsPage, renderXmasForward } from './extra.ts';
import { HTML_LANG, OG_LOCALE, shortLanguageName } from './locale.ts';
import { assetTags, renderPage, xmasLabel } from './page.ts';
import type { EntryAssets } from './page.ts';
import { PLAY_TRADEMARK, playBadgeImage } from './playBadge.ts';
import { hopParts } from './support.ts';
import {
  FM_PLAY_URL,
  FO_PLAY_URL,
  FO_URL,
  fmPackUrl,
  fmUrl,
  GITHUB_REPOS,
  githubUrl,
  pagePath,
  privacyUrl,
  ROOT_URL,
  SITE_ORIGIN,
} from '../links.ts';
import { PRO_BUTTON_NAMES, PRO_STRINGS, proLabel } from '../proStrings.ts';
import { qrPath } from '../qr.ts';
import { GAME_NAMES, STRINGS } from '../strings.ts';
import { SUPPORT_STRINGS } from '../supportStrings.ts';
import { XMAS_STRINGS } from '../xmasStrings.ts';

const CODES = LANGUAGES.map((option) => option.code);

const ASSETS: EntryAssets = {
  scripts: ['/assets/main-abc.js'],
  styles: ['/assets/main-abc.css'],
  preloads: ['/assets/chunk-def.js'],
};

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('esc and withLink', () => {
  it('escapes everything HTML gives meaning to', () => {
    expect(esc(`<a href="x" title='y'>&</a>`)).toBe(
      '&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;',
    );
  });

  it('puts the link markup in place of {link} and escapes the text around it', () => {
    expect(withLink('More <b> at {link} & more', '<a href="/">x</a>')).toBe(
      'More &lt;b&gt; at <a href="/">x</a> &amp; more',
    );
    expect(withLink('{link}', '<a>x</a>')).toBe('<a>x</a>');
  });
});

describe('assetTags', () => {
  it('lists styles, then preloads, then scripts', () => {
    expect(assetTags(ASSETS).split('\n')).toEqual([
      '<link rel="stylesheet" href="/assets/main-abc.css">',
      '<link rel="modulepreload" href="/assets/chunk-def.js">',
      '<script type="module" src="/assets/main-abc.js"></script>',
    ]);
  });
});

describe('renderPage', () => {
  it.each(CODES)('%s: the document is in its language, and says so to search engines', (code) => {
    const doc = parse(renderPage(code, ASSETS));
    const html = doc.documentElement;
    expect(html.getAttribute('lang')).toBe(HTML_LANG[code]);
    expect(html.getAttribute('dir')).toBe(
      code === 'he' || code === 'fa' || code === 'ar' ? 'rtl' : 'ltr',
    );
    expect(html.dataset.code).toBe(code);
    expect(html.dataset.variant).toBe('a');
    expect(doc.title).toBe(STRINGS[code].metaTitle);
    expect(doc.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      `${SITE_ORIGIN}${pagePath(code)}`,
    );

    const alternates = [...doc.querySelectorAll('link[rel="alternate"][hreflang]')].map((link) => [
      link.getAttribute('hreflang'),
      link.getAttribute('href'),
    ]);
    expect(alternates).toEqual([
      ...CODES.map((other) => [HTML_LANG[other], `${SITE_ORIGIN}${pagePath(other)}`]),
      ['x-default', `${SITE_ORIGIN}/`],
    ]);
    expect(doc.querySelector('meta[property="og:locale"]')?.getAttribute('content')).toBe(
      OG_LOCALE[code],
    );
    expect(doc.querySelectorAll('meta[property="og:locale:alternate"]')).toHaveLength(
      CODES.length - 1,
    );
  });

  it.each(CODES)('%s: every link goes where it should and is counted', (code) => {
    const doc = parse(renderPage(code, ASSETS));
    const tracked = (target: string): string[] =>
      [...doc.querySelectorAll(`a[data-track="${target}"]`)].map(
        (link) => link.getAttribute('href') ?? '',
      );
    expect(tracked('fm')).toEqual([fmUrl(code, 'a'), fmUrl(code, 'a')]);
    expect(tracked('fo')).toEqual([FO_URL, FO_URL]);
    expect(tracked('fm-gp')).toEqual([FM_PLAY_URL]);
    expect(tracked('fo-gp')).toEqual([FO_PLAY_URL]);
    expect(tracked('gh')).toEqual(GITHUB_REPOS.map(githubUrl));
    expect(tracked('video')).toEqual(['/media/clip.mp4']);
    expect(tracked('root')).toEqual([ROOT_URL]);
    expect(doc.querySelector(`a[href="${privacyUrl(code)}"]`)).not.toBeNull();

    const fmButton = doc.querySelector('.hero a[data-track="fm"]');
    expect(fmButton?.textContent).toBe(GAME_NAMES[code].fm);
    expect([...doc.querySelectorAll('a[data-track="gh"]')].map((a) => a.textContent)).toEqual(
      GITHUB_REPOS.map((repo) => `${GAME_NAMES[code].source}: oursharedcode/${repo}`),
    );
  });

  it.each(CODES)('%s: the picker and the footer list every language', (code) => {
    const doc = parse(renderPage(code, ASSETS));
    for (const list of ['.lang-menu', '.foot-langs']) {
      const links = [...doc.querySelectorAll<HTMLAnchorElement>(`${list} a[data-lang]`)];
      expect(links.map((link) => link.dataset.lang)).toEqual(CODES);
      expect(links.map((link) => link.getAttribute('href'))).toEqual(CODES.map(pagePath));
      const current = links.filter((link) => link.getAttribute('aria-current') === 'page');
      expect(current.map((link) => link.dataset.lang)).toEqual([code]);
    }
    expect(doc.querySelector('details.lang .lang-name')?.textContent).toBe(shortLanguageName(code));
  });

  it('only the English page, at /, sends visitors on to their language', () => {
    const script = (code: (typeof CODES)[number]): string =>
      parse(renderPage(code, ASSETS)).head.querySelector('script:not([src])')?.textContent ?? '';
    expect(script('en')).toContain('location.replace');
    expect(script('ru')).not.toContain('location.replace');
    expect(script('ru')).toContain("setAttribute('data-variant', v)");
  });

  it('loads the built files, and the head script comes first', () => {
    const doc = parse(renderPage('de', ASSETS));
    const scripts = [...doc.head.querySelectorAll('script')];
    expect(scripts[0]?.hasAttribute('src')).toBe(false);
    expect(scripts.at(-1)?.getAttribute('src')).toBe('/assets/main-abc.js');
    expect(doc.head.querySelector('link[rel="stylesheet"]')?.getAttribute('href')).toBe(
      '/assets/main-abc.css',
    );
  });

  it('has both designs: the trailer card (A) and the background loop (B)', () => {
    const doc = parse(renderPage('en', ASSETS));
    expect(doc.querySelector('.va-only a.trailer-play')).not.toBeNull();
    expect(doc.querySelector('.vb-only video.hero-video')).not.toBeNull();
    const toggle = doc.querySelector<HTMLButtonElement>('button.bg-toggle');
    expect(toggle?.hidden).toBe(true);
    expect(toggle?.dataset.pause).toBe(STRINGS.en.videoPause);
    expect(toggle?.dataset.resume).toBe(STRINGS.en.videoResume);
  });
});

describe("the games' Google Play badges (Step 110)", () => {
  it.each(CODES)(
    "%s: under each card's Play row, Google's badge in the page's language",
    (code) => {
      const doc = parse(renderPage(code, ASSETS));
      const { src, width, height } = playBadgeImage(code);
      const badges = [...doc.querySelectorAll<HTMLAnchorElement>('a.store-badge')];
      expect(badges.map((badge) => badge.closest('.game')?.className)).toEqual([
        'game game-fm',
        'game game-fo',
      ]);
      expect(badges.map((badge) => badge.previousElementSibling?.className)).toEqual([
        'game-play',
        'game-play',
      ]);
      expect(badges.map((badge) => badge.textContent)).toEqual([
        `: ${GAME_NAMES[code].fm}`,
        `: ${GAME_NAMES[code].fo}`,
      ]);
      for (const badge of badges) {
        const img = badge.querySelector('img');
        expect(
          ['src', 'alt', 'width', 'height', 'loading'].map((name) => img?.getAttribute(name)),
        ).toEqual([src, 'Google Play', String(width), String(height), 'lazy']);
      }
    },
  );

  it("each language's file is a PNG of the size the page gives it", () => {
    // Not `new URL(…, import.meta.url)`, which Vite turns into a served address.
    const folder = join(dirname(fileURLToPath(import.meta.url)), '../../public/media/google-play');
    const file = (code: string): Buffer => readFileSync(join(folder, `${code}.png`));
    for (const code of CODES) {
      const { src, width, height } = playBadgeImage(code);
      expect(src).toBe(`/media/google-play/${code}.png`);
      const png = file(code);
      expect(png.subarray(1, 4).toString('latin1'), code).toBe('PNG');
      // The header chunk's width and height, after the 8-byte signature.
      expect([png.readUInt32BE(16), png.readUInt32BE(20)], code).toEqual([width, height]);
    }
    // Yoruba has no badge of its own: the English one.
    expect(file('yo').equals(file('en'))).toBe(true);
  });

  it.each(['en', 'he'] as const)("%s: the footer names Google's trademarks, in English", (code) => {
    const line = parse(renderPage(code, ASSETS)).querySelector('footer .foot-legal span');
    expect(line?.textContent).toBe(PLAY_TRADEMARK);
    expect(line?.getAttribute('lang')).toBe('en');
    expect(line?.getAttribute('dir')).toBe('ltr');
  });
});

describe("the games' QR codes (Step 78)", () => {
  // Each code as its classes and its drawing, which qr.test.ts ties to the text.
  const codes = (box: Element | undefined): [string | null, string | null][] =>
    [...(box?.querySelectorAll('svg.play-qr') ?? [])].map((svg) => [
      svg.getAttribute('class'),
      svg.querySelector('path')?.getAttribute('d') ?? null,
    ]);

  it.each(CODES)(
    "%s: beside each game's button, the button's address; Funny Multi's once per design",
    (code) => {
      const doc = parse(renderPage(code, ASSETS));
      const fm = [
        ['play-qr va-only', qrPath(fmUrl(code, 'a')).d],
        ['play-qr vb-only', qrPath(fmUrl(code, 'b')).d],
      ];
      const fo = [['play-qr', qrPath(FO_URL).d]];
      // The hero's two buttons, then the two cards' "Play now".
      for (const selector of ['.hero .cta-item', '.game-play']) {
        const [fmBox, foBox, ...rest] = doc.querySelectorAll(selector);
        expect(rest).toEqual([]);
        expect(fmBox?.querySelector('a')?.dataset.track).toBe('fm');
        expect(codes(fmBox)).toEqual(fm);
        expect(foBox?.querySelector('a')?.dataset.track).toBe('fo');
        expect(codes(foBox)).toEqual(fo);
      }
      expect(doc.querySelectorAll('svg.play-qr')).toHaveLength(6);
    },
  );

  it("each code shares its button's row, the hero's line under both (Step 82)", () => {
    const doc = parse(renderPage('he', ASSETS));
    const children = (box: Element | null | undefined): (string | null)[] =>
      [...(box?.children ?? [])].map((child) =>
        child.tagName === 'A' ? 'button' : child.getAttribute('class'),
      );
    const fm = ['button', 'play-qr va-only', 'play-qr vb-only'];
    const fo = ['button', 'play-qr'];
    const [fmItem, foItem] = doc.querySelectorAll('.hero .cta-item');
    expect(children(fmItem)).toEqual(['cta-row', 'cta-tag']);
    expect(children(fmItem?.querySelector('.cta-row'))).toEqual(fm);
    expect(children(foItem)).toEqual(['cta-row', 'cta-tag']);
    expect(children(foItem?.querySelector('.cta-row'))).toEqual(fo);
    const [fmCard, foCard] = doc.querySelectorAll('.game-play');
    expect(children(fmCard)).toEqual(fm);
    expect(children(foCard)).toEqual(fo);
  });

  it('each has the quiet zone a scanner looks for, and is neither read out nor focused', () => {
    // In page order: the hero's three codes, then the cards' three.
    const urls = [fmUrl('he', 'a'), fmUrl('he', 'b'), FO_URL];
    const svgs = [...parse(renderPage('he', ASSETS)).querySelectorAll('svg.play-qr')];
    expect(svgs).toHaveLength(6);
    svgs.forEach((svg, i) => {
      const side = qrPath(urls[i % 3] ?? '').size + 4;
      expect(svg.getAttribute('viewBox')).toBe(`-2 -2 ${side} ${side}`);
      const paper = svg.querySelector('rect');
      expect(
        ['x', 'y', 'width', 'height', 'fill'].map((name) => paper?.getAttribute(name)),
      ).toEqual(['-2', '-2', String(side), String(side), '#fff']);
      expect(svg.getAttribute('aria-hidden')).toBe('true');
      expect(svg.getAttribute('focusable')).toBe('false');
      expect(svg.closest('a')).toBeNull();
    });
  });
});

describe('the Support Author ♥ and its gift sheet (Step 76)', () => {
  it.each(CODES)(
    '%s: the ♥ sits between the name and the picker, waiting for its rails',
    (code) => {
      const doc = parse(renderPage(code, ASSETS));
      const label = SUPPORT_STRINGS[code].openLabel;
      const header = doc.querySelector('header.top');
      expect([...(header?.children ?? [])].map((child) => child.className)).toEqual([
        'brand',
        'support-open',
        'lang',
      ]);
      const open = doc.querySelector<HTMLButtonElement>('button.support-open');
      expect(open?.getAttribute('type')).toBe('button');
      expect(open?.dataset.state).toBe('pending');
      expect(open?.getAttribute('aria-label')).toBe(label);
      expect(open?.getAttribute('aria-controls')).toBe('support-sheet');
      expect(open?.dataset.track).toBe('support');
      expect(open?.querySelector('.support-heart')?.textContent).toBe('♥');
      // The words hop one after another, and together still read as the label.
      expect(open?.querySelector('.support-words')?.textContent).toBe(label);
      const delays = [...(open?.querySelectorAll('.hop') ?? [])].map((hop) =>
        hop.getAttribute('style'),
      );
      expect(delays).toEqual(hopParts(label).map((_, i) => `animation-delay:${200 + i * 110}ms`));
    },
  );

  it.each(CODES)('%s: the sheet has the rows of the game, in its order and language', (code) => {
    const doc = parse(renderPage(code, ASSETS));
    const t = SUPPORT_STRINGS[code];
    const sheet = doc.querySelector('dialog#support-sheet');
    expect(sheet?.hasAttribute('open')).toBe(false);
    expect(doc.getElementById(sheet?.getAttribute('aria-labelledby') ?? '')?.textContent).toBe(
      t.title,
    );
    expect(sheet?.querySelector('.sheet-intro')?.textContent).toBe(t.intro);
    expect(sheet?.querySelector('.sheet-close')?.getAttribute('aria-label')).toBe(t.close);

    const rows = [...(sheet?.querySelectorAll<HTMLElement>('[data-rail]') ?? [])];
    expect(rows.map((row) => row.dataset.rail)).toEqual([
      'payId',
      'payIdName',
      'sponsorsUrl',
      'lightningAddress',
      'kofiUrl',
      'paypalUrl',
      'bmcUrl',
      'donateUrl',
    ]);
    expect([...(sheet?.querySelectorAll('.rail-title') ?? [])].map((p) => p.textContent)).toEqual([
      `${t.payId} ${t.payIdWhere}`,
      t.sponsors,
      `${t.lightning} ${t.lightningWhat}`,
    ]);
    // The account name goes where the translation puts it.
    const bankNote = sheet?.querySelector('[data-rail="payIdName"]');
    expect(bankNote?.textContent).toBe(t.payIdBankNote.replace('{{name}}', ''));
    expect(bankNote?.querySelector('[data-text="payIdName"]')).not.toBeNull();
    expect(sheet?.querySelector('.gift-kofi')?.textContent).toBe(t.kofi);
    // PayPal's wordmark is the same in every language, and no translator touches it.
    expect(sheet?.querySelector('.gift-paypal')?.textContent).toBe('PayPal');
    expect(sheet?.querySelector('.gift-paypal [translate="no"]')).not.toBeNull();
    expect(sheet?.querySelector('.gift-bmc')?.textContent).toBe(t.bmc);
    expect(sheet?.querySelector('.rail-donate')?.textContent).toBe(t.donate);
    const copies = [...(sheet?.querySelectorAll<HTMLElement>('button[data-copy]') ?? [])];
    expect(copies.map((button) => [button.textContent, button.dataset.copied])).toEqual([
      [t.copy, t.copied],
      [t.copy, t.copied],
    ]);

    // Every rail is counted, and none links anywhere until the script fills it in.
    const tracked = [...(sheet?.querySelectorAll<HTMLElement>('[data-track]') ?? [])];
    expect(tracked.map((element) => element.dataset.track)).toEqual([
      'payid',
      'sponsors',
      'lightning',
      'lightning',
      'kofi',
      'paypal',
      'bmc',
      'donate',
    ]);
    expect(sheet?.querySelectorAll('a[href]')).toHaveLength(0);
    for (const link of sheet?.querySelectorAll('a[target="_blank"]') ?? [])
      expect(link.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('without scripts there is no ♥ to press', () => {
    const doc = parse(renderPage('en', ASSETS));
    expect(doc.head.querySelector('noscript')?.textContent).toContain(
      '.support-open{display:none}',
    );
  });

  it('the stats page and the 404 page have neither', () => {
    for (const html of [renderStatsPage(ASSETS), renderNotFound(ASSETS)]) {
      expect(html).not.toContain('support-open');
      expect(html).not.toContain('support-sheet');
    }
  });

  it('hops word by word, or character by character where words have no spaces', () => {
    expect(hopParts('Support Author')).toEqual(['Support', 'Author']);
    expect(hopParts('  Поддержать   автора ')).toEqual(['Поддержать', 'автора']);
    expect(hopParts('支持作者')).toEqual(['支', '持', '作', '者']);
    // A letter and its combining accent hop together.
    expect(hopParts('Café')).toEqual(['C', 'a', 'f', 'é']);
  });
});

describe('the Christmas 2026 edition’s buttons (Step 119)', () => {
  const xmasCodes: readonly string[] = CHR26_LANGUAGES;

  it.each(CODES)('%s: two buttons to Funny Multi, in the edition’s languages only', (code) => {
    const doc = parse(renderPage(code, ASSETS));
    const head = doc.head.querySelector('script:not([src])')?.textContent ?? '';
    const buttons = [...doc.querySelectorAll<HTMLAnchorElement>('a.btn-xmas')];
    if (!xmasCodes.includes(code)) {
      expect(buttons).toHaveLength(0);
      expect(doc.querySelector('.xmas-wrap, .xmas-ended')).toBeNull();
      expect(head).not.toContain('data-xmas');
      return;
    }
    const t = XMAS_STRINGS[code as keyof typeof XMAS_STRINGS];
    expect(buttons.map((a) => a.dataset.track)).toEqual(['xm-top', 'xm-foot']);
    for (const a of buttons) {
      expect(a.getAttribute('href')).toBe(fmUrl(code, 'a'));
      expect(a.getAttribute('aria-label')).toBe(t.play);
      // The hopping letters put together read the line as it is written.
      expect(a.querySelector('.xmas-label')?.textContent).toBe(t.play.split(/\s+/).join(' '));
      expect(a.querySelector('.xmas-bell')?.getAttribute('aria-hidden')).toBe('true');
      // Its tooltip (2026-11-26) follows it and describes it.
      const tip = doc.getElementById(a.getAttribute('aria-describedby') ?? '');
      expect(tip?.getAttribute('role')).toBe('tooltip');
      expect(tip?.textContent).toBe(t.hint);
      expect(a.nextElementSibling).toBe(tip);
      expect(tip?.parentElement?.classList.contains('xmas-wrap')).toBe(true);
    }
    expect(new Set(buttons.map((a) => a.getAttribute('aria-describedby'))).size).toBe(2);
    // One under the header, before the hero; one last, above the footer.
    const main = doc.querySelector('main');
    expect(buttons[0]?.closest('.band')).toBe(main?.firstElementChild);
    expect(buttons[1]?.closest('.band')).toBe(main?.lastElementChild);
    expect(main?.firstElementChild?.classList.contains('band-top')).toBe(true);
    expect(main?.lastElementChild?.classList.contains('band-foot')).toBe(true);
    const ended = [...doc.querySelectorAll('.xmas-ended')];
    expect(ended.map((p) => p.textContent)).toEqual([t.ended]);
    expect(ended[0]?.closest('.band-top')).not.toBeNull();
    expect(head).toContain("d.setAttribute('data-xmas'");
  });

  it('hops letter by letter, a letter and its accents as one, each word kept whole', () => {
    const doc = parse(`<p>${xmasLabel('fr', 'Noël  joué')}</p>`);
    const words = [...doc.querySelectorAll('.xmas-word')];
    expect(words.map((word) => [...word.children].map((hop) => hop.textContent))).toEqual([
      ['N', 'o', 'ë', 'l'],
      ['j', 'o', 'u', 'é'],
    ]);
    const delays = [...doc.querySelectorAll<HTMLElement>('.xmas-hop')].map(
      (hop) => hop.style.animationDelay,
    );
    expect(delays).toEqual([
      '300ms',
      '345ms',
      '390ms',
      '435ms',
      '480ms',
      '525ms',
      '570ms',
      '615ms',
    ]);
    expect(doc.querySelector('p')?.textContent).toBe('Noël joué');
  });

  it('hops word by word in the Indic scripts, whose letters join', () => {
    for (const code of ['hi', 'bn', 'ta', 'te'] as const) {
      const doc = parse(`<p>${xmasLabel(code, XMAS_STRINGS[code].play)}</p>`);
      const words = XMAS_STRINGS[code].play.split(/\s+/);
      expect([...doc.querySelectorAll('.xmas-hop')].map((hop) => hop.textContent)).toEqual(words);
    }
  });

  it('escapes what it is given', () => {
    expect(xmasLabel('en', '<b>&')).not.toContain('<b>');
  });

  it('/x26/ sends visitors on, hidden from search engines, with a list for no script', () => {
    const doc = parse(renderXmasForward(ASSETS));
    const scripts = [...doc.head.querySelectorAll('script:not([src])')];
    expect(scripts).toHaveLength(1);
    expect(scripts[0]?.textContent).toContain('location.replace');
    // Step 123: on to Funny Multi's pay page, no longer to a page of this site.
    expect(scripts[0]?.textContent).toContain(
      'https://www.funny37.oursharedcode.com/?pay=x26&lang=',
    );
    expect(scripts[0]?.textContent).not.toContain('from=xmas');
    expect(doc.querySelector('meta[name="robots"]')?.getAttribute('content')).toContain('noindex');
    expect(
      [...doc.querySelectorAll<HTMLAnchorElement>('main a[data-lang]')].map((a) => a.dataset.lang),
    ).toEqual(CODES);
    expect(doc.body.textContent).not.toContain('support-open');
  });
});

describe('the professional packs’ buttons (B-38)', () => {
  it.each(CODES)('%s: GIS then AI Slop, top and foot, beside any Christmas button', (code) => {
    const doc = parse(renderPage(code, ASSETS));
    const buttons = [...doc.querySelectorAll<HTMLAnchorElement>('a.btn-pro')];
    expect(buttons.map((a) => a.dataset.track)).toEqual([
      'gis-top',
      'dev-top',
      'gis-foot',
      'dev-foot',
    ]);
    const free = PRO_STRINGS[code].free;
    for (const a of buttons) {
      const pack = a.dataset.track?.startsWith('gis') ? 'gis' : 'dev';
      const label = proLabel(code, pack);
      // The pack's link in the page's language, marked as from here.
      expect(a.getAttribute('href')).toBe(fmPackUrl(code, 'a', pack));
      // Its name is the visible label and the tag; the icon is decoration.
      expect(a.getAttribute('aria-label')).toBe(`${label}, ${free}`);
      expect(a.textContent).toContain(label);
      expect(a.querySelector('.pro-free')?.textContent).toBe(free);
      expect(a.querySelector('.pro-icon')?.getAttribute('aria-hidden')).toBe('true');
    }
    // In the same bands as the Christmas buttons, after them.
    const main = doc.querySelector('main');
    const top = main?.firstElementChild;
    const foot = main?.lastElementChild;
    expect(top?.classList.contains('band-top')).toBe(true);
    expect(foot?.classList.contains('band-foot')).toBe(true);
    expect([...(top?.querySelectorAll('a') ?? [])].map((a) => a.dataset.track)).toEqual(
      CHR26_LANGUAGES.includes(code as never)
        ? ['xm-top', 'gis-top', 'dev-top']
        : ['gis-top', 'dev-top'],
    );
    expect([...(foot?.querySelectorAll('a') ?? [])].map((a) => a.dataset.track)).toEqual(
      CHR26_LANGUAGES.includes(code as never)
        ? ['xm-foot', 'gis-foot', 'dev-foot']
        : ['gis-foot', 'dev-foot'],
    );
  });

  it('has every language’s label with the pack’s English word in it, and a tag', () => {
    for (const code of CODES) {
      expect(PRO_STRINGS[code].play.match(/\{name\}/g)).toHaveLength(1);
      expect(PRO_STRINGS[code].free.trim()).not.toBe('');
      for (const pack of PRO_PACK_IDS) {
        expect(proLabel(code, pack)).toContain(PRO_BUTTON_NAMES[pack]);
      }
    }
    expect(proLabel('en', 'gis')).toBe('Play GIS stories');
    expect(proLabel('en', 'dev')).toBe('Play AI Slop stories');
    expect(PRO_STRINGS.en.free).toBe('FREE');
  });
});
