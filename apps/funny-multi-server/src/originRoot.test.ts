// SPDX-License-Identifier: AGPL-3.0-only

// B-1b: the two files Caddy serves at the root of Funny Multi's host, from
// deploy/origin-root/funny37 (see deploy/caddy/Caddyfile). Neither is code, so
// nothing else would notice a language added without a policy section, a
// stylesheet pulled from a CDN into a page that promises no third-party
// requests, or a malformed Digital Asset Links statement — Google gives no
// error for one; the Android app just shows a URL bar.

import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { LANGUAGES } from '@funny/shared';

const ORIGIN_ROOT = fileURLToPath(new URL('../../../deploy/origin-root/funny37/', import.meta.url));
const read = (path: string): string => readFileSync(ORIGIN_ROOT + path, 'utf8');

describe('assetlinks.json', () => {
  interface Statement {
    relation: string[];
    target: { namespace: string; package_name: string; sha256_cert_fingerprints: string[] };
  }
  const statements = JSON.parse(read('.well-known/assetlinks.json')) as Statement[];

  it('lets the Funny Multi app handle every URL on this origin', () => {
    expect(statements).toHaveLength(1);
    const [statement] = statements;
    expect(statement?.relation).toEqual(['delegate_permission/common.handle_all_urls']);
    expect(statement?.target.namespace).toBe('android_app');
    // Permanent once published on Play (Step 54).
    expect(statement?.target.package_name).toBe('com.oursharedcode.funny37');
  });

  it('lists fingerprints only in the colon-separated upper-case form Google matches', () => {
    // Empty until B-1d creates the signing key.
    for (const fingerprint of statements[0]?.target.sha256_cert_fingerprints ?? []) {
      expect(fingerprint).toMatch(/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
    }
  });
});

describe('privacy.html', () => {
  const html = read('privacy.html');

  it('has a section, and a link to it, in every language the game offers', () => {
    for (const { code } of LANGUAGES) {
      expect(html, code).toMatch(
        new RegExp(`<section[^>]* id="privacy-${code}"[^>]* lang="${code}"`),
      );
      expect(html, code).toContain(`href="#privacy-${code}"`);
    }
    expect(html.match(/<section /g)).toHaveLength(LANGUAGES.length);
  });

  it('sets right-to-left on the Hebrew, Persian and Arabic sections', () => {
    expect(html).toMatch(/<section[^>]* id="privacy-he"[^>]* dir="rtl"/);
    expect(html).toMatch(/<section[^>]* id="privacy-fa"[^>]* dir="rtl"/);
    expect(html).toMatch(/<section[^>]* id="privacy-ar"[^>]* dir="rtl"/);
  });

  it('gives the contact address in every section', () => {
    expect(html.match(/href="mailto:privacy@oursharedcode\.com"/g)).toHaveLength(LANGUAGES.length);
  });

  it('says in every section that a visit’s country is looked up (Step 79)', () => {
    expect(html.match(/DB-IP/g)).toHaveLength(LANGUAGES.length);
  });

  it('says in every section that the Android app’s visits are counted too (Step 85)', () => {
    // Each section names the app's browser where it explains Do Not Track.
    expect(html.match(/Chrome/g)).toHaveLength(LANGUAGES.length);
    expect(html).not.toContain('Nothing is counted in the Android app');
    expect(html).toContain('or from the Android app');
  });

  it('names the Christmas funnel among the website counts (Step 117)', () => {
    const flat = html.replace(/\s+/g, ' ');
    expect(flat).toContain(
      "a game begun in a room offered the Christmas stories (whether its host switched them off, and whether bots took empty seats), a Christmas story's cartoon seen",
    );
    expect(flat).toContain(
      'истории «Новый год 2027» (выключил ли их ведущий и заняли ли боты пустые места)',
    );
    // Step 130: the counts say whether bots took empty seats (first five sections spot-checked).
    const sections = html.split(/(?=<section id="privacy-)/).slice(1);
    expect(sections).toHaveLength(23);
    const bots = [/bots took empty seats/, /des bots/, /Bots freie/, /боты пустые/, /bot mengisi/];
    for (const [i, word] of bots.entries()) {
      expect(sections[i]!.replace(/\s+/g, ' ')).toMatch(word);
    }
  });

  it('names the paying counts too: the offer, the payment page, the pay button (Step 123)', () => {
    const flat = html.replace(/\s+/g, ' ');
    expect(flat).toContain(
      "the Christmas pack's offer shown after a game, its payment page opened (from that offer or from a link) and its pay button pressed (for PayID or for GitHub Sponsors)",
    );
    expect(flat).toContain(
      'сколько раз после игры показали предложение новогоднего набора, открыли страницу его оплаты (из этого предложения или по ссылке) и нажали на ней кнопку оплаты (через PayID или через GitHub Sponsors)',
    );
    // Every language's section names both ways to pay beside the counts.
    const sections = html.split(/(?=<section id="privacy-)/).slice(1);
    expect(sections).toHaveLength(23);
    for (const section of sections) {
      const counts = (section.match(/<li>[\s\S]*?<\/li>/g) ?? []).find((item) =>
        item.includes('www.funny-family.oursharedcode.com'),
      );
      expect(counts, section.slice(0, 40)).toMatch(/PayID[\s\S]*GitHub\s+Sponsors/);
    }
  });

  it('names the count of whole-game videos in every section (Step 135, B-33d)', () => {
    expect(html.replace(/\s+/g, ' ')).toContain(
      'On the website, a video made of the whole game is counted too, Christmas games and other games apart.',
    );
    const sections = html.split(/(?=<section id="privacy-)/).slice(1);
    expect(sections).toHaveLength(23);
    for (const section of sections) {
      // The line after the gift pay press's, the last of the visit counts'.
      const lists = section.match(/<ul>[\s\S]*?<\/ul>/g) ?? [];
      const counts = lists.find((list) => list.includes('www.funny-family.oursharedcode.com'));
      expect(counts?.match(/<li>/g), section.slice(0, 40)).toHaveLength(8);
    }
  });

  it('names the professional packs’ counts in every section (B-33d)', () => {
    expect(html.replace(/\s+/g, ' ')).toContain(
      'On the website, the two professional packs, Dev Neuroslop Stories and Funny Spatial Stories, are counted by pack: the game opened by a pack’s link, a game begun in a room playing the pack, and a video made of such a game.',
    );
    const sections = html.split(/(?=<section id="privacy-)/).slice(1);
    for (const section of sections) {
      // The last of the visit counts' lines, after the whole-game video's.
      const lists = section.match(/<ul>[\s\S]*?<\/ul>/g) ?? [];
      const counts = lists.find((list) => list.includes('www.funny-family.oursharedcode.com'));
      const last =
        counts
          ?.split('<li>')
          .at(-1)
          ?.replace(/<bdi>|<\/bdi>/g, '')
          .replace(/\s+/g, ' ') ?? '';
      expect(last, section.slice(0, 40)).toContain('Dev Neuroslop Stories');
      expect(last, section.slice(0, 40)).toContain('Funny Spatial Stories');
    }
  });

  it('loads nothing: no scripts, stylesheets, images, fonts or frames', () => {
    // The page states that the game makes no third-party requests; it must not
    // make any of its own, to anyone.
    expect(html).not.toMatch(/<(script|link|img|iframe|object|embed)\b/i);
    expect(html).not.toMatch(/\bsrc=|@import|url\(/i);
  });
});
